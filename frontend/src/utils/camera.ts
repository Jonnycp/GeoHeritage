type TorchCapabilities = MediaTrackCapabilities & { torch?: boolean };
type TorchConstraintSet = MediaTrackConstraintSet & { torch?: boolean };

export function stopMediaStream(stream: MediaStream | null): void {
  stream?.getTracks().forEach((track) => track.stop());
}

export function getCameraErrorMessage(error: unknown): string {
  const errorName = error instanceof Error ? error.name : "";

  if (errorName === "NotAllowedError" || errorName === "SecurityError") {
    return "Permesso fotocamera negato. Abilita la fotocamera nelle impostazioni del browser oppure scegli una foto dalla galleria.";
  }
  if (errorName === "NotFoundError" || errorName === "DevicesNotFoundError") {
    return "Nessuna fotocamera disponibile. Puoi scegliere una foto dalla galleria.";
  }
  if (errorName === "NotReadableError" || errorName === "AbortError") {
    return "La fotocamera è occupata o non risponde. Chiudi le altre app che la usano e riprova.";
  }
  if (errorName === "OverconstrainedError") {
    return "La fotocamera non supporta questa configurazione. Prova a cambiare fotocamera.";
  }

  return "Non riesco ad accedere alla fotocamera. Controlla i permessi e riprova, oppure scegli una foto dalla galleria.";
}

export function supportsTorch(stream: MediaStream): boolean {
  const track = stream.getVideoTracks()[0];
  const caps = track?.getCapabilities?.() as TorchCapabilities | undefined;
  return Boolean(caps?.torch);
}

export async function setTrackTorch(
  stream: MediaStream | null,
  enabled: boolean,
): Promise<boolean> {
  const track = stream?.getVideoTracks()[0];
  if (!track) return false;

  try {
    await track.applyConstraints({
      advanced: [{ torch: enabled } as TorchConstraintSet],
    });
    return true;
  } catch {
    return false;
  }
}

export function cropImageToDataUrl(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  options: {
    outputWidth: number;
    outputHeight: number;
    cropScale?: number;
    quality?: number;
  },
): string | null {
  const { outputWidth, outputHeight, cropScale = 1, quality = 0.85 } = options;
  const targetRatio = outputWidth / outputHeight;
  const baseWidth = Math.min(sourceWidth, sourceHeight * targetRatio);
  const cropWidth = Math.floor(baseWidth * cropScale);
  const cropHeight = Math.floor(cropWidth / targetRatio);
  const sx = Math.floor((sourceWidth - cropWidth) / 2);
  const sy = Math.floor((sourceHeight - cropHeight) / 2);

  const canvas = document.createElement("canvas");
  canvas.width = outputWidth;
  canvas.height = outputHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.drawImage(
    source,
    sx,
    sy,
    cropWidth,
    cropHeight,
    0,
    0,
    outputWidth,
    outputHeight,
  );
  return canvas.toDataURL("image/jpeg", quality);
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Impossibile leggere il file selezionato."));
    };
    reader.onerror = () =>
      reject(new Error("Impossibile leggere il file selezionato."));
    reader.readAsDataURL(file);
  });
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (src.startsWith("http")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Impossibile caricare l'immagine."));
    img.src = src;
  });
}
