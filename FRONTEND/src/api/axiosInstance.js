import axios from "axios";
import useAuthStore from "../store/authStore";
import { apiBase } from "../utils/env";

const axiosInstance = axios.create({
  baseURL: apiBase || "/",
});

const PUBLIC_ENDPOINTS = ["/register", "/login", "/forgot-password"];

const isPublicEndpoint = (url) => {
  if (!url) return false;

  try {
    if (/^https?:\/\//i.test(url)) {
      return PUBLIC_ENDPOINTS.some((endpoint) =>
        new URL(url).pathname.startsWith(endpoint)
      );
    }
  } catch (_) {
    // Fall back to string checks if URL parsing fails.
  }

  const normalized = url.startsWith("/") ? url : `/${url}`;
  return PUBLIC_ENDPOINTS.some((endpoint) => normalized.startsWith(endpoint));
};

// Interceptor untuk menambahkan token secara otomatis
axiosInstance.interceptors.request.use(
  (config) => {
    config.headers = config.headers || {};
    const state = useAuthStore.getState();
    const token = state.auth?.token || state.registerAuth?.token; // Fallback token
    const skipAuth = isPublicEndpoint(config.url);

    if (token && !skipAuth) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const isFormData = config.data instanceof FormData;
    if (isFormData && config.headers["Content-Type"]) {
      delete config.headers["Content-Type"]; // let the browser set the boundary
    } else if (!isFormData && !config.headers["Content-Type"]) {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default axiosInstance;
