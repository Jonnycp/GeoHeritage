import { useState } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import type { Badge } from "@geoheritage/types";
import clouds from "../../../assets/clouds.svg";
import hills from "../../../assets/hills.svg";
import gabbianoFelice from "../../../assets/mascot/gabbianoFelice.svg";
import Modal from "../../components/layout/Modal";
import ProfileBadgeCard, {
  type BadgeColorTheme,
  type BadgeIconType,
  type UserBadgeItem,
} from "../../components/profile/ProfileBadgeCard";
import ProfileStatCard from "../../components/profile/ProfileStatCard";
import Button from "../../components/ui/Button";
import ProgressBar from "../../components/ui/ProgressBar";
import Spinner from "../../components/ui/Spinner";
import Toast from "../../components/ui/Toast";
import { socialRepository } from "../../composition";
import { useAsync, useMe } from "../../hooks/useStores";

const BADGE_THEMES: BadgeColorTheme[] = ["orange", "teal", "yellow"];

function mapBadgeIcon(icon: string): BadgeIconType {
  if (icon.includes("camera")) return "camera";
  if (icon.includes("pin") || icon.includes("map")) return "pin";
  if (icon.includes("trophy") || icon.includes("award")) return "trophy";
  return "star";
}

function toUserBadge(badge: Badge, idx: number): UserBadgeItem {
  return {
    id: badge.id,
    title: badge.title,
    icon: mapBadgeIcon(badge.icon),
    theme: BADGE_THEMES[idx % BADGE_THEMES.length] ?? "orange",
    isNew: badge.isNew,
    locked: !badge.unlockedAt,
  };
}

function rankTitleForLevel(level: number) {
  if (level >= 10) return "Leggenda";
  if (level >= 6) return "Veterano";
  if (level >= 3) return "Esploratore";
  return "Viaggiatore";
}

export default function Profile() {
  const navigate = useNavigate();
  const me = useMe();
  const statsQuery = useAsync(() => socialRepository.profile(), []);
  const [showAllBadges, setShowAllBadges] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const stats = statsQuery.data?.data;
  const level = me?.level ?? 1;
  const xpCurrent = Math.max(0, (me?.xp ?? 0) - (me?.xpLevelStart ?? 0));
  const xpNeeded = Math.max(1, (me?.xpForNextLevel ?? 100) - (me?.xpLevelStart ?? 0));
  const xpPercent = Math.min(100, Math.max(0, (xpCurrent / xpNeeded) * 100));

  const badges = (stats?.badges ?? []).map(toUserBadge);
  const visibleBadges = showAllBadges ? badges : badges.slice(0, 3);

  return (
    <main className="relative flex h-dvh w-full flex-col bg-linear-to-b from-[#d8f1ee] via-[#e2f4f2] to-[#d5edf4] pb-10">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-28">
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
          <img
            src={hills}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 w-full"
          />

          <div className="relative z-20 flex items-center justify-between">
            <Button
              variant="pill"
              aria-label="Sincronizzazione"
              className="px-3! py-3! active:scale-95!"
              onClick={() => navigate("/sync")}
            >
              <Icon icon="lucide:refresh-cw" className="h-5 w-5" />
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

          <div className="relative z-10 -mt-5 flex flex-col items-center">
            <div className="flex h-26 w-26 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-bg shadow-soft">
              <img
                src={me?.userImageUrl || gabbianoFelice}
                alt={me?.nickname ?? "Profilo"}
                className={
                  me?.userImageUrl
                    ? "h-full w-full object-cover"
                    : "h-22 w-22 translate-y-1 object-contain"
                }
              />
            </div>

            <h1 className="mt-2.5 text-[26px] font-extrabold leading-tight text-text">
              {me?.nickname ?? "Esploratore"}
            </h1>
            <p className="text-sm font-bold text-secondary-darker">
              {rankTitleForLevel(level)} - Livello {level}
            </p>
          </div>

          <div className="relative z-10 mt-3.5 px-3">
            <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-secondary-darker">
              <span className="tabular-nums">
                {me?.xp ?? 0} / {me?.xpForNextLevel ?? 100} XP
              </span>
              Livello {level + 1}
            </div>

            <ProgressBar
              progress={xpPercent}
              className="*:bg-primary *:shadow-[inset_0_-2px_0_var(--color-primary-darker)]"
            />
          </div>
        </section>

        <main className="flex flex-col gap-5 px-4 pt-4">
          {statsQuery.data?.stale && (
            <div className="rounded-2xl bg-alert px-3.5 py-2 text-center text-xs font-bold text-text shadow-soft">
              Dati salvati offline: si aggiornano appena torna la rete.
            </div>
          )}

          {statsQuery.loading && !stats ? (
            <Spinner label="Carico le tue statistiche…" />
          ) : (
            <>
              <section className="grid grid-cols-2 gap-3">
                <ProfileStatCard
                  value={`${stats?.streakDays ?? 0} giorni`}
                  label="Serie attiva"
                  iconBgClass="bg-primary/20 text-primary"
                  icon={<Icon icon="akar-icons:fire" className="h-5 w-5" />}
                />
                <ProfileStatCard
                  value={stats?.routesCompleted ?? 0}
                  label="Percorsi"
                  iconBgClass="bg-secondary/20 text-secondary"
                  icon={<Icon icon="coolicons:route" className="h-5 w-5" />}
                />
                <ProfileStatCard
                  value={stats?.stopsCompleted ?? 0}
                  label="Tappe"
                  iconBgClass="bg-[#fde6e7] text-[#e85d63]"
                  icon={<Icon icon="andrsrxn:map-pin" className="h-5 w-5" />}
                />
                <ProfileStatCard
                  value={(stats?.totalPoints ?? me?.totalPoints ?? 0).toLocaleString("it-IT")}
                  label="Punti totali"
                  iconBgClass="bg-[#fef4d6] text-[#eab308]"
                  icon={<Icon icon="lucide:star" className="h-5 w-5" />}
                />
              </section>

              <section>
                <div className="mb-3 flex items-center justify-between px-0.5">
                  <h2 className="text-lg font-extrabold text-text">I miei badge</h2>
                  {badges.length > 3 && (
                    <button
                      type="button"
                      onClick={() => setShowAllBadges(true)}
                      className="inline-flex cursor-pointer items-center gap-0.5 text-sm font-extrabold text-primary active:opacity-75"
                    >
                      <span>Vedi tutti</span>
                      <Icon icon="lucide:chevron-right" className="h-4 w-4" />
                    </button>
                  )}
                </div>

                {visibleBadges.length > 0 ? (
                  <div className="grid grid-cols-3 gap-3">
                    {visibleBadges.map((badge) => (
                      <ProfileBadgeCard key={badge.id} badge={badge} />
                    ))}
                  </div>
                ) : (
                  <p className="rounded-2xl bg-white p-4 text-center text-sm font-semibold text-text/60 shadow-soft">
                    Completa la tua prima tappa per sbloccare un badge!
                  </p>
                )}
              </section>

              <section>
                <button
                  type="button"
                  onClick={() => navigate("/friends")}
                  className="flex w-full cursor-pointer items-center gap-3.5 rounded-2xl bg-white px-4 py-3.5 text-left shadow-soft transition-transform active:scale-[0.98]"
                >
                  <div className="flex shrink-0 -space-x-2.5">
                    {(stats?.friendPreview ?? []).slice(0, 4).map((friend) => (
                      <span
                        key={friend.id}
                        className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-secondary text-xs font-extrabold text-white"
                      >
                        {friend.userImageUrl ? (
                          <img
                            src={friend.userImageUrl}
                            alt={friend.nickname}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          friend.nickname.trim().charAt(0).toUpperCase() || "?"
                        )}
                      </span>
                    ))}
                  </div>

                  <div className="min-w-0 flex-1 leading-tight">
                    <p className="truncate text-base font-extrabold text-text">
                      {stats?.friendsCount ?? 0} amici
                    </p>
                    <p className="mt-0.5 truncate text-xs font-semibold text-text/55">
                      {stats?.friendsPlayingNow ?? 0} giocano ora
                    </p>
                  </div>

                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-soft">
                    <Icon icon="lucide:plus" className="h-5 w-5" />
                  </span>
                </button>
              </section>
            </>
          )}

          {statsQuery.error != null && (
            <button
              type="button"
              onClick={() => {
                statsQuery.reload();
                setToast("Riprovo a caricare il profilo…");
                window.setTimeout(() => setToast(null), 1800);
              }}
              className="rounded-2xl bg-white px-4 py-3 text-center text-sm font-bold text-secondary-darker shadow-soft"
            >
              Impossibile aggiornare il profilo. Tocca per riprovare.
            </button>
          )}
        </main>
      </div>

      <Modal open={showAllBadges} onClose={() => setShowAllBadges(false)}>
        <h2 className="mb-3 text-lg font-extrabold text-text">Tutti i badge</h2>
        <div className="grid max-h-[55dvh] grid-cols-3 gap-3 overflow-y-auto p-1">
          {badges.map((badge) => (
            <ProfileBadgeCard key={badge.id} badge={badge} />
          ))}
        </div>
        <Button type="button" className="mt-4" onClick={() => setShowAllBadges(false)}>
          Chiudi
        </Button>
      </Modal>

      {toast && <Toast message={toast} />}
    </main>
  );
}
