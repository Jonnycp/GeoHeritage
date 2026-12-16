import { createBrowserRouter } from "react-router";
import AccessoQR from "./pages/AccessoQR";
import Intro from "./pages/Introgame";

export const router = createBrowserRouter([
  { path: "/", Component: AccessoQR },

  {path: "/intro", Component: Introgame}
]);