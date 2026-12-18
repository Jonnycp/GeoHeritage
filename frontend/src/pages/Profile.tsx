import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import CircleIconButton from "../components/ui/CircleIconButton";
import ProfileStatCard from "../components/ui/ProfileStatCard";
import ProfileBadgeCard, {
  type UserBadgeItem,
} from "../components/ui/ProfileBadgeCard";
import BottomNavBar from "../components/ui/BottomNavBar";

import gabbianoFelice from "../../assets/mascot/gabbianoFelice.svg";

export interface FriendPreviewAvatar {
  id: string | number;
  initial: string;
  color: string;
}

export interface UserProfileData {
  name: string;
  rankTitle: string; // es. "Esploratore"
  level: number;
  currentXp: number;
  nextLevelXp: number;
  avatarUrl?: string;
  streakDays: number;
  completedRoutes: number;
  completedStages: number;
  totalPoints: number;
  badges: UserBadgeItem[];
  friendsCount: number;
  friendsPlayingNow: number;
  friendsPreview: FriendPreviewAvatar[];
}

export interface ProfilePageProps {
  profile?: UserProfileData;
  onUpdateName?: (newName: string) => void;
  onUpdateAvatar?: (avatarDataUrl: string, file: File) => void;
  onOpenAllBadges?: () => void;
  onSelectBadge?: (badge: UserBadgeItem) => void;
}

const MOCK_PROFILE: UserProfileData = {
  name: "Luca",
  rankTitle: "Esploratore",
  level: 3,
  currentXp: 640,
  nextLevelXp: 800,
  avatarUrl: gabbianoFelice,
  streakDays: 5,
  completedRoutes: 4,
  completedStages: 21,
  totalPoints: 2480,
  badges: [
    {
      id: "hawk-eye",
      title: "Occhio da falco",
      icon: "camera",
      theme: "orange",
      isNew: true,
    },
    {
      id: "first-step",
      title: "Primo passo",
      icon: "pin",
      theme: "teal",
    },
    {
      id: "marathon",
      title: "Maratoneta",
      icon: "trophy",
      theme: "yellow",
      locked: true,
    },
  ],
  friendsCount: 12,
  friendsPlayingNow: 2,
  friendsPreview: [
    { id: 1, initial: "G", color: "#26b59f" },
    { id: 2, initial: "M", color: "#f38b47" },
    { id: 3, initial: "S", color: "#f06565" },
    { id: 4, initial: "D", color: "#214459" },
  ],
};

export default function Profile({
  profile = MOCK_PROFILE,
  onUpdateName,
  onUpdateAvatar,
  onOpenAllBadges,
  onSelectBadge,
}: ProfilePageProps) {
  const navigate = useNavigate();
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState(profile.name);
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);

  const [avatarSrc, setAvatarSrc] = useState(
    profile.avatarUrl ?? gabbianoFelice
  );
  const [isCustomAvatar, setIsCustomAvatar] = useState(
    Boolean(profile.avatarUrl && profile.avatarUrl !== gabbianoFelice)
  );

  const xpPercent =
    profile.nextLevelXp > 0
      ? Math.min(100, Math.max(0, (profile.currentXp / profile.nextLevelXp) * 100))
      : 100;

  function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = draftName.trim();
    if (!cleaned) return;
    setDisplayName(cleaned);
    onUpdateName?.(cleaned);
    setIsEditingName(false);
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarSrc(reader.result);
        setIsCustomAvatar(true);
        onUpdateAvatar?.(reader.result, file);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#d8f1ee] via-[#e2f4f2] to-[#d5edf4]">
      {/* CONTENUTO SCROLLABILE (Hero + Stats + Badge + Amici) */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-28">
        {/* 1. HERO ILLUSTRATO CON CIELO, SOLE, COLLINE, AVATAR E BARRA XP */}
        <section className="relative shrink-0 overflow-hidden bg-gradient-to-b from-[#9cdcf0] via-[#bde8f5] to-[#cdeef7] px-4 pt-9 pb-5">
          {/* Nuvole morbide a sinistra */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 left-12 h-7 w-28 rounded-full bg-white/80 blur-[0.5px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-13 left-4 h-6 w-20 rounded-full bg-white/75"
          />

          {/* Sole giallo in alto a destra */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-10 right-7 h-16 w-16 rounded-full bg-[#f9c835]"
          />

          {/* Colline verdi + casette minimal (SVG inline 100% offline) */}
          <svg
            aria-hidden="true"
            viewBox="0 0 390 135"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[135px] w-full"
          >
            {/* Collina chiara dietro */}
            <path
              d="M0 78 Q95 36 195 62 T390 48 L390 135 L0 135 Z"
              fill="#a8ddb0"
            />
            {/* Collina verde davanti */}
            <path
              d="M0 96 Q125 68 250 86 T390 74 L390 135 L0 135 Z"
              fill="#7fc693"
            />

            {/* Casetta sinistra */}
            <g transform="translate(38, 70)">
              <rect x="0" y="6" width="24" height="20" rx="2" fill="#efe2bf" />
              <polygon points="24,6 32,2 32,22 24,26" fill="#d9c69c" />
              <polygon points="0,6 8,2 32,2 24,6" fill="#f7eed5" />
              <rect x="6" y="12" width="4" height="4" rx="0.5" fill="#8b775a" />
              <rect x="14" y="12" width="4" height="4" rx="0.5" fill="#8b775a" />
            </g>

            {/* Casetta destra */}
            <g transform="translate(300, 62)">
              <rect x="0" y="6" width="22" height="19" rx="2" fill="#e6cfa5" />
              <polygon points="22,6 29,2 29,21 22,25" fill="#cfb382" />
              <polygon points="0,6 7,2 29,2 22,6" fill="#f3e1bd" />
              <rect x="5" y="12" width="4" height="4" rx="0.5" fill="#7d6443" />
              <rect x="13" y="12" width="4" height="4" rx="0.5" fill="#7d6443" />
            </g>
          </svg>

          {/* Top buttons: Modifica (matita) e Impostazioni (ingranaggio Iconify lucide:settings) */}
          <div className="relative z-10 flex items-center justify-between">
            <CircleIconButton
              ariaLabel="Modifica profilo"
              onClick={() => {
                setDraftName(displayName);
                setIsEditingName(true);
              }}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </CircleIconButton>

            <CircleIconButton
              ariaLabel="Impostazioni"
              onClick={() => navigate("/settings")}
            >
              {/* Iconify: lucide:settings (SVG inline offline-ready) */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="h-5 w-5"
              >
                <g
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                >
                  <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2" />
                  <circle cx="12" cy="12" r="3" />
                </g>
              </svg>
            </CircleIconButton>
          </div>

          {/* Avatar circolare + pulsante fotocamera per caricare la foto profilo */}
          <div className="relative z-10 -mt-5 flex flex-col items-center">
            <div className="relative">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                aria-label="Cambia foto profilo"
                className="flex h-26 w-26 cursor-pointer items-center justify-center overflow-hidden rounded-full border-4 border-white bg-[#d5eff4] shadow-soft transition-transform active:scale-95"
              >
                <img
                  src={avatarSrc}
                  alt={displayName}
                  className={
                    isCustomAvatar
                      ? "h-full w-full object-cover"
                      : "h-22 w-22 translate-y-1 object-contain"
                  }
                />
              </button>

              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                aria-label="Aggiungi foto profilo"
                className="absolute right-0 bottom-0 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-primary text-white shadow-sm transition-transform active:scale-90"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
              </button>

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>

            <h1 className="mt-2.5 text-[26px] font-extrabold leading-tight text-text">
              {displayName}
            </h1>
            <p className="text-sm font-bold text-[#1d6b57]">
              {profile.rankTitle} · Livello {profile.level}
            </p>
          </div>

          {/* Barra progresso XP */}
          <div className="relative z-10 mt-3.5 px-3">
            <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-[#1c5c4b]">
              <span className="tabular-nums">
                {profile.currentXp} / {profile.nextLevelXp} XP
              </span>
              <span>Livello {profile.level + 1}</span>
            </div>

            <div className="h-3 w-full overflow-hidden rounded-full bg-white/90 shadow-xs">
              <div
                style={{ width: `${xpPercent}%` }}
                className="h-full rounded-full bg-[#1aa994] transition-all duration-500"
              />
            </div>
          </div>
        </section>

        {/* 2. CORPO: STATISTICHE + BADGE + AMICI */}
        <main className="flex flex-col gap-5 px-4 pt-4">
          {/* Griglia 2×2 Statistiche */}
          <section className="grid grid-cols-2 gap-3">
            <ProfileStatCard
              value={`${profile.streakDays} giorni`}
              label="Serie attiva"
              iconBgClass="bg-[#feeee5] text-[#f07c38]"
              icon={
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4" />
                </svg>
              }
            />

            <ProfileStatCard
              value={profile.completedRoutes}
              label="Percorsi"
              iconBgClass="bg-[#dcf5f0] text-[#1aa994]"
              icon={
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <circle cx="6" cy="18" r="2.5" />
                  <circle cx="18" cy="6" r="2.5" />
                  <path d="M8.5 18H13a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h4.5" />
                </svg>
              }
            />

            <ProfileStatCard
              value={profile.completedStages}
              label="Tappe"
              iconBgClass="bg-[#fde6e7] text-[#e85d63]"
              icon={
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              }
            />

            <ProfileStatCard
              value={profile.totalPoints.toLocaleString("it-IT")}
              label="Punti totali"
              iconBgClass="bg-[#fef4d6] text-[#eab308]"
              icon={
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              }
            />
          </section>

          {/* Sezione "I miei badge" */}
          <section>
            <div className="mb-3 flex items-center justify-between px-0.5">
              <h2 className="text-lg font-extrabold text-text">I miei badge</h2>

              <button
                type="button"
                onClick={() => onOpenAllBadges?.()}
                className="inline-flex cursor-pointer items-center gap-0.5 text-sm font-extrabold text-primary active:opacity-75"
              >
                <span>Vedi tutti</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                >
                  <path d="m9 18 6-6-6-6" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {profile.badges.slice(0, 3).map((badge) => (
                <ProfileBadgeCard
                  key={badge.id}
                  badge={badge}
                  onClick={onSelectBadge}
                />
              ))}
            </div>
          </section>

          {/* Pillola Amici (apre /friends) */}
          <section>
            <button
              type="button"
              onClick={() => navigate("/friends")}
              className="flex w-full cursor-pointer items-center gap-3.5 rounded-[28px] bg-white px-4 py-3.5 text-left shadow-soft transition-transform active:scale-[0.98]"
            >
              {/* Avatar amici sovrapposti */}
              <div className="flex shrink-0 -space-x-2.5">
                {profile.friendsPreview.slice(0, 4).map((friend) => (
                  <span
                    key={friend.id}
                    style={{ backgroundColor: friend.color }}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-xs font-extrabold text-white"
                  >
                    {friend.initial}
                  </span>
                ))}
              </div>

              {/* Testo amici */}
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-base font-extrabold text-text">
                  {profile.friendsCount} amici
                </p>
                <p className="mt-0.5 truncate text-xs font-semibold text-text/55">
                  {profile.friendsPlayingNow} giocano ora
                </p>
              </div>

              {/* Bottone tondo arancione + */}
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-soft">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
              </span>
            </button>
          </section>
        </main>
      </div>

      {/* 3. BOTTOM NAV BAR FISSA IN BASSO */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-5">
        <div className="pointer-events-auto">
          <BottomNavBar activeTab="profile" />
        </div>
      </div>

      {/* 4. MINI MODALE MODIFICA NOME (clic sulla matita in alto a sinistra) */}
      {isEditingName && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-6 backdrop-blur-[2px]"
        >
          <form
            onSubmit={handleSaveName}
            className="w-full max-w-sm rounded-[28px] bg-white p-6 shadow-xl"
          >
            <h2 className="text-lg font-extrabold text-text">
              Modifica nome esploratore
            </h2>
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              maxLength={24}
              autoFocus
              className="mt-3 w-full rounded-2xl border-2 border-slate-200 px-4 py-3 text-sm font-bold text-text focus:border-primary focus:outline-none"
              placeholder="Il tuo nome"
            />
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setIsEditingName(false)}
                className="flex-1 cursor-pointer rounded-full bg-slate-100 py-3 text-sm font-bold text-text active:scale-95"
              >
                Annulla
              </button>
              <button
                type="submit"
                className="flex-1 cursor-pointer rounded-full bg-primary py-3 text-sm font-bold text-white shadow-soft active:scale-95"
              >
                Salva
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}