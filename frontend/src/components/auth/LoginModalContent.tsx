import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { auth } from "../../composition";
import { ApiError } from "../../data/api/RestApiClient";
import Mascot from "../brand/Mascot";
import Button from "../ui/Button";
import Input from "../ui/Input";
import OtpField from "./OtpField";

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

const useCooldown = (seconds = 30) => {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const t = window.setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left]);
  return { left, start: () => setLeft(seconds) };
};

const errorText = (e: unknown, fallback: string) =>
  e instanceof ApiError ? e.message : fallback;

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
  const [info, setInfo] = useState<string | null>(null);
  const cooldown = useCooldown();

  const sendCode = async () => {
    const normalized = email.trim().toLowerCase();
    if (!emailOk(normalized)) return setError("Controlla l'indirizzo email.");
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      await auth.requestOtp(normalized);
      cooldown.start();
      setOtp("");
      setStep("otp");
    } catch (e) {
      setError(
        errorText(
          e,
          "Non riesco a inviare il codice. Controlla la connessione e riprova.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const verify = async (code: string) => {
    const normalized = email.trim().toLowerCase();
    setLoading(true);
    setError(null);
    try {
      await auth.verify(normalized, code);
      onSuccess();
    } catch (e) {
      setError(errorText(e, "Serve internet per accedere. Collegati e riprova."));
    } finally {
      setLoading(false);
    }
  };

  if (step === "otp") {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <button
          type="button"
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
          Se <b className="text-text">{email.trim()}</b> è registrata, ti
          abbiamo mandato un codice a 6 cifre.
        </p>
        <OtpField
          value={otp}
          onChange={setOtp}
          onComplete={(c) => void verify(c)}
          disabled={loading}
        />
        {error && (
          <p role="alert" className="text-sm font-bold text-red-500">
            {error}
          </p>
        )}
        <Button
          onClick={() => void verify(otp)}
          disabled={otp.length < 6 || loading}
        >
          {loading ? "Controllo…" : "Entra"}
        </Button>
        <button
          type="button"
          onClick={() => void sendCode()}
          disabled={cooldown.left > 0 || loading}
          className="font-title font-semibold text-secondary-darker disabled:opacity-50"
        >
          {cooldown.left > 0
            ? `Rinvia il codice tra ${cooldown.left}s`
            : "Rinvia il codice"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <header className="text-center">
        <h2 className="mb-2 font-title text-2xl">Bentornato!</h2>
        <p className="text-sm text-text-darker">
          Accedi per continuare l'avventura!
        </p>
      </header>
      <section>
        <div className="mb-3 flex gap-4">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setInfo("Accesso con Google in arrivo: usa email e codice OTP.")}
            className="inline-flex w-full items-center justify-center gap-2 py-2!"
          >
            <Icon icon="akar-icons:google-fill" className="text-xl" />
            Google
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setInfo("Accesso con Apple in arrivo: usa email e codice OTP.")}
            className="inline-flex w-full items-center justify-center gap-2 py-2!"
          >
            <Icon icon="ant-design:apple-filled" className="text-xl" />
            Apple
          </Button>
        </div>
        {info && (
          <p className="mb-2 rounded-2xl bg-alert px-3 py-2 text-center text-xs font-bold text-text">
            {info}
          </p>
        )}
        <span className="mb-3 flex w-full items-center gap-3 text-sm font-bold text-secondary-darker before:h-[1.5px] before:flex-1 before:rounded-full before:bg-secondary/80 before:content-[''] after:h-[1.5px] after:flex-1 after:rounded-full after:bg-secondary/80 after:content-['']">
          oppure
        </span>
      </section>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendCode();
        }}
        className="flex flex-col gap-3"
      >
        <Input
          type="email"
          id="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          placeholder="nome@esempio.it"
          icon="ic:round-email"
          color="secondary"
          error={error ?? undefined}
          showError={email.trim() !== "" || Boolean(error)}
        />
        <Button type="submit" disabled={!emailOk(email) || loading}>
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
