import { createBrowserRouter } from "react-router";
import AccessoQR from "./pages/AccessoQR";
import Intro from "./pages/Introgame";
import Quizgame from "./pages/Quizgame";
import FindDetailgame from "./pages/FindDetailgame";
import Victorygame from "./pages/VictoryGame";

export const router = createBrowserRouter([
  { path: "/", Component: AccessoQR },
  { path: "/intro", Component: Intro },
  { path: "/quiz", Component: Quizgame },
  { path: "/detail", Component: FindDetailgame },
  { path: "/victory", Component: Victorygame },
]);