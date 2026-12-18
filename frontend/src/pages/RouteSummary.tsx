import { useState } from "react";
import { useNavigate } from "react-router";
import FinalSelfieCamera from "../components/ui/FinalSelfieCamera";

const CONFETTI_COLORS = ["#ff8a3d", "#f7c943", "#22b8a5", "#f36f78", "#fff"];
const CONFETTI = Array.from({ length: 30 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  delay: `${-((index * 7) % 26) / 10}s`,
  duration: `${3.4 + (index % 6) * 0.35}s`,
  width: `${7 + (index % 3) * 2}px`,
  height: `${10 + (index % 4) * 2}px`,
  color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
}));

const SUMMARY = {
  routeName: "Tracce di San Nicola",
  duration: "1h 24m",
  points: 640,
  stops: "5",
};

export default function RouteSummary() {
  const navigate = useNavigate();
  const [rating, setRating] = useState(0);
  const [finalPhoto, setFinalPhoto] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  if (isCameraOpen) {
    return (
      <FinalSelfieCamera
        onCapture={(image) => {
          setFinalPhoto(image);
          setIsCameraOpen(false);
        }}
        onClose={() => navigate("/")}
      />
    );
  }

  async function handleShare() {
    const shareData = {
      title: "Percorso completato!",
      text: `Ho completato ${SUMMARY.routeName} su GeoHeritage!`,
      url: window.location.href,
    };

    setActionMessage(null);
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(
          `${shareData.text} ${shareData.url}`
        );
        setActionMessage("Link copiato negli appunti, pronto da condividere!");
        return;
      }

      setActionMessage("La condivisione non è supportata da questo browser.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("Errore durante la condivisione del riepilogo:", error);
      setActionMessage("Non è stato possibile condividere. Riprova.");
    }
  }

  function handleSaveToDiary() {
    navigate("/diario", {
      state: {
        journeySummary: SUMMARY,
        rating,
        finalPhoto,
      },
    });
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#fff0c4] via-[#f8f3d9] to-[#dcf2e6]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {CONFETTI.map((piece, index) => (
          <span
            key={index}
            className="summary-confetti-piece absolute top-0 rounded-[2px]"
            style={{
              left: piece.left,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              width: piece.width,
              height: piece.height,
              backgroundColor: piece.color,
            }}
          />
        ))}
      </div>

      <main className="relative z-10 mx-auto flex min-h-0 w-full max-w-[430px] flex-1 flex-col overflow-y-auto px-5 pt-3 pb-5">
        <header className="relative flex shrink-0 flex-col items-center text-center">
          <button
            type="button"
            onClick={() => navigate("/")}
            aria-label="Torna alla schermata principale"
            className="absolute right-0 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/75 text-text shadow-soft transition-transform active:scale-95"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="h-5 w-5"
            >
              <path d="m18 6-12 12M6 6l12 12" />
            </svg>
          </button>

          <div
            aria-hidden="true"
            className="flex h-24 w-24 items-center justify-center rounded-full bg-[#ffdc73]/70"
          >
            <svg viewBox="0 0 88 88" className="h-[78px] w-[78px]">
              <path
                d="M25 14h38v20c0 17-8 27-19 27S25 51 25 34V14Z"
                fill="#ffc83d"
                stroke="#d88428"
                strokeWidth="4"
              />
              <path
                d="M25 20H13v13c0 10 7 15 16 15M63 20h12v13c0 10-7 15-16 15"
                fill="none"
                stroke="#d88428"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path d="M44 21 48 30l10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1 4-9Z" fill="#fff" />
              <path d="M44 61v9m-13 0h26" stroke="#d88428" strokeWidth="4" strokeLinecap="round" />
              <rect x="30" y="71" width="28" height="9" rx="4" fill="#ff8a3d" />
            </svg>
          </div>

          <h1 className="mt-1 text-[27px] font-extrabold leading-tight text-text">
            Percorso completato!
          </h1>
          <p className="text-sm font-extrabold text-secondary-darker">
            {SUMMARY.routeName}
          </p>
        </header>

        <section
          aria-label="Statistiche del percorso"
          className="mt-4 grid shrink-0 grid-cols-3 gap-2"
        >
          <SummaryStat
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                className="h-5 w-5"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            }
            label="Tempo"
            value={SUMMARY.duration}
            color="text-primary"
          />
          <SummaryStat
            icon={
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                <path
                  d="m12 2.8 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.4l6.3-.9L12 2.8Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  fill="none"
                />
              </svg>
            }
            label="Punti"
            value={String(SUMMARY.points)}
            color="text-primary"
          />
          <SummaryStat
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0V4Z" />
                <path d="M7 6H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4" />
              </svg>
            }
            label="Tappe conquistate"
            value={SUMMARY.stops}
            color="text-secondary"
          />
        </section>

        <button
          type="button"
          onClick={() => setIsCameraOpen(true)}
          aria-label={
            finalPhoto ? "Scatta di nuovo il selfie finale" : "Scatta il selfie finale"
          }
          className="mx-auto mt-5 w-[190px] shrink-0 -rotate-2 rounded-[24px] bg-white p-2.5 pb-3 text-center shadow-[0_8px_20px_rgba(22,56,74,0.18)] transition-transform active:scale-[0.98]"
        >
          <div className="relative flex h-[126px] items-center justify-center overflow-hidden rounded-[17px] bg-[#bfe3eb]">
            {finalPhoto ? (
              <img
                src={finalPhoto}
                alt="Selfie finale del percorso"
                className="h-full w-full object-cover"
              />
            ) : (
              <>
                <svg viewBox="0 0 160 126" className="h-full w-full">
                  <circle cx="80" cy="58" r="34" fill="#f3c29d" />
                  <path
                    d="M45 52c1-21 15-34 35-34s34 13 35 34H45Z"
                    fill="#17384a"
                  />
                  <circle cx="69" cy="67" r="3" fill="#17384a" />
                  <circle cx="91" cy="67" r="3" fill="#17384a" />
                  <path
                    d="M70 78c6 6 14 6 20 0"
                    fill="none"
                    stroke="#17384a"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <path d="M0 94h160v32H0z" fill="#f9e6b8" />
                </svg>
                <span className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-soft">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-4 w-4"
                  >
                    <path d="M4 7h3l2-2h6l2 2h3v12H4z" />
                    <circle cx="12" cy="13" r="3" />
                  </svg>
                </span>
              </>
            )}
          </div>
          <span className="mt-1.5 block text-[10px] font-extrabold text-text">
            {finalPhoto ? "Selfie finale · Tocca per rifare" : "Scatta il selfie finale"}
          </span>
        </button>

        <section
          aria-labelledby="route-rating-title"
          className="mt-4 shrink-0 rounded-[22px] bg-white/80 px-4 py-3 text-center shadow-soft"
        >
          <h2
            id="route-rating-title"
            className="text-sm font-extrabold text-text"
          >
            Ti è piaciuto questo percorso?
          </h2>
          <div
            role="radiogroup"
            aria-label="Valuta il percorso da 1 a 5 stelle"
            className="mt-1.5 flex justify-center gap-2"
          >
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-label={`${value} ${value === 1 ? "stella" : "stelle"}`}
                aria-checked={rating === value}
                onClick={() => setRating(value)}
                className="rounded-lg p-0.5 transition-transform active:scale-90"
              >
                <svg viewBox="0 0 24 24" className="h-8 w-8">
                  <path
                    d="m12 2.8 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.4l6.3-.9L12 2.8Z"
                    fill={rating >= value ? "#f9c835" : "#fff"}
                    stroke={rating >= value ? "#e5aa17" : "#d7d9d4"}
                    strokeWidth="1.5"
                  />
                </svg>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-4 shrink-0 rounded-[24px] bg-white/90 p-3 shadow-soft">
          <p className="mb-2 px-1 text-[10px] font-extrabold tracking-wide text-text/60">
            CLASSIFICA DEL PERCORSO
          </p>
          <button
            type="button"
            onClick={handleSaveToDiary}
            className="w-full rounded-full bg-primary px-5 py-3.5 text-sm font-extrabold text-white shadow-[0_5px_0_#d9691f] transition-transform active:translate-y-0.5 active:shadow-none"
          >
            Salva nel diario
          </button>
          <button
            type="button"
            onClick={() => void handleShare()}
            className="mt-2 w-full rounded-full border-2 border-[#bfe3dc] bg-white px-5 py-3 text-sm font-extrabold text-secondary-darker shadow-[0_4px_0_#bfe3dc] transition-transform active:translate-y-0.5 active:shadow-none"
          >
            Condividi
          </button>
          {actionMessage && (
            <p role="status" className="mt-2 text-center text-xs font-bold text-text/70">
              {actionMessage}
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

interface SummaryStatProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
}

function SummaryStat({ icon, label, value, color }: SummaryStatProps) {
  return (
    <div className="flex min-w-0 flex-col items-center rounded-[20px] bg-white px-2 py-2.5 text-center shadow-soft">
      <span className={color} aria-hidden="true">
        {icon}
      </span>
      <span className="mt-0.5 text-lg font-extrabold leading-tight text-text">
        {value}
      </span>
      <span className="text-[10px] font-semibold text-text/70">{label}</span>
    </div>
  );
}
