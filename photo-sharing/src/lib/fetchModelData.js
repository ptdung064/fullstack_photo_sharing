const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8081";

async function fetchModel(path) {
  const response = await fetch(`${API_BASE_URL}${path}`);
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
    throw new Error(
      (data && (data.error || data.message)) ||
        `Request failed with status ${response.status}`
    );
  }

  return data;
}

export default fetchModel;
