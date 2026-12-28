import { useState } from "react";
import SearchBar from "../../components/ui/Searchbar";
import ProfileBadge from "../../components/layout/ProfileBadge";
import gabbiano from "../../../assets/mascot/gabbianoFelice.svg";
import Pills from "../../components/ui/Pills";
import NearbyRoutes from "../../components/route/NearbyRoutes";
import ExploreMap from "../../components/map/Exploremap";
import type { MapStop } from "../../components/map/MapMarker";
import { MOCK_ROUTES } from "../../data/routes";
import { useNavigate } from "react-router";

const MOCK_STOPS: MapStop[] = MOCK_ROUTES.flatMap((route) =>
  route.stops.map((stop) => ({ id: `${route.id}-${stop.id}`, name: stop.name, lat: stop.lat, lng: stop.lng, color: stop.color }))
);

const routes = MOCK_ROUTES.map(({ distanceMeters, ...route }) => ({ route, distanceMeters }));


const FILTERS = ["Tutti", "Preferiti", "Del tuo InfoPoint"];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("Tutti");
  const navigate = useNavigate();

  return (
    <main className="flex h-dvh w-full flex-col">
      <div className="relative z-20 shrink-0 bg-bg pb-3">
        <header className="flex items-center gap-3 px-4 pt-9">
          <SearchBar value={query} onChange={setQuery} />
          <ProfileBadge
            imageUrl={gabbiano}
            onClick={() => navigate("/profilo")}
            lvl={2}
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

      <div className="relative pt-3 flex-1 w-full">
        <Pills
          options={FILTERS}
          selected={activeFilter}
          onSelect={setActiveFilter}
        />
        <div className="absolute inset-0 isolate">
          <ExploreMap
            stops={MOCK_STOPS}
            onSelectStop={(stop) => console.log("Tappa cliccata:", stop.name)}
          />
        </div>
      
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 pb-24">
          <NearbyRoutes
            routes={routes}
            onSwipe={() => {}}
            onClick={(id) => navigate(`/percorso/${id}`)}
          />
        </div>
      </div>
    </main>
  );
}
