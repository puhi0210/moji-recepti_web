import axios from "axios";

const API_BASE_URL =
  window.__APP_CONFIG__?.API_BASE_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  "/api";

export const api = axios.create({ baseURL: API_BASE_URL });

export function setBearer(token) {
  if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete api.defaults.headers.common.Authorization;
}
