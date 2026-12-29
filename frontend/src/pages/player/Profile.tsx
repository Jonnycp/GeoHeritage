import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import ProfileStatCard from "../../components/profile/ProfileStatCard";
import ProfileBadgeCard, {
  type UserBadgeItem,
} from "../../components/profile/ProfileBadgeCard";
import clouds from "../../../assets/clouds.svg";
import hills from "../../../assets/hills.svg";
import Button from "../../components/ui/Button";
import gabbianoFelice from "../../../assets/mascot/gabbianoFelice.svg";
import { Icon } from "@iconify/react";
import ProgressBar from "../../components/ui/ProgressBar";
import Modal from "../../components/layout/Modal";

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

const MOCK_PROFILE: UserProfileData = {
  name: "Luca",
  rankTitle: "Esploratore",
  level: 3,
  currentXp: 640,
  nextLevelXp: 800,
  avatarUrl: undefined,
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

export default function Profile() {
  const navigate = useNavigate();
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const profile = MOCK_PROFILE; // TODO: replace

  const [displayName, setDisplayName] = useState(profile.name);
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);

  const xpPercent =
    profile.nextLevelXp > 0
      ? Math.min(
          100,
          Math.max(0, (profile.currentXp / profile.nextLevelXp) * 100),
        )
      : 100;

  function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = draftName.trim();
    if (!cleaned) return;
    setDisplayName(cleaned);
    setIsEditingName(false);
  }

  return (
    <main className="relative flex h-dvh w-full flex-col bg-linear-to-b from-[#d8f1ee] via-[#e2f4f2] to-[#d5edf4] pb-10">
      <div className="flex min-h-0 flex-1 flex-col pb-28">
        <section className="relative shrink-0 overflow-hidden bg-linear-to-b from-[#9cdcf0] via-[#bde8f5] to-[#cdeef7] px-4 pt-9 pb-5">
          <img
            src={clouds}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute z-10 w-full max-w-md object-contain"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-10 right-7 h-16 w-16 rounded-full bg-[#f9c835]"
          />

          {/* Colline verdi + casette minimal (SVG inline 100% offline) */}
          <img
            src={hills}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 w-full"
          />

          {/* Top buttons: Modifica (matita) e Impostazioni (ingranaggio Iconify lucide:settings) */}
          <div className="relative z-20 flex items-center justify-between">
            <Button
              variant="pill"
              aria-label="Modifica username"
              className="px-3! py-3! active:scale-95!"
              onClick={() => {
                setDraftName(displayName);
                setIsEditingName(true);
              }}
            >
              <Icon icon="lucide:pencil" className="h-5 w-5" />
            </Button>

            <Button
              onClick={() => navigate("/settings")}
              variant="pill"
              aria-label="Impostazioni"
              className="px-3! py-3! active:scale-95!"
            >
              <Icon icon="lucide:settings" className="h-5 w-5" />
            </Button>
          </div>

          {/* Avatar circolare + pulsante fotocamera per caricare la foto profilo */}
          <div className="relative z-10 -mt-5 flex flex-col items-center">
            <div className="relative">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                aria-label="Cambia foto profilo"
                className="flex h-26 w-26 cursor-pointer items-center justify-center rounded-full border-4 border-white bg-bg shadow-soft transition-transform active:scale-95"
              >
                <img
                  src={profile.avatarUrl || gabbianoFelice}
                  alt={displayName}
                  className={
                    profile.avatarUrl
                      ? "h-full w-full object-cover"
                      : "h-22 w-22 translate-y-1 object-contain"
                  }
                />
              </button>

              <Button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                aria-label="Aggiungi foto profilo"
                className="absolute right-0 bottom-0 h-8 w-8! flex justify-center items-center border-2 border-white shadow-sm active:scale-90!"
              >
                <Icon icon="lucide:camera" className="h-4 w-4" />
              </Button>

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                onChange={() => {
                  //TODO: logica
                }}
                className="hidden"
              />
            </div>

            <h1 className="mt-2.5 text-[26px] font-extrabold leading-tight text-text">
              {displayName}
            </h1>
            <p className="text-sm font-bold text-secondary-darker">
              {profile.rankTitle} - Livello {profile.level}
            </p>
          </div>

          {/* Barra progresso XP */}
          <div className="relative z-10 mt-3.5 px-3">
            <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-secondary-darker">
              <span className="tabular-nums">
                {profile.currentXp} / {profile.nextLevelXp} XP
              </span>
              Livello {profile.level + 1}
            </div>

            <ProgressBar
              progress={xpPercent}
              className="*:bg-primary *:shadow-[inset_0_-2px_0_var(--color-primary-darker)]"
            />
          </div>
        </section>

        {/* 2. CORPO: STATISTICHE + BADGE + AMICI */}
        <main className="flex flex-col gap-5 px-4 pt-4">
          {/* Griglia 2×2 Statistiche */}
          <section className="grid grid-cols-2 gap-3">
            <ProfileStatCard
              value={`${profile.streakDays} giorni`}
              label="Serie attiva"
              iconBgClass="bg-primary/20 text-primary"
              icon={<Icon icon="akar-icons:fire" className="h-5 w-5" />}
            />

            <ProfileStatCard
              value={profile.completedRoutes}
              label="Percorsi"
              iconBgClass="bg-secondary/20 text-secondary"
              icon={<Icon icon="coolicons:route" className="h-5 w-5" />}
            />

            <ProfileStatCard
              value={profile.completedStages}
              label="Tappe"
              iconBgClass="bg-[#fde6e7] text-[#e85d63]"
              icon={<Icon icon="andrsrxn:map-pin" className="h-5 w-5" />}
            />

            <ProfileStatCard
              value={profile.totalPoints.toLocaleString("it-IT")}
              label="Punti totali"
              iconBgClass="bg-[#fef4d6] text-[#eab308]"
              icon={<Icon icon="lucide:star" className="h-5 w-5" />}
            />
          </section>

          {/* Sezione "I miei badge" */}
          <section>
            <div className="mb-3 flex items-center justify-between px-0.5">
              <h2 className="text-lg font-extrabold text-text">I miei badge</h2>

              <Link
                to="/profile/badges"
                className="inline-flex cursor-pointer items-center gap-0.5 text-sm font-extrabold text-primary active:opacity-75"
              >
                <span>Vedi tutti</span>
                <Icon icon="lucide:chevron-right" className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {profile.badges.slice(0, 3).map((badge) => (
                <ProfileBadgeCard key={badge.id} badge={badge} />
              ))}
            </div>
          </section>

          {/* Pillola Amici (apre /friends) */}
          <section>
            <button
              type="button"
              onClick={() => navigate("/friends")}
              className="flex w-full cursor-pointer items-center gap-3.5 rounded-2xl bg-white px-4 py-3.5 text-left shadow-soft transition-transform active:scale-[0.98]"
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
              <Button className="flex h-10 w-10! shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-soft">
                <Icon icon="lucide:plus" className="h-5 w-5" />
              </Button>
            </button>
          </section>
        </main>
      </div>

      <Modal open={isEditingName} onClose={() => setIsEditingName(false)}>
        <form onSubmit={handleSaveName}>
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
      </Modal>
    </main>
  );
}
