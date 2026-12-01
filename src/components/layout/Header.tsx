"use client";

import { Menu, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useMobileMenu } from "@/components/layout/AppShell";
import { useStore } from "@/lib/store";
import { formatLongDate } from "@/lib/dates";

interface HeaderProps {
  title: string;
  subtitle?: string;
  onMenuClick?: () => void;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, onMenuClick, actions }: HeaderProps) {
  const { setSearchOpen, openQuickAdd } = useStore();
  const openMenu = useMobileMenu();
  const handleMenu = onMenuClick ?? openMenu;

  return (
    <header className="sticky top-0 z-20 border-b border-white/40 bg-white/40 backdrop-blur-xl">
      <div className="flex items-center gap-3 px-4 py-5 sm:px-6 lg:px-8">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={handleMenu}
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-[1.85rem] leading-none text-[var(--ink)] sm:text-[2rem]">
            {title}
          </h1>
          <p className="mt-1.5 truncate text-sm text-[var(--ink-muted)]">
            {subtitle ?? formatLongDate(new Date())}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {actions}
          <Button
            variant="secondary"
            size="icon"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </Button>
          <Button onClick={() => openQuickAdd()} aria-label="Quick add">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Quick add</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
