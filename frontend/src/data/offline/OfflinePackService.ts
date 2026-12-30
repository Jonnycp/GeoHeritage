import type { RoutePackage } from "@geoheritage/types";
import { tilesForBbox } from "../../utils/geo";
import type { PoiRepository } from "../repositories/PoiRepository";
import { CACHE_MAP_STYLE, CACHE_MEDIA, CACHE_TILES } from "./cacheNames";

export type DownloadStepId = "map" | "stories" | "media" | "surroundings";
export interface DownloadProgress {
  step: DownloadStepId;
  done: DownloadStepId[];
  percent: number;
  bytes: number;
}

interface StyleJson {
  sources: Record<string, { url?: string; tiles?: string[] }>;
  glyphs?: string;
  sprite?: string | { id: string; url: string }[];
  layers: { layout?: { "text-font"?: unknown } }[];
}

export interface OfflinePackConfig {
  styleUrl: string;
  offlineZoom: [number, number];
  apiBaseUrl: string;
}

const DEFAULT_OFFLINE_CONFIG: OfflinePackConfig = {
  styleUrl: "https://tiles.openfreemap.org/styles/liberty",
  offlineZoom: [13, 17],
  apiBaseUrl: "/api",
};

/** Margine attorno al percorso per la "mappa dei dintorni" (~400 m). */
const SURROUNDINGS_DEG = 0.004;

/**
 * Scarica tutto ciò che serve per giocare senza rete:
 * - pacchetto culturale in IndexedDB, 
 * - media in Cache Storage, 
 * - stile, font e tile vettoriali della mappa
 * Il Service Worker poi li serve CacheFirst.
 */
export class OfflinePackService {
  private readonly repo: PoiRepository;
  private readonly getConfig: () => OfflinePackConfig;

  constructor(
    repo: PoiRepository,
    getConfig: () => OfflinePackConfig = () => DEFAULT_OFFLINE_CONFIG,
  ) {
    this.repo = repo;
    this.getConfig = getConfig;
  }

  async download(
    routeId: string,
    onProgress: (p: DownloadProgress) => void,
    signal?: AbortSignal,
  ): Promise<RoutePackage> {
    const done: DownloadStepId[] = [];
    let bytes = 0;
    const report = (step: DownloadStepId, percent: number) =>
      onProgress({ step, done: [...done], percent: Math.round(percent), bytes });

    const { styleUrl, offlineZoom, apiBaseUrl } = this.getConfig();

    // 1. Mappa e percorso: stile + tile del percorso
    report("map", 2);
    const pkg = await this.repo.downloadPackage(routeId);
    const style = await this.cacheStyle(styleUrl).catch(() => null);
    const tileTpl = style ? await this.tileTemplate(style).catch(() => null) : null;
    const routeTiles = tileTpl
      ? this.tileUrls(tileTpl, pkg.bbox, offlineZoom[0], offlineZoom[1])
      : [];
    bytes += await this.cacheAll(CACHE_TILES, routeTiles, (f) => report("map", 2 + f * 24), signal);
    done.push("map");

    // 2. Storie e quiz: già nel pacchetto JSON salvato in IndexedDB
    report("stories", 30);
    bytes += new Blob([JSON.stringify(pkg)]).size;
    done.push("stories");

    // 3. Immagini e audio
    const base = apiBaseUrl.replace(/\/api$/, "");
    const media = pkg.mediaUrls.map((u) => (u.startsWith("http") ? u : `${base}${u}`));
    bytes += await this.cacheAll(CACHE_MEDIA, media, (f) => report("media", 30 + f * 50), signal);
    done.push("media");

    // 4. Mappa dei dintorni: zoom più bassi su un'area più ampia
    const [a, b, c, d] = pkg.bbox;
    const wide: [number, number, number, number] = [
      a - SURROUNDINGS_DEG,
      b - SURROUNDINGS_DEG,
      c + SURROUNDINGS_DEG,
      d + SURROUNDINGS_DEG,
    ];
    const wideTiles = tileTpl
      ? this.tileUrls(tileTpl, wide, Math.max(10, offlineZoom[0] - 2), offlineZoom[1] - 1)
      : [];
    bytes += await this.cacheAll(
      CACHE_TILES,
      wideTiles,
      (f) => report("surroundings", 80 + f * 20),
      signal,
    );
    done.push("surroundings");
    report("surroundings", 100);
    return pkg;
  }

  async remove(routeId: string) {
    await this.repo.deletePackage(routeId);
  }

  private async cacheStyle(url: string): Promise<StyleJson> {
    const cache = await caches.open(CACHE_MAP_STYLE);
    const res = await fetch(url);
    if (!res.ok) throw new Error("style");
    await cache.put(url, res.clone());
    const style = (await res.json()) as StyleJson;
    const extra: string[] = [];
    if (typeof style.sprite === "string") {
      for (const s of ["", "@2x"]) extra.push(`${style.sprite}${s}.json`, `${style.sprite}${s}.png`);
    }
    if (style.glyphs) {
      const fonts = new Set<string>();
      for (const l of style.layers) {
        const f = l.layout?.["text-font"];
        if (Array.isArray(f) && f.every((x) => typeof x === "string")) fonts.add(f.join(","));
      }
      for (const f of fonts) {
        for (const r of ["0-255", "256-511", "8192-8447"]) {
          extra.push(style.glyphs.replace("{fontstack}", encodeURIComponent(f)).replace("{range}", r));
        }
      }
    }
    await this.cacheAll(CACHE_MAP_STYLE, extra, () => undefined);
    return style;
  }

  private async tileTemplate(style: StyleJson): Promise<string | null> {
    for (const src of Object.values(style.sources)) {
      if (src.tiles?.[0]) return src.tiles[0];
      if (src.url) {
        const cache = await caches.open(CACHE_MAP_STYLE);
        const res = await fetch(src.url);
        if (!res.ok) continue;
        await cache.put(src.url, res.clone());
        const tj = (await res.json()) as { tiles?: string[] };
        if (tj.tiles?.[0]) return tj.tiles[0];
      }
    }
    return null;
  }

  private tileUrls(tpl: string, bbox: [number, number, number, number], zMin: number, zMax: number) {
    const urls: string[] = [];
    for (let z = zMin; z <= zMax; z++) {
      for (const [tz, x, y] of tilesForBbox(bbox, z)) {
        urls.push(tpl.replace("{z}", String(tz)).replace("{x}", String(x)).replace("{y}", String(y)));
      }
    }
    return urls;
  }

  /** Scarica in parallelo (6 alla volta) saltando ciò che è già in cache. */
  private async cacheAll(
    name: string,
    urls: string[],
    onFraction: (f: number) => void,
    signal?: AbortSignal,
  ) {
    if (!urls.length) {
      onFraction(1);
      return 0;
    }
    const cache = await caches.open(name);
    let i = 0;
    let completed = 0;
    let bytes = 0;
    const worker = async () => {
      while (i < urls.length) {
        if (signal?.aborted) throw new DOMException("Annullato", "AbortError");
        const url = urls[i++];
        if (!url) continue;
        try {
          const hit = await cache.match(url);
          if (!hit) {
            const res = await fetch(url, { signal });
            if (res.ok) {
              const blob = await res.clone().blob();
              bytes += blob.size;
              await cache.put(url, res);
            }
          }
        } catch (e) {
          if ((e as DOMException).name === "AbortError") throw e;
          /* una tile mancante non blocca il download */
        }
        onFraction(++completed / urls.length);
      }
    };
    await Promise.all(Array.from({ length: Math.min(6, urls.length) }, worker));
    return bytes;
  }
}
