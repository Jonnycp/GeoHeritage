import { createBrowserRouter } from "react-router";
import AccessoQR from "./pages/AccessoQR";
import Intro from "./pages/Introgame";
import Quizgame from "./pages/Quizgame";
import FindDetailgame from "./pages/FindDetailgame";
import Victorygame from "./pages/VictoryGame";
import FinalChallengeGame from "./pages/FinalChallengeGame";
import RouteSummary from "./pages/RouteSummary";

export const router = createBrowserRouter([
  { path: "/", Component: AccessoQR },
  { path: "/intro", Component: Intro },
  { path: "/quiz", Component: Quizgame },
  { path: "/detail", Component: FindDetailgame },
  { path: "/victory", Component: Victorygame },
  { path: "/finale", Component: FinalChallengeGame },
  { path: "/riepilogo", Component: RouteSummary },
]);