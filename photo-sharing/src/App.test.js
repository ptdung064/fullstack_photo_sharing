import { act, fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

const userId = "507f1f77bcf86cd799439011";
const user = {
  _id: userId,
  login_name: "alex",
  first_name: "Alex",
  last_name: "Example",
  location: "Austin",
  description: "Test profile",
  occupation: "Engineer",
};

async function renderApp() {
  await act(async () => {
    render(<App />);
  });
}

function mockLoggedInApi() {
  let photoUploaded = false;
  const newComment = {
    _id: "507f1f77bcf86cd799439013",
    comment: "Nice photo!",
    date_time: "2020-01-02T10:00:00.000Z",
    user: {
      _id: userId,
      first_name: user.first_name,
      last_name: user.last_name,
    },
  };
  global.fetch = jest.fn((url) => {
    let data;
    if (url.endsWith("/admin/session")) {
      data = user;
    } else if (url.endsWith("/user/list")) {
      data = [user];
    } else if (url.endsWith(`/user/${userId}`)) {
      data = user;
    } else if (url.endsWith(`/photosOfUser/${userId}`)) {
      data = [
        {
          _id: "507f1f77bcf86cd799439012",
          user_id: userId,
          file_name: "ouster.jpg",
          date_time: "2020-01-01T10:00:00.000Z",
          comments: [],
        },
      ];
      if (photoUploaded) {
        data.push({
          _id: "507f1f77bcf86cd799439014",
          user_id: userId,
          file_name: "new-photo.jpg",
          date_time: "2020-01-03T10:00:00.000Z",
          comments: [],
        });
      }
    } else if (url.endsWith("/commentsOfPhoto/507f1f77bcf86cd799439012")) {
      data = newComment;
    } else if (url.endsWith("/photos/new")) {
      photoUploaded = true;
      data = {
        _id: "507f1f77bcf86cd799439014",
        user_id: userId,
        file_name: "new-photo.jpg",
        date_time: "2020-01-03T10:00:00.000Z",
        comments: [],
      };
    }

    return Promise.resolve({
      ok: true,
      status: 200,
      json: async () => data,
    });
  });
}

test("loads the user list from the API for a logged in user", async () => {
  mockLoggedInApi();
  await renderApp();

  expect(await screen.findAllByText("Alex Example")).toHaveLength(3);
  expect(global.fetch).toHaveBeenCalledWith("http://localhost:8081/user/list", {
    credentials: "include",
  });
});

test("loads a user's profile and photos from the API", async () => {
  mockLoggedInApi();
  await renderApp();
  await act(async () => {
    fireEvent.click((await screen.findAllByText("Alex Example"))[0]);
  });

  expect(await screen.findByText(/Location:/)).toBeInTheDocument();
  await act(async () => {
    fireEvent.click(
      await screen.findByRole("link", { name: /View.*photos/ })
    );
  });

  expect(await screen.findByText("Ảnh của Alex Example")).toBeInTheDocument();
  expect(
    screen.getByRole("img", { name: "Ảnh ouster.jpg" })
  ).toBeInTheDocument();

  fireEvent.change(screen.getByRole("textbox", { name: /Add a comment as Alex/ }), {
    target: { value: "Nice photo!" },
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Post comment" }));
  });
  expect(await screen.findByText(/Nice photo!/)).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(
    `http://localhost:8081/photosOfUser/${userId}`,
    { credentials: "include" }
  );
  expect(global.fetch).toHaveBeenCalledWith(
    "http://localhost:8081/commentsOfPhoto/507f1f77bcf86cd799439012",
    {
      credentials: "include",
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ comment: "Nice photo!" }),
    }
  );
});

test("shows the login view when not logged in", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status: 401,
    json: async () => ({ error: "Please log in." }),
  });

  await renderApp();

  expect(await screen.findByRole("heading", { name: "Login" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Register Me" })).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Users" })).not.toBeInTheDocument();
});

test("logs in with a password and can log out", async () => {
  global.fetch = jest.fn((url, options = {}) => {
    let data;
    let status = 200;
    if (url.endsWith("/admin/session")) {
      status = 401;
      data = { error: "Please log in." };
    } else if (url.endsWith("/admin/login")) {
      expect(JSON.parse(options.body)).toEqual({
        login_name: "alex",
        password: "secret",
      });
      data = user;
    } else if (url.endsWith("/admin/logout")) {
      data = { message: "Logged out." };
    } else if (url.endsWith("/user/list")) {
      data = [user];
    } else if (url.endsWith(`/user/${userId}`)) {
      data = user;
    }

    return Promise.resolve({
      ok: status === 200,
      status,
      json: async () => data,
    });
  });

  await renderApp();
  await screen.findByRole("heading", { name: "Login" });
  fireEvent.change(screen.getAllByRole("textbox", { name: /Login name/ })[0], {
    target: { value: "alex" },
  });
  fireEvent.change(document.querySelector('input[type="password"]'), {
    target: { value: "secret" },
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Login" }));
  });

  expect(await screen.findByText("Hi Alex")).toBeInTheDocument();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Logout" }));
  });
  expect(
    await screen.findByRole("heading", { name: "Login" })
  ).toBeInTheDocument();
});

test("does not submit registration when passwords do not match", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: false,
    status: 401,
    json: async () => ({ error: "Please log in." }),
  });

  render(<App />);
  await screen.findByRole("heading", { name: "Login" });
  fireEvent.click(screen.getByRole("link", { name: "Create one" }));
  await screen.findByRole("heading", { name: "Create an account" });
  fireEvent.change(screen.getByRole("textbox", { name: /Login name/ }), {
    target: { value: "new-user" },
  });
  fireEvent.change(document.querySelectorAll('input[type="password"]')[0], {
    target: { value: "first-password" },
  });
  fireEvent.change(document.querySelectorAll('input[type="password"]')[1], {
    target: { value: "different-password" },
  });
  fireEvent.change(screen.getByRole("textbox", { name: /First name/ }), {
    target: { value: "New" },
  });
  fireEvent.change(screen.getByRole("textbox", { name: /Last name/ }), {
    target: { value: "User" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Register Me" }));

  expect(await screen.findByText("The passwords do not match.")).toBeInTheDocument();
  expect(global.fetch).not.toHaveBeenCalledWith(
    "http://localhost:8081/user",
    expect.objectContaining({ method: "POST" })
  );
});

test("uploads a photo and shows it on the user's photos page", async () => {
  mockLoggedInApi();
  await renderApp();

  await act(async () => {
    fireEvent.click(await screen.findByRole("link", { name: "Add Photo" }));
  });
  const file = new File(["image data"], "new-photo.jpg", {
    type: "image/jpeg",
  });
  fireEvent.change(document.querySelector('input[type="file"]'), {
    target: { files: [file] },
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Upload" }));
  });

  expect(
    await screen.findByRole("img", { name: "Ảnh new-photo.jpg" })
  ).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(
    "http://localhost:8081/photos/new",
    expect.objectContaining({
      credentials: "include",
      method: "POST",
      body: expect.any(FormData),
    })
  );
});
