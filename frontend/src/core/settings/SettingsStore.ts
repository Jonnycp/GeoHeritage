export type AppLanguage = "it" | "en";

export interface UserSettings {
  language: AppLanguage;
  notifications: boolean;
  vibrationOnArrival: boolean;
  soundsAndMusic: boolean;
  wifiOnlyDownload: boolean;
}

const STORAGE_KEY = "geoheritage_user_settings";
const DEFAULTS: UserSettings = {
  language: "it",
  notifications: true,
  vibrationOnArrival: true,
  soundsAndMusic: true,
  wifiOnlyDownload: false,
};

/** Preferenze del dispositivo, lette anche dal MultimodalFeedbackController */
export class SettingsStore {
  private value: UserSettings;
  private listeners = new Set<() => void>();

  constructor() {
    let saved: Partial<UserSettings> = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<UserSettings>;
    } catch {
      /* default */
    }
    this.value = { ...DEFAULTS, ...saved };
  }

  get = () => this.value;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };

  set<K extends keyof UserSettings>(key: K, v: UserSettings[K]) {
    this.value = { ...this.value, [key]: v };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.value));
    } catch {
      /* quota */
    }
    for (const l of this.listeners) l();
  }
}
