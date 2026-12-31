import { useState } from "react";
import { Icon } from "@iconify/react";
import TabPills from "../../components/layout/TabPills";
import LeaderboardPodium from "../../components/social/LeaderboardPodium";
import LeaderboardRow from "../../components/social/LeaderboardRow";
import Pills from "../../components/ui/Pills";
import Spinner from "../../components/ui/Spinner";
import { socialRepository } from "../../composition";
import { useAsync } from "../../hooks/useStores";

export type LeaderboardTimeframe = "week" | "all";
export type LeaderboardScope = "all" | "friends";

export default function Leaderboard() {
  const [timeframe, setTimeframe] = useState<LeaderboardTimeframe>("week");
  const [scope, setScope] = useState<LeaderboardScope>("all");

  const query = useAsync(
    () => socialRepository.leaderboard(timeframe, scope),
    [timeframe, scope],
  );
  const rankedPlayers = query.data?.data ?? [];
  const topThree = rankedPlayers.slice(0, 3);
  const restOfRanking = rankedPlayers.slice(3);

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-bg">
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

      <header className="relative z-10 shrink-0 px-4 pt-10 pb-1">
        <h1 className="text-center text-[24px] font-extrabold tracking-tight text-text">
          Classifica
        </h1>

        <TabPills
          variant="primary"
          className="mt-3.5"
          tabs={[
            { id: "week", label: "Settimana" },
            { id: "all", label: "Sempre" },
          ]}
          activeTab={timeframe}
          setActiveTab={setTimeframe}
        />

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
          onSelect={(id) => setScope(id as LeaderboardScope)}
        />
      </header>

      <section className="relative z-10 shrink-0 pb-3">
        <LeaderboardPodium topThree={topThree} />
      </section>

      <main className="relative z-10 flex min-h-0 flex-1 flex-col rounded-t-4xl bg-white px-4 pt-4 shadow-soft">
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pb-28">
          {query.loading && rankedPlayers.length === 0 ? (
            <Spinner label="Carico la classifica…" />
          ) : restOfRanking.length > 0 ? (
            restOfRanking.map((player) => (
              <LeaderboardRow key={player.user.id} player={player} />
            ))
          ) : (
            <div className="mt-4 rounded-2xl bg-secondary/10 px-5 py-8 text-center text-sm font-semibold text-text/60">
              {query.error
                ? "Serve internet per caricare la classifica la prima volta."
                : "Invita altri amici per riempire la classifica!"}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
