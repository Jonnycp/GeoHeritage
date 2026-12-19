import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import Button from "../ui/Button";
import Mascot from "../brand/Mascot";
import OtpField from "./OtpField";
import Input from "../ui/Input";

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const useCooldown = (seconds = 30) => {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return { left, start: () => setLeft(seconds) };
};

const LoginModalContent = ({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) => {
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cooldown = useCooldown();

  const sendCode = async () => {
    if (!emailOk(email)) return setError("Controlla l'indirizzo email.");
    setLoading(true);
    setError(null);
    try {
      cooldown.start();
      setOtp("");
      setStep("otp");
    } catch {
      setError(
        "Non riesco a inviare il codice. Controlla la connessione e riprova.",
      );
    } finally {
      setLoading(false);
    }
  };

  const verify = async (code: string) => {
    setLoading(true);
    setError(null);
    try {
        console.log(code)
      onSuccess();
    } catch {
      setError("Serve internet per accedere. Collegati e riprova.");
    } finally {
      setLoading(false);
    }
  };

  if (step === "otp")
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <button
          onClick={() => {
            setStep("email");
            setError(null);
          }}
          className="self-start text-sm font-bold text-secondary-darker"
        >
          <Icon icon="akar-icons:chevron-left" className="inline" /> Cambia
          email
        </button>
        <Mascot imgClassName="w-24" bubbleClassName="text-balance">
          Controlla le email, esploratore!
        </Mascot>
        <h2 className="font-title text-2xl">Inserisci il codice</h2>
        <p className="text-balance text-sm text-text-darker">
          Se <b className="text-text">{email}</b> è registrata, ti abbiamo
          mandato un codice a 6 cifre.
        </p>
        <OtpField
          value={otp}
          onChange={setOtp}
          onComplete={verify}
          disabled={loading}
        />
        {error && (
          <p role="alert" className="text-sm font-bold text-red-500">
            {error}
          </p>
        )}
        <Button
          onClick={() => verify(otp)}
          disabled={otp.length < 6 || loading}
        >
          {loading ? "Controllo…" : "Entra"}
        </Button>
        <button
          onClick={sendCode}
          disabled={cooldown.left > 0 || loading}
          className="font-title font-semibold text-secondary-darker disabled:opacity-50"
        >
          {cooldown.left > 0
            ? `Rinvia il codice tra ${cooldown.left}s`
            : "Rinvia il codice"}
        </button>
      </div>
    );

  return (
    <div
      className="flex flex-col gap-3"
    >
      <header className="text-center">
        <h2 className="font-title text-2xl mb-2">Bentornato!</h2>
        <p className="text-sm text-text-darker">
          Accedi per continuare l'avventura!
        </p>
      </header>
      <section>
        <div className="flex gap-4 mb-3">
          <Button
            variant="secondary"
            className="w-full py-2! inline-flex justify-center gap-2 items-center"
          >
            <Icon icon="akar-icons:google-fill" className="text-xl" />
            Google
          </Button>
          <Button
            variant="secondary"
            className="w-full py-2! inline-flex justify-center gap-2 items-center"
          >
            <Icon icon="ant-design:apple-filled" className="text-xl" />
            Apple
          </Button>
        </div>
        <span className="mb-3 flex items-center gap-3 w-full text-sm font-bold text-secondary-darker before:h-[1.5px] before:flex-1 before:rounded-full before:bg-secondary/80 before:content-[''] after:h-[1.5px] after:flex-1 after:rounded-full after:bg-secondary/80 after:content-['']">
          oppure
        </span>
      </section>
      <form
      onSubmit={(e) => {
        e.preventDefault();
        sendCode();
      }}
      className="flex flex-col gap-3">
      <Input
        type="email"
        id="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="nome@esempio.it"
        icon="ic:round-email"
        color="secondary"
        error={error ?? undefined}
        showError={email.trim() !== ""}
      />
      <Button type="submit" disabled={!emailOk(email.trim()) || loading}>
        {loading ? "Invio…" : "Invia il codice"}
      </Button>
      <button
        type="button"
        onClick={onClose}
        className="font-title font-semibold text-secondary-darker"
      >
        Annulla
      </button>
      </form>
    </div>
  );
};

export default LoginModalContent;
