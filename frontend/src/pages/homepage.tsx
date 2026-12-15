import { useState } from "react";
import SearchBar from "../components/ui/Searchbar";
import ProfileBadge from "../components/ui/ProfileBadge";
import profileImg from "../../assets/jo.png"; 
import Pills from "../components/ui/Pill";
import Tabar, { type TabId } from "../components/ui/Tabar";
import NearbyRoutes, { type RouteItem } from "../components/ui/NearbyRoutes";
import ExploreMap, { type MapStop } from "../components/ui/Exploremap";

//Questo ovviamente verrà tolto è solo per provare
const MOCK_ROUTES: RouteItem[] = [
  {
    id: 1,
    imageUrl: "../../assets/dani.png",
    title: "Tracce di San Nicola",
    plays: 326,
    durationMinutes: 90,
    stopsCount: 5,
    distanceMeters: 350,
    badge: "Consigliato",
  },
  {
    id: 2,
    imageUrl: "../../assets/barba.png",
    title: "Bari Vecchia Segreta",
    plays: 148,
    durationMinutes: 60,
    stopsCount: 4,
    distanceMeters: 500,
  },

  {
    id: 3,
    imageUrl: "../../assets/fede.png",
    title: "Qualcuno si è laureata",
    plays: 28,
    durationMinutes: 10,
    stopsCount: 2,
    distanceMeters: 1000,
  },

  {
    id: 4,
    imageUrl: "../../assets/jo.png",
    title: "Stai Hackerando Lan Schooles?",
    plays: 156,
    durationMinutes: 14,
    stopsCount: 7,
    distanceMeters: 1500,
  },
];

const MOCK_STOPS: MapStop[] = [
  { id: 1, name: "Basilica di San Nicola", lat: 41.1302, lng: 16.8703, color: "secondary" },
  { id: 2, name: "Piazza Mercantile", lat: 41.1268, lng: 16.8726, color: "primary" },
  { id: 3, name: "Castello Svevo", lat: 41.1282, lng: 16.8668, color: "yellow" },
];

export default function HomePage() {
  const FILTERS = ["Tutti", "Nuovi", "Preferiti", "Amici"];
  const [query, setQuery] = useState("");

  const [activeFilter, setActiveFilter] = useState("Tutti");

  const [activeTab, setActiveTab] = useState<TabId>("esplora");
  

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden pb-24">
        {/* SFONDO: Mappa a tutto schermo */}
        <div className="absolute inset-0 z-0">
            <ExploreMap
                stops={MOCK_STOPS}
                onSelectStop={(stop) => console.log("Tappa cliccata:", stop.name)}
        />
    </div>
      <header className="flex items-center gap-3 p-4">
        <SearchBar value={query} onChange={setQuery} />
        <ProfileBadge
          imageUrl={profileImg}
          onClick={() => alert("STAI HACKERANDO LAN SCHOOL FILES?")}
        />
      </header>

      <div className="Pilloline">
        <Pills
            options={FILTERS}
            selected={activeFilter}
            onSelect={setActiveFilter}
          />
      </div>

      <main className="pointer-events-none flex-1" />

      <NearbyRoutes
        routes={MOCK_ROUTES}
        onSeeAll={() => console.log("Vedi tutti")}
        onOpenRoute={(id) => console.log("Apri percorso", id)}
        />

      <footer>
        <Tabar activeTab={activeTab} onSelectTab={setActiveTab} />
      </footer>

    </div>
  );
}