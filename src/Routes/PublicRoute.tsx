
import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../store/authstore";

export default function PublicRoute() {
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  return isAuthenticated
    ? <Navigate to="/dashboard" replace />
    : <Outlet />;
}
