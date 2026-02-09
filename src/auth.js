import { api, setBearer } from "./api";

const ACCESS_KEY = "mr_accessToken";
const REFRESH_KEY = "mr_refreshToken";

export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}
export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

export function initAuthFromStorage() {
  const token = getAccessToken();
  if (token) setBearer(token);
}

export function saveTokens(tokens) {
  localStorage.setItem(ACCESS_KEY, tokens.accessToken);
  localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
  setBearer(tokens.accessToken);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  setBearer(null);
}

export async function login(email, password) {
  const res = await api.post("/auth/login", { email, password });
  const tokens = res.data?.data?.tokens;
  if (!tokens?.accessToken || !tokens?.refreshToken) {
    throw new Error("Login response missing tokens");
  }
  saveTokens(tokens);
  return res.data?.data?.user;
}

export async function refresh() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) throw new Error("No refresh token");

  const res = await api.post("/auth/refresh", { refreshToken });
  const tokens = res.data?.data?.tokens;
  if (!tokens?.accessToken || !tokens?.refreshToken) {
    throw new Error("Refresh response missing tokens");
  }
  saveTokens(tokens);
  return tokens;
}

export async function me() {
  const res = await api.get("/auth/me");
  return res.data?.data;
}
