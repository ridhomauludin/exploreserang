const rawBase = (import.meta.env.VITE_API_BASE_URL || "").trim();

const normalizeApiBase = (value) => {
  if (!value) return "";

  // Prefix protocol jika tidak ada
  if (!/^https?:\/\//i.test(value)) {
    value = `https://${value}`;
  }

  // Hapus trailing slash
  return value.replace(/\/+$/, "");
};

const apiBase = normalizeApiBase(rawBase);

if (!apiBase) {
  console.warn(
    "VITE_API_BASE_URL tidak diset. Set ke URL backend (mis. https://<railway-app>.up.railway.app) sebelum build."
  );
}

export { apiBase };
