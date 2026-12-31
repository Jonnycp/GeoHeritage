/** Percorsi e carte preferiti: salvato sul dispositivo */
export class FavoritesStore {
  private readonly key: string;
  private ids: string[];
  private listeners = new Set<() => void>();

  constructor(key: string) {
    this.key = key;
    try {
      const parsed = JSON.parse(localStorage.getItem(key) ?? "[]") as unknown;
      this.ids = Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      this.ids = [];
    }
  }

  getSnapshot = () => this.ids;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };

  has(id: string) {
    return this.ids.includes(id);
  }

  toggle(id: string) {
    this.ids = this.has(id) ? this.ids.filter((x) => x !== id) : [...this.ids, id];
    try {
      localStorage.setItem(this.key, JSON.stringify(this.ids));
    } catch {
      /* quota */
    }
    for (const l of this.listeners) l();
    return this.has(id);
  }
}
