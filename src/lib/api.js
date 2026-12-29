import axios from "axios";
let authToken = null;
function setAuthToken(token) {
  authToken = token;
}
function getAuthToken() {
  return authToken;
}
const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json"
  }
});
api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});
function extractErrorMessage(err, fallback = "Something went wrong. Please try again.") {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (data?.error && typeof data.error === "string") return data.error;
    if (err.message) return err.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
export {
  api,
  extractErrorMessage,
  getAuthToken,
  setAuthToken
};
