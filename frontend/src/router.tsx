import { createBrowserRouter } from "react-router";
import AppLayout from "./components/layout/AppLayout";

import AccessoQR from "./pages/AccessoQR";
import RegisterPage from "./pages/Register";
import HomePage from "./pages/homepage";
import RouteDetail from "./pages/RouteDetail";
import DownloadOffline from "./pages/DownloadOffline";
import TreasureMap from "./pages/TreasureMap";
import GameMode from "./pages/GameMode";
import EnteLayout from "./components/ente/EnteLayout";
import EnteAuth from "./pages/ente/EnteAuth";
import EnteOverview from "./pages/ente/EnteOverview";
import EnteRouteBuilder from "./pages/ente/EnteRouteBuilder";
import EnteRoutesList from "./pages/ente/EnteRoutesList";
import EnteQrCodes from "./pages/ente/EnteQrCodes";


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
  { path: "/ente/login", Component: EnteAuth },
  {
    path: "/ente",
    Component: EnteLayout,
    children: [
      { index: true, Component: EnteOverview },
      { path: "percorsi", Component: EnteRoutesList },
      { path: "percorsi/nuovo", Component: EnteRouteBuilder },
      { path: "percorsi/:id", Component: EnteRouteBuilder },
      { path: "qr", Component: EnteQrCodes },
      {
        path: "giocatori",
        Component: () => (
          <div className="rounded-3xl border border-[#e6f0ee] bg-white p-8 shadow-soft">
            <h1 className="font-title text-2xl font-bold text-text">Giocatori</h1>
            <p className="mt-2 text-sm font-semibold text-text-darker">
              Sezione in arrivo.
            </p>
          </div>
        ),
      },
      {
        path: "impostazioni",
        Component: () => (
          <div className="rounded-3xl border border-[#e6f0ee] bg-white p-8 shadow-soft">
            <h1 className="font-title text-2xl font-bold text-text">
              Impostazioni
            </h1>
            <p className="mt-2 text-sm font-semibold text-text-darker">
              Sezione in arrivo.
            </p>
          </div>
        ),
      },
    ],
  },
]);




