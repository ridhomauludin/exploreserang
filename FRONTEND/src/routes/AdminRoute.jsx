import { Navigate, Outlet } from "react-router-dom";
import useAuthStore from "../store/authStore";

export default function AdminRoute() {
  const auth = useAuthStore((state) => state.auth);
  const registerAuth = useAuthStore((state) => state.registerAuth);
  const hasHydrated = useAuthStore((state) => state.hasHydrated);

  if (!hasHydrated) {
    return null; // wait for persisted auth to load
  }

  const token = auth?.token || registerAuth?.token;
  const role = auth?.role || registerAuth?.role;

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role !== "admin") {
    return <Navigate to="/home" replace />;
  }

  return <Outlet />;
}
