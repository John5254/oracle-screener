import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { BadgeCheck, Compass, Info, LayoutDashboard, Menu, Search, Send, Table2, Wallet, X } from "lucide-react";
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
    <ul className="space-y-0.5">
      {NAV.map((n) => {
        const active = n.to === "/" ? path === "/" : path.startsWith(n.to) || (n.to === "/explorer" && path.startsWith("/token"));
        return (
          <li key={n.to}>
            <Link
              to={n.to}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-sm border-l-2 px-3 py-2.5 text-sm transition-colors",
                active ? "border-primary bg-sidebar-accent text-foreground" : "border-transparent text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
              )}
            >
              <n.icon className="h-4 w-4 shrink-0" /> {n.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <LogoMark />
      <span className="leading-none">
        <span className="block text-sm font-bold tracking-[0.14em]">ORACLE SCREENER</span>
        <span className="mt-1 block text-[10px] uppercase tracking-wider text-muted-foreground">Discover. Verify. Navigate.</span>
      </span>
    </Link>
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

  const wallet = (
    <button
      type="button"
      disabled
      title="Wallet connection is not available yet"
      className="inline-flex h-9 shrink-0 items-center gap-2 rounded-sm border border-primary/50 px-3 text-sm font-medium text-primary disabled:cursor-not-allowed disabled:opacity-80"
    >
      <Wallet className="h-4 w-4" /> <span className="hidden sm:inline">Connect Wallet</span>
      <span className="sr-only sm:hidden">Connect Wallet (coming soon)</span>
    </button>
  );

  return (
    <div className="flex min-h-screen w-full">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-16 items-center border-b border-sidebar-border px-4"><Brand /></div>
        <nav aria-label="Main" className="flex-1 p-3"><NavList /></nav>
        <p className="border-t border-sidebar-border p-4 text-[11px] leading-relaxed text-muted-foreground">
          Market data via DexScreener public API. Not financial advice.
        </p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
          <div className="flex h-14 items-center gap-3 px-4 lg:h-16 lg:px-6">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              aria-controls="mobile-nav"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-sm border border-border lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="lg:hidden"><Link to="/" aria-label="ORACLE SCREENER home"><LogoMark /></Link></div>
            <form onSubmit={onSearch} role="search" className="relative min-w-0 flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <label htmlFor="global-search" className="sr-only">Search tokens</label>
              <input id="global-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search token, symbol or address" className={cn(inputCls, "pl-9")} />
            </form>
            <label htmlFor="chain-select" className="sr-only">Blockchain</label>
            <select id="chain-select" onChange={(e) => onChain(e.target.value)} defaultValue="" className={cn(inputCls, "hidden w-40 md:block")}>
              <option value="">All chains</option>
              {CHAINS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            {wallet}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 lg:px-6">{children}</main>
      </div>

      {open && (
        <div id="mobile-nav" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col bg-background lg:hidden">
          <div className="flex h-14 items-center justify-between border-b border-border px-4">
            <Brand />
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" autoFocus className="grid h-9 w-9 place-items-center rounded-sm border border-border">
              <X className="h-4 w-4" />
            </button>
          </div>
          <nav aria-label="Main" className="p-4"><NavList onNavigate={() => setOpen(false)} /></nav>
          <div className="mt-auto space-y-3 border-t border-border p-4">
            <label htmlFor="chain-select-m" className="text-xs uppercase tracking-wider text-muted-foreground">Blockchain</label>
            <select id="chain-select-m" onChange={(e) => { setOpen(false); onChain(e.target.value); }} defaultValue="" className={inputCls}>
              <option value="">All chains</option>
              {CHAINS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <p className="text-xs text-muted-foreground">Wallet connection is coming soon.</p>
          </div>
        </div>
      )}
    </div>
  );
}
