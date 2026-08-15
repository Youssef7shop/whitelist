    require("dotenv").config();

const API_URL = process.env.API_URL || "http://localhost:5000/api";

async function apiRequest(
  endpoint,
  options = {}
) {

  const response = await fetch(
    API_URL + endpoint,
    {
      ...options,

      credentials: "include",

      headers: {
        "Content-Type": "application/json",

        ...(options.headers || {})
      }
    }
  );

  const data =
    await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Request failed"
    );
  }

  return data;
}