import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { router } from "./router";
import "@fontsource-variable/fredoka";
import "@fontsource-variable/nunito";
// @ts-expect-error Provided by the icon-bundle plugin at build time.
import "virtual:icon-bundle";
import "./pwa/installPrompt";
import { bootstrap } from "./composition";
import { registerServiceWorker } from "./pwa/registerServiceWorker";

export default function Game() {
  useEffect(() => {
    void bootstrap();
    registerServiceWorker();
  }, []);

  return <RouterProvider router={router} />;
}
