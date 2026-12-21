
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BadgeCheck,
  Compass,
  Info,
  LayoutDashboard,
  Menu,
  Search,
  Send,
  ShieldCheck,
  Table2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CHAINS } from "@/lib/chains";
import { cn } from "@/lib/utils";
import { LogoMark } from "./Logo";
import { inputCls } from "./ui";

const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/screener", label: "Market Screener", icon: Table2 },
  { to: "/projects", label: "Project Directory", icon: BadgeCheck },
  { to: "/intelligence", label: "Project Intelligence", icon: ShieldCheck },
  { to: "/explorer", label: "Token Explorer", icon: Compass },
  { to: "/submit", label: "Submit Project", icon: Send },
  { to: "/about", label: "About ORACLE", icon: Info },
] as const;

type ScreenerSearch = {
  q?: string;
  chain?: string;
};

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const path = useRouterState({
    select: (s) => s.location.pathname,
  });

  return (
    <ul className="space-y-1">
      {NAV.map((n) => {
        const active =
          n.to === "/"
            ? path === "/"
            : path === n.to ||
              path.startsWith(`${n.to}/`) ||
              (n.to === "/explorer" && path.startsWith("/token"));

        return (
          <li key={n.to}>
            <Link
              to={n.to}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex min-h-11 items-center gap-3 rounded-md border px-3 py-2.5 text-[13px] font-medium transition-colors",
                active
                  ? "border-primary/30 bg-sidebar-accent text-foreground"
                  : "border-transparent text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground"
              )}
            >
              <n.icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  active
                    ? "text-primary-hover"
                    : "text-muted-foreground group-hover:text-foreground"
                )}
              />
              <span className="min-w-0 truncate">{n.label}</span>
              {active && (
                <span
                  className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-primary-hover"
                  aria-hidden="true"
                />
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Brand() {
  return (
    <Link
      to="/"
      className="flex min-w-0 items-center gap-3"
      aria-label="ORACLE SCREENER home"
    >
      <LogoMark className="h-8 w-8 shrink-0" />
      <span className="min-w-0 leading-none">
        <span className="block truncate text-[13px] font-bold">
          ORACLE SCREENER
        </span>
        <span className="mt-1.5 block text-[8px] font-medium uppercase leading-3 tracking-wide text-muted-foreground">
          Discover. Investigate. Verify. Protect.
        </span>
      </span>
    </Link>
  );
}

function DataNote() {
  return (
    <div className="space-y-4 text-[11px] leading-relaxed text-muted-foreground">
      <div>
        <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-up" />
          Market Data
        </div>
        <p className="font-medium text-foreground">DexScreener</p>
        <p>Prices, liquidity, volume, market cap and price movements.</p>
      </div>

      <div className="border-t border-sidebar-border pt-3">
        <div className="mb-1.5 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-primary-hover" />
          Project Intelligence
        </div>
        <p className="font-medium text-foreground">Powered by ORACLE</p>
        <p>
          Credibility scores, reviews, verification, risk indicators and
          community accountability.
        </p>
      </div>

      <p className="border-t border-sidebar-border pt-3">
        Independent project research and market discovery. Not financial advice.
      </p>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const { search } = useRouterState({
    select: (s) => ({
      search: s.location.search as ScreenerSearch,
    }),
  });

  const [q, setQ] = useState(search.q ?? "");

  // Keep the search input in sync when the URL changes (e.g. browser back/forward)
  useEffect(() => {
    setQ(search.q ?? "");
  }, [search.q]);

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();

    void navigate({
      to: "/screener",
      search: (prev: ScreenerSearch) => {
        const next = { ...prev };
        if (term) {
          next.q = term;
        } else {
          delete next.q;
        }
        return next;
      },
    });
  };

  const onChain = (chain: string) => {
    void navigate({
      to: "/screener",
      search: (prev: ScreenerSearch) => {
        const next = { ...prev };
        if (chain) {
          next.chain = chain;
        } else {
          delete next.chain;
        }
        return next;
      },
    });
  };

  const currentChain = search.chain ?? "";

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1920px] bg-background">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-20 items-center border-b border-sidebar-border px-5">
          <Brand />
        </div>

        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-6">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            Intelligence Workspace
          </p>
          <NavList />
        </nav>

        <div className="border-t border-sidebar-border p-5">
          <DataNote />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
          <div className="grid min-h-16 grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-2 px-3 py-2 sm:flex sm:gap-3 sm:px-6 lg:min-h-20 lg:px-8">
            <Button
              variant="outline"
              size="icon"
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-nav"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-border bg-card text-foreground hover:border-primary/50 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </Button>

            <div className="shrink-0 lg:hidden">
              <Link to="/" aria-label="ORACLE SCREENER home">
                <LogoMark className="h-8 w-8" />
              </Link>
            </div>

            <form
              onSubmit={onSearch}
              role="search"
              className="relative min-w-0 flex-1 lg:max-w-2xl"
            >
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <label htmlFor="global-search" className="sr-only">
                Search tokens
              </label>
              <input
                id="global-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Token, symbol or address"
                className={cn(inputCls, "bg-card pl-10")}
              />
            </form>

            <label htmlFor="chain-select" className="sr-only">
              Blockchain
            </label>
            <select
              id="chain-select"
              value={currentChain}
              onChange={(e) => onChain(e.target.value)}
              className={cn(inputCls, "hidden w-40 shrink-0 bg-card md:block")}
            >
              <option value="">All chains</option>
              {CHAINS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <div className="hidden shrink-0 items-center gap-2 border-l border-border pl-5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground 2xl:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-up" />
              DexScreener Market Data
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {open && (
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-50 flex h-dvh min-h-0 flex-col bg-background lg:hidden"
        >
          <div className="grid min-h-16 shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border px-4 py-2">
            <Brand />
            <Button
              variant="outline"
              size="icon"
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              autoFocus
              className="grid h-11 w-11 shrink-0 place-items-center rounded-md border border-border bg-card hover:border-primary/50"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <nav
            aria-label="Main"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4"
          >
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Intelligence Workspace
            </p>
            <NavList onNavigate={() => setOpen(false)} />
          </nav>

          <div className="shrink-0 space-y-3 border-t border-border bg-sidebar p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <label
              htmlFor="chain-select-m"
              className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground"
            >
              Blockchain
            </label>
            <select
              id="chain-select-m"
              value={currentChain}
              onChange={(e) => {
                setOpen(false);
                onChain(e.target.value);
              }}
              className={cn(inputCls, "bg-card")}
            >
              <option value="">All chains</option>
              {CHAINS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <div className="border-t border-sidebar-border pt-4">
              <DataNote />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
