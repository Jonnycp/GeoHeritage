import { createBrowserRouter } from "react-router";
//import AccessoQR from "./pages/AccessoQR";
import HomePage from "./pages/homepage";
import RouteDetail from "./pages/RouteDetail";


export const router = createBrowserRouter([
  //{ path: "/", Component: AccessoQR },
  { path: "/home", Component: HomePage },
  { path: "/percorso/:id", Component: RouteDetail },
]);




