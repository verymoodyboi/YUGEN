import { useState, type ComponentType } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import send_icon from "../YugenAssits/menu_icons/send_temp.png";

import AuthActionGuard from "./clickWrapper";
import ThemeToggle from "./ThemeToggle";
import {
  WatchlistIcon,
  HistoryIcon,
  PlaylistIcon,
  SubscriptionsIcon,
  FilmmapIcon,
  GenresIcon,
  RandomIcon,
  ReportIcon,
  ContactIcon,
  MaskIcon,
} from "./MenuIcons";

type SideMenuProps = {
  mode?: "desktop" | "mobile";
  onOpenReport?: () => void;
  onOpenContact?: () => void;
};

interface NavLink {
  title: string;
  path: string;
}

type IconComponent = ComponentType<{ className?: string }>;

const PokesIcon: IconComponent = ({ className }) => (
  <MaskIcon src={send_icon} className={className} />
);

const navigationLinks: NavLink[] = [
  { title: "About", path: "/about" },
  { title: "Privacy Policy", path: "/yugen-privacy-policy.html" },
  { title: "Terms of Service", path: "/yugen-terms.html" },
];

const SectionTitle = ({ children }: { children: string }) => (
  <h2 className="px-3 pb-1 text-xs font-medium text-muted">{children}</h2>
);

interface MenuButtonProps {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  badge?: string | number;
  icon?: IconComponent;
  active?: boolean;
}

const MenuButton = ({
  label,
  onClick,
  disabled,
  badge,
  icon: Icon,
  active,
}: MenuButtonProps) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    aria-current={active ? "page" : undefined}
    className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors
      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand ${
        disabled
          ? "cursor-not-allowed text-muted/50"
          : active
            ? "bg-brand-soft text-brand"
            : "text-foreground hover:bg-surface-2"
      }`}
  >
    {/* Icons paint themselves with the brand tokens (see MenuIcons.tsx) */}
    {Icon && (
      <Icon className={`h-5 w-5 shrink-0 ${disabled ? "opacity-50" : ""}`} />
    )}

    <span className="truncate">{label}</span>

    {badge !== undefined && (
      <span className="ml-auto rounded-full bg-surface-2 px-2 py-0.5 text-xs font-normal text-muted">
        {badge}
      </span>
    )}
  </button>
);

function SideMenu({
  mode = "desktop",
  onOpenReport,
  onOpenContact,
}: SideMenuProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { userInfo } = useAuth();
  const [open, setOpen] = useState(false);

  const go = (path: string, closeMenu = true) => {
    navigate(path);
    if (closeMenu) setOpen(false);
  };

  const MenuContent = (
    <div className="no-scrollbar flex h-full w-full flex-col gap-5 overflow-y-auto p-4">
      <div className="flex flex-col gap-0.5">
        <SectionTitle>Your library</SectionTitle>
        <MenuButton
          label="Watchlist"
          icon={WatchlistIcon}
          active={pathname === "/watchlist"}
          onClick={() => go("/watchlist")}
          badge={userInfo?.watchlist_count || "0"}
        />
        <MenuButton
          label="History"
          icon={HistoryIcon}
          active={pathname === "/history"}
          onClick={() => go("/history")}
        />
        <MenuButton
          label="Playlists"
          icon={PlaylistIcon}
          active={pathname === "/playlists"}
          onClick={() => go("/playlists")}
        />
        <MenuButton
          label="Subscriptions"
          icon={SubscriptionsIcon}
          active={pathname === "/subs"}
          onClick={() => go("/subs")}
        />
      </div>

      <div className="flex flex-col gap-0.5">
        <SectionTitle>Community</SectionTitle>
        <MenuButton
          label="Yūgen map"
          icon={FilmmapIcon}
          active={pathname === "/globe"}
          onClick={() => go("/globe")}
        />
        <MenuButton
          label="Pokes"
          icon={PokesIcon}
          active={pathname === "/Pokes"}
          onClick={() => go("/Pokes")}
        />
      </div>

      <div className="flex flex-col gap-0.5">
        <SectionTitle>Explore</SectionTitle>
        <MenuButton
          label="Surprise me"
          icon={RandomIcon}
          active={pathname === "/random"}
          onClick={() => go("/random")}
        />
        <MenuButton
          label="Genres"
          icon={GenresIcon}
          active={pathname === "/genres"}
          onClick={() => go("/genres")}
        />
      </div>

      <div className="flex flex-col gap-0.5">
        <SectionTitle>Help</SectionTitle>
        <MenuButton
          label="Contact us"
          icon={ContactIcon}
          onClick={onOpenContact}
        />
        <AuthActionGuard>
          <MenuButton
            label="Support"
            icon={ReportIcon}
            onClick={onOpenReport}
          />
        </AuthActionGuard>
      </div>

      <div className="mt-auto flex flex-col gap-4 border-t border-border px-3 pt-4">
        <nav aria-label="More" className="flex flex-col gap-2">
          <h3 className="text-xs font-medium text-muted">More</h3>
          {navigationLinks.map((link) => (
            <a
              key={link.title}
              href={link.path}
              className="text-sm text-muted transition-colors hover:text-foreground"
            >
              {link.title}
            </a>
          ))}
        </nav>

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-muted">Appearance</span>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );

  if (mode === "desktop") return <>{MenuContent}</>;

  return (
    <>
      {!open && (
        <button
          className="
            fixed bottom-[calc(1.5rem+env(safe-area-inset-bottom))] left-6 z-50
            py-2 px-5
            text-sm font-medium
            border border-border
            bg-background/80
            text-foreground
            rounded-full shadow-lg
            backdrop-blur-sm
            hover:bg-surface-2
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand
            transition-colors duration-200
            z-100000000000000
          "
          onClick={() => setOpen(true)}
        >
          Browse
        </button>
      )}

      {/* Container has no background. While closed it is `invisible`, so no
          full-screen fixed element is left on the page for Safari to sample or
          composite (a dimmed, blurred, full-screen layer left behind is what
          made the page look cropped after opening the menu). */}
      <div
        aria-hidden={!open}
        className={`fixed inset-0 z-[9999] transition-[visibility] duration-300 ${
          open ? "visible" : "invisible pointer-events-none"
        }`}
      >
        {/* Dim layer: oversized vertically so it also covers the strips under
            the status bar / toolbar. No backdrop-blur (it renders unreliably
            near the safe areas on iOS). touch-none stops scroll gestures from
            reaching the page behind. */}
        <div
          className={`absolute inset-x-0 -top-24 -bottom-24 bg-black/40 touch-none transition-opacity duration-300 ease-in-out ${
            open ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setOpen(false)}
        />

        <div
          className={`absolute inset-y-0 left-0 w-64 bg-surface text-foreground pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]
      border-r border-border shadow-2xl transform transition-transform duration-300 ease-in-out overscroll-contain
      ${open ? "translate-x-0" : "-translate-x-full"}`}
          onClick={(e) => e.stopPropagation()}
        >
          {MenuContent}

          <button
            aria-label="Close menu"
            className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] right-3 rounded-md p-1.5 text-muted transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            onClick={() => setOpen(false)}
          >
            ✕
          </button>
        </div>
      </div>
    </>
  );
}

export default SideMenu;
