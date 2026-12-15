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

  function jo()  {
    setActiveTab("profilo")
    alert("Stai hackerando ancora?")
  }
  

 return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden">
      {/* TOP: Sfondo azzurro + Search + Pillole (sopra alla mappa) */}
      <div className="relative z-20 shrink-0 bg-gradient-to-b from-[#bfe3ee] to-[#d5eff4] pb-3">
        <header className="flex items-center gap-3 px-4 pt-9 pb-3">
          <SearchBar value={query} onChange={setQuery} />
          <ProfileBadge
              imageUrl={profileImg}
              onClick={jo}
          />
        </header>

        <Pills
          options={FILTERS}
          selected={activeFilter}
          onSelect={setActiveFilter}
        />

        {/* Ondina bianca morbida di stacco tra le pillole e la mappa */}
        <svg
          viewBox="0 0 390 14"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-3 left-0 h-3.5 w-full text-white/90"
        >
          <path
            d="M0,0 Q95,14 195,7 T390,4 L390,0 Z"
            fill="currentColor"
          />
        </svg>
      </div>

      {/* RESTO DELLO SCHERMO: Mappa da sotto le pillole fino in fondo */}
      <div className="relative flex-1 w-full overflow-hidden">
        <div className="absolute inset-0 z-0 isolate">
          <ExploreMap
            stops={MOCK_STOPS}
            onSelectStop={(stop) => console.log("Tappa cliccata:", stop.name)}
          />
        </div>

        {/* Card "Percorsi vicini a te" appoggiata in basso sopra la mappa */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 pb-24">
          <div className="pointer-events-none">
            <NearbyRoutes
              routes={MOCK_ROUTES}
              onSeeAll={() => console.log("Vedi tutti")}
              onOpenRoute={(id) => console.log("Apri percorso", id)}
            />
          </div>
        </div>
      </div>

      <Tabar activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
}