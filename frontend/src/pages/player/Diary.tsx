import { useEffect, useMemo, useState } from "react";
import { Icon } from "@iconify/react";
import type { DiaryEntry } from "@geoheritage/types";
import Modal from "../../components/layout/Modal";
import DiaryEntryCard from "../../components/social/DiaryEntryCard";
import DiaryPhotoCard, { type DiaryPhoto } from "../../components/social/DiaryPhotoCard";
import Button from "../../components/ui/Button";
import Pills from "../../components/ui/Pills";
import Spinner from "../../components/ui/Spinner";
import { localMedia, socialRepository } from "../../composition";
import { useAsync } from "../../hooks/useStores";
import { formatDiaryDate } from "../../utils/formatters";

export default function Diary() {
  const diaryQuery = useAsync(() => socialRepository.diary(), []);
  const photosQuery = useAsync(() => localMedia.all(), []);
  const [activeFilter, setActiveFilter] = useState<"all" | "selfie" | "favorites">("all");
  const [selectedPhotoState, setSelectedPhotoState] = useState<{
    entryId: string;
    routeTitle: string;
    dateLabel: string;
    photo: DiaryPhoto;
  } | null>(null);

  const objectUrls = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of photosQuery.data ?? []) {
      map.set(p.id, URL.createObjectURL(p.blob));
    }
    return map;
  }, [photosQuery.data]);

  useEffect(() => {
    return () => {
      for (const url of objectUrls.values()) URL.revokeObjectURL(url);
    };
  }, [objectUrls]);

  const entries = useMemo<DiaryEntry[]>(() => {
    const base = diaryQuery.data?.data ?? [];
    const localPhotos = photosQuery.data ?? [];
    return base.map((entry) => {
      const photos = localPhotos
        .filter((p) => p.runId === entry.runId)
        .map((p) => ({
          id: p.id,
          url: objectUrls.get(p.id) ?? "",
          ...(p.caption ? { caption: p.caption } : {}),
          favorite: p.favorite,
          selfie: p.selfie,
        }));
      return { ...entry, photos };
    });
  }, [diaryQuery.data, photosQuery.data, objectUrls]);

  const totalPhotosCount = entries.reduce((sum, entry) => sum + entry.photos.length, 0);

  const visibleEntries = useMemo(() => {
    if (activeFilter === "all") {
      return entries.map((entry) => ({ entry, filteredPhotos: entry.photos }));
    }
    return entries
      .map((entry) => ({
        entry,
        filteredPhotos: entry.photos.filter((photo) =>
          activeFilter === "selfie" ? Boolean(photo.selfie) : Boolean(photo.favorite),
        ),
      }))
      .filter((item) => item.filteredPhotos.length > 0);
  }, [entries, activeFilter]);

  async function handleToggleFavorite(entryId: string, photoId: string) {
    await localMedia.toggleFavorite(photoId);
    photosQuery.reload();
    setSelectedPhotoState((curr) =>
      curr && curr.entryId === entryId && curr.photo.id === photoId
        ? { ...curr, photo: { ...curr.photo, favorite: !curr.photo.favorite } }
        : curr,
    );
  }

  return (
    <div className="relative flex h-dvh w-full flex-col bg-bg">
      <header className="shrink-0 px-4 pt-10 pb-3">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-text">
            Il mio diario
          </h1>

          <Pills
            variant="route"
            selected={null}
            onSelect={() => {}}
            options={[
              {
                id: "photos-count",
                label: `${totalPhotosCount} foto`,
                icon: <Icon icon="lucide:camera" className="h-4 w-4 stroke-[2.2] text-primary" />,
              },
            ]}
          />
        </div>

        <Pills
          className="mt-3.5 ml-0! px-0! pb-0"
          selected={activeFilter}
          variant="default"
          onSelect={(id) => setActiveFilter(id as "all" | "selfie" | "favorites")}
          options={[
            { id: "all", label: "Tutti" },
            { id: "selfie", label: "Selfie" },
            { id: "favorites", label: "Preferiti" },
          ]}
        />
      </header>

      <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-1 pb-28">
        {diaryQuery.loading && entries.length === 0 ? (
          <Spinner label="Carico il tuo diario…" />
        ) : visibleEntries.length > 0 ? (
          visibleEntries.map(({ entry, filteredPhotos }) => (
            <DiaryEntryCard
              key={entry.runId}
              entry={{ ...entry, photos: filteredPhotos }}
              onToggleFavorite={(entryId, photoId) => void handleToggleFavorite(entryId, photoId)}
              onSelectPhoto={(parentEntry, photo) =>
                setSelectedPhotoState({
                  entryId: parentEntry.runId,
                  routeTitle: parentEntry.routeTitle,
                  dateLabel: formatDiaryDate(parentEntry.date),
                  photo,
                })
              }
            />
          ))
        ) : (
          <div className="mt-4 rounded-[28px] bg-white/85 px-6 py-10 text-center text-sm font-semibold text-text/60 shadow-soft">
            {activeFilter === "favorites"
              ? "Nessuna foto nei preferiti! Tocca una foto per aggiungerla col cuoricino."
              : activeFilter === "selfie"
                ? "Nessun selfie salvato finora."
                : "Ancora nessuna avventura nel diario. Inizia un percorso!"}
          </div>
        )}
      </main>

      <Modal open={Boolean(selectedPhotoState)} onClose={() => setSelectedPhotoState(null)}>
        {selectedPhotoState && (
          <div>
            <DiaryPhotoCard photo={selectedPhotoState.photo} className="w-full rounded-2xl" />

            <div className="mt-3.5 px-1">
              <p className="text-xs font-extrabold tracking-wide text-secondary-darker uppercase">
                {selectedPhotoState.routeTitle} - {selectedPhotoState.dateLabel}
              </p>
              <h2 className="mt-0.5 text-lg font-extrabold text-text">
                {selectedPhotoState.photo.caption ?? "Ricordo di viaggio"}
              </h2>
            </div>

            <div className="mt-4 flex gap-2.5">
              <Button
                type="button"
                onClick={() =>
                  void handleToggleFavorite(
                    selectedPhotoState.entryId,
                    selectedPhotoState.photo.id,
                  )
                }
                className={`flex-1 cursor-pointer rounded-full py-3 text-sm font-bold shadow-soft transition-transform active:scale-95 ${
                  selectedPhotoState.photo.favorite
                    ? "bg-[#feeceb]! text-[#e85d75]!"
                    : "bg-slate-100! text-text!"
                }`}
              >
                {selectedPhotoState.photo.favorite ? "Nei preferiti ♥" : "Aggiungi ♥"}
              </Button>

              <Button
                type="button"
                variant="primary"
                onClick={() => setSelectedPhotoState(null)}
                className="flex-1 cursor-pointer rounded-full py-3 text-sm font-bold text-white shadow-soft active:scale-95"
              >
                Chiudi
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
