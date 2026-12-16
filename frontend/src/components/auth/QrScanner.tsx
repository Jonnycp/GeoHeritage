import { useState } from "react";
import { Scanner, type IDetectedBarcode } from "@yudiel/react-qr-scanner";
import Button from "../ui/Button";
import ScanFeedback from "./ScanFeedback";

type Status = "scanning" | "checking" | "denied" | "nocamera" | "invalid" | "network";

const Corner = ({ className }: { className: string }) => (
  <span className={`absolute size-9 border-primary ${className}`} />
);

const QrScanner = ({
  onValidate,
  onClose,
}: {
  onValidate: (raw: string) => Promise<boolean>;
  onClose: () => void;
}) => {
  const [status, setStatus] = useState<Status>("scanning");
  const [attempt, setAttempt] = useState(0);

  const retry = () => {
    setAttempt((a) => a + 1);
    setStatus("scanning");
  };

  const handleScan = async (codes: IDetectedBarcode[]) => {
    const raw = codes[0]?.rawValue;
    if (!raw || status !== "scanning") return;
    setStatus("checking");
    try {
      const ok = await onValidate(raw);
      if (!ok) setStatus("invalid"); 
    } catch {
      setStatus("network");
    }
  };

  const handleError = (err: unknown) => {
    const name = (err as DOMException)?.name;
    setStatus(name === "NotAllowedError" || name === "SecurityError" ? "denied" : "nocamera");
  };

  if (status === "denied")
    return (
      <ScanFeedback
        icon="akar-icons:camera"
        title="Serve la fotocamera"
        text="Per leggere il QR devi consentire l'accesso alla fotocamera."
        actionLabel="Riprova"
        onAction={retry}
        onClose={onClose}
      />
    );

  if (status === "nocamera")
    return (
      <ScanFeedback
        icon="akar-icons:camera"
        title="Nessuna fotocamera"
        text="Non riesco ad avviare la fotocamera: forse è in uso in un'altra app. Chiudila e riprova."
        actionLabel="Riprova"
        onAction={retry}
        onClose={onClose}
      />
    );

  if (status === "invalid")
    return (
      <ScanFeedback
        icon="at-icons:cross-in-circle"
        title="Codice non riconosciuto"
        text="Questo QR non appartiene a nessun ente. Cerca quello esposto."
        mascot="Succede! Riprova dai."
        actionLabel="Scansiona di nuovo"
        onAction={retry}
        onClose={onClose}
      />
    );

  if (status === "network")
    return (
      <ScanFeedback
        icon="akar-icons:wifi"
        title="Serve internet"
        text="Il codice dell'ente si controlla online. Collegati e riprova."
        actionLabel="Riprova"
        onAction={retry}
        onClose={onClose}
      />
    );

  return (
    <div className="flex flex-col gap-4">
      <header className="text-center">
        <h2 className="font-title text-2xl">Inquadra il QR</h2>
        <p className="text-sm text-text-darker">
          Lo trovi all'ingresso dell'InfoPoint.
        </p>
      </header>

      <div className="relative aspect-square overflow-hidden rounded-2xl border-[3px] border-secondary bg-text">
        <Scanner
          key={attempt}
          paused={status !== "scanning"}
          formats={["qr_code"]}
          constraints={{ facingMode: "environment" }}
          components={{ finder: false }}
          onScan={handleScan}
          onError={handleError}
          styles={{ container: { width: "100%", height: "100%" }, video: { objectFit: "cover" } }}
        />
        <div className="pointer-events-none absolute inset-8 animate-pulse">
          <Corner className="left-0 top-0 rounded-tl-2xl border-l-4 border-t-4" />
          <Corner className="right-0 top-0 rounded-tr-2xl border-r-4 border-t-4" />
          <Corner className="bottom-0 left-0 rounded-bl-2xl border-b-4 border-l-4" />
          <Corner className="bottom-0 right-0 rounded-br-2xl border-b-4 border-r-4" />
        </div>
        {status === "checking" && (
          <div className="absolute inset-0 grid place-items-center bg-text/60 font-title text-lg text-white">
            Controllo il codice…
          </div>
        )}
      </div>

      <Button variant="secondary" onClick={onClose}>Annulla</Button>
    </div>
  );
};

export default QrScanner;