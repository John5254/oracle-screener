import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { ArrowRight, ArrowUpRight, Database, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TokenTable } from "@/components/oracle/TokenTable";
import {
  EmptyState,
  ErrorState,
  LiveTag,
  LoadingState,
  Panel,
  SampleTag,
  TokenIcon,
  inputCls,
} from "@/components/oracle/ui";
import { CHAINS, chainName } from "@/lib/chains";
import { latestProfiles, searchPairs, trendingPairs, type Pair } from "@/lib/dexscreener";
import { fmtUsd, shortAddr } from "@/lib/format";
import { SAMPLE_PROJECTS } from "@/lib/projects";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ORACLE SCREENER — Independent Crypto Project Intelligence" },
      {
        name: "description",
        content:
          "Discover live crypto markets and investigate projects with independent, evidence-led intelligence.",
      },
      {
        property: "og:title",
        content: "ORACLE SCREENER — Independent Crypto Project Intelligence",
      },
      {
        property: "og:description",
        content:
          "Discover. Investigate. Verify. Protect. Independent intelligence for crypto project discovery.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="min-w-0 bg-card p-4 sm:p-5">
      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </div>
      <div className="mt-2 truncate font-mono text-xl font-medium tracking-normal text-foreground sm:text-2xl">
        {value}
      </div>
      <div className="mt-1.5 text-[11px] leading-4 text-muted-foreground">{note}</div>
    </div>
  );
}

function Overview() {
  const trending = useQuery({
    queryKey: ["trending"],
    queryFn: trendingPairs,
    staleTime: 60_000,
  });
  const profiles = useQuery({
    queryKey: ["profiles"],
    queryFn: latestProfiles,
    staleTime: 60_000,
  });
  const topPairs = useQuery({
    queryKey: ["top-pairs"],
    queryFn: async () =>
      (await searchPairs("WETH"))
        .sort((a, b) => (b.volume?.h24 ?? 0) - (a.volume?.h24 ?? 0))
        .slice(0, 8),
    staleTime: 60_000,
  });
  const [query, setQuery] = useState("");
  const [chain, setChain] = useState("");
  const navigate = useNavigate();

  const trendingTokens: Pair[] = trending.data ?? [];
  const volume = trendingTokens.reduce((sum, pair) => sum + (pair.volume?.h24 ?? 0), 0);
  const liquidity = trendingTokens.reduce((sum, pair) => sum + (pair.liquidity?.usd ?? 0), 0);
  const advancing = trendingTokens.filter((pair) => (pair.priceChange?.h24 ?? 0) > 0).length;

  const onSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const term = query.trim();
    void navigate({
      to: "/screener",
      search: {
        ...(term ? { q: term } : {}),
        ...(chain ? { chain } : {}),
      },
    });
  };

  const exampleProjects = SAMPLE_PROJECTS.filter(
    (project) => project.id !== "example-rejected",
  ).slice(0, 4);

  return (
    <div className="mx-auto max-w-[1440px] space-y-7 pb-8 sm:space-y-9">
      <section className="overflow-hidden border border-border bg-card">
        <div className="p-5 sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary-hover">
            <span>ORACLE SCREENER</span>
            <span className="h-1 w-1 rounded-full bg-border" aria-hidden="true" />
            <span>Independent Crypto Project Intelligence</span>
          </div>

          <div className="mt-5 grid items-end gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.7fr)] xl:gap-10">
            <div className="min-w-0">
              <h1 className="max-w-3xl text-3xl font-semibold leading-[1.12] tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                See the market.
                <br className="hidden sm:block" /> Understand the project.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-secondary-foreground sm:text-base sm:leading-7">
                Market activity tells you what is moving. Independent project intelligence helps you
                investigate the people, evidence and risks behind it.
              </p>
              <p className="mt-3 font-mono text-[11px] tracking-wide text-muted-foreground">
                Discover. Investigate. Verify. Protect.
              </p>
            </div>

            <div className="border border-border bg-background p-4 sm:p-5">
              <div className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Search live market data
              </div>
              <form onSubmit={onSearch} role="search" className="space-y-3">
                <label htmlFor="homepage-search" className="sr-only">
                  Search token, symbol or contract address
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="homepage-search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Token, symbol or contract address"
                    className={`${inputCls} bg-card pl-10`}
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0">
                    <label htmlFor="homepage-chain" className="sr-only">
                      Filter by blockchain
                    </label>
                    <select
                      id="homepage-chain"
                      value={chain}
                      onChange={(event) => setChain(event.target.value)}
                      className={`${inputCls} bg-card`}
                    >
                      <option value="">All blockchains</option>
                      {CHAINS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Button type="submit" className="h-11 w-full sm:w-auto">
                    Search markets
                    <ArrowRight />
                  </Button>
                </div>
              </form>
              <div className="mt-3 text-[11px] leading-5 text-muted-foreground">
                Live token and pair data from DexScreener. No trading or wallet connection.
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/intelligence">
                Explore project intelligence
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/submit">
                Submit a project
                <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid border-t border-border md:grid-cols-2 md:divide-x md:divide-border">
          <div className="flex gap-3 p-4 sm:p-5">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center border border-border bg-background text-secondary-foreground">
              <Database className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h2 className="text-xs font-semibold text-foreground">Market Data</h2>
                <span className="text-[10px] text-muted-foreground">Powered by DexScreener</span>
              </div>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Prices, liquidity, volume and pair discovery from the provider’s public API.
              </p>
            </div>
          </div>
          <div className="flex gap-3 border-t border-border p-4 md:border-t-0 sm:p-5">
            <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center border border-primary/30 bg-primary/10 text-primary-hover">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h2 className="text-xs font-semibold text-foreground">Project Intelligence</h2>
                <span className="text-[10px] text-muted-foreground">Powered by ORACLE</span>
              </div>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Evidence-led research and transparent review standards. No official assessments have
                been published yet.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Panel
        title="Market overview"
        action={
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
            DexScreener market data
          </span>
        }
      >
        {trending.isPending ? (
          <LoadingState label="Loading live market activity…" />
        ) : trending.isError ? (
          <ErrorState onRetry={() => void trending.refetch()} />
        ) : trendingTokens.length === 0 ? (
          <EmptyState label="No market activity was returned. Try again shortly." />
        ) : (
          <div className="grid grid-cols-2 gap-px bg-border lg:grid-cols-4">
            <Stat
              label="Tokens in boosted set"
              value={String(trendingTokens.length)}
              note="Unique tokens resolved from current boosts"
            />
            <Stat
              label="Aggregate 24H volume"
              value={fmtUsd(volume)}
              note="Across the boosted tokens’ most liquid pairs"
            />
            <Stat
              label="Aggregate liquidity"
              value={fmtUsd(liquidity)}
              note="Across the same pair set"
            />
            <Stat
              label="Positive 24H moves"
              value={`${advancing} / ${trendingTokens.length}`}
              note="Pairs with a positive reported change"
            />
          </div>
        )}
      </Panel>

      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,0.85fr)]">
        <Panel
          title="Trending tokens"
          action={
            <Link
              to="/screener"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary-hover transition-colors hover:text-foreground"
            >
              Open screener <ArrowRight className="h-3 w-3" />
            </Link>
          }
        >
          {trending.isPending ? (
            <LoadingState label="Loading trending tokens…" />
          ) : trending.isError ? (
            <ErrorState onRetry={() => void trending.refetch()} />
          ) : trendingTokens.length === 0 ? (
            <EmptyState label="No trending tokens were returned by the market data provider." />
          ) : (
            <TokenTable
              pairs={[...trendingTokens]
                .sort((a, b) => (b.volume?.h24 ?? 0) - (a.volume?.h24 ?? 0))
                .slice(0, 8)}
            />
          )}
        </Panel>

        <Panel title="Recently published profiles" action={<LiveTag />}>
          {profiles.isPending ? (
            <LoadingState label="Loading recent token profiles…" />
          ) : profiles.isError ? (
            <ErrorState onRetry={() => void profiles.refetch()} />
          ) : (profiles.data ?? []).length === 0 ? (
            <EmptyState label="No recent token profiles were returned." />
          ) : (
            <ul className="divide-y divide-border/70">
              {(profiles.data ?? []).slice(0, 6).map((profile) => (
                <li key={`${profile.chainId}:${profile.tokenAddress}`}>
                  <Link
                    to="/token/$chain/$address"
                    params={{
                      chain: profile.chainId,
                      address: profile.tokenAddress,
                    }}
                    className="flex min-w-0 items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/50 sm:px-5"
                  >
                    <TokenIcon src={profile.icon} symbol={profile.tokenAddress} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-xs font-medium text-foreground">
                        {shortAddr(profile.tokenAddress)}
                      </span>
                      <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                        {profile.description ?? "No description provided"}
                      </span>
                    </span>
                    <span className="shrink-0 text-[10px] text-muted-foreground">
                      {chainName(profile.chainId)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel title="WETH trading pairs by 24H volume" action={<LiveTag />}>
        {topPairs.isPending ? (
          <LoadingState label="Loading WETH trading pairs…" />
        ) : topPairs.isError ? (
          <ErrorState onRetry={() => void topPairs.refetch()} />
        ) : (topPairs.data ?? []).length === 0 ? (
          <EmptyState label="No WETH trading pairs were returned." />
        ) : (
          <TokenTable pairs={topPairs.data ?? []} compact />
        )}
      </Panel>

      <section className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <div className="flex min-w-0 flex-col justify-between border border-border bg-card p-5 sm:p-7">
          <div>
            <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary-hover">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Project Intelligence · ORACLE
            </div>
            <h2 className="max-w-xl text-xl font-semibold tracking-tight sm:text-2xl">
              Investigate what market data cannot tell you.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
              Explore ORACLE’s evidence standards, review framework and verification process. Market
              activity is not a project endorsement.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link to="/intelligence">
                Explore the framework <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/projects">Explore directory</Link>
            </Button>
          </div>
          <div className="mt-6 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
            No official ORACLE assessments have been published. Scores and verification statuses
            appear only after an authorized review.
          </div>
        </div>

        <Panel title="Explore Projects" action={<SampleTag />}>
          <p className="border-b border-border px-4 py-3 text-xs leading-5 text-muted-foreground sm:px-5">
            Project listings are provided for discovery. Inclusion does not constitute verification, approval or endorsement by ORACLE.
          </p>
          <ul className="divide-y divide-border/70">
            {exampleProjects.map((project) => (
              <li key={project.id}>
                <Link
                  to="/projects"
                  className="flex min-w-0 items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/50 sm:px-5"
                >
                  <TokenIcon symbol={project.symbol} size="h-9 w-9" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">
                      {project.name}
                      <span className="font-normal text-muted-foreground"> · {project.symbol}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                      {chainName(project.chain)} · {project.category}
                    </span>
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-border px-4 py-3 sm:px-5">
            <Link
              to="/projects"
              className="text-xs font-semibold text-primary-hover transition-colors hover:text-foreground"
            >
              View project directory <ArrowRight className="ml-1 inline h-3 w-3" />
            </Link>
          </div>
        </Panel>
      </section>

      <footer className="border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
        Market data is provided by DexScreener. Project intelligence is maintained separately by
        ORACLE. Nothing on this page is investment advice.
      </footer>
    </div>
  );
}
