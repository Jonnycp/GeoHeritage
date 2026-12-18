import { createBrowserRouter } from "react-router";
import AccessoQR from "./pages/AccessoQR";
import Register from "./pages/Register";
import QrError from "./pages/QrError";


export const router = createBrowserRouter([
  { path: "/", Component: AccessoQR },
  { path: "/sign-up", Component: Register},
  { path: "/qr-error", Component: QrError },
]);