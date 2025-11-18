import { create } from "zustand";
import { persist } from "zustand/middleware";

const useAuthStore = create(
  persist(
    (set) => ({
      auth: null, // Menyimpan data autentikasi (token dan user)
      registerAuth: null, // Menyimpan token dan userId setelah registrasi
      hasHydrated: false, // Mengetahui kapan data dari storage sudah siap

      // Fungsi untuk menyimpan data autentikasi
      setAuth: (authData) =>
        set((state) => ({
          auth: authData
            ? { ...(state.auth ?? {}), ...authData }
            : null, // Gabungkan bila sudah ada data
        })),

      // Fungsi untuk menyimpan user ID setelah registrasi
      setRegisterAuth: (data) =>
        set((state) => ({
          registerAuth: data
            ? { ...(state.registerAuth ?? {}), ...data }
            : null,
        })),

      // Fungsi untuk logout
      clearAuth: () => set({ auth: null, registerAuth: null }),

      // Tandai proses hydrasi selesai
      setHasHydrated: (value) => set({ hasHydrated: value }),
    }),
    {
      name: "auth-store", // Key untuk localStorage
      partialize: (state) => ({
        auth: state.auth, // Hanya menyimpan data autentikasi
        registerAuth: state.registerAuth, // Menyimpan user ID
      }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error("Failed to rehydrate auth store:", error);
        }
        state?.setHasHydrated?.(true);
      },
    }
  )
);

export default useAuthStore;
