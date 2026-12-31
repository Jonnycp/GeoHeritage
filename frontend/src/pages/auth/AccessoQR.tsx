import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import type { EnteLookup } from "@geoheritage/types";
import clouds from "../../../assets/clouds.svg";
import LoginModalContent from "../../components/auth/LoginModalContent";
import QrScanner from "../../components/auth/QrScanner";
import Logo from "../../components/brand/Logo";
import Mascot from "../../components/brand/Mascot";
import Modal from "../../components/layout/Modal";
import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import { api, settings } from "../../composition";
import { codeFromQr, pendingEnte } from "../../core/auth/pendingEnte";
import { ApiError } from "../../data/api/RestApiClient";
import { useAuth, useSettings } from "../../hooks/useStores";

/** Valida il QR dell'ente lato server (`GET /api/ente/:qrCodeId`) e lo salva per la registrazione. */
export async function validateEnteQr(raw: string): Promise<boolean> {
  const code = codeFromQr(raw);
  if (code.length < 3) return false;
  try {
    const ente = await api.get<EnteLookup>(`/ente/${encodeURIComponent(code)}`);
    if (!ente.verified) return false;
    pendingEnte.set({ ...ente, code });
    return true;
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return false;
    throw e;
  }
}

const AccessoQR = () => {
  const userSettings = useSettings();
  const authState = useAuth();
  const [modalOpened, setModalOpened] = useState<"qr" | "login" | null>(null);
  const navigate = useNavigate();

  if (authState.status === "authenticated") {
    return <Navigate to={authState.session.user.role === "ente" ? "/ente" : "/home"} replace />;
  }

  return (
    <main className="flex h-dvh flex-col justify-between p-4">
      <section className="min-h-0 flex-1">
        <header className="flex items-center justify-between">
          <Logo />
          <Select
            options={[
              { value: "it", label: "IT" },
              { value: "en", label: "EN" },
            ]}
            value={userSettings.language}
            onChange={(value) => settings.set("language", value === "en" ? "en" : "it")}
          />
        </header>
        <div className="relative flex flex-col justify-center gap-4 text-center">
          <img
            src={clouds}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -z-10 w-full max-w-md object-contain"
          />
          <Mascot imgClassName="w-56" bubbleClassName="text-balance">
            Ciao esploratore! Pronto a scoprire la città?
          </Mascot>
          <h2 className="font-title text-3xl">Benvenuto, esploratore!</h2>
          Scansiona il QR code dell'InfoPoint e parti con la tua caccia al
          tesoro tra le strade della città.
        </div>
      </section>
      <div className="mt-8 flex flex-col gap-4">
        <Button variant="primary" onClick={() => setModalOpened("qr")}>
          Scansiona il QR
        </Button>
        <Button variant="secondary" onClick={() => setModalOpened("login")}>
          Ho già un account
        </Button>
        <div className="mx-6 rounded-full bg-alert px-2 py-2 text-center text-sm">
          <Icon icon="at-icons:lock" className="mr-2 inline text-xl" />
          Senza il QR di un ente non si può giocare
        </div>
      </div>

      <Modal open={!!modalOpened} onClose={() => setModalOpened(null)}>
        {modalOpened === "qr" ? (
          <QrScanner
            onClose={() => setModalOpened(null)}
            onValidate={async (raw) => {
              const ok = await validateEnteQr(raw);
              if (ok) navigate("/sign-up");
              return ok;
            }}
          />
        ) : (
          <LoginModalContent
            onClose={() => setModalOpened(null)}
            onSuccess={() => navigate("/home", { replace: true })}
          />
        )}
      </Modal>
    </main>
  );
};

export default AccessoQR;
