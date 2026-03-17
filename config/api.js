const axios = require("axios");

const API_BASE = process.env.API_BASE_URL || "https://cmsback.sampaarsh.cloud";

// Creates an axios instance with the token attached if provided
function getClient(token) {
  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return axios.create({
    baseURL: API_BASE,
    headers,
    timeout: 10000,
  });
}

module.exports = { getClient };
