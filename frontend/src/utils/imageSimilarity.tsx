import {
  FilesetResolver,
  ImageEmbedder,
  type Embedding,
} from "@mediapipe/tasks-vision";

export interface ImageComparisonResult {
  score: number; // da 0 a 1 (es. 0.84 = 84%)
  percentage: number; // intero da 0 a 100
  matched: boolean;
}

const WASM_PATH = "/mediapipe/wasm";
const MODEL_PATH = "/mediapipe/models/mobilenet_v3_small.tflite";

let embedderPromise: Promise<ImageEmbedder> | null = null;
const referenceEmbeddingCache = new Map<string, Embedding>();

/**
 * Inizializza una sola volta l'ImageEmbedder usando i file locali in public/mediapipe/
 */
export function getImageEmbedder(): Promise<ImageEmbedder> {
  if (!embedderPromise) {
    embedderPromise = (async () => {
      const vision = await FilesetResolver.forVisionTasks(WASM_PATH);
      return ImageEmbedder.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MODEL_PATH,
        },
        runningMode: "IMAGE",
        l2Normalize: true,
      });
    })().catch((err) => {
      embedderPromise = null;
      throw err;
    });
  }
  return embedderPromise;
}

/**
 * Carica un URL o dataURL in un HTMLImageElement pronto per MediaPipe
 */
function loadImageElement(src: string): Promise<HTMLImageElement> {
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

/**
 * Estrae il vettore (embedding) da una singola immagine
 */
async function extractEmbedding(src: string): Promise<Embedding> {
  const [embedder, img] = await Promise.all([
    getImageEmbedder(),
    loadImageElement(src),
  ]);

  const result = embedder.embed(img);
  const embedding = result.embeddings[0];

  if (!embedding) {
    throw new Error("Impossibile estrarre le feature dall'immagine.");
  }

  return embedding;
}

/**
 * Precarica il modello e mette in cache l'embedding della foto di riferimento del DB
 */
export async function preloadReferenceImage(referenceUrl: string): Promise<void> {
  if (referenceEmbeddingCache.has(referenceUrl)) return;
  const embedding = await extractEmbedding(referenceUrl);
  referenceEmbeddingCache.set(referenceUrl, embedding);
}

/**
 * Confronta foto riferimento (DB/cache offline) e foto scattata dall'utente
 */
export async function compareImagesOffline(
  referenceUrl: string,
  capturedImageUrl: string,
  threshold = 0.72
): Promise<ImageComparisonResult> {
  let referenceEmbedding = referenceEmbeddingCache.get(referenceUrl);

  if (!referenceEmbedding) {
    referenceEmbedding = await extractEmbedding(referenceUrl);
    referenceEmbeddingCache.set(referenceUrl, referenceEmbedding);
  }

  const capturedEmbedding = await extractEmbedding(capturedImageUrl);

  const rawScore = ImageEmbedder.cosineSimilarity(
    referenceEmbedding,
    capturedEmbedding
  );

  const score = Math.max(0, Math.min(1, rawScore));
  const percentage = Math.round(score * 100);

  return {
    score,
    percentage,
    matched: score >= threshold,
  };
}