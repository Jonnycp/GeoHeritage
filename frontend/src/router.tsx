import { createBrowserRouter } from "react-router";
//import AccessoQR from "./pages/AccessoQR";
import HomePage from "./pages/homepage";
import RouteDetail from "./pages/RouteDetail";
import DownloadOffline from "./pages/DownloadOffline";
import TreasureMap from "./pages/TreasureMap";
import GameMode from "./pages/GameMode";


export const router = createBrowserRouter([
  //{ path: "/", Component: AccessoQR },
  { path: "/home", Component: HomePage },
  { path: "/percorso/:id", Component: RouteDetail },
  { path: "/percorso/:id/download", Component: DownloadOffline },
  { path: "/percorso/:id/mappa", Component: TreasureMap },
  { path: "/percorso/:id/gioca", Component: GameMode },
]);




