import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import clouds from "../../../assets/clouds.svg";
import OtpField from "../../components/auth/OtpField";
import Logo from "../../components/brand/Logo";
import Mascot from "../../components/brand/Mascot";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { auth } from "../../composition";
import { pendingEnte } from "../../core/auth/pendingEnte";
import { ApiError } from "../../data/api/RestApiClient";

const validateNickname = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "Inserisci un nickname per giocare";
  if (trimmed.length < 3) return "Il nickname deve avere almeno 3 caratteri";
  return undefined;
};

const validateEmail = (value: string) => {
  const trimmed = value.trim();
  if (!trimmed) return "Inserisci la tua email";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return "Inserisci un indirizzo email valido";
  }
  return undefined;
};

const Register = () => {
  const navigate = useNavigate();
  const ente = pendingEnte.get();

  const [step, setStep] = useState<"form" | "otp">("form");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [cooldown]);

  if (!ente) {
    return <Navigate to="/" replace />;
  }

  const usernameError = username ? validateNickname(username) : undefined;
  const emailError = email ? validateEmail(email) : undefined;
  const formValid = !validateNickname(username) && !validateEmail(email);

  const sendOtp = async () => {
    const nickname = username.trim();
    const normalizedEmail = email.trim().toLowerCase();
    if (validateNickname(nickname) || validateEmail(normalizedEmail)) return;
    setLoading(true);
    setSubmitError(null);
    setInfo(null);
    try {
      await auth.requestOtp(normalizedEmail, { nickname });
      setOtp("");
      setCooldown(30);
      setStep("otp");
    } catch (e) {
      setSubmitError(
        e instanceof ApiError
          ? e.message
          : "Non riesco a inviare il codice. Controlla la connessione e riprova.",
      );
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (code: string) => {
    setLoading(true);
    setSubmitError(null);
    try {
      await auth.verify(email.trim().toLowerCase(), code, {
        player: { nickname: username.trim(), enteCode: ente.code },
      });
      pendingEnte.clear();
      navigate("/home", { replace: true });
    } catch (e) {
      setSubmitError(
        e instanceof ApiError
          ? e.message
          : "Serve internet per completare la registrazione.",
      );
    } finally {
      setLoading(false);
    }
  };

  const enteInitial = ente.name.trim().charAt(0).toUpperCase() || "E";

  return (
    <main className="flex min-h-dvh flex-col gap-2 p-4">
      <header className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => (step === "otp" ? setStep("form") : navigate(-1))}
          className="cursor-pointer rounded-full bg-white p-2 text-xl transition-all duration-100 active:scale-90"
        >
          <Icon icon="akar-icons:chevron-left" />
        </button>
        <Logo onlyLogo />
      </header>

      <div className="relative">
        <img
          src={clouds}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -z-10 w-full max-w-md object-contain"
        />

        <section>
          <div className="select-none flex items-center gap-4 rounded-3xl border-3 border-[#FFC93C] bg-white p-3 shadow-soft">
            {ente.userImageUrl ? (
              <img
                src={ente.userImageUrl}
                alt={ente.name}
                className="h-14 w-14 shrink-0 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-secondary font-title text-xl font-bold text-white">
                {enteInitial}
              </div>
            )}
            <div className="flex flex-1 flex-col justify-center tracking-tighter">
              Giochi con
              <strong className="truncate text-lg font-extrabold tracking-tight">
                {ente.name}
              </strong>
            </div>
            <span className="flex h-fit items-center gap-1 rounded-xl bg-[#E1F7E4] p-2 font-medium text-green-600">
              <Icon icon="akar-icons:check" /> Verificato
            </span>
          </div>

          {step === "form" ? (
            <>
              <Mascot
                variant="felice"
                bubbleClassName="mr-20 text-balance"
                imgClassName="w-40!"
              >
                Prima di partire, come ti chiami esploratore?
              </Mascot>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendOtp();
                }}
              >
                <Input
                  type="text"
                  label="Il tuo nickname"
                  id="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (submitError) setSubmitError(null);
                  }}
                  placeholder="Esploratore"
                  icon="ic:round-person"
                  color="primary"
                  minLength={3}
                  maxLength={10}
                  error={usernameError}
                />
                <Input
                  type="email"
                  label="La tua email"
                  id="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (submitError) setSubmitError(null);
                  }}
                  placeholder="nome@esempio.it"
                  icon="ic:round-email"
                  color="secondary"
                  error={emailError}
                />
                {submitError && (
                  <p role="alert" className="mt-2 text-center text-sm font-bold text-red-500">
                    {submitError}
                  </p>
                )}
                <Button
                  type="submit"
                  variant="primary"
                  className="mt-4 w-full"
                  disabled={!formValid || loading}
                >
                  {loading ? "Invio codice…" : "Crea il mio profilo"}
                </Button>
              </form>

              <section className="mt-4">
                <span className="flex w-full items-center gap-3 text-sm font-bold text-text-darker before:h-[1.5px] before:flex-1 before:rounded-full before:bg-white/80 before:content-[''] after:h-[1.5px] after:flex-1 after:rounded-full after:bg-white/80 after:content-['']">
                  oppure
                </span>
                {info && (
                  <p className="mt-3 rounded-2xl bg-alert px-3 py-2 text-center text-xs font-bold text-text">
                    {info}
                  </p>
                )}
                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setInfo("Accesso con Google in arrivo: usa email e codice OTP.")}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2"
                  >
                    <Icon icon="akar-icons:google-fill" className="text-xl" />
                    Google
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setInfo("Accesso con Apple in arrivo: usa email e codice OTP.")}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2"
                  >
                    <Icon icon="ant-design:apple-filled" className="text-xl" />
                    Apple
                  </Button>
                </div>
              </section>
            </>
          ) : (
            <div className="mt-4 flex flex-col items-center gap-4 rounded-3xl bg-white p-6 text-center shadow-soft">
              <Mascot imgClassName="w-24" bubbleClassName="text-balance">
                Controlla la posta e inserisci il codice!
              </Mascot>
              <h2 className="font-title text-2xl">Conferma la tua email</h2>
              <p className="text-balance text-sm text-text-darker">
                Abbiamo mandato un codice a 6 cifre a{" "}
                <b className="text-text">{email.trim()}</b>.
              </p>
              <OtpField
                value={otp}
                onChange={setOtp}
                onComplete={(c) => void verifyOtp(c)}
                disabled={loading}
              />
              {submitError && (
                <p role="alert" className="text-sm font-bold text-red-500">
                  {submitError}
                </p>
              )}
              <Button
                type="button"
                disabled={otp.length < 6 || loading}
                onClick={() => void verifyOtp(otp)}
              >
                {loading ? "Verifica…" : "Conferma e inizia"}
              </Button>
              <button
                type="button"
                disabled={cooldown > 0 || loading}
                onClick={() => void sendOtp()}
                className="font-title font-semibold text-secondary-darker disabled:opacity-50"
              >
                {cooldown > 0 ? `Rinvia il codice tra ${cooldown}s` : "Rinvia il codice"}
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
};

export default Register;
