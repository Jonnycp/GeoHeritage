import { Icon } from "@iconify/react";

interface CameraControlsBarProps {
  onOpenGallery: () => void;
  onCapture: () => void;
  onFlipCamera: () => void;
  canCapture: boolean;
}

export default function CameraControlsBar({
  onOpenGallery,
  onCapture,
  onFlipCamera,
  canCapture,
}: CameraControlsBarProps) {
  return (
    <div className="flex items-center justify-around bg-black/45 px-6 pt-5 pb-8 backdrop-blur-md">
      {/* Galleria */}
      <button
        type="button"
        onClick={onOpenGallery}
        aria-label="Scegli foto dalla galleria"
        className="flex h-13 w-13 cursor-pointer items-center justify-center rounded-2xl border-2 border-white/75 bg-white/20 text-white transition-transform active:scale-95"
      >
        <Icon icon="lucide:image" className="h-6 w-6" />
      </button>

      {/* Bottone Scatta */}
      <button
        type="button"
        disabled={!canCapture}
        onClick={onCapture}
        aria-label="Scatta foto"
        className={`flex h-20 w-20 items-center justify-center rounded-full border-4 border-white p-1 shadow-lg transition-transform ${
          canCapture
            ? "cursor-pointer active:scale-95"
            : "cursor-not-allowed opacity-50"
        }`}
      >
        <span className="h-full w-full rounded-full bg-primary" />
      </button>

      {/* Gira fotocamera */}
      <button
        type="button"
        onClick={onFlipCamera}
        aria-label="Cambia fotocamera"
        className="flex h-13 w-13 cursor-pointer items-center justify-center rounded-full bg-white/90 text-text shadow-soft transition-transform active:scale-95"
      >
        <Icon icon="lucide:refresh-cw" className="h-6 w-6 stroke-[2.2]" />
      </button>
    </div>
  );
}