import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: false,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let pendingRequests: Array<() => void> = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original.__isRetryRequest) {
      const refresh = localStorage.getItem("auth_refresh");
      if (!refresh) throw error;

      if (isRefreshing) {
        await new Promise<void>((resolve) => pendingRequests.push(resolve));
      } else {
        isRefreshing = true;
        try {
          const { data } = await api.post("/auth/refresh", { refresh });
          localStorage.setItem("auth_token", data.token);
        } catch (e) {
          localStorage.removeItem("auth_token");
          localStorage.removeItem("auth_refresh");
          isRefreshing = false;
          pendingRequests = [];
          if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
          throw error;
        }
        isRefreshing = false;
        pendingRequests.forEach((r) => r());
        pendingRequests = [];
      }

      original.__isRetryRequest = true;
      const token = localStorage.getItem("auth_token");
      original.headers = original.headers || {};
      if (token) original.headers.Authorization = `Bearer ${token}`;
      return api(original);
    }
    throw error;
  }
);

export default api;


