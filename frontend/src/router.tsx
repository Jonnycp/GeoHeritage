import { createBrowserRouter } from "react-router";
import AccessoQR from "./pages/AccessoQR";
import Login from "./pages/Login";


export const router = createBrowserRouter([
  { path: "/", Component: AccessoQR },
  { path: "/login", Component: Login},
]);