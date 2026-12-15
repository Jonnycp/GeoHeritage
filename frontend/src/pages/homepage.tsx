import { useState } from "react";
import SearchBar from "../components/ui/Searchbar";
import ProfileBadge from "../components/ui/ProfileBadge";
import profileImg from "../../assets/jo.png"; 
import Pills from "../components/ui/Pill";
import Tabar, { type TabId } from "../components/ui/Tabar";

export default function HomePage() {
  const FILTERS = ["Tutti", "Nuovi", "Preferiti", "Amici"];
  const [query, setQuery] = useState("");

  const [activeFilter, setActiveFilter] = useState("Tutti");

  const [activeTab, setActiveTab] = useState<TabId>("esplora");
  

  return (
    <div className="min-h-screen pb-24">
      <header className="flex items-center gap-3 p-4">
        <SearchBar value={query} onChange={setQuery} />
        <ProfileBadge
          imageUrl={profileImg}
          onClick={() => alert("SEI STATO JONNYZZATO")}
        />
      </header>

      <div className="Pilloline">
        <Pills
            options={FILTERS}
            selected={activeFilter}
            onSelect={setActiveFilter}
          />
      </div>

      <footer>
        <Tabar activeTab={activeTab} onSelectTab={setActiveTab} />
      </footer>

    </div>
  );
}