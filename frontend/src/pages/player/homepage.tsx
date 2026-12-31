import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Icon } from "@iconify/react";
import type { RouteSummary } from "@geoheritage/types";
import gabbiano from "../../../assets/mascot/gabbianoFelice.svg";
import ProfileBadge from "../../components/layout/ProfileBadge";
import ExploreMap from "../../components/map/Exploremap";
import type { MapStop } from "../../components/map/MapMarker";
import NearbyRoutes from "../../components/route/NearbyRoutes";
import Input from "../../components/ui/Input";
import Pills from "../../components/ui/Pills";
import { config, poiRepository } from "../../composition";
import type { NearbyFilter } from "../../data/repositories/IPoiRepository";
import { useGeolocation } from "../../hooks/useGeolocation";
import { useAsync, useFavoriteRoutes, useMe } from "../../hooks/useStores";

const FALLBACK_CENTER = { lat: 41.1268, lng: 16.8726 };
const FILTER_OPTIONS = ["Tutti", "Preferiti", "Nuovi", "Amici"];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("Tutti");
  const navigate = useNavigate();
  const me = useMe();
  const favIds = useFavoriteRoutes();
  const { coords } = useGeolocation();

  const center = coords ?? FALLBACK_CENTER;
  const apiFilter: NearbyFilter =
    activeFilter === "Nuovi"
      ? "new"
      : activeFilter === "Amici"
        ? "friends"
        : "all";

  const routesQuery = useAsync(
    () =>
      poiRepository.getNearbyRoutes(
        center.lat,
        center.lng,
        config.nearbyRadiusMeters,
        apiFilter,
      ),
    [
      Math.round(center.lat * 1000),
      Math.round(center.lng * 1000),
      apiFilter,
    ],
  );

  const visibleRoutes = useMemo<RouteSummary[]>(() => {
    const all = routesQuery.data ?? [];
    const q = query.trim().toLowerCase();
    return all.filter((route) => {
      if (activeFilter === "Preferiti" && !favIds.includes(route.id)) {
        return false;
      }
      if (!q) return true;
      return (
        route.title.toLowerCase().includes(q) ||
        route.area.toLowerCase().includes(q)
      );
    });
  }, [routesQuery.data, activeFilter, favIds, query]);

  const mapStops = useMemo<MapStop[]>(
    () =>
      visibleRoutes.flatMap((route) =>
        route.stops.map((stop) => ({
          id: `${route.id}-${stop.id}`,
          name: stop.name,
          lat: stop.lat,
          lng: stop.lng,
          color: stop.color,
        })),
      ),
    [visibleRoutes],
  );

  return (
    <main className="flex h-dvh w-full flex-col">
      <div className="relative z-20 shrink-0 bg-bg pb-3">
        <header className="flex items-center gap-3 px-4 pt-9">
          <Input
            id="routes-search"
            type="text"
            variant="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onClear={() => setQuery("")}
            placeholder="Cerca percorsi vicino a te"
            className="min-w-0 flex-1"
            icon={<Icon icon="lucide:search" className="h-5 w-5 stroke-[2.2]" />}
          />
          <ProfileBadge
            imageUrl={me?.userImageUrl || gabbiano}
            onClick={() => navigate("/profilo")}
            lvl={me?.level ?? 1}
          />
        </header>
        <svg
          viewBox="0 0 390 14"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-3 left-0 h-3.5 w-full text-[#bfe3ee]"
        >
          <path d="M0,0 Q95,14 195,7 T390,4 L390,0 Z" fill="currentColor" />
        </svg>
      </div>

      <div className="relative flex-1 w-full pt-3">
        <Pills
          options={FILTER_OPTIONS}
          selected={activeFilter}
          onSelect={setActiveFilter}
        />
        <div className="absolute inset-0 isolate">
          <ExploreMap
            stops={mapStops}
            onSelectStop={(stop) => {
              const routeId = String(stop.id).split("-")[0];
              if (routeId) navigate(`/percorso/${routeId}`);
            }}
          />
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 pb-24">
          <NearbyRoutes
            routes={visibleRoutes}
            onSwipe={() => undefined}
            onClick={(routeId) => navigate(`/percorso/${routeId}`)}
          />
        </div>
      </div>
    </main>
  );
}
