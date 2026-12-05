import { useNavigate } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import { useSearchBar } from "../hooks/useSearchBar";
import tempPFP from "../../../YugenAssits/Avatar_Placeholder.png";
import tempPoster from "../../../YugenAssits/Cover_Placeholder.png";

import * as React from "react";
interface SearchBarProps {
  onSearch?: () => void;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  const navigate = useNavigate();
  const { searchInput, setSearchInput, searchResults, loading } =
    useSearchBar();
  const showDropdown = searchResults.length > 0 && searchInput.trim() !== "";

  // One cache-buster per result set, so avatars don't reload on every render
  const cacheBust = React.useMemo(() => Date.now(), [searchResults]);

  const handleSelect = (option: any) => {
    setSearchInput("");
    if (option?.type === "film") navigate(`/watch?uuid=${option.uuid}`);
    if (option?.type === "user") navigate(`/@?username=${option.username}`);
    if (option?.type === "challenge")
      navigate(`/challenges/${option.challenge_id}`);
  };

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      <FiSearch
        aria-hidden="true"
        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted pointer-events-none"
        size={16}
      />
      <input
        type="text"
        value={searchInput}
        aria-label="Search"
        onChange={(e) => setSearchInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && searchInput.trim()) {
            e.preventDefault();
            onSearch?.();
            navigate(`/search?query=${encodeURIComponent(searchInput)}`);
          }
        }}
        placeholder="Search by title, filmmaker, or description"
        className={`w-full pl-9 pr-10 py-2 rounded-lg border border-border bg-surface text-foreground text-sm placeholder:text-muted transition-colors ${focusRing}`}
      />

      {loading && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <div className="w-4 h-4 border-2 border-brand border-t-transparent rounded-full animate-spin motion-reduce:animate-none" />
        </div>
      )}

      {showDropdown && (
        <ul className="absolute z-50 mt-2 w-full max-h-80 overflow-y-auto bg-background text-foreground border border-border rounded-lg shadow-lg p-1">
          {searchResults.map((option, idx) => (
            <li key={idx}>
              <button
                type="button"
                onClick={() => handleSelect(option)}
                className={`flex w-full items-center gap-3 px-2 py-2 rounded-md text-left hover:bg-surface-2 transition-colors cursor-pointer ${focusRing}`}
              >
                <img
                  src={
                    option.type === "film"
                      ? `https://posters.try-yugen.com/${option.poster}`
                      : `https://pfps.try-yugen.com/${option.pfp}?t=${cacheBust}`
                  }
                  alt=""
                  onError={(e) => {
                    const target = e.currentTarget;

                    if (option.type === "film") {
                      target.src = tempPoster;
                    } else if (option.type === "user") {
                      target.src = tempPFP;
                    }
                  }}
                  className={`flex-shrink-0 object-cover bg-surface-2 border border-border ${
                    option.type === "film"
                      ? "w-10 h-14 rounded-md"
                      : option.type === "user"
                        ? "w-10 h-10 rounded-full"
                        : "w-12 h-8 rounded-md"
                  }`}
                />

                <span className="text-sm truncate">
                  {option.type === "film" && option.title}
                  {option.type === "user" && "@" + option.username}
                  {option.type === "challenge" && option.challenge_name}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {!loading && searchInput.trim() !== "" && searchResults.length === 0 && (
        <div className="absolute z-50 mt-2 w-full px-3 py-2 bg-background border border-border rounded-lg shadow-lg text-sm text-muted">
          No results found
        </div>
      )}
    </div>
  );
};

export default SearchBar;
