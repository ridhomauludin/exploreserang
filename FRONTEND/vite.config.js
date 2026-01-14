import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
const normalizeProxyTarget = (value) => {
  const trimmed = (value || "").trim();
  if (!trimmed || trimmed.startsWith("/")) return "";
  if (!/^https?:\/\//i.test(trimmed)) {
    const scheme =
      trimmed.includes("localhost") || trimmed.startsWith("127.0.0.1")
        ? "http"
        : "https";
    return `${scheme}://${trimmed}`;
  }
  return trimmed.replace(/\/+$/, "");
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const rawApiBase = (env.VITE_API_URL || env.VITE_API_BASE_URL || "").trim();
  const proxyTarget = normalizeProxyTarget(rawApiBase) || "http://localhost:8000";

  return {
    plugins: [react()],
    server: {
      proxy: {
        "/api": {
          target: proxyTarget,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api/, ""),
        },
      },
    },
  };
});
