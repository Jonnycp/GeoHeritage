import type { RoutePackage, RouteRun } from "@geoheritage/types";
import { game, poiRepository } from "../composition";
import { useAsync, useGameVersion } from "./useStores";

/** Pacchetto scaricato e partita locale di un percorso (ricaricati a ogni mutazione di gioco) */
export function useGameSession(routeId: string, runId?: string) {
  const version = useGameVersion();
  const pkg = useAsync(() => poiRepository.getRoutePackage(routeId), [routeId]);
  const run = useAsync<RouteRun | null>(
    async () => (runId ? ((await game.getRun(runId)) ?? null) : game.activeRun(routeId)),
    [routeId, runId, version],
  );
  return {
    loading: pkg.loading || (run.loading && run.data === undefined),
    pkg: (pkg.data ?? null) as RoutePackage | null,
    run: run.data ?? null,
  };
}
