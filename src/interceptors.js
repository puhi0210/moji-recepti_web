import { api } from "./api";
import { refresh, clearTokens, getAccessToken } from "./auth";

let refreshing = false;
let queue = [];

function flush(token) {
  queue.forEach((cb) => cb(token));
  queue = [];
}

export function setupInterceptors() {
  api.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  api.interceptors.response.use(
    (r) => r,
    async (err) => {
      const original = err.config;
      if (!original) throw err;

      if (err.response?.status === 401 && !original._retry) {
        original._retry = true;

        if (refreshing) {
          return new Promise((resolve) => {
            queue.push((token) => {
              original.headers.Authorization = `Bearer ${token}`;
              resolve(api(original));
            });
          });
        }

        refreshing = true;
        try {
          const tokens = await refresh();
          flush(tokens.accessToken);
          original.headers.Authorization = `Bearer ${tokens.accessToken}`;
          return api(original);
        } catch (e) {
          clearTokens();
          throw e;
        } finally {
          refreshing = false;
        }
      }

      throw err;
    }
  );
}
