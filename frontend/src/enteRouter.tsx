import type { RouteObject } from "react-router";

import EnteLayout from "./components/ente/EnteLayout";
import EnteAuth from "./pages/ente/EnteAuth";
import EnteOverview from "./pages/ente/EnteOverview";
import EnteRouteBuilder from "./pages/ente/EnteRouteBuilder";
import EnteRoutesList from "./pages/ente/EnteRoutesList";
import EnteQrCodes from "./pages/ente/EnteQrCodes";

export const enteRoutes: RouteObject = {
  path: "/ente",
  children: [
    { path: "accedi", element: <EnteAuth /> },
    {
      element: <EnteLayout />,
      children: [
        { index: true, element: <EnteOverview /> },
        { path: "percorsi", element: <EnteRoutesList /> },
        { path: "percorsi/:id", element: <EnteRouteBuilder /> },
        { path: "percorsi/nuovo", element: <EnteRouteBuilder /> },
    
        { path: "qr", element: <EnteQrCodes /> },
        { path: "giocatori", element: <div className="rounded-3xl border border-[#e6f0ee] bg-white p-8 shadow-soft">
            <h1 className="font-title text-2xl font-bold text-text">Giocatori</h1>
            <p className="mt-2 text-sm font-semibold text-text-darker">
              Sezione in arrivo.
            </p>
          </div>},
        { path: "impostazioni", element: <div className="rounded-3xl border border-[#e6f0ee] bg-white p-8 shadow-soft">
            <h1 className="font-title text-2xl font-bold text-text">
              Impostazioni
            </h1>
            <p className="mt-2 text-sm font-semibold text-text-darker">
              Sezione in arrivo.
            </p>
          </div> },
      ],
    },
  ],
};