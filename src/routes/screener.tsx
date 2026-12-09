import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { searchPairs, priceOf, type Pair } from "@/lib/dexscreener";
import { CHAINS } from "@/lib/chains";
import { TokenTable } from "@/components/oracle/TokenTable";
import { EmptyState, ErrorState, LiveTag, LoadingState, PageHeader, Panel, inputCls } from "@/components/oracle/ui";

type Search = { q?: string; chain?: string; move?: string; sort?: string };

export const Route = createFileRoute("/screener")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const out: Search = {};
    for (const k of ["q", "chain", "move", "sort"] as const) {
      const v = s[k];
      if (typeof v === "string" && v) out[k] = v;
    }
    return out;
  },
  head: () => ({
    meta: [
      { title: "Market Screener — ORACLE SCREENER" },
      { name: "description", content: "Search and filter live DEX pairs across blockchains by price, liquidity, volume and market cap." },
      { property: "og:title", content: "Market Screener — ORACLE SCREENER" },
      { property: "og:description", content: "Search and filter live DEX pairs across blockchains." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Screener,
});

const SORTS: Record<string, { label: string; get: (p: Pair) => number }> = {
  volume: { label: "24H Volume", get: (p) => p.volume?.h24 ?? 0 },
  liquidity: { label: "Liquidity", get: (p) => p.liquidity?.usd ?? 0 },
  mcap: { label: "Market Cap", get: (p) => p.marketCap ?? p.fdv ?? 0 },
  price: { label: "Price", get: (p) => priceOf(p) ?? 0 },
};

function Screener() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const chain = search.chain ?? "";
  const move = search.move ?? "all";
  const sort = search.sort && SORTS[search.sort] ? search.sort : "volume";
  const term = search.q ?? (chain ? (CHAINS.find((c) => c.id === chain)?.short ?? chain) : "USDC");
  const [draft, setDraft] = useState(search.q ?? "");
  useEffect(() => setDraft(search.q ?? ""), [search.q]);

  const query = useQuery({ queryKey: ["search", term], queryFn: () => searchPairs(term), staleTime: 30_000 });
  const set = (patch: Partial<Search>) =>
    void navigate({ to: ".", search: (prev) => {
      const next: Search = { ...prev };
      for (const [k, v] of Object.entries(patch) as [keyof Search, string | undefined][]) {
        if (v) next[k] = v; else delete next[k];
      }
      return next;
    } });

  const sorter = SORTS[sort] ?? { get: (p: Pair) => p.volume?.h24 ?? 0 };
  const rows = (query.data ?? [])
    .filter((p) => !chain || p.chainId === chain)
    .filter((p) => {
      const c = p.priceChange?.h24 ?? 0;
      return move === "up" ? c > 0 : move === "down" ? c < 0 : move === "big" ? Math.abs(c) >= 10 : true;
    })
    .sort((a, b) => sorter.get(b) - sorter.get(a));

  const labelCls = "mb-2 block text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground";

  return (
    <div className="mx-auto max-w-[1440px]">
      <PageHeader title="Market Screener" subtitle="Search by token name, symbol or contract address. Results come live from the DexScreener public API (up to 30 pairs per search)." />
      <form onSubmit={(e) => { e.preventDefault(); set({ q: draft.trim() }); }} className="mb-6 rounded-lg border border-border bg-card p-4 sm:p-5">
        <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))_auto]">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className={labelCls} htmlFor="sc-q">Search market</label>
            <input id="sc-q" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Name, symbol or contract address" className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="sc-chain">Blockchain</label>
            <select id="sc-chain" value={chain} onChange={(e) => set({ chain: e.target.value })} className={inputCls}>
              <option value="">All chains</option>
              {CHAINS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="sc-move">24H movement</label>
            <select id="sc-move" value={move} onChange={(e) => set({ move: e.target.value === "all" ? "" : e.target.value })} className={inputCls}>
              <option value="all">Any 24H move</option>
              <option value="up">Gainers</option>
              <option value="down">Losers</option>
              <option value="big">Moved ±10% or more</option>
            </select>
          </div>
          <div>
            <label className={labelCls} htmlFor="sc-sort">Sort by</label>
            <select id="sc-sort" value={sort} onChange={(e) => set({ sort: e.target.value === "volume" ? "" : e.target.value })} className={inputCls}>
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <button type="submit" className="h-10 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover sm:col-span-2 lg:col-span-1">Search</button>
        </div>
      </form>
      <Panel title={`Pairs matching “${term}”${rows.length ? ` · ${rows.length}` : ""}`} action={<LiveTag />}>
        {query.isPending ? <LoadingState /> : query.isError ? <ErrorState onRetry={() => void query.refetch()} /> : rows.length === 0 ? (
          <EmptyState label="No pairs match these filters. Try another search term or chain." />
        ) : <TokenTable pairs={rows} />}
      </Panel>
    </div>
  );
}
