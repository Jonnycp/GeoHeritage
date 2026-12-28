import { createBrowserRouter } from "react-router";
import AppLayout from "./components/layout/AppLayout";

import AccessoQR from "./pages/AccessoQR";
import RegisterPage from "./pages/Register";
import HomePage from "./pages/homepage";
import Cards from "./pages/Cards";
import Diary from "./pages/Diary";
import Profile from "./pages/Profile";
import Leaderboard from "./pages/Leaderboard";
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
      { path: "carte", Component: () => <Cards /> },
      { path: "diario", Component: () => <Diary /> },
      { path: "classifica", Component: () => <Leaderboard /> },
      { path: "profilo", Component: () => <Profile /> },
    ],
  },
  { path: "/percorso/:id", Component: RouteDetail },
  { path: "/percorso/:id/download", Component: DownloadOffline },
  { path: "/percorso/:id/mappa", Component: TreasureMap },
  { path: "/percorso/:id/gioca", Component: GameMode },
]);




