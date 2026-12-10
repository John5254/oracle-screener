import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ArrowRight, Search } from "lucide-react";
import { latestProfiles, searchPairs, trendingPairs, type Pair } from "@/lib/dexscreener";
import { chainName } from "@/lib/chains";
import { fmtUsd, shortAddr } from "@/lib/format";
import { SAMPLE_PROJECTS } from "@/lib/projects";
import { TokenTable } from "@/components/oracle/TokenTable";
import { EmptyState, ErrorState, LiveTag, LoadingState, PageHeader, Panel, SampleTag, StatusBadge, TokenIcon, inputCls } from "@/components/oracle/ui";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview — ORACLE SCREENER" },
      { name: "description", content: "Live multi-chain token activity and independently reviewed crypto projects." },
      { property: "og:title", content: "ORACLE SCREENER — Discover. Verify. Navigate." },
      { property: "og:description", content: "Live multi-chain token activity and independently reviewed crypto projects." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="min-w-0 bg-card p-4 sm:p-5">
      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</div>
      <div className="mt-2 truncate font-mono text-xl font-medium tracking-normal text-foreground sm:text-2xl">{value}</div>
      <div className="mt-1.5 text-[11px] leading-4 text-muted-foreground">{note}</div>
    </div>
  );
}

function Overview() {
  const trending = useQuery({ queryKey: ["trending"], queryFn: trendingPairs, staleTime: 60_000 });
  const profiles = useQuery({ queryKey: ["profiles"], queryFn: latestProfiles, staleTime: 60_000 });
  const topPairs = useQuery({
    queryKey: ["top-pairs"],
    queryFn: async () => (await searchPairs("WETH")).sort((a, b) => (b.volume?.h24 ?? 0) - (a.volume?.h24 ?? 0)).slice(0, 8),
    staleTime: 60_000,
  });
  const [q, setQ] = useState("");
  const navigate = useNavigate();

  const t: Pair[] = trending.data ?? [];
  const vol = t.reduce((s, p) => s + (p.volume?.h24 ?? 0), 0);
  const liq = t.reduce((s, p) => s + (p.liquidity?.usd ?? 0), 0);
  const up = t.filter((p) => (p.priceChange?.h24 ?? 0) > 0).length;

  const chainCounts = new Map<string, number>();
  for (const p of profiles.data ?? []) chainCounts.set(p.chainId, (chainCounts.get(p.chainId) ?? 0) + 1);
  const chains = [...chainCounts].sort((a, b) => b[1] - a[1]);
  const maxCount = chains[0]?.[1] ?? 1;

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    if (q.trim()) void navigate({ to: "/screener", search: { q: q.trim() } });
  };

  return (
    <div className="mx-auto max-w-[1440px]">
      <PageHeader title="Market Overview" subtitle="Live decentralized exchange activity across chains, alongside projects reviewed by the ONS team.">
        <form onSubmit={onSearch} className="relative w-full min-w-0 lg:w-80 xl:w-96">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="overview-search" className="sr-only">Token search</label>
          <input id="overview-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a token or contract address" className={inputCls + " bg-card pl-10"} />
        </form>
      </PageHeader>

      <div className="min-w-0 space-y-6">
        <Panel title="Trending snapshot" action={<LiveTag />}>
          {trending.isPending ? <LoadingState /> : trending.isError ? <ErrorState onRetry={() => void trending.refetch()} /> : (
            <div className="grid grid-cols-2 gap-px bg-border lg:grid-cols-4">
              <Stat label="Tokens tracked" value={String(t.length)} note="Top boosted on DexScreener" />
              <Stat label="Combined 24H volume" value={fmtUsd(vol)} note="Across these tokens' main pairs" />
              <Stat label="Combined liquidity" value={fmtUsd(liq)} note="Across these tokens' main pairs" />
              <Stat label="Advancing (24H)" value={`${up} / ${t.length}`} note="Tokens with positive change" />
            </div>
          )}
        </Panel>

        <Panel title="Trending tokens" action={<Link to="/screener" className="inline-flex items-center gap-1 text-xs font-semibold text-primary-hover hover:text-foreground">Open screener <ArrowRight className="h-3 w-3" /></Link>}>
          {trending.isPending ? <LoadingState /> : trending.isError ? <ErrorState onRetry={() => void trending.refetch()} /> : t.length === 0 ? <EmptyState label="No trending tokens returned." /> : (
            <TokenTable pairs={[...t].sort((a, b) => (b.volume?.h24 ?? 0) - (a.volume?.h24 ?? 0)).slice(0, 10)} />
          )}
        </Panel>

        <div className="grid items-start gap-6 2xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <Panel title="Top WETH trading pairs by volume" action={<LiveTag />} className="min-w-0">
            {topPairs.isPending ? <LoadingState /> : topPairs.isError ? <ErrorState onRetry={() => void topPairs.refetch()} /> : <TokenTable pairs={topPairs.data} compact />}
          </Panel>

          <div className="min-w-0 space-y-6">
            <Panel title="Recently discovered" action={<LiveTag />}>
              {profiles.isPending ? <LoadingState /> : profiles.isError ? <ErrorState onRetry={() => void profiles.refetch()} /> : (
                <ul className="divide-y divide-border/70">
                  {(profiles.data ?? []).slice(0, 8).map((p) => (
                    <li key={p.chainId + p.tokenAddress}>
                      <Link to="/token/$chain/$address" params={{ chain: p.chainId, address: p.tokenAddress }} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/60 sm:px-5">
                        <TokenIcon src={p.icon} symbol={p.tokenAddress} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-mono text-xs font-medium">{shortAddr(p.tokenAddress)}</span>
                          <span className="mt-0.5 block truncate text-xs text-muted-foreground">{p.description ?? "No description provided"}</span>
                        </span>
                        <span className="shrink-0 text-[11px] text-muted-foreground">{chainName(p.chainId)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel title="Ecosystem activity" action={<span className="text-[10px] text-muted-foreground">New profiles</span>}>
              {profiles.isPending ? <LoadingState /> : chains.length === 0 ? <EmptyState label="No data." /> : (
                <ul className="space-y-4 p-5">
                  {chains.map(([id, n]) => (
                    <li key={id}>
                      <Link to="/screener" search={{ chain: id }} className="group block">
                        <div className="flex justify-between text-xs"><span className="font-medium group-hover:text-primary-hover">{chainName(id)}</span><span className="font-mono text-muted-foreground">{n}</span></div>
                        <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted"><div className="h-1 rounded-full bg-primary" style={{ width: `${(n / maxCount) * 100}%` }} /></div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>
        </div>

        <Panel title="Recently approved projects" action={<SampleTag />}>
          {SAMPLE_PROJECTS.filter((p) => p.status === "verified").length === 0 ? <EmptyState label="No approved projects yet." /> : (
            <ul className="grid divide-y divide-border/70 md:grid-cols-2 md:divide-y-0">
              {SAMPLE_PROJECTS.filter((p) => p.status !== "rejected").map((p) => (
                <li key={p.id} className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-border/70 px-4 py-4 sm:px-5 md:border-b">
                  <TokenIcon symbol={p.symbol} size="h-9 w-9" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{p.name} <span className="font-normal text-muted-foreground">· {p.symbol}</span></div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{chainName(p.chain)} · {p.category}</div>
                  </div>
                  <div className="col-start-2"><StatusBadge status={p.status} /></div>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-col gap-2 border-t border-border px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <span>Illustrative listings — the review database is not connected yet.</span>
            <Link to="/projects" className="inline-flex shrink-0 items-center gap-1 font-semibold text-primary-hover hover:text-foreground">View directory <ArrowRight className="h-3 w-3" /></Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}
