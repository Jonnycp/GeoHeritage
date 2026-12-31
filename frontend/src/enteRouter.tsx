import type { RouteObject } from "react-router";

import EnteLayout from "./components/ente/EnteLayout";
import EnteAuth from "./pages/ente/EnteAuth";
import EnteOverview from "./pages/ente/EnteOverview";
import EntePlayers from "./pages/ente/EntePlayers";
import EnteQrCodes from "./pages/ente/EnteQrCodes";
import EnteRouteBuilder from "./pages/ente/EnteRouteBuilder";
import EnteRoutesList from "./pages/ente/EnteRoutesList";
import EnteSettings from "./pages/ente/EnteSettings";

export const enteRoutes: RouteObject = {
  path: "/ente",
  children: [
    { path: "accedi", element: <EnteAuth /> },
    {
      element: <EnteLayout />,
      children: [
        { index: true, element: <EnteOverview /> },
        { path: "percorsi", element: <EnteRoutesList /> },
        { path: "percorsi/nuovo", element: <EnteRouteBuilder /> },
        { path: "percorsi/:id", element: <EnteRouteBuilder /> },
        { path: "qr", element: <EnteQrCodes /> },
        { path: "giocatori", element: <EntePlayers /> },
        { path: "impostazioni", element: <EnteSettings /> },
      ],
    },
  ],
};
