export type DiaryPhotoTone = "sky" | "peach" | "mint" | "lavender";

export interface DiaryPhotoItem {
  id: string | number;
  imageUrl?: string; // foto reale scattata dall'utente (DB / IndexedDB offline)
  caption?: string; // es. "Selfie finale"
  stageName?: string; // es. "Basilica di San Nicola"
  isSelfie?: boolean;
  isFavorite?: boolean;
  fallbackTone?: DiaryPhotoTone;
}

export interface DiaryEntryItem {
  id: string | number;
  routeTitle: string;
  dateLabel: string; // es. "28 novembre"
  status: "completed" | "in_progress";
  completedStages: number;
  totalStages: number;
  durationLabel?: string; // es. "1h 24m"
  pointsEarned?: number; // es. 640
  photos: DiaryPhotoItem[];
}

interface DiaryEntryCardProps {
  entry: DiaryEntryItem;
  photosOverride?: DiaryPhotoItem[]; // usato dai filtri "Selfie" / "Preferiti"
  onSelectPhoto?: (photo: DiaryPhotoItem, entry: DiaryEntryItem) => void;
}

const FALLBACK_TONES: Record<
  DiaryPhotoTone,
  { sky: string; grass: string; main: string; side: string; small: string }
> = {
  sky: {
    sky: "#8dd3ea",
    grass: "#d8f0d8",
    main: "#f3e0b8",
    side: "#dfca9f",
    small: "#e9aa82",
  },
  peach: {
    sky: "#fed6a1",
    grass: "#e0f1d5",
    main: "#e9967a",
    side: "#d67e63",
    small: "#f5e3be",
  },
  mint: {
    sky: "#c9ebd0",
    grass: "#bce4be",
    main: "#c6dcee",
    side: "#aec8df",
    small: "#ebb58f",
  },
  lavender: {
    sky: "#c6e5ef",
    grass: "#d9f0d8",
    main: "#d5c2f0",
    side: "#bfa7e0",
    small: "#e9a59c",
  },
};

export function DiaryPhotoPreview({
  photo,
  className = "",
}: {
  photo: DiaryPhotoItem;
  className?: string;
}) {
  if (photo.imageUrl) {
    return (
      <img
        src={photo.imageUrl}
        alt={photo.caption ?? photo.stageName ?? "Foto del diario"}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  const tone = FALLBACK_TONES[photo.fallbackTone ?? "sky"];

  return (
    <svg
      viewBox="0 0 120 100"
      preserveAspectRatio="xMidYMid slice"
      className={`h-full w-full ${className}`}
    >
      <rect width="120" height="100" fill={tone.sky} />
      <circle cx="96" cy="24" r="10" fill="#f9c835" />
      <rect x="0" y="76" width="120" height="24" fill={tone.grass} />
      {/* Edificio principale isometrico */}
      <rect x="42" y="48" width="54" height="36" rx="2" fill={tone.main} />
      <polygon points="96,48 106,42 106,78 96,84" fill={tone.side} />
      <polygon
        points="42,48 52,42 106,42 96,48"
        fill="#ffffff"
        fillOpacity="0.35"
      />
      {/* Casetta in primo piano */}
      <rect x="18" y="62" width="26" height="24" rx="2" fill={tone.small} />
      <polygon
        points="18,62 24,57 48,57 44,62"
        fill="#ffffff"
        fillOpacity="0.3"
      />
      <rect
        x="24"
        y="69"
        width="5"
        height="6"
        rx="1"
        fill="#5e4c3b"
        fillOpacity="0.35"
      />
      <rect
        x="33"
        y="69"
        width="5"
        height="6"
        rx="1"
        fill="#5e4c3b"
        fillOpacity="0.35"
      />
    </svg>
  );
}

export default function DiaryEntryCard({
  entry,
  photosOverride,
  onSelectPhoto,
}: DiaryEntryCardProps) {
  const photos = photosOverride ?? entry.photos;
  const isCompleted = entry.status === "completed";
  const usePolaroidCollage =
    !photosOverride && isCompleted && photos.length >= 2;

  return (
    <article className="rounded-[28px] bg-white p-4 shadow-soft">
      {/* Header card: titolo percorso + data + badge stato */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-extrabold leading-tight text-text">
            {entry.routeTitle}
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-text/55">
            {entry.dateLabel}
          </p>
        </div>

        {isCompleted ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary/15 px-3 py-1 text-xs font-extrabold text-secondary-darker">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Completato</span>
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center rounded-full bg-primary/15 px-3 py-1 text-xs font-extrabold text-primary">
            In corso · {entry.completedStages}/{entry.totalStages}
          </span>
        )}
      </div>

      {/* Griglia / Collage foto */}
      {usePolaroidCollage ? (
        <div className="mt-4 grid grid-cols-12 items-center gap-3 px-0.5">
          {/* Polaroid principale a sinistra (Selfie finale) */}
          <button
            type="button"
            onClick={() => onSelectPhoto?.(photos[0], entry)}
            className="relative col-span-7 -rotate-2 cursor-pointer rounded-2xl bg-white p-2 pb-3 text-center shadow-[0_8px_20px_rgba(15,23,42,0.1)] transition-transform active:scale-95"
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-xl">
              <DiaryPhotoPreview photo={photos[0]} />
              {photos[0].isFavorite && (
                <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#e85d75] shadow-xs">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-3.5 w-3.5"
                  >
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                </span>
              )}
            </div>
            {photos[0].caption && (
              <p className="mt-2 truncate text-xs font-extrabold text-text">
                {photos[0].caption}
              </p>
            )}
          </button>

          {/* Due mini Polaroid impilate a destra */}
          <div className="col-span-5 flex flex-col gap-3">
            {photos.slice(1, 3).map((photo, idx) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => onSelectPhoto?.(photo, entry)}
                className={`relative cursor-pointer rounded-2xl bg-white p-1.5 shadow-[0_6px_16px_rgba(15,23,42,0.1)] transition-transform active:scale-95 ${
                  idx === 0 ? "-rotate-2" : "rotate-2"
                }`}
              >
                <div className="relative aspect-[5/4] w-full overflow-hidden rounded-xl">
                  <DiaryPhotoPreview photo={photo} />
                  {photo.isFavorite && (
                    <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-[#e85d75] shadow-xs">
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-3 w-3"
                      >
                        <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                      </svg>
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Striscia orizzontale a 3 foto (per percorsi in corso o viste filtrate) */
        <div className="mt-3.5 grid grid-cols-3 gap-2.5">
          {photos.slice(0, 6).map((photo) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => onSelectPhoto?.(photo, entry)}
              className="relative aspect-square w-full cursor-pointer overflow-hidden rounded-2xl shadow-xs transition-transform active:scale-95"
            >
              <DiaryPhotoPreview photo={photo} />

              {photo.isFavorite && (
                <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-[#e85d75] shadow-xs">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-3 w-3"
                  >
                    <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                  </svg>
                </span>
              )}

              {photo.caption && (
                <span className="absolute inset-x-1 bottom-1 truncate rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-extrabold text-text">
                  {photo.caption}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Pillole riepilogo in basso (tappe, durata, punti) per i percorsi completati */}
      {isCompleted && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/15 px-3 py-1.5 text-xs font-extrabold text-text">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5 text-secondary-darker"
            >
              <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span>{entry.totalStages} tappe</span>
          </span>

          {entry.durationLabel && (
            <span className="inline-flex items-center rounded-full bg-primary/12 px-3 py-1.5 text-xs font-extrabold text-text">
              {entry.durationLabel}
            </span>
          )}

          {typeof entry.pointsEarned === "number" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fef4d6] px-3 py-1.5 text-xs font-extrabold tabular-nums text-text">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-3.5 w-3.5 text-[#eab308]"
              >
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              <span>{entry.pointsEarned} pt</span>
            </span>
          )}
        </div>
      )}
    </article>
  );
}