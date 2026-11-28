import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

test("loads the user list from the API", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => [
      {
        _id: "507f1f77bcf86cd799439011",
        first_name: "Alex",
        last_name: "Example",
      },
    ],
  });

  render(<App />);

  expect(await screen.findAllByText("Alex Example")).toHaveLength(2);
  expect(global.fetch).toHaveBeenCalledWith(
    "http://localhost:8081/user/list"
  );
});

test("loads a user's profile and photos from the API", async () => {
  const userId = "507f1f77bcf86cd799439011";
  const user = {
    _id: userId,
    first_name: "Alex",
    last_name: "Example",
    location: "Austin",
    description: "Test profile",
    occupation: "Engineer",
  };
  global.fetch = jest.fn((url) => {
    let data;
    if (url.endsWith("/user/list")) {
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
    }

    return Promise.resolve({
      ok: true,
      json: async () => data,
    });
  });

  render(<App />);
  fireEvent.click((await screen.findAllByText("Alex Example"))[0]);

  expect(await screen.findByText(/Location:/)).toBeInTheDocument();
  fireEvent.click(
    await screen.findByRole("link", { name: /View.*photos/ })
  );

  expect(await screen.findByText("Ảnh của Alex Example")).toBeInTheDocument();
  expect(
    screen.getByRole("img", { name: "Ảnh ouster.jpg" })
  ).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(
    `http://localhost:8081/photosOfUser/${userId}`
  );
});
