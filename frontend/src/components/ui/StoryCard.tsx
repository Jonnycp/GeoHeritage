import { useEffect, useRef, useState } from "react";

export interface StoryCardProps {
  stepNumber: number;
  categoryLabel?: string;
  title: string;
  description: string;
  funFact?: string;
  audioUrl?: string;
  audioDurationSeconds?: number;
  onReachEnd?: () => void;
}

function formatTime(totalSeconds: number) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function StoryCard({
  stepNumber,
  categoryLabel = "LA STORIA",
  title,
  description,
  funFact,
  audioUrl,
  audioDurationSeconds,
  onReachEnd,
}: StoryCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [totalSeconds, setTotalSeconds] = useState(audioDurationSeconds ?? 0);
  const [remainingSeconds, setRemainingSeconds] = useState(
    audioDurationSeconds ?? 0
  );

  const scrollRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const unlockedRef = useRef(false);
  const onReachEndRef = useRef(onReachEnd);
  onReachEndRef.current = onReachEnd;

  function checkIfAtBottom() {
    const el = scrollRef.current;
    if (!el || unlockedRef.current) return;

    // Scatta quando mancano al massimo 16px alla fine del box scrollabile
    const isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 16;
    if (isAtBottom) {
      unlockedRef.current = true;
      onReachEndRef.current?.();
    }
  }

  // Reset del timer se cambia tappa / traccia audio
  useEffect(() => {
    const initial = audioDurationSeconds ?? 0;
    setTotalSeconds(initial);
    setRemainingSeconds(initial);
    setIsPlaying(false);
  }, [audioDurationSeconds, audioUrl]);

  // Countdown simulato quando non c'è ancora un vero file audio dal DB
  useEffect(() => {
    if (!isPlaying || audioUrl) return;

    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPlaying, audioUrl]);

  // Quando il countdown simulato arriva a 0, ferma e riporta alla durata iniziale
  useEffect(() => {
    if (!audioUrl && isPlaying && remainingSeconds === 0) {
      setIsPlaying(false);
      setRemainingSeconds(totalSeconds);
    }
  }, [audioUrl, isPlaying, remainingSeconds, totalSeconds]);

  // Al cambio storia riporta lo scroll in cima e sblocca subito SOLO se non c'è nulla da scrollare
  useEffect(() => {
    unlockedRef.current = false;
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }

    let frame2 = 0;
    const frame1 = requestAnimationFrame(() => {
      frame2 = requestAnimationFrame(() => {
        checkIfAtBottom();
      });
    });

    return () => {
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(frame2);
    };
  }, [description, funFact, audioUrl, audioDurationSeconds]);

  // Ferma l'audio se l'utente lascia la schermata
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
    };
  }, []);

  function toggleAudio() {
    const audio = audioRef.current;
    if (!audio || !audioUrl) {
      setIsPlaying((prev) => !prev);
      return;
    }

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio.play().catch(() => setIsPlaying(false));
      setIsPlaying(true);
    }
  }

  const hasAudio = Boolean(audioUrl) || totalSeconds > 0;

  return (
    <div className="flex max-h-full min-h-0 flex-col">
      {/* Badge arancione sopra la card */}
      <div className="mb-2.5 flex shrink-0">
        <span className="inline-flex items-center rounded-full border-2 border-white bg-primary px-3.5 py-1 text-xs font-extrabold tracking-wide text-white uppercase shadow-soft">
          TAPPA {stepNumber} · {categoryLabel}
        </span>
      </div>

      {/* Card bianca compatta con controllo scroll */}
      <article
        ref={scrollRef}
        onScroll={checkIfAtBottom}
        className="overflow-y-auto rounded-[28px] bg-white p-5 pb-6 shadow-soft"
      >
        <h1 className="text-2xl font-extrabold leading-tight text-text">
          {title}
        </h1>

        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-text/75">
          {description}
        </p>

        {/* Box curiosità "Lo sapevi?" (opzionale dal DB) */}
        {funFact && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl bg-[#fef3d6] p-3.5 text-sm leading-snug text-text/90">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="mt-0.5 h-5 w-5 shrink-0 text-[#c96a21]"
            >
              <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
              <path d="M9 18h6" />
              <path d="M10 22h4" />
            </svg>
            <p>{funFact}</p>
          </div>
        )}

        {/* Pillola audio offline con countdown */}
        {hasAudio && (
          <div className="mt-4">
            {audioUrl && (
              <audio
                ref={audioRef}
                src={audioUrl}
                onLoadedMetadata={(e) => {
                  const duration = Math.ceil(e.currentTarget.duration);
                  if (Number.isFinite(duration) && duration > 0) {
                    setTotalSeconds(duration);
                    setRemainingSeconds(duration);
                  }
                }}
                onTimeUpdate={(e) => {
                  const { duration, currentTime } = e.currentTarget;
                  if (Number.isFinite(duration)) {
                    setRemainingSeconds(
                      Math.max(0, Math.ceil(duration - currentTime))
                    );
                  }
                }}
                onEnded={() => {
                  setIsPlaying(false);
                  setRemainingSeconds(totalSeconds);
                }}
              />
            )}

            <button
              type="button"
              onClick={toggleAudio}
              className="inline-flex items-center gap-2 rounded-full bg-[#e2f5f2] px-4 py-2.5 text-sm font-bold text-secondary-darker transition-transform active:scale-95"
            >
              {isPlaying ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4 shrink-0"
                >
                  <rect x="6" y="4" width="4" height="16" rx="1" />
                  <rect x="14" y="4" width="4" height="16" rx="1" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 shrink-0"
                >
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              )}
              <span className="tabular-nums">
                {isPlaying ? "In riproduzione" : "Ascolta la storia"} ·{" "}
                {formatTime(remainingSeconds)}
              </span>
            </button>
          </div>
        )}
      </article>
    </div>
  );
}