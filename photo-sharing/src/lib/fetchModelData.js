export const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:8081";

async function fetchModel(path, options = {}) {
  const requestOptions = {
    credentials: "include",
    ...options,
  };

  if (
    requestOptions.body &&
    typeof FormData !== "undefined" &&
    !(requestOptions.body instanceof FormData)
  ) {
    requestOptions.headers = {
      "Content-Type": "application/json",
      ...requestOptions.headers,
    };
    requestOptions.body = JSON.stringify(requestOptions.body);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, requestOptions);
  let data;

  try {
    data = await response.json();
  } catch (error) {
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }
    throw error;
  }

  if (!response.ok) {
    const error = new Error(
      (data && (data.error || data.message)) ||
        `Request failed with status ${response.status}`
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

export default fetchModel;
