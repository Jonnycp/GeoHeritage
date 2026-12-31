import { Icon } from "@iconify/react";
import type { DiaryEntry } from "@geoheritage/types";
import DiaryPhotoCard from "./DiaryPhotoCard";
import { formatDiaryDate, formatDuration } from "../../utils/formatters";

type DiaryPhoto = DiaryEntry["photos"][number];

interface DiaryEntryCardProps {
  entry: DiaryEntry;
  onToggleFavorite: (entryId: string, photoId: string) => void;
  onSelectPhoto: (entry: DiaryEntry, photo: DiaryPhoto) => void;
}

export default function DiaryEntryCard({
  entry,
  onToggleFavorite,
  onSelectPhoto,
}: DiaryEntryCardProps) {
  const isCompleted = entry.status === "completed";
  const formattedDuration = formatDuration(entry.durationSeconds);

  return (
    <article className="rounded-[26px] border border-[#dceee9] bg-[#f4faf8] p-4 shadow-xs">
      {/* Header percorso */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="truncate text-[17px] font-extrabold text-text">
            {entry.routeTitle}
          </h2>
          <p className="mt-0.5 text-xs font-semibold text-text/60">
            {formatDiaryDate(entry.date)} ·{" "}
            {isCompleted ? "Completato" : "In corso"}
          </p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
            isCompleted
              ? "bg-[#e1f5ed] text-[#1c7c54]"
              : "bg-[#fef3d6] text-[#9b6b10]"
          }`}
        >
          <Icon
            icon={isCompleted ? "lucide:check-circle-2" : "lucide:clock"}
            className="h-3.5 w-3.5 stroke-[2.4]"
          />
          <span className="tabular-nums">
            {entry.stopsDone}/{entry.stopsTotal}
          </span>
        </span>
      </div>

      {/* Statistiche (durata e punti) */}
      {(formattedDuration || entry.points > 0) && (
        <div className="mt-2.5 flex items-center gap-3 text-xs font-bold text-text/65">
          {formattedDuration && (
            <span className="inline-flex items-center gap-1">
              <Icon icon="lucide:clock" className="h-3.5 w-3.5 stroke-[2.2]" />
              {formattedDuration}
            </span>
          )}

          {entry.points > 0 && (
            <span className="inline-flex items-center gap-1 text-primary-darker">
              <Icon
                icon="lucide:sparkles"
                className="h-3.5 w-3.5 stroke-[2.2]"
              />
              +{entry.points} pt
            </span>
          )}
        </div>
      )}

      {/* Griglia foto */}
      <div className="mt-3.5 grid grid-cols-3 gap-2.5">
        {entry.photos.map((photo) => (
          <DiaryPhotoCard
            key={photo.id}
            photo={photo}
            onSelect={() => onSelectPhoto(entry, photo)}
            onToggleFavorite={() => onToggleFavorite(entry.runId, photo.id)}
          />
        ))}
      </div>
    </article>
  );
}
