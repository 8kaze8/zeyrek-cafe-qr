import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { RouteFallback } from "./RouteFallback";

export const ProtectedRoute = () => {
  const { user, loading } = useAuth();

  // Auth durumu çözülene kadar bekle; aksi halde oturum açık bir kullanıcı
  // bile bir an /login'e yönlenirdi (flash).
  if (loading) {
    return <RouteFallback />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
