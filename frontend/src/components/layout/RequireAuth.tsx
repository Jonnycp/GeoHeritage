import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../hooks/useStores";

/** Protegge le pagine del giocatore: senza sessione si torna al benvenuto */
export default function RequirePlayer() {
  const s = useAuth();
  if (s.status === "loading") return null;
  if (s.status === "anonymous") return <Navigate to="/" replace />;
  if (s.session.user.role === "ente") return <Navigate to="/ente" replace />;
  return <Outlet />;
}
