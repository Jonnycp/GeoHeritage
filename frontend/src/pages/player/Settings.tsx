import { useState } from "react";
import { useNavigate } from "react-router";
import PageHeader from "../../components/layout/PageHeader";
import SettingsRow from "../../components/ui/SettingsRow";
import ToggleSwitch from "../../components/ui/ToggleSwitch";
import ExitConfirmModal from "../../components/ui/ExitConfirmModal";

export type AppLanguage = "it" | "en";

export interface UserSettings {
  language: AppLanguage;
  notifications: boolean;
  vibrationOnArrival: boolean;
  soundsAndMusic: boolean;
  wifiOnlyDownload: boolean;
}

export interface SettingsPageProps {
  initialSettings?: Partial<UserSettings>;
  downloadedRoutesCount?: number;
  downloadedSizeMb?: number;
  appName?: string;
  appVersion?: string;
  onChangeSettings?: (nextSettings: UserSettings) => void;
  onOpenDownloads?: () => void;
  onOpenPrivacy?: () => void;
  onOpenHelp?: () => void;
  onLogout?: () => void;
}

const STORAGE_KEY = "geoheritage_user_settings";

const DEFAULT_SETTINGS: UserSettings = {
  language: "it",
  notifications: true,
  vibrationOnArrival: true,
  soundsAndMusic: false,
  wifiOnlyDownload: true,
};

function loadInitialSettings(
  overrides?: Partial<UserSettings>
): UserSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const saved = raw ? (JSON.parse(raw) as Partial<UserSettings>) : {};
    return { ...DEFAULT_SETTINGS, ...saved, ...overrides };
  } catch {
    return { ...DEFAULT_SETTINGS, ...overrides };
  }
}

export default function Settings({
  initialSettings,
  downloadedRoutesCount = 2,
  downloadedSizeMb = 76,
  appName = "Passepartout",
  appVersion = "1.0",
  onChangeSettings,
  onOpenDownloads,
  onOpenPrivacy,
  onOpenHelp,
  onLogout,
}: SettingsPageProps) {
  const navigate = useNavigate();

  const [settings, setSettings] = useState<UserSettings>(() =>
    loadInitialSettings(initialSettings)
  );
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  function showToast(msg: string) {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2200);
  }

  function updateSetting<K extends keyof UserSettings>(
    key: K,
    value: UserSettings[K]
  ) {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignora errori quota/private mode
      }
      onChangeSettings?.(next);
      return next;
    });

    // Piccolo feedback tattile su smartphone se attivi la vibrazione
    if (key === "vibrationOnArrival" && value === true) {
      navigator.vibrate?.(40);
    }
  }

  function handleConfirmLogout() {
    setShowLogoutModal(false);
    if (onLogout) {
      onLogout();
    } else {
      navigate("/");
    }
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#d8f1ee] via-[#e2f4f2] to-[#cbe8f0]">
      {/* 1. HEADER */}
      <div className="shrink-0 px-4 pt-9 pb-3">
        <PageHeader title="Impostazioni" onBack={() => navigate(-1)} />
      </div>

      {/* 2. I TRE GRUPPI DI CARD SCROLLABILI */}
      <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-2 pb-8">
        {/* GRUPPO 1: Lingua, Notifiche, Vibrazione, Suoni */}
        <section className="overflow-hidden rounded-[26px] bg-white shadow-soft divide-y divide-slate-100">
          {/* Lingua (IT / EN) */}
          <SettingsRow
            label="Lingua"
            iconBgClass="bg-[#dcf5f0] text-[#179985]"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M3.6 9h16.8" />
                <path d="M3.6 15h16.8" />
                <path d="M12 3a14 14 0 0 0 0 18" />
                <path d="M12 3a14 14 0 0 1 0 18" />
              </svg>
            }
            rightElement={
              <div
                role="group"
                aria-label="Seleziona lingua"
                className="inline-flex items-center rounded-full bg-[#e3f4f0] p-1"
              >
                {(["it", "en"] as const).map((lang) => {
                  const isActive = settings.language === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => updateSetting("language", lang)}
                      className={`min-w-[38px] cursor-pointer rounded-full px-2.5 py-1 text-xs font-extrabold uppercase transition-all ${
                        isActive
                          ? "bg-[#1aa994] text-white shadow-sm"
                          : "text-text/60"
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            }
          />

          {/* Notifiche */}
          <SettingsRow
            label="Notifiche"
            iconBgClass="bg-[#ffeedb] text-[#f07c38]"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
            }
            rightElement={
              <ToggleSwitch
                ariaLabel="Attiva o disattiva notifiche"
                checked={settings.notifications}
                onChange={(val) => updateSetting("notifications", val)}
              />
            }
          />

          {/* Vibrazione all'arrivo */}
          <SettingsRow
            label="Vibrazione all'arrivo"
            iconBgClass="bg-[#efe6fe] text-[#7c4dff]"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <rect x="8" y="4" width="8" height="16" rx="2" />
                <path d="M4 8v8" />
                <path d="M20 8v8" />
              </svg>
            }
            rightElement={
              <ToggleSwitch
                ariaLabel="Attiva o disattiva vibrazione all'arrivo"
                checked={settings.vibrationOnArrival}
                onChange={(val) => updateSetting("vibrationOnArrival", val)}
              />
            }
          />

          {/* Suoni e musica */}
          <SettingsRow
            label="Suoni e musica"
            iconBgClass="bg-[#fde6e7] text-[#e85d63]"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            }
            rightElement={
              <ToggleSwitch
                ariaLabel="Attiva o disattiva suoni e musica"
                checked={settings.soundsAndMusic}
                onChange={(val) => updateSetting("soundsAndMusic", val)}
              />
            }
          />
        </section>

        {/* GRUPPO 2: Percorsi scaricati, Scarica solo con Wi-Fi */}
        <section className="overflow-hidden rounded-[26px] bg-white shadow-soft divide-y divide-slate-100">
          <SettingsRow
            label="Percorsi scaricati"
            detailText={`${downloadedRoutesCount} · ${downloadedSizeMb} MB`}
            iconBgClass="bg-[#dcf5f0] text-[#179985]"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            }
            onClick={() => {
              if (onOpenDownloads) {
                onOpenDownloads();
              } else {
                navigate("/sync");
              }
            }}
          />

          <SettingsRow
            label="Scarica solo con Wi-Fi"
            iconBgClass="bg-[#e2ecfe] text-[#3b78e7]"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M5 12.55a11 11 0 0 1 14.08 0" />
                <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                <line x1="12" y1="20" x2="12.01" y2="20" />
              </svg>
            }
            rightElement={
              <ToggleSwitch
                ariaLabel="Scarica solo con Wi-Fi"
                checked={settings.wifiOnlyDownload}
                onChange={(val) => updateSetting("wifiOnlyDownload", val)}
              />
            }
          />
        </section>

        {/* GRUPPO 3: Privacy e dati, Aiuto, Esci */}
        <section className="overflow-hidden rounded-[26px] bg-white shadow-soft divide-y divide-slate-100">
          <SettingsRow
            label="Privacy e dati"
            iconBgClass="bg-[#e6ecf0] text-[#365568]"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            }
            onClick={() => {
              if (onOpenPrivacy) {
                onOpenPrivacy();
              } else {
                showToast("Informativa privacy salvata in locale");
              }
            }}
          />

          <SettingsRow
            label="Aiuto"
            iconBgClass="bg-[#fef4d3] text-[#d99b1e]"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            }
            onClick={() => {
              if (onOpenHelp) {
                onOpenHelp();
              } else {
                showToast("Centro assistenza in arrivo!");
              }
            }}
          />

          <SettingsRow
            label="Esci"
            iconBgClass="bg-[#fde6e7] text-[#e85d63]"
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            }
            onClick={() => setShowLogoutModal(true)}
          />
        </section>

        {/* Versione app in basso */}
        <p className="pt-1 text-center text-xs font-semibold text-text/45">
          {appName} · versione {appVersion}
        </p>
      </main>

      {/* Toast leggero per voci secondarie */}
      {toastMessage && (
        <div className="pointer-events-none fixed inset-x-4 bottom-6 z-40 flex justify-center">
          <div className="rounded-full bg-text px-5 py-3 text-xs font-bold text-white shadow-lg">
            {toastMessage}
          </div>
        </div>
      )}

      {/* Conferma uscita (ricicla il modale già pronto) */}
      <ExitConfirmModal
        open={showLogoutModal}
        title="Vuoi davvero uscire?"
        message="I percorsi scaricati resteranno sul telefono, ma dovrai rifare l'accesso per sincronizzare i punti."
        confirmLabel="Esci"
        cancelLabel="Annulla"
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}