import axios from "axios";

const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5001" : window.location.origin);

export const axiosInstance = axios.create({
  baseURL: `${API_URL.replace(/\/$/, "")}/api`,
  withCredentials: true,
});
