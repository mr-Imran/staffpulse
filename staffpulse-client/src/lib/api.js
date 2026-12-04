import axios from "axios";

export const TOKEN_KEY = "staffpulse-token";
const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5000";

/** For public endpoints: /jwt, /users, /messages, /stats. */
export const publicApi = axios.create({ baseURL });

/** For protected endpoints: sends the API token as a Bearer header. */
export const secureApi = axios.create({ baseURL });

secureApi.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
