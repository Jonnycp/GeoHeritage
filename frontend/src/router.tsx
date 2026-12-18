import { createBrowserRouter } from "react-router";
import AccessoQR from "./pages/AccessoQR";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Cards from "./pages/Cards";
import Diary from "./pages/Diary";
import Leaderboard from "./pages/Leaderboard";

export const router = createBrowserRouter([
  { path: "/", Component: AccessoQR },
  { path: "/sign-up", Component: Register},
  { path: "/profile", Component: Profile },
  { path: "/cards", Component: Cards },
  { path: "/diary", Component: Diary},
  { path: "/leaderboard", Component:Leaderboard}
]);