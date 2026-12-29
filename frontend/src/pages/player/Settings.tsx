import { useState } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import PageHeader from "../../components/layout/PageHeader";
import SettingsRow from "../../components/profile/SettingsRow";
import ToggleSwitch from "../../components/ui/ToggleSwitch";
import Toast from "../../components/ui/Toast";

export type AppLanguage = "it" | "en";

export interface UserSettings {
  language: AppLanguage;
  notifications: boolean;
  vibrationOnArrival: boolean;
  soundsAndMusic: boolean;
  wifiOnlyDownload: boolean;
}

const STORAGE_KEY = "geoheritage_user_settings";
const APP_NAME = "GeoHeritage";
const APP_VERSION = "1.0";

const DEFAULT_SETTINGS: UserSettings = {
  language: "it",
  notifications: true,
  vibrationOnArrival: true,
  soundsAndMusic: false,
  wifiOnlyDownload: true,
};

function loadInitialSettings(): UserSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const saved = raw ? (JSON.parse(raw) as Partial<UserSettings>) : {};
    return { ...DEFAULT_SETTINGS, ...saved };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function Settings() {
  const navigate = useNavigate();

  const [settings, setSettings] = useState<UserSettings>(loadInitialSettings);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Dati percorsi scaricati (in futuro collegabili a IndexedDB / Cache API)
  const downloadedRoutesCount = 2;
  const downloadedSizeMb = 76;

  function showToast(msg: string) {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2200);
  }

  function updateSetting<K extends keyof UserSettings>(
    key: K,
    value: UserSettings[K],
  ) {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignora errori quota/private mode
      }
      return next;
    });

    if (key === "vibrationOnArrival" && value === true) {
      navigator.vibrate?.(40);
    }
  }

  function handleConfirmLogout() {
    navigate("/");
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-bg">
      {/* 1. HEADER */}
      <div className="shrink-0 px-4 pt-9 pb-3">
        <PageHeader title="Impostazioni" />
      </div>

      {/* 2. I TRE GRUPPI DI CARD SCROLLABILI */}
      <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-2 pb-8">
        {/* GRUPPO 1: Lingua, Notifiche, Vibrazione, Suoni */}
        <section className="divide-y divide-slate-100 overflow-hidden rounded-[26px] bg-white shadow-soft">
          {/* Lingua (IT / EN) */}
          <SettingsRow
            label="Lingua"
            iconBgClass="bg-[#dcf5f0] text-[#179985]"
            icon={<Icon icon="lucide:globe" className="h-5 w-5 stroke-2" />}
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
                      className={`min-w-10 cursor-pointer rounded-full px-2.5 py-1 text-xs font-extrabold uppercase transition-all ${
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
            icon={<Icon icon="lucide:bell" className="h-5 w-5 stroke-2" />}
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
              <Icon icon="lucide:smartphone" className="h-5 w-5 stroke-2" />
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
              <Icon icon="lucide:volume-2" className="h-5 w-5 stroke-2" />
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
        <section className="divide-y divide-slate-100 overflow-hidden rounded-[26px] bg-white shadow-soft">
          <SettingsRow
            label="Percorsi scaricati"
            detailText={`${downloadedRoutesCount} · ${downloadedSizeMb} MB`}
            iconBgClass="bg-[#dcf5f0] text-[#179985]"
            icon={
              <Icon icon="lucide:download" className="h-5 w-5 stroke-2" />
            }
            onClick={() => navigate("/sync")}
          />

          <SettingsRow
            label="Scarica solo con Wi-Fi"
            iconBgClass="bg-[#e2ecfe] text-[#3b78e7]"
            icon={<Icon icon="lucide:wifi" className="h-5 w-5 stroke-2" />}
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
        <section className="divide-y divide-slate-100 overflow-hidden rounded-[26px] bg-white shadow-soft">
          <SettingsRow
            label="Privacy e dati"
            iconBgClass="bg-[#e6ecf0] text-[#365568]"
            icon={<Icon icon="lucide:lock" className="h-5 w-5 stroke-2" />}
            onClick={() => showToast("Informativa privacy salvata in locale")}
          />

          <SettingsRow
            label="Aiuto"
            iconBgClass="bg-[#fef4d3] text-[#d99b1e]"
            icon={
              <Icon icon="lucide:help-circle" className="h-5 w-5 stroke-2" />
            }
            onClick={() => showToast("Centro assistenza in arrivo!")}
          />

          <SettingsRow
            label="Esci"
            iconBgClass="bg-[#fde6e7] text-[#e85d63]"
            icon={<Icon icon="lucide:log-out" className="h-5 w-5 stroke-2" />}
            onClick={() => handleConfirmLogout()}
          />
        </section>

        {/* Versione app in basso */}
        <p className="pt-1 text-center text-xs font-semibold text-text/45">
          {APP_NAME} - versione {APP_VERSION}
        </p>
      </main>

      {/* Toast leggero per voci secondarie */}
      {toastMessage && (
        <Toast message={toastMessage} />
      )}
    </div>
  );
}
