import { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router";
import ScanFeedback from "../../components/auth/ScanFeedback";
import Spinner from "../../components/ui/Spinner";
import { useAuth } from "../../hooks/useStores";
import { validateEnteQr } from "../../core/auth/validateEnteQr";

/** /join/:code - QR stampato dell'ente aperto dalla PWA */
export default function Join() {
  const { code = "" } = useParams();
  const navigate = useNavigate();
  const authState = useAuth();
  const [status, setStatus] = useState<"checking" | "invalid" | "network">("checking");

  useEffect(() => {
    validateEnteQr(code).then(
      (ok) => (ok ? navigate("/sign-up", { replace: true }) : setStatus("invalid")),
      () => setStatus("network"),
    );
  }, [code, navigate]);

  if (authState.status === "authenticated") return <Navigate to="/home" replace />;

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-soft">
        {status === "checking" ? (
          <Spinner label="Controllo il codice dell'ente…" />
        ) : (
          <ScanFeedback
            icon={status === "invalid" ? "at-icons:cross-in-circle" : "akar-icons:wifi"}
            title={status === "invalid" ? "Codice non valido" : "Serve internet"}
            text={
              status === "invalid"
                ? "Questo QR non appartiene a nessun ente attivo. Cerca quello esposto all'InfoPoint."
                : "Il codice dell'ente si controlla online. Collegati e riprova."
            }
            mascot={status === "invalid" ? "Succede! Riprova dai." : undefined}
            actionLabel="Torna all'inizio"
            onAction={() => navigate("/", { replace: true })}
            onClose={() => navigate("/", { replace: true })}
          />
        )}
      </div>
    </main>
  );
}
