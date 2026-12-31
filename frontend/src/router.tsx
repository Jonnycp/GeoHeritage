import { createBrowserRouter } from "react-router";
import AppLayout from "./components/layout/AppLayout";
import InstallGate from "./components/layout/InstallGate";
import RequirePlayer from "./components/layout/RequireAuth";
import AccessoQR from "./pages/auth/AccessoQR";
import Join from "./pages/auth/Join";
import RegisterPage from "./pages/auth/Register";
import FinalChallengeGame from "./pages/game/FinalChallengeGame";
import GameMode from "./pages/game/GameMode";
import RouteSummary from "./pages/game/RouteSummary";
import StopPlay from "./pages/game/StopPlay";
import InstallPage from "./pages/install/InstallPage";
import NotFound from "./pages/NotFound";
import Cards from "./pages/player/Cards";
import Diary from "./pages/player/Diary";
import DownloadOffline from "./pages/player/DownloadOffline";
import Friends from "./pages/player/Friends";
import HomePage from "./pages/player/homepage";
import Leaderboard from "./pages/player/Leaderboard";
import Profile from "./pages/player/Profile";
import RouteDetail from "./pages/player/RouteDetail";
import Settings from "./pages/player/Settings";
import Sync from "./pages/player/Sync";
import TreasureMap from "./pages/player/TreasureMap";
import { enteRoutes } from "./enteRouter";

export const router = createBrowserRouter([
  enteRoutes,
  {
    path: "/join/:code",
    element: <InstallGate />,
    children: [{ index: true, Component: Join }],
  },
  {
    element: <InstallGate />,
    children: [
      { path: "/", Component: AccessoQR },
      { path: "/sign-up", Component: RegisterPage },
      { path: "/installa", Component: InstallPage },
      {
        element: <RequirePlayer />,
        children: [
          {
            Component: AppLayout,
            children: [
              { path: "home", Component: HomePage },
              { path: "carte", Component: Cards },
              { path: "diario", Component: Diary },
              { path: "classifica", Component: Leaderboard },
              { path: "profilo", Component: Profile },
            ],
          },
          { path: "/percorso/:id", Component: RouteDetail },
          { path: "/percorso/:id/download", Component: DownloadOffline },
          { path: "/percorso/:id/mappa", Component: TreasureMap },
          { path: "/percorso/:id/gioca", Component: GameMode },
          { path: "/percorso/:id/tappa/:stopId", Component: StopPlay },
          { path: "/percorso/:id/finale", Component: FinalChallengeGame },
          { path: "/percorso/:id/riepilogo/:runId", Component: RouteSummary },

          { path: "/friends", Component: Friends },
          { path: "/sync", Component: Sync },
          { path: "/settings", Component: Settings },
        ],
      },
      { path: "*", Component: NotFound },
    ],
  },
]);
