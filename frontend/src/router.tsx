import { createBrowserRouter } from "react-router";
import AccessoQR from "./pages/AccessoQR";


export const router = createBrowserRouter([
  { path: "/", Component: AccessoQR },
]);