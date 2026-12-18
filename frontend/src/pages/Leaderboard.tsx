import { useMemo, useState } from "react";
import BottomNavBar from "../components/ui/BottomNavBar";
import LeaderboardPodium, {
  type LeaderboardPlayer,
  type RankedPlayer,
} from "../components/ui/LeaderboardPodium";
import LeaderboardRow from "../components/ui/LeaderboardRow";

export type LeaderboardTimeframe = "week" | "all_time";
export type LeaderboardScope = "all" | "friends";

export interface LeaderboardPageProps {
  players?: LeaderboardPlayer[];
  initialTimeframe?: LeaderboardTimeframe;
  initialScope?: LeaderboardScope;
  onChangeFilters?: (filters: {
    timeframe: LeaderboardTimeframe;
    scope: LeaderboardScope;
  }) => void;
  onSelectPlayer?: (player: RankedPlayer) => void;
}

const MOCK_PLAYERS: LeaderboardPlayer[] = [
  {
    id: "sofia",
    name: "Sofia",
    avatarColor: "#1aa994",
    weeklyPoints: 1240,
    allTimePoints: 4820,
    isFriend: true,
  },
  {
    id: "giulia",
    name: "Giulia",
    avatarColor: "#f06565",
    weeklyPoints: 1105,
    allTimePoints: 3910,
    isFriend: true,
  },
  {
    id: "davide",
    name: "Davide",
    avatarColor: "#8b72e8",
    weeklyPoints: 980,
    allTimePoints: 4150,
    isFriend: false,
  },
  {
    id: "elena",
    name: "Elena",
    avatarColor: "#f38b47",
    weeklyPoints: 820,
    allTimePoints: 2940,
    isFriend: true,
  },
  {
    id: "luca",
    name: "Luca",
    avatarColor: "#1aa994",
    weeklyPoints: 640,
    allTimePoints: 2480,
    isCurrentUser: true,
    isFriend: true,
  },
  {
    id: "marco",
    name: "Marco",
    avatarColor: "#214459",
    weeklyPoints: 610,
    allTimePoints: 2790,
    isFriend: true,
  },
  {
    id: "chiara",
    name: "Chiara",
    avatarColor: "#f9c835",
    weeklyPoints: 575,
    allTimePoints: 1860,
    isFriend: false,
  },
  {
    id: "daniele",
    name: "Daniele",
    avatarColor: "#26b59f",
    weeklyPoints: 490,
    allTimePoints: 2120,
    isFriend: true,
  },
];

export default function Leaderboard({
  players = MOCK_PLAYERS,
  initialTimeframe = "week",
  initialScope = "all",
  onChangeFilters,
  onSelectPlayer,
}: LeaderboardPageProps) {
  const [timeframe, setTimeframe] =
    useState<LeaderboardTimeframe>(initialTimeframe);
  const [scope, setScope] = useState<LeaderboardScope>(initialScope);

  function handleTimeframeChange(next: LeaderboardTimeframe) {
    setTimeframe(next);
    onChangeFilters?.({ timeframe: next, scope });
  }

  function handleScopeChange(next: LeaderboardScope) {
    setScope(next);
    onChangeFilters?.({ timeframe, scope: next });
  }

  const rankedPlayers = useMemo<RankedPlayer[]>(() => {
    const filtered =
      scope === "friends"
        ? players.filter((p) => p.isFriend || p.isCurrentUser)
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
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-gradient-to-b from-[#c8ebf0] via-[#d8f1ee] to-[#d5edf4]">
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

        {/* Switcher Settimana / Sempre */}
        <div className="mt-3.5 flex items-center rounded-full bg-white/85 p-1.5 shadow-soft backdrop-blur-xs">
          {(
            [
              { id: "week", label: "Settimana" },
              { id: "all_time", label: "Sempre" },
            ] as const
          ).map((tab) => {
            const isActive = timeframe === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTimeframeChange(tab.id)}
                className={`flex-1 cursor-pointer rounded-full py-2.5 text-sm font-extrabold transition-all ${
                  isActive
                    ? "bg-primary text-white shadow-sm"
                    : "text-text/60"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Pillole Tutti / Amici */}
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleScopeChange("all")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all active:scale-95 ${
              scope === "all"
                ? "bg-text text-white shadow-soft"
                : "bg-white text-text shadow-soft"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
            >
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
            <span>Tutti</span>
          </button>

          <button
            type="button"
            onClick={() => handleScopeChange("friends")}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all active:scale-95 ${
              scope === "friends"
                ? "bg-text text-white shadow-soft"
                : "bg-white text-text shadow-soft"
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            <span>Amici</span>
          </button>
        </div>
      </header>

      {/* 2. PODIO TOP 3 */}
      <section className="relative z-10 shrink-0 pb-3">
        <LeaderboardPodium
          topThree={topThree}
          onSelectPlayer={onSelectPlayer}
        />
      </section>

      {/* 3. FOGLIO BIANCO CON LISTA DAL 4° POSTO IN GIÙ */}
      <main className="relative z-10 flex min-h-0 flex-1 flex-col rounded-t-[32px] bg-white px-4 pt-4 shadow-[0_-6px_24px_rgba(15,23,42,0.06)]">
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pb-28">
          {restOfRanking.length > 0 ? (
            restOfRanking.map((player) => (
              <LeaderboardRow
                key={player.id}
                player={player}
                onClick={onSelectPlayer}
              />
            ))
          ) : (
            <div className="mt-4 rounded-[22px] bg-[#f4f8f7] px-5 py-8 text-center text-sm font-semibold text-text/60">
              Invita altri amici per riempire la classifica!
            </div>
          )}
        </div>
      </main>

      {/* 4. BOTTOM NAV BAR FISSA IN BASSO */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pb-5">
        <div className="pointer-events-auto">
          <BottomNavBar activeTab="leaderboard" />
        </div>
      </div>
    </div>
  );
}