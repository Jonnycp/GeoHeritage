import { useEffect, useRef, useState } from "react";

export interface StoryCardProps {
  stepNumber: number;
  categoryLabel?: string; // default: "LA STORIA"
  title: string;
  description: string;
  funFact?: string;
  audioUrl?: string;
  audioDuration?: string; // es. "0:45"
  onReachEnd?: () => void;
}

export default function StoryCard({
  stepNumber,
  categoryLabel = "LA STORIA",
  title,
  description,
  funFact,
  audioUrl,
  audioDuration,
  onReachEnd,
}: StoryCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const onReachEndRef = useRef(onReachEnd);
  onReachEndRef.current = onReachEnd;

  // Sblocca quando la fine del contenuto entra nella vista della card
  useEffect(() => {
    const root = scrollRef.current;
    const sentinel = endRef.current;
    if (!root || !sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          onReachEndRef.current?.();
          observer.disconnect();
        }
      },
      { root, threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [description]);

  // Ferma l'audio se l'utente cambia schermata
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      audio?.pause();
    };
  }, []);

  function toggleAudio() {
    const audio = audioRef.current;
    if (!audio || !audioUrl) {
      // Fallback temporaneo finché non hai i file mp3 dal DB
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

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Badge arancione sopra la card (es. TAPPA 3 · LA STORIA) */}
      <div className="mb-2.5 flex">
        <span className="inline-flex items-center rounded-full border-2 border-white bg-primary px-3.5 py-1 text-xs font-extrabold tracking-wide text-white uppercase shadow-soft">
          TAPPA {stepNumber} · {categoryLabel}
        </span>
      </div>

      {/* Card bianca scrollabile internamente */}
      <article
        ref={scrollRef}
        className="flex-1 overflow-y-auto rounded-[28px] bg-white p-5 shadow-soft"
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

        {/* Pillola audio offline (mostrata se c'è audioUrl o durata dal DB) */}
        {(audioUrl || audioDuration) && (
          <div className="mt-4">
            {audioUrl && (
              <audio
                ref={audioRef}
                src={audioUrl}
                onEnded={() => setIsPlaying(false)}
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
              <span>
                {isPlaying ? "In riproduzione" : "Ascolta la storia"}
                {audioDuration ? ` · ${audioDuration}` : ""}
              </span>
            </button>
          </div>
        )}

        {/* Sentinella invisibile a fine card per sbloccare gabbiano e bottone */}
        <div ref={endRef} className="h-2 w-full" />
      </article>
    </div>
  );
}