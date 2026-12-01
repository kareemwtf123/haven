"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { X } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import { QuickAdd } from "@/components/quick-add/QuickAdd";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/Button";

const MenuContext = createContext<() => void>(() => {});

export function useMobileMenu() {
  return useContext(MenuContext);
}

export function AppShell({ children }: { children: ReactNode }) {
  const { setSearchOpen, openQuickAdd, error, clearError } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (meta && e.key.toLowerCase() === "n") {
        e.preventDefault();
        openQuickAdd();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen, openQuickAdd]);

  return (
    <div className="min-h-screen text-[var(--ink)]">
      <div className="mx-auto flex min-h-screen max-w-[1500px] gap-3 p-3 sm:gap-4 sm:p-4 lg:p-5">
        <div className="hidden w-[220px] shrink-0 lg:block xl:w-[240px]">
          <div className="sticky top-5 h-[calc(100vh-2.5rem)] overflow-hidden rounded-[var(--radius-panel)] glass-soft shadow-[var(--shadow-soft)]">
            <Sidebar />
          </div>
        </div>

        {mobileOpen ? (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              type="button"
              className="absolute inset-0 bg-[rgba(20,70,65,0.35)] backdrop-blur-[2px]"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
            />
            <div className="relative m-3 h-[calc(100%-1.5rem)] w-[280px] max-w-[85vw] animate-slide-in overflow-hidden rounded-[var(--radius-panel)] glass-panel shadow-[var(--shadow)]">
              <button
                type="button"
                className="absolute right-3 top-4 rounded-full p-2 text-[var(--ink-soft)] hover:bg-white/50"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
              <Sidebar onNavigate={() => setMobileOpen(false)} />
            </div>
          </div>
        ) : null}

        <div className="flex min-h-[calc(100vh-1.5rem)] min-w-0 flex-1 flex-col overflow-hidden rounded-[var(--radius-panel)] glass-panel sm:min-h-[calc(100vh-2rem)] lg:min-h-[calc(100vh-2.5rem)]">
          {error ? (
            <div
              role="alert"
              className="flex items-center justify-between gap-3 border-b border-[var(--danger)]/15 bg-[var(--danger-soft)] px-5 py-2.5 text-sm text-[var(--danger)]"
            >
              <span>{error}</span>
              <Button variant="ghost" size="sm" onClick={clearError}>
                Dismiss
              </Button>
            </div>
          ) : null}
          <MenuContext.Provider value={() => setMobileOpen(true)}>
            {children}
          </MenuContext.Provider>
        </div>
      </div>

      <GlobalSearch />
      <QuickAdd />
    </div>
  );
}
