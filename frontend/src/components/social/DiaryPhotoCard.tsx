import { useState } from "react";
import { Icon } from "@iconify/react";
import type { DiaryEntry } from "@geoheritage/types";

export type DiaryPhoto = DiaryEntry["photos"][number];

interface DiaryPhotoCardProps {
  photo: DiaryPhoto;
  onSelect?: () => void;
  onToggleFavorite?: () => void;
  className?: string;
}

export default function DiaryPhotoCard({
  photo,
  onSelect,
  onToggleFavorite,
  className = "rounded-2xl",
}: DiaryPhotoCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const imageContent =
    photo.url && !imgFailed ? (
      <img
        src={photo.url}
        alt={photo.caption ?? "Ricordo di viaggio"}
        loading="lazy"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover"
      />
    ) : (
      <div className="flex h-full w-full flex-col items-center justify-center bg-[#e3f3ef] text-secondary-darker">
        <Icon
          icon={photo.isSelfie ? "lucide:smile" : "lucide:image"}
          className="h-7 w-7 opacity-70"
        />
      </div>
    );

  return (
    <div
      className={`group relative aspect-square overflow-hidden bg-slate-100 ${className}`}
    >
      {onSelect ? (
        <button
          type="button"
          onClick={onSelect}
          aria-label={photo.caption ?? "Apri foto"}
          className="h-full w-full cursor-pointer text-left transition-transform active:scale-95"
        >
          {imageContent}
        </button>
      ) : (
        imageContent
      )}

      {onToggleFavorite && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite();
          }}
          aria-label={
            photo.isFavorite ? "Rimuovi dai preferiti" : "Aggiungi ai preferiti"
          }
          aria-pressed={photo.isFavorite}
          className="absolute right-1.5 bottom-1.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/95 shadow-xs transition-transform active:scale-90"
        >
          <Icon
            icon="lucide:heart"
            className={`h-3.5 w-3.5 stroke-[2.2] transition-colors ${
              photo.isFavorite
                ? "fill-[#e85d75] text-[#e85d75]"
                : "text-slate-300"
            }`}
          />
        </button>
      )}
    </div>
  );
}
