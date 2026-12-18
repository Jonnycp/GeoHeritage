import { useMemo, useState } from "react";
import BottomNavBar from "../components/ui/BottomNavBar";
import DiaryEntryCard, {
  DiaryPhotoPreview,
  type DiaryEntryItem,
  type DiaryPhotoItem,
} from "../components/ui/DiaryEntryCard";

export interface DiaryPageProps {
  initialEntries?: DiaryEntryItem[];
  totalPhotosCount?: number; // opzionale se dal DB arrivano paginate (es. 21 foto totali)
  onTogglePhotoFavorite?: (
    entryId: string | number,
    photoId: string | number,
    nextValue: boolean
  ) => void;
}

const MOCK_ENTRIES: DiaryEntryItem[] = [
  {
    id: "tracce-san-nicola",
    routeTitle: "Tracce di San Nicola",
    dateLabel: "28 novembre",
    status: "completed",
    completedStages: 5,
    totalStages: 5,
    durationLabel: "1h 24m",
    pointsEarned: 640,
    photos: [
      {
        id: "sn-1",
        caption: "Selfie finale",
        stageName: "Basilica di San Nicola",
        isSelfie: true,
        isFavorite: true,
        fallbackTone: "sky",
      },
      {
        id: "sn-2",
        stageName: "Arco Basso",
        isSelfie: false,
        isFavorite: false,
        fallbackTone: "peach",
      },
      {
        id: "sn-3",
        stageName: "Piazza Mercantile",
        isSelfie: false,
        isFavorite: true,
        fallbackTone: "lavender",
      },
    ],
  },
  {
    id: "bari-a-tavola",
    routeTitle: "Bari a tavola",
    dateLabel: "2 dicembre",
    status: "in_progress",
    completedStages: 3,
    totalStages: 6,
    photos: [
      {
        id: "bt-1",
        stageName: "Panificio Fiore",
        isSelfie: false,
        isFavorite: false,
        fallbackTone: "mint",
      },
      {
        id: "bt-2",
        caption: "Selfie goloso",
        stageName: "Via delle Orecchiette",
        isSelfie: true,
        isFavorite: true,
        fallbackTone: "peach",
      },
      {
        id: "bt-3",
        stageName: "Molo San Nicola",
        isSelfie: false,
        isFavorite: false,
        fallbackTone: "lavender",
      },
    ],
  },
];

type DiaryFilterTab = "all" | "selfie" | "favorites";

export default function Diary({
  initialEntries = MOCK_ENTRIES,
  totalPhotosCount = 21,
  onTogglePhotoFavorite,
}: DiaryPageProps) {
  const [entries, setEntries] = useState<DiaryEntryItem[]>(initialEntries);
  const [activeFilter, setActiveFilter] = useState<DiaryFilterTab>("all");
  const [selectedPhotoState, setSelectedPhotoState] = useState<{
    entryId: string | number;
    routeTitle: string;
    dateLabel: string;
    photo: DiaryPhotoItem;
  } | null>(null);

  const visibleEntries = useMemo(() => {
    if (activeFilter === "all") {
      return entries.map((entry) => ({ entry, filteredPhotos: undefined }));
    }

    return entries
      .map((entry) => {
        const filteredPhotos = entry.photos.filter((photo) =>
          activeFilter === "selfie" ? Boolean(photo.isSelfie) : Boolean(photo.isFavorite)
        );
        return { entry, filteredPhotos };
      })
      .filter((item) => item.filteredPhotos.length > 0);
  }, [entries, activeFilter]);

  function handleToggleFavorite(
    entryId: string | number,
    photoId: string | number
  ) {
    let nextValue = false;

    setEntries((prev) =>
      prev.map((entry) => {
        if (entry.id !== entryId) return entry;
        return {
          ...entry,
          photos: entry.photos.map((photo) => {
            if (photo.id !== photoId) return photo;
            nextValue = !photo.isFavorite;
            return { ...photo, isFavorite: nextValue };
          }),
        };
      })
    );

    setSelectedPhotoState((curr) =>
      curr && curr.entryId === entryId && curr.photo.id === photoId
        ? { ...curr, photo: { ...curr.photo, isFavorite: nextValue } }
        : curr
    );

    onTogglePhotoFavorite?.(entryId, photoId, nextValue);
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#d8f1ee] via-[#e2f4f2] to-[#d5edf4]">
      {/* 1. HEADER: TITOLO + PILLOLA CONTEGGIO FOTO + FILTRI */}
      <header className="shrink-0 px-4 pt-10 pb-3">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-text">
            Il mio diario
          </h1>

          <div className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-extrabold text-text shadow-soft">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 text-primary"
            >
              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
              <circle cx="12" cy="13" r="3" />
            </svg>
            <span className="tabular-nums">{totalPhotosCount} foto</span>
          </div>
        </div>

        {/* Pillole filtro: Tutti / Selfie / Preferiti */}
        <div className="mt-3.5 flex items-center gap-2.5">
          {(
            [
              { id: "all", label: "Tutti" },
              { id: "selfie", label: "Selfie" },
              { id: "favorites", label: "Preferiti" },
            ] as const
          ).map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`cursor-pointer rounded-full px-4 py-2 text-sm font-extrabold transition-all active:scale-95 ${
                  isActive
                    ? "bg-text text-white shadow-soft"
                    : "bg-white text-text shadow-soft"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* 2. LISTA CARD DEL DIARIO SCROLLABILE */}
      <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-1 pb-28">
        {visibleEntries.length > 0 ? (
          visibleEntries.map(({ entry, filteredPhotos }) => (
            <DiaryEntryCard
              key={entry.id}
              entry={entry}
              photosOverride={filteredPhotos}
              onSelectPhoto={(photo, parentEntry) =>
                setSelectedPhotoState({
                  entryId: parentEntry.id,
                  routeTitle: parentEntry.routeTitle,
                  dateLabel: parentEntry.dateLabel,
                  photo,
                })
              }
            />
          ))
        ) : (
          <div className="mt-4 rounded-[28px] bg-white/85 px-6 py-10 text-center text-sm font-semibold text-text/60 shadow-soft">
            {activeFilter === "favorites"
              ? "Nessuna foto nei preferiti! Tocca una foto per aggiungerla col cuoricino."
              : "Nessun selfie salvato finora."}
          </div>
        )}
      </main>

      {/* 3. BOTTOM NAV BAR FISSA IN BASSO */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-5">
        <div className="pointer-events-auto">
          <BottomNavBar activeTab="diary" />
        </div>
      </div>

      {/* 4. LIGHTBOX ANTEPRIMA FOTO CON TOGGLE PREFERITI */}
      {selectedPhotoState && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedPhotoState(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 px-5 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[28px] bg-white p-4 shadow-2xl"
          >
            <div className="aspect-square w-full overflow-hidden rounded-2xl">
              <DiaryPhotoPreview photo={selectedPhotoState.photo} />
            </div>

            <div className="mt-3.5 px-1">
              <p className="text-xs font-extrabold tracking-wide text-secondary-darker uppercase">
                {selectedPhotoState.routeTitle} · {selectedPhotoState.dateLabel}
              </p>
              <h2 className="mt-0.5 text-lg font-extrabold text-text">
                {selectedPhotoState.photo.caption ??
                  selectedPhotoState.photo.stageName ??
                  "Ricordo di viaggio"}
              </h2>
            </div>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                onClick={() =>
                  handleToggleFavorite(
                    selectedPhotoState.entryId,
                    selectedPhotoState.photo.id
                  )
                }
                className={`flex-1 cursor-pointer rounded-full py-3 text-sm font-bold transition-transform active:scale-95 ${
                  selectedPhotoState.photo.isFavorite
                    ? "bg-[#feeceb] text-[#e85d75]"
                    : "bg-slate-100 text-text"
                }`}
              >
                {selectedPhotoState.photo.isFavorite
                  ? "Nei preferiti ♥"
                  : "Aggiungi ♥"}
              </button>

              <button
                type="button"
                onClick={() => setSelectedPhotoState(null)}
                className="flex-1 cursor-pointer rounded-full bg-primary py-3 text-sm font-bold text-white shadow-soft active:scale-95"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}