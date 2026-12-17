import { createBrowserRouter } from "react-router";
import AccessoQR from "./pages/AccessoQR";
import Register from "./pages/Register";
import Friends from "./pages/Friends";
import Settings from "./pages/Settings";
import Sync from "./pages/Sync";



export const router = createBrowserRouter([
  { path: "/", Component: AccessoQR },
  { path: "/sign-up", Component: Register},
  { path: "/friends", Component: Friends },
  { path: "/sync", Component: Sync },
  { path: "/settings", Component: Settings }
]);
