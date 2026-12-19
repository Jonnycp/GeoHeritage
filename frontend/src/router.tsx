import { createBrowserRouter } from "react-router";
import AppLayout from "./components/layout/AppLayout";

import AccessoQR from "./pages/AccessoQR";
import RegisterPage from "./pages/Register";
import HomePage from "./pages/homepage";
import RouteDetail from "./pages/RouteDetail";
import DownloadOffline from "./pages/DownloadOffline";
import TreasureMap from "./pages/TreasureMap";
import GameMode from "./pages/GameMode";


export const router = createBrowserRouter([
  { path: "/", Component: AccessoQR },
  { path: "/sign-up", Component: RegisterPage },
  {
    Component: AppLayout,
    children: [
      { path: "home", Component: HomePage },
      { path: "carte", Component: () => <h1>Carte</h1> },
      { path: "diario", Component: () => <h1>Diario</h1> },
      { path: "classifica", Component: () => <h1>Classifica</h1> },
      { path: "profilo", Component: () => <h1>Profilo</h1> },
    ],
  },
  { path: "/percorso/:id", Component: RouteDetail },
  { path: "/percorso/:id/download", Component: DownloadOffline },
  { path: "/percorso/:id/mappa", Component: TreasureMap },
  { path: "/percorso/:id/gioca", Component: GameMode },
]);




