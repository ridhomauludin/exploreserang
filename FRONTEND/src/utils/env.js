const rawBase = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  ""
).trim();

const normalizeApiBase = (value) => {
  if (!value) return "";

  if (value.startsWith("/")) {
    return value.replace(/\/+$/, "");
  }

  // Prefix protocol jika tidak ada
  if (!/^https?:\/\//i.test(value)) {
    value = `https://${value}`;
  }

  // Hapus trailing slash
  return value.replace(/\/+$/, "");
};

const apiBase = normalizeApiBase(rawBase) || "/api";

if (!rawBase) {
  console.info(
    "VITE_API_URL tidak diset. Menggunakan base '/api' (proxy/rewrite) untuk request."
  );
}

export { apiBase };
