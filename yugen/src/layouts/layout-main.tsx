// src/layouts/AppLayout.tsx
import { useState } from "react";
import SideMenu from "../components/SideMenu";
import AccHub from "../components/AccountHub";
import NavBar from "../components/NavBar";
import TechnicalReportForm from "../features/report/components/TechReport";
import { Outlet } from "react-router-dom";

export default function AppLayout() {
  const [openReport, setOpenReport] = useState(false);
  const [openContact, setOpenContact] = useState(false);

  return (
    // Bottom spacing lives on <main> (below), not here.
    // Desktop: the shell is pinned to the viewport (fixed + inset-0), so it is
    // exactly the window's height no matter what body / #root styles do, and it
    // adds nothing to the document, so the page itself can't scroll. <main> is
    // the only thing that scrolls.
    // Mobile: unchanged, the document scrolls and dvh avoids extra height behind
    // browser chrome.
    <div className="min-h-[100dvh] w-full flex flex-col bg-background text-foreground overflow-x-hidden lg:fixed lg:inset-0 lg:min-h-0 lg:overflow-hidden">
      {/* Header */}
      <header className="h-[80px] min-h-[80px] w-full border-b border-border flex items-center px-4">
        <AccHub />
        <NavBar />
      </header>

      {/* Body */}
      <div className="flex flex-1 min-h-0">
        {/* Desktop Side Menu */}
        <aside className="hidden lg:block w-[18vw] min-w-[250px] h-full border-r border-border bg-surface">
          <SideMenu
            mode="desktop"
            onOpenReport={() => setOpenReport(true)}
            onOpenContact={() => setOpenContact(true)}
          />
        </aside>

        {/* Main Content
            - Mobile: the document scrolls; pb reserves room for the bottom
              menu (adjust 5rem to the real menu height) plus the safe area.
            - Desktop: <main> scrolls inside the h-screen layout. */}
        <main className="flex-1 min-h-0 min-w-0 p-4 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-4 lg:overflow-y-auto bg-background">
          <Outlet />
        </main>
      </div>

      {/* Mobile Menu */}
      <div className="lg:hidden w-full">
        <SideMenu
          mode="mobile"
          onOpenReport={() => setOpenReport(true)}
          onOpenContact={() => setOpenContact(true)}
        />
      </div>

      {/* === Technical Report Modal === */}
      {openReport && (
        <div
          className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpenReport(false);
          }}
        >
          <div
            className="max-w-lg p-4 w-full mx-2"
            onClick={(e) => e.stopPropagation()}
          >
            <TechnicalReportForm
              onSubmitSuccess={async () => {
                setTimeout(() => setOpenReport(false), 2000);
              }}
              onClose={() => {
                setOpenReport(false);
              }}
            />
          </div>
        </div>
      )}

      {/* === Contact Modal === */}
      {openContact && (
        <div
          className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpenContact(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Contact information"
            className="flex flex-col gap-4 p-6 mx-4 w-full max-w-md rounded-xl border border-border bg-background text-foreground shadow-xl animate-modal-in"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold tracking-tight">
              Contact information
            </h2>
            <ul className="space-y-2 text-sm text-muted">
              <li>
                <strong className="font-medium text-foreground">Email:</strong>{" "}
                contact@try-yugen.com
              </li>
              <li>
                <strong className="font-medium text-foreground">
                  Address:
                </strong>{" "}
                All over the world! (until we can afford an office!)
              </li>
            </ul>
            <button
              onClick={() => setOpenContact(false)}
              className="w-full py-2 rounded-md bg-brand text-brand-foreground text-sm font-medium hover:bg-brand/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
