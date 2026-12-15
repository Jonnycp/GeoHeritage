import { useState } from "react";
import SearchBar from "../components/ui/Searchbar";
import ProfileBadge from "../components/ui/ProfileBadge";
import profileImg from "../../assets/jo.png"; 
import Pills from "../components/ui/Pill";
import Tabar, { type TabId } from "../components/ui/Tabar";
import NearbyRoutes, { type RouteItem } from "../components/ui/NearbyRoutes";

const MOCK_ROUTES: RouteItem[] = [
  {
    id: 1,
    imageUrl: "../../assets/jo.png",
    title: "Tracce di San Nicola",
    plays: 326,
    durationMinutes: 90,
    stopsCount: 5,
    distanceMeters: 350,
    badge: "Consigliato",
  },
  {
    id: 2,
    imageUrl: "../../assets/jo.png",
    title: "Bari Vecchia Segreta",
    plays: 148,
    durationMinutes: 60,
    stopsCount: 4,
    distanceMeters: 500,
  },
];

export default function HomePage() {
  const FILTERS = ["Tutti", "Nuovi", "Preferiti", "Amici"];
  const [query, setQuery] = useState("");

  const [activeFilter, setActiveFilter] = useState("Tutti");

  const [activeTab, setActiveTab] = useState<TabId>("esplora");
  

  return (
    <div className="relative flex h-dvh w-full flex-col overflow-hidden pb-24">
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