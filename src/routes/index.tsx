import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ArrowRight, Search } from "lucide-react";
import { latestProfiles, searchPairs, trendingPairs, type Pair } from "@/lib/dexscreener";
import { chainName } from "@/lib/chains";
import { fmtUsd, shortAddr } from "@/lib/format";
import { SAMPLE_PROJECTS } from "@/lib/projects";
import { TokenTable } from "@/components/oracle/TokenTable";
import { EmptyState, ErrorState, LiveTag, LoadingState, Panel, SampleTag, StatusBadge, TokenIcon, inputCls } from "@/components/oracle/ui";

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
    <div className="border-border p-4 [&:not(:last-child)]:border-b sm:[&:not(:last-child)]:border-b-0 sm:[&:not(:last-child)]:border-r">
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 font-mono text-xl font-medium">{value}</div>
      <div className="mt-0.5 text-[11px] text-muted-foreground">{note}</div>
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
    <div className="mx-auto max-w-7xl space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">Market Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">Live decentralized exchange activity across chains, alongside projects reviewed by the ONS team.</p>
        </div>
        <form onSubmit={onSearch} className="relative w-full lg:w-96">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <label htmlFor="overview-search" className="sr-only">Token search</label>
          <input id="overview-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a token or contract address" className={inputCls + " h-10 pl-9"} />
        </form>
      </div>

      <Panel title="Trending snapshot" action={<LiveTag />}>
        {trending.isPending ? <LoadingState /> : trending.isError ? <ErrorState onRetry={() => void trending.refetch()} /> : (
          <div className="grid sm:grid-cols-4">
            <Stat label="Tokens tracked" value={String(t.length)} note="Top boosted on DexScreener" />
            <Stat label="Combined 24H volume" value={fmtUsd(vol)} note="Across these tokens' main pairs" />
            <Stat label="Combined liquidity" value={fmtUsd(liq)} note="Across these tokens' main pairs" />
            <Stat label="Advancing (24H)" value={`${up} / ${t.length}`} note="Tokens with positive change" />
          </div>
        )}
      </Panel>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Trending tokens" action={<Link to="/screener" className="text-xs text-primary">Screener →</Link>} className="xl:col-span-2">
          {trending.isPending ? <LoadingState /> : trending.isError ? <ErrorState onRetry={() => void trending.refetch()} /> : t.length === 0 ? <EmptyState label="No trending tokens returned." /> : (
            <TokenTable pairs={[...t].sort((a, b) => (b.volume?.h24 ?? 0) - (a.volume?.h24 ?? 0)).slice(0, 10)} />
          )}
        </Panel>

        <Panel title="Recently discovered" action={<LiveTag />}>
          {profiles.isPending ? <LoadingState /> : profiles.isError ? <ErrorState onRetry={() => void profiles.refetch()} /> : (
            <ul className="divide-y divide-border/60">
              {(profiles.data ?? []).slice(0, 8).map((p) => (
                <li key={p.chainId + p.tokenAddress}>
                  <Link to="/token/$chain/$address" params={{ chain: p.chainId, address: p.tokenAddress }} className="flex items-center gap-3 px-4 py-2.5 hover:bg-accent/50">
                    <TokenIcon src={p.icon} symbol={p.tokenAddress} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-xs">{shortAddr(p.tokenAddress)}</span>
                      <span className="block truncate text-xs text-muted-foreground">{p.description ?? "No description provided"}</span>
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{chainName(p.chainId)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Panel title="Top WETH trading pairs by volume" action={<LiveTag />} className="xl:col-span-2">
          {topPairs.isPending ? <LoadingState /> : topPairs.isError ? <ErrorState onRetry={() => void topPairs.refetch()} /> : <TokenTable pairs={topPairs.data} compact />}
        </Panel>

        <Panel title="Ecosystem activity" action={<span className="text-[10px] text-muted-foreground">New token profiles</span>}>
          {profiles.isPending ? <LoadingState /> : chains.length === 0 ? <EmptyState label="No data." /> : (
            <ul className="space-y-3 p-4">
              {chains.map(([id, n]) => (
                <li key={id}>
                  <Link to="/screener" search={{ chain: id }} className="block">
                    <div className="flex justify-between text-sm"><span>{chainName(id)}</span><span className="font-mono text-muted-foreground">{n}</span></div>
                    <div className="mt-1.5 h-1 rounded-full bg-muted"><div className="h-1 rounded-full bg-primary" style={{ width: `${(n / maxCount) * 100}%` }} /></div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="Recently approved projects" action={<SampleTag />}>
        {SAMPLE_PROJECTS.filter((p) => p.status === "verified").length === 0 ? <EmptyState label="No approved projects yet." /> : (
          <ul className="grid divide-y divide-border/60 md:grid-cols-2 md:divide-y-0">
            {SAMPLE_PROJECTS.filter((p) => p.status !== "rejected").map((p) => (
              <li key={p.id} className="flex items-center gap-3 border-border/60 px-4 py-3 md:border-b">
                <TokenIcon symbol={p.symbol} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">{p.name} <span className="text-muted-foreground">· {p.symbol}</span></div>
                  <div className="text-xs text-muted-foreground">{chainName(p.chain)} · {p.category}</div>
                </div>
                <StatusBadge status={p.status} />
              </li>
            ))}
          </ul>
        )}
        <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
          <span>Illustrative listings — the review database is not connected yet.</span>
          <Link to="/projects" className="inline-flex shrink-0 items-center gap-1 text-primary">Directory <ArrowRight className="h-3 w-3" /></Link>
        </div>
      </Panel>
    </div>
  );
}
