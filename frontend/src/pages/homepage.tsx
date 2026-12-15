import { useState } from "react";
import SearchBar from "../components/ui/Searchbar";
import ProfileBadge from "../components/ui/ProfileBadge";
import profileImg from "../../assets/jo.png"; 
import FilterPills from "../components/ui/Pill";

export default function HomePage() {
  const FILTERS = ["Tutti", "Nuovi", "Preferiti", "Amici"];
  const [query, setQuery] = useState("");

  const [activeFilter, setActiveFilter] = useState("Tutti");
  

  return (
    <div className="min-h-screen bg-[#cde8ec]">
      <header className="flex items-center gap-3 p-4">
        <SearchBar value={query} onChange={setQuery} />
        <ProfileBadge
          imageUrl={profileImg}
          onClick={() => alert("SEI STATO JONNYZZATO")}
        />
      </header>

      <div className="Pilloline">
        <FilterPills
            options={FILTERS}
            selected={activeFilter}
            onSelect={setActiveFilter}
          />
      </div>

    </div>
  );
}