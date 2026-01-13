const apiBase = (import.meta.env.VITE_API_BASE_URL || "")
  .trim()
  .replace(/\/$/, "");

if (!apiBase) {
  console.warn(
    "VITE_API_BASE_URL tidak diset. Set ke URL backend (mis. https://<railway-app>.up.railway.app) sebelum build."
  );
}

export { apiBase };
