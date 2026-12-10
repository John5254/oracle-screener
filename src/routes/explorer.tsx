import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Compass, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CHAINS } from "@/lib/chains";
import { searchPairs } from "@/lib/dexscreener";
import { pageHead } from "@/lib/metadata";
import { TokenTable } from "@/components/oracle/TokenTable";
import { EmptyState, ErrorState, LiveTag, LoadingState, PageHeader, Panel, inputCls } from "@/components/oracle/ui";

export const Route = createFileRoute("/explorer")({
  validateSearch: (s: Record<string, unknown>): { q?: string; chain?: string } => ({ ...(typeof s["q"] === "string" ? { q: s["q"] } : {}), ...(typeof s["chain"] === "string" ? { chain: s["chain"] } : {}) }),
  head: () => pageHead("Token Explorer", "Find a token by name, symbol or contract and inspect its live DEX trading information."),
  component: Explorer,
});
function Explorer() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [draft, setDraft] = useState(search.q ?? "");
  const [chain, setChain] = useState(search.chain ?? "");
  const query = useQuery({ queryKey: ["search", search.q ?? ""], queryFn: () => searchPairs(search.q ?? ""), enabled: Boolean(search.q), staleTime: 30_000 });
  const pairs = (query.data ?? []).filter((p) => !search.chain || p.chainId === search.chain);
  return <div className="mx-auto max-w-[1440px]">
    <PageHeader title="Token Explorer" subtitle="Inspect the token, not the hype. Market information is separate from ONS project verification." />
    <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) void navigate({ to: ".", search: { q: draft.trim(), ...(chain ? { chain } : {}) } }); }} className="mb-6 rounded-lg border border-border bg-card p-4 sm:p-5">
      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-4 xl:grid-cols-[minmax(0,1fr)_200px_auto]">
        <div className="min-w-0 sm:col-span-2 xl:col-span-1"><label htmlFor="explorer-q" className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Token or contract</label><input id="explorer-q" aria-label="Find a token" maxLength={128} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Token name, symbol or contract address" className={inputCls} /></div>
        <div><label htmlFor="explorer-chain" className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Blockchain</label><select id="explorer-chain" aria-label="Explorer blockchain" value={chain} onChange={(e) => setChain(e.target.value)} className={inputCls}><option value="">All chains</option>{CHAINS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <Button type="submit" className="h-11"><Search /> Find token</Button>
      </div>
    </form>
    {!search.q ? <div className="rounded-lg border border-border bg-card px-5 py-14 text-center">
      <div className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-lg border border-primary/30 bg-primary/10"><Compass className="h-6 w-6 text-primary-hover" /></div><h2 className="text-lg font-semibold tracking-normal">Every token has a story. Start with the data.</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">Search live decentralized exchange pairs, then inspect liquidity, volume and market activity.</p>
      <div className="mt-7 flex flex-wrap justify-center gap-2">{["WETH", "SOL", "UNI", "LINK", "JUP"].map((q) => <Button key={q} asChild variant="outline" size="sm"><Link to="/explorer" search={{ q }}>{q} →</Link></Button>)}</div>
    </div> : <Panel title={`Results for “${search.q}”`} action={<LiveTag />}>
      {query.isPending ? <LoadingState /> : query.isError ? <ErrorState onRetry={() => void query.refetch()} /> : pairs.length === 0 ? <EmptyState label="No trading pairs found. Check the address and selected network." /> : <TokenTable pairs={pairs} />}
    </Panel>}
  </div>;
}
