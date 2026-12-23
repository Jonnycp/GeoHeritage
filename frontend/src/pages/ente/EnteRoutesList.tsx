import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import Button from "../../components/ui/Button";
import EnteHeader from "../../components/ente/EnteHeader";
import { errorMessage } from "../../components/ui/errorMessage";
import { enteRepository } from "../../composition";
import type { EnteRouteRow } from "@geoheritage/types";

export default function EnteRoutesList() {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState<EnteRouteRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    enteRepository.routes().then(
      (data) => {
        if (active) setRoutes(data);
      },
      (requestError: unknown) => {
        if (active) setError(errorMessage(requestError));
      },
    );
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <EnteHeader
        title="I tuoi percorsi"
        subtitle="Crea e gestisci gli itinerari della tua città"
        actions={
          <Button
            type="button"
            onClick={() => navigate("/ente/percorsi/nuovo")}
            className="w-auto! inline-flex items-center gap-1.5 px-5! py-2.5! text-sm!"
          >
            <Icon icon="lucide:plus" className="h-4 w-4" />
            Nuovo percorso
          </Button>
        }
      />

      {error && (
        <p role="alert" className="rounded-2xl bg-[#feeceb] p-4 font-bold text-[#b42318]">
          {error}
        </p>
      )}
      {!routes && !error && (
        <p role="status" className="font-bold text-text-darker">
          Caricamento percorsi…
        </p>
      )}
      {routes?.length === 0 && (
        <section className="rounded-3xl border border-[#e6f0ee] bg-white p-8 text-center shadow-soft">
          <h2 className="font-title text-xl font-bold">Nessun percorso ancora</h2>
          <p className="mt-2 text-sm text-text-darker">
            Crea il tuo primo itinerario e aggiungi tappe sulla mappa.
          </p>
        </section>
      )}
      {!!routes?.length && (
        <section className="overflow-x-auto rounded-3xl border border-[#e6f0ee] bg-white p-5 shadow-soft">
          <table className="w-full min-w-[620px] text-left">
            <thead>
              <tr className="border-b border-[#edf4f2] text-xs font-bold text-text-darker">
                <th className="pb-3">Percorso</th>
                <th className="pb-3">Stato</th>
                <th className="pb-3">Giocate</th>
                <th className="pb-3">Completamento</th>
                <th className="pb-3">Valutazione</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f0f6f4]">
              {routes.map((route) => (
                <tr
                  key={route.id}
                  onClick={() => navigate(`/ente/percorsi/${route.id}`)}
                  className="cursor-pointer hover:bg-[#f7fbfa]"
                >
                  <td className="py-3 pr-4 font-extrabold">{route.title}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                        route.status === "published"
                          ? "bg-[#e1f7e4] text-[#248a4d]"
                          : "bg-alert text-[#a57b00]"
                      }`}
                    >
                      {route.status === "published" ? "Pubblicato" : "Bozza"}
                    </span>
                  </td>
                  <td className="py-3 pr-4">{route.plays}</td>
                  <td className="py-3 pr-4">{route.completionRate}%</td>
                  <td className="py-3">
                    {route.rating === null
                      ? "—"
                      : route.rating.toFixed(1).replace(".", ",")}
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
