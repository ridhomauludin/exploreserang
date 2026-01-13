import axios from "axios";
import useAuthStore from "../store/authStore";
import { apiBase } from "../utils/env";

const axiosInstance = axios.create({
  baseURL: apiBase || "/",
});

// Interceptor untuk menambahkan token secara otomatis
axiosInstance.interceptors.request.use(
  (config) => {
    config.headers = config.headers || {};
    const state = useAuthStore.getState();
    const token = state.auth?.token || state.registerAuth?.token; // Fallback token

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      console.log("Tidak ada token yang tersedia");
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
