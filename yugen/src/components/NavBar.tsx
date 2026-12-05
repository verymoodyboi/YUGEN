import "../App.css";
import SearchBar from "../features/search/components/SearchBar";
import supabase from "../lib/supabaseClient";
import { useNavigate } from "react-router-dom";
import PillNav from "../SmallComponents/PillNav";
import { useState, useRef, useEffect } from "react";
import { FiSearch, FiBell } from "react-icons/fi";
import { useTheme } from "../contexts/ThemeContext";

// PillNav takes raw color strings (it animates them with GSAP), so it can't
// read the CSS variables. These mirror the tokens in App.css.
const PILL_COLORS = {
  light: {
    pill: "#f4f4f5",
    text: "#022C22",
    hoverText: "#047857",
  },
  dark: {
    pill: "#1c1c1c",
    text: "#ecfdf5",
    hoverText: "#34d399",
  },
} as const;

// ASSUMPTION: a light-on-dark variant of the logo exists next to the current one.
const LOGO_URL = {
  light: "https://assets.try-yugen.com/yugen_logo_dark.svg",
  dark: "https://assets.try-yugen.com/yugen_logo_light.svg",
} as const;

function NavBar() {
  const navigate = useNavigate();
  const { resolvedTheme } = useTheme();
  const colors = PILL_COLORS[resolvedTheme];
  const [searchOpen, setSearchOpen] = useState(false);
  const [animateOpen, setAnimateOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  const logOut = async () => {
    await supabase.auth.signOut();
    navigate("/LoginPage");
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
        setAnimateOpen(false);
        setTimeout(() => setSearchOpen(false), 300);
      }
    };
    if (searchOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [searchOpen]);

  const handleOpenSearch = (e: React.MouseEvent) => {
    e.preventDefault();
    setSearchOpen(true);
    setTimeout(() => setAnimateOpen(true), 10);
  };

  return (
    <div className="absolute -top-2 left-1 w-[115px] h-[8vh] z-50">
      <PillNav
        logo={LOGO_URL[resolvedTheme]}
        items={[
          {
            label: (
              <span className="flex items-center gap-2">
                <FiSearch size={16} />
                Search
              </span>
            ),
            href: "/",
            onClick: handleOpenSearch,
          },
          {
            label: (
              <span className="flex items-center gap-2">
                <FiBell size={16} />
                Notifications
              </span>
            ),
            href: "/notifications",
          },
        ]}
        activeHref="/"
        className="custom-nav"
        ease="power2.easeOut"
        baseColor="transparent"
        pillColor={colors.pill}
        hoveredPillTextColor={colors.hoverText}
        pillTextColor={colors.text}
      />

      {searchOpen && (
        <div
          className={`fixed inset-0 z-[100000000000000000] flex flex-col items-center justify-start bg-transparent pointer-events-none`}
        >
          <div
            ref={drawerRef}
            onClick={(e) => e.stopPropagation()}
            className={`w-full h-[50vh] bg-surface text-foreground rounded-b-xl border-b border-border shadow-lg flex flex-col items-center p-4 
                        transform transition-transform duration-300 ease-in-out pointer-events-auto
                        ${animateOpen ? "translate-y-0" : "-translate-y-full"}`}
          >
            <div className="w-full h-[10vh] flex justify-center items-center z-10000000000">
              <SearchBar
                onSearch={() => {
                  setAnimateOpen(false);
                  setTimeout(() => setSearchOpen(false), 300);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default NavBar;
