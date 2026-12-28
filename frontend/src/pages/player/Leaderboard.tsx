import { useMemo, useState } from "react";
import LeaderboardPodium, {
} from "../../components/social/LeaderboardPodium";
import LeaderboardRow from "../../components/social/LeaderboardRow";
import { MOCK_PLAYERS } from "../../data/mockPlayers";
import type { LeaderboardEntry } from "@geoheritage/types";
import TabPills from "../../components/layout/TabPills";
import Pills from "../../components/ui/Pills";
import { Icon } from "@iconify/react";

export type LeaderboardTimeframe = "week" | "all_time";
export type LeaderboardScope = "all" | "friends";

export default function Leaderboard() {
  const players = MOCK_PLAYERS;

  const [timeframe, setTimeframe] =
    useState<LeaderboardTimeframe>("week");
  const [scope, setScope] = useState<LeaderboardScope>("all");

  function handleTimeframeChange(next: LeaderboardTimeframe) {
    setTimeframe(next);
  }

  function handleScopeChange(next: LeaderboardScope) {
    setScope(next);
  }

  const rankedPlayers = useMemo<LeaderboardEntry[]>(() => {
    const filtered =
      scope === "friends"
        ? players.filter((p) => p.isFriend) //oppure se se stesso?
        : players;

    return [...filtered]
      .map((player) => ({
        ...player,
        points:
          timeframe === "week" ? player.weeklyPoints : player.allTimePoints,
      }))
      .sort((a, b) => b.points - a.points)
      .map((player, index) => ({
        ...player,
        rank: index + 1,
      }));
  }, [players, timeframe, scope]);

  const topThree = rankedPlayers.slice(0, 3);
  const restOfRanking = rankedPlayers.slice(3);

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-bg">
      {/* Raggi radiali morbidi dietro il podio */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[56dvh] opacity-65"
        style={{
          background:
            "repeating-conic-gradient(from -10deg at 50% 62%, rgba(255,255,255,0.55) 0deg 14deg, transparent 14deg 28deg)",
          maskImage:
            "radial-gradient(circle at 50% 62%, black 0%, rgba(0,0,0,0.45) 55%, transparent 88%)",
          WebkitMaskImage:
            "radial-gradient(circle at 50% 62%, black 0%, rgba(0,0,0,0.45) 55%, transparent 88%)",
        }}
      />

      {/* 1. HEADER + SWITCH SETTIMANA/SEMPRE + FILTRI TUTTI/AMICI */}
      <header className="relative z-10 shrink-0 px-4 pt-10 pb-1">
        <h1 className="text-center text-[24px] font-extrabold tracking-tight text-text">
          Classifica
        </h1>

        <TabPills
  variant="primary"
  className="mt-3.5"
  tabs={[
    { id: "week", label: "Settimana" },
    { id: "all_time", label: "Sempre" },
  ]}
  activeTab={timeframe}
  setActiveTab={handleTimeframeChange}
/>


        {/* Pillole Tutti / Amici */}
        <Pills
  variant="dark"
  className="mt-3"
  options={[
    {
      id: "all",
      label: "Tutti",
      icon: <Icon icon="lucide:trophy" className="h-3.5 w-3.5 stroke-[2.2]" />,
    },
    {
      id: "friends",
      label: "Amici",
      icon: <Icon icon="lucide:users" className="h-3.5 w-3.5 stroke-[2.2]" />,
    },
  ]}
  selected={scope}
  onSelect={(id) => handleScopeChange(id as "all" | "friends")}
/>
      </header>

      {/* 2. PODIO TOP 3 */}
      <section className="relative z-10 shrink-0 pb-3">
        <LeaderboardPodium
          topThree={topThree}
        />
      </section>

      {/* 3. FOGLIO BIANCO CON LISTA DAL 4° POSTO IN GIÙ */}
      <main className="relative z-10 flex min-h-0 flex-1 flex-col rounded-t-4xl bg-white px-4 pt-4 shadow-soft">
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pb-28">
          {restOfRanking.length > 0 ? (
            restOfRanking.map((player) => (
              <LeaderboardRow
                key={player.user.id}
                player={player}
              />
            ))
          ) : (
            <div className="mt-4 rounded-2xl bg-secondary/10 px-5 py-8 text-center text-sm font-semibold text-text/60">
              Invita altri amici per riempire la classifica!
            </div>
          )}
        </div>
      </main>
      </div>
  )
}