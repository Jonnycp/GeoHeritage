import { Icon } from "@iconify/react";
import EnteHeader from "../../components/ente/EnteHeader";
import Spinner from "../../components/ui/Spinner";
import { errorMessage } from "../../components/ui/errorMessage";
import { enteRepository } from "../../composition";
import { formatNumberIt } from "../../data/ente";
import { useAsync } from "../../hooks/useStores";

export default function EntePlayers() {
  const players = useAsync(() => enteRepository.players(), []);

  return (
    <div className="flex flex-col gap-5">
      <EnteHeader
        title="Giocatori"
        subtitle="Chi ha giocato i tuoi percorsi, con le eventuali segnalazioni dell'anticheat"
      />

      {players.loading && !players.data && (
        <div className="grid place-items-center rounded-3xl border border-[#e6f0ee] bg-white p-10 shadow-soft">
          <Spinner />
        </div>
      )}

      {!players.loading && !players.data && Boolean(players.error) && (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-3xl bg-[#feeceb] p-5 text-sm font-bold text-[#b42318]"
        >
          <p>{errorMessage(players.error)}</p>
          <button
            type="button"
            onClick={players.reload}
            className="rounded-full bg-white px-4 py-1.5 text-xs font-extrabold text-[#b42318] shadow-soft"
          >
            Riprova
          </button>
        </div>
      )}

      {players.data && players.data.length === 0 && (
        <section className="rounded-3xl border border-[#e6f0ee] bg-white p-8 text-center shadow-soft">
          <h2 className="font-title text-xl font-bold text-text">
            Nessun giocatore ancora
          </h2>
          <p className="mt-2 text-sm font-semibold text-text-darker">
            Appena qualcuno giocherà un tuo percorso comparirà qui.
          </p>
        </section>
      )}

      {players.data && players.data.length > 0 && (
        <section className="overflow-x-auto rounded-3xl border border-[#e6f0ee] bg-white p-5 shadow-soft">
          <table className="w-full min-w-160 text-left text-sm">
            <thead>
              <tr className="border-b border-[#edf4f2] text-xs font-bold uppercase text-text-darker">
                <th className="pb-3">Giocatore</th>
                <th className="pb-3 text-right">Punti</th>
                <th className="pb-3 text-right">Percorsi giocati</th>
                <th className="pb-3 text-right">Ultima partita</th>
                <th className="pb-3 text-right">Anticheat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f6f4]">
              {players.data.map((player) => (
                <tr
                  key={player.id}
                  className={player.flagged ? "bg-[#feeceb]/60" : ""}
                >
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      {player.userImageUrl ? (
                        <img
                          src={player.userImageUrl}
                          alt={player.nickname}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary font-title text-xs font-bold text-white">
                          {player.nickname.slice(0, 1).toUpperCase()}
                        </span>
                      )}
                      <span className="font-extrabold text-text">
                        {player.nickname}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-right font-extrabold tabular-nums text-text">
                    {formatNumberIt(player.points)}
                  </td>
                  <td className="py-3 pr-4 text-right font-bold tabular-nums text-text-darker">
                    {player.routesPlayed}
                  </td>
                  <td className="py-3 pr-4 text-right font-semibold text-text-darker">
                    {player.lastPlayedAt
                      ? new Date(player.lastPlayedAt).toLocaleDateString(
                          "it-IT",
                        )
                      : "—"}
                  </td>
                  <td className="py-3 text-right">
                    {player.flagged ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#feeceb] px-2.5 py-1 text-xs font-extrabold text-[#d94848]">
                        <Icon icon="lucide:shield-alert" className="h-3.5 w-3.5" />
                        Segnalato
                      </span>
                    ) : (
                      <span className="inline-flex items-center rounded-full bg-[#e1f7e4] px-2.5 py-1 text-xs font-extrabold text-[#248a4d]">
                        OK
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
