import { Outlet } from "react-router";
import { browserAllowed, isMobileDevice, isStandalone } from "../../pwa/platform";
import DesktopNotice from "../../pages/install/DesktopNotice";
import InstallPage from "../../pages/install/InstallPage";

/**
 * L'app giocatore si usa solo da smartphone e solo come PWA installata
 * (serve per storage persistente, Background Sync e GPS in standalone).
 * Fuori dalla PWA si può soltanto installarla; su desktop si rimanda al telefono.
 */
export default function InstallGate() {
  if (isStandalone() || browserAllowed()) return <Outlet />;
  return isMobileDevice() ? <InstallPage /> : <DesktopNotice />;
}
