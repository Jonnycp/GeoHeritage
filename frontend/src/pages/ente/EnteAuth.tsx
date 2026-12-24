import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import Logo from "../../components/brand/Logo";
import Mascot from "../../components/brand/Mascot";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import OtpField from "../../components/auth/OtpField";
import { api, enteRepository } from "../../composition";

type AuthTab = "login" | "register";

const emailOk = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

const useCooldown = (seconds = 30) => {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return { left, start: () => setLeft(seconds) };
};

export default function EnteAuth() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<AuthTab>("login");
  const [step, setStep] = useState<"form" | "otp" | "pending">("form");

  // Login & shared email
  const [email, setEmail] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);

  // Registration fields
  const [publicName, setPublicName] = useState("");
  const [city, setCity] = useState("");
  const [vatCode, setVatCode] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState("");

  // OTP state
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [accountStatus, setAccountStatus] = useState<"pending" | "rejected" | null>(null);
  const cooldown = useCooldown();

  const loginValid = emailOk(email);
  const registerValid =
    emailOk(email) &&
    publicName.trim().length > 1 &&
    city.trim().length > 1 &&
    vatCode.trim().length > 4 &&
    address.trim().length > 2;

  const isSubmitDisabled =
    loading || (tab === "login" ? !loginValid : !registerValid);

  const emailError =
    emailTouched && email.trim() !== "" && !emailOk(email)
      ? "Inserisci un indirizzo email valido."
      : undefined;

  function switchTab(next: AuthTab) {
    setTab(next);
    setStep("form");
    setError(null);
    setOtp("");
  }

  async function handleSendCode(e: React.FormEvent) {
    e.preventDefault();
    setEmailTouched(true);
    if (!emailOk(email)) {
      setError("Controlla l'indirizzo email dell'ente.");
      return;
    }
    if (tab === "register" && !registerValid) {
      setError("Compila tutti i campi obbligatori per continuare.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await enteRepository.requestOtp(
        email.trim(),
        tab === "register" ? {} : undefined,
      );
      cooldown.start();
      setOtp("");
      setStep("otp");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Non è stato possibile inviare il codice.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(code: string) {
    if (code.length < 6) return;
    setLoading(true);
    setError(null);
    try {
      const ente =
        tab === "register"
          ? {
              name: publicName.trim(),
              city: city.trim(),
              address: address.trim(),
              vatNumber: vatCode.trim(),
              ...(phone.trim() ? { phone: phone.trim() } : {}),
              ...(website.trim() ? { website: website.trim() } : {}),
            }
          : undefined;
      const session = await enteRepository.verifyOtp(email.trim(), code, ente);
      if (session.user.role !== "ente") {
        throw new Error("Questo account non è un ente.");
      }
      api.setToken(session.token);
      if (session.user.ente?.status === "approved") {
        navigate("/ente");
      } else {
        setAccountStatus(session.user.ente?.status === "rejected" ? "rejected" : "pending");
        setStep("pending");
      }
    } catch (verifyError) {
      setError(
        verifyError instanceof Error
          ? verifyError.message
          : "Non è stato possibile verificare il codice.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-[#f4faf9] p-4 sm:p-8">
      <div className="grid w-full max-w-[960px] overflow-hidden rounded-[28px] bg-white shadow-soft md:grid-cols-[0.95fr_1.05fr]">
        {/* Colonna sinistra: brand e mascotte */}
        <section className="flex flex-col justify-between bg-linear-to-b from-[#cde8f0] via-[#d7eff3] to-[#e4f5f2] p-8 sm:p-10">
          <div>
            <Logo />

            <h1 className="mt-8 font-title text-3xl font-bold leading-tight text-text sm:text-[34px]">
              Area enti e InfoPoint
            </h1>
            <p className="mt-3 max-w-xs text-sm font-semibold leading-relaxed text-text-darker">
              Crea percorsi, stampa i QR per far registrare i visitatori e
              guarda come vengono giocati i tuoi itinerari.
            </p>
          </div>

          <div className="mt-10 flex items-end justify-center md:justify-start">
            <Mascot
              variant="occhiali"
              imgClassName="w-40! sm:w-44!"
              bubbleClassName="text-sm! sm:text-[15px]! whitespace-nowrap px-4! py-2.5! mb-8!"
            >
              Raccontiamo la tua città!
            </Mascot>
          </div>
        </section>

        {/* Colonna destra: switcher Accedi / Registra il tuo ente */}
        <section className="flex flex-col justify-center bg-white p-7 sm:p-10">
          {/* Segmented switcher */}
          <div
            role="tablist"
            aria-label="Modalità di accesso ente"
            className="mb-7 grid grid-cols-2 rounded-full bg-[#f0f5f7] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "login"}
              onClick={() => switchTab("login")}
              className={`rounded-full px-4 py-2.5 text-sm font-extrabold transition-all ${
                tab === "login"
                  ? "bg-secondary text-white shadow-soft"
                  : "text-text hover:text-secondary-darker"
              }`}
            >
              Accedi
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "register"}
              onClick={() => switchTab("register")}
              className={`rounded-full px-4 py-2.5 text-sm font-extrabold transition-all ${
                tab === "register"
                  ? "bg-secondary text-white shadow-soft"
                  : "text-text hover:text-secondary-darker"
              }`}
            >
              Registra il tuo ente
            </button>
          </div>

          {step === "otp" && (
            <div className="flex flex-col items-center gap-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setStep("form");
                  setError(null);
                }}
                className="self-start inline-flex items-center gap-1 text-sm font-bold text-secondary-darker hover:underline"
              >
                <Icon icon="lucide:chevron-left" className="h-4 w-4" />
                Cambia email
              </button>

              <h2 className="font-title text-2xl font-bold text-text">
                Inserisci il codice
              </h2>
              <p className="text-sm font-semibold text-text-darker text-balance">
                Abbiamo inviato un codice a 6 cifre a{" "}
                <strong className="text-text">{email}</strong>.
              </p>

              <div className="py-2">
                <OtpField
                  value={otp}
                  onChange={setOtp}
                  onComplete={handleVerify}
                  disabled={loading}
                />
              </div>

              {error && (
                <p role="alert" className="text-sm font-bold text-red-600">
                  {error}
                </p>
              )}

              <Button
                type="button"
                onClick={() => handleVerify(otp)}
                disabled={otp.length < 6 || loading}
                className="py-3! text-base!"
              >
                {loading
                  ? "Verifica in corso…"
                  : tab === "register"
                    ? "Conferma registrazione"
                    : "Accedi alla dashboard"}
              </Button>

              <button
                type="button"
                onClick={handleSendCode}
                disabled={cooldown.left > 0 || loading}
                className="text-sm font-bold text-secondary-darker disabled:opacity-50"
              >
                {cooldown.left > 0
                  ? `Rinvia il codice tra ${cooldown.left}s`
                  : "Rinvia il codice"}
              </button>
            </div>
          )}

          {step === "pending" && (
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#e1f7e4] text-[#248a4d]">
                <Icon icon="lucide:check-circle-2" className="h-9 w-9" />
              </div>
              <h2 className="font-title text-2xl font-bold text-text">
                Richiesta ricevuta!
              </h2>
              <p className="max-w-sm text-sm font-semibold text-text-darker">
                {accountStatus === "rejected"
                  ? "La richiesta dell'ente non è stata approvata. Contatta il supporto per maggiori informazioni."
                  : <>Stiamo verificando i dati di{" "}
                    <strong className="text-text">
                      {publicName || "il tuo ente"}
                    </strong>
                    . Potrai accedere alla dashboard dopo l&apos;approvazione.</>}
              </p>
              <Button
                type="button"
                onClick={async () => {
                  try {
                    await enteRepository.logout();
                  } catch (logoutError) {
                    api.setToken(null);
                    setError(
                      logoutError instanceof Error
                        ? logoutError.message
                        : "La sessione è stata terminata sul dispositivo.",
                    );
                  }
                  setStep("form");
                }}
                variant="secondary"
                className="mt-2 py-3! text-base!"
              >
                Torna all&apos;accesso
              </Button>
            </div>
          )}

          {step === "form" && tab === "login" && (
            <form onSubmit={handleSendCode} className="flex flex-col gap-5">
              <Input
                variant="plain"
                id="ente-login-email"
                type="email"
                label="Email dell'ente"
                placeholder="infopoint@comune.it"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailTouched(true);
                }}
                error={emailError}
                showError={emailTouched}
              />

              {error && (
                <p role="alert" className="text-xs font-bold text-red-600">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={isSubmitDisabled}
                className="py-3! text-base!"
              >
                {loading ? "Invio…" : "Ricevi il codice via email"}
              </Button>
            </form>
          )}

          {step === "form" && tab === "register" && (
            <form onSubmit={handleSendCode} className="flex flex-col gap-3.5">
              <Input
                variant="plain"
                id="ente-reg-email"
                type="email"
                label="Email dell'ente"
                placeholder="infopoint@comune.it"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailTouched(true);
                }}
                error={emailError}
                showError={emailTouched}
              />

              <Input
                variant="plain"
                id="ente-reg-name"
                type="text"
                label="Nome pubblico"
                placeholder=""
                value={publicName}
                onChange={(e) => setPublicName(e.target.value)}
                helperText="Lo vedranno i giocatori, es. InfoPoint Bari Vecchia"
              />

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <Input
                  variant="plain"
                  id="ente-reg-city"
                  type="text"
                  label="Città"
                  placeholder=""
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
                <Input
                  variant="plain"
                  id="ente-reg-vat"
                  type="text"
                  label="Partita IVA / C.F."
                  placeholder=""
                  value={vatCode}
                  onChange={(e) => setVatCode(e.target.value)}
                />
              </div>

              <Input
                variant="plain"
                id="ente-reg-address"
                type="text"
                label="Indirizzo"
                placeholder=""
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <Input
                  variant="plain"
                  id="ente-reg-phone"
                  type="tel"
                  label="Telefono (facoltativo)"
                  placeholder=""
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <Input
                  variant="plain"
                  id="ente-reg-website"
                  type="url"
                  label="Sito web (facoltativo)"
                  placeholder="https://"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="mt-1 rounded-2xl bg-alert px-4 py-3 text-xs font-bold leading-relaxed text-text">
                Dopo la registrazione verifichiamo i dati: potrai creare
                percorsi appena l&apos;account sarà approvato.
              </div>

              {error && (
                <p role="alert" className="text-xs font-bold text-red-600">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={isSubmitDisabled}
                className="mt-1 py-3! text-base!"
              >
                {loading ? "Invio…" : "Ricevi il codice via email"}
              </Button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
