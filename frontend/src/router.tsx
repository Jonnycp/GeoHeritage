import { createBrowserRouter } from "react-router";
import AppLayout from "./components/layout/AppLayout";

import AccessoQR from "./pages/auth/AccessoQR";
import RegisterPage from "./pages/auth/Register";
import HomePage from "./pages/player/homepage";
import Cards from "./pages/player/Cards";
import Diary from "./pages/player/Diary";
import Profile from "./pages/player/Profile";
import Leaderboard from "./pages/player/Leaderboard";
import RouteDetail from "./pages/player/RouteDetail";
import DownloadOffline from "./pages/player/DownloadOffline";
import TreasureMap from "./pages/player/TreasureMap";
import GameMode from "./pages/game/GameMode";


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
  { path: "/percorso/:id/tappa/:stopId", element: <StopPlay /> },
  // { path: "/percorso/:id/finale", element: <Finale /> },
  // { path: "/percorso/:id/riepilogo/:runId", element: <RouteSummaryPage /> },
]);




