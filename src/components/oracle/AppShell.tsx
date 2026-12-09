import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { BadgeCheck, Compass, Info, LayoutDashboard, Menu, Search, Send, Table2, X } from "lucide-react";
import { CHAINS } from "@/lib/chains";
import { cn } from "@/lib/utils";
import { LogoMark } from "./Logo";
import { inputCls } from "./ui";

const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/screener", label: "Market Screener", icon: Table2 },
  { to: "/projects", label: "Trusted Projects", icon: BadgeCheck },
  { to: "/explorer", label: "Token Explorer", icon: Compass },
  { to: "/submit", label: "Submit Project", icon: Send },
  { to: "/about", label: "About ONS", icon: Info },
] as const;

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <ul className="space-y-1">
      {NAV.map((n) => {
        const active = n.to === "/" ? path === "/" : path.startsWith(n.to) || (n.to === "/explorer" && path.startsWith("/token"));
        return (
          <li key={n.to}>
            <Link
              to={n.to}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex items-center gap-3 rounded-md border px-3 py-2.5 text-[13px] font-medium transition-colors",
                active
                  ? "border-primary/30 bg-sidebar-accent text-foreground"
                  : "border-transparent text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
              )}
            >
              <n.icon className={cn("h-4 w-4 shrink-0", active ? "text-primary-hover" : "text-muted-foreground group-hover:text-foreground")} />
              <span className="min-w-0 truncate">{n.label}</span>
              {active && <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-primary-hover" aria-hidden="true" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Brand() {
  return (
    <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="ORACLE SCREENER home">
      <LogoMark className="h-8 w-8 shrink-0" />
      <span className="min-w-0 leading-none">
        <span className="block truncate text-[13px] font-bold tracking-[0.13em]">ORACLE SCREENER</span>
        <span className="mt-1.5 block truncate text-[9px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Discover. Verify. Navigate.</span>
      </span>
    </Link>
  );
}

function DataNote() {
  return (
    <div className="text-[11px] leading-relaxed text-muted-foreground">
      <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-foreground">
        <span className="h-1.5 w-1.5 rounded-full bg-up" /> Multi-chain market data
      </div>
      <p>Powered by the DexScreener public API.</p>
      <p className="mt-1">Discovery and analysis only. Not financial advice.</p>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    if (term) void navigate({ to: "/screener", search: { q: term } });
  };

  const onChain = (chain: string) => {
    void navigate({ to: "/screener", search: chain ? { chain } : {} });
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1920px] bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-20 items-center border-b border-sidebar-border px-5"><Brand /></div>
        <nav aria-label="Main" className="flex-1 px-3 py-6">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Intelligence workspace</p>
          <NavList />
        </nav>
        <div className="border-t border-sidebar-border p-5"><DataNote /></div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
          <div className="flex h-16 items-center gap-2.5 px-3 sm:gap-3 sm:px-4 lg:h-20 lg:px-8">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-nav"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-border bg-card text-foreground transition-colors hover:border-primary/50 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="shrink-0 lg:hidden"><Link to="/" aria-label="ORACLE SCREENER home"><LogoMark className="h-8 w-8" /></Link></div>
            <form onSubmit={onSearch} role="search" className="relative min-w-0 flex-1 lg:max-w-xl">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <label htmlFor="global-search" className="sr-only">Search tokens</label>
              <input id="global-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search token, symbol or address" className={cn(inputCls, "bg-card pl-10")} />
            </form>
            <label htmlFor="chain-select" className="sr-only">Blockchain</label>
            <select id="chain-select" onChange={(e) => onChain(e.target.value)} defaultValue="" className={cn(inputCls, "hidden w-44 shrink-0 bg-card md:block")}>
              <option value="">All chains</option>
              {CHAINS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <div className="hidden shrink-0 items-center gap-2 border-l border-border pl-5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground xl:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-up" /> Live market data
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>

      {open && (
        <div id="mobile-nav" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col bg-background lg:hidden">
          <div className="flex h-20 items-center justify-between border-b border-border px-4">
            <Brand />
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" autoFocus className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-border bg-card transition-colors hover:border-primary/50">
              <X className="h-4 w-4" />
            </button>
          </div>
          <nav aria-label="Main" className="flex-1 overflow-y-auto p-4">
            <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Intelligence workspace</p>
            <NavList onNavigate={() => setOpen(false)} />
          </nav>
          <div className="space-y-4 border-t border-border bg-sidebar p-5">
            <label htmlFor="chain-select-m" className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Blockchain</label>
            <select id="chain-select-m" onChange={(e) => { setOpen(false); onChain(e.target.value); }} defaultValue="" className={cn(inputCls, "bg-card")}>
              <option value="">All chains</option>
              {CHAINS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <div className="border-t border-sidebar-border pt-4"><DataNote /></div>
          </div>
        </div>
      )}
    </div>
  );
}
