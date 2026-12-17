import { createBrowserRouter } from "react-router";
import AccessoQR from "./pages/AccessoQR";
import Register from "./pages/Register";
import Friends from "./pages/Friends";


export const router = createBrowserRouter([
  { path: "/", Component: AccessoQR },
  { path: "/sign-up", Component: Register},
  { path: "/friends", Component: Friends },
  { path: "/settings", Component: Settings }
]);

import Settings from "./pages/Settings";
