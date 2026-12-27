import { Outlet } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "../contexts/AuthContext";

/** Giriş ve panel sayfalarının ortak kabuğu: oturum ve bildirimler. */
export function AdminShell() {
  return (
    <AuthProvider>
      <Outlet />
      <Toaster position="top-right" />
    </AuthProvider>
  );
}
