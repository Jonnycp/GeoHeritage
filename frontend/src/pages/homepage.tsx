import { useState } from "react";
import SearchBar from "../components/ui/Searchbar";
import ProfileBadge from "../components/ui/ProfileBadge";
import profileImg from "../../assets/profilo.png"; // <-- metti il nome vero del file

export default function HomePage() {
  const [query, setQuery] = useState("");

  return (
    <div className="min-h-screen bg-[#cde8ec]">
      <header className="flex items-center gap-3 p-4">
        <SearchBar value={query} onChange={setQuery} />
        <ProfileBadge
          imageUrl={profileImg}
          onClick={() => alert("SEI STATO JONNYZZATO")}
        />
      </header>
    </div>
  );
}