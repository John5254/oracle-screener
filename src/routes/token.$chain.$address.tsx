import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Check, Copy, ExternalLink, FilePlus2, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tokenPairs, priceOf } from "@/lib/dexscreener";
import { chainName } from "@/lib/chains";
import { fmtPrice, fmtUsd } from "@/lib/format";
import { pageHead } from "@/lib/metadata";
import { SAMPLE_PROJECTS } from "@/lib/projects";
import { Change, EmptyState, ErrorState, LiveTag, LoadingState, Panel, SampleTag, TokenIcon } from "@/components/oracle/ui";

export const Route = createFileRoute("/token/$chain/$address")({
  head: () => pageHead("Token Details", "Inspect live token price, liquidity, trading pairs and market activity via DexScreener."),
  component: TokenDetail,
});

function TokenDetail() {
  const { chain, address } = Route.useParams();
  const valid = /^[a-z0-9-]{1,40}$/.test(chain) && /^[A-Za-z0-9:_-]{1,128}$/.test(address);
  const directoryProject = SAMPLE_PROJECTS.find((project) =>
    project.chain === chain &&
    (project.contract === address || (chain !== "solana" && project.contract.toLowerCase() === address.toLowerCase()))
  );
  const query = useQuery({ queryKey: ["token", chain, address], queryFn: () => tokenPairs(chain, [address]), enabled: valid, staleTime: 30_000 });
  const pairs = [...(query.data ?? [])].sort((a, b) => (b.liquidity?.usd ?? 0) - (a.liquidity?.usd ?? 0));
  const [selected, setSelected] = useState("");
  const [copied, setCopied] = useState(false);
  const [chartOpen, setChartOpen] = useState(false);
  const pair = pairs.find((p) => p.pairAddress === selected) ?? pairs[0];
  const copy = async () => {
    try { await navigator.clipboard.writeText(address); setCopied(true); }
    catch { setCopied(false); }
  };

  if (!valid) return <EmptyState label="Invalid token address or network." />;

  return <div className="mx-auto max-w-[1440px]">
    <Link to="/explorer" className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-primary-hover"><ArrowLeft className="h-3.5 w-3.5" /> Token Explorer</Link>
    {query.isPending ? <LoadingState /> : query.isError ? <ErrorState onRetry={() => void query.refetch()} /> : !pair ? <EmptyState label="No market information is available for this token on this network." /> : <>
      <div className="mb-6 grid gap-6 border-b border-border pb-7 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
        <div className="min-w-0">
          <div className="flex items-center gap-4">
            <TokenIcon src={pair.info?.imageUrl} symbol={pair.baseToken.symbol} size="h-14 w-14" />
            <div className="min-w-0"><p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-primary-hover">Token intelligence</p><h1 className="break-words text-2xl font-semibold tracking-normal">{pair.baseToken.name} <span className="text-sm font-medium text-muted-foreground">{pair.baseToken.symbol}</span></h1><p className="mt-1.5 text-xs text-muted-foreground">{chainName(chain)} · No ONS verification recorded</p></div>
          </div>
          <div className="mt-4 flex max-w-2xl items-start gap-2 rounded-md border border-border bg-card px-3 py-2.5"><span className="min-w-0 break-all font-mono text-[11px] leading-5 text-muted-foreground">{address}</span><Button variant="ghost" size="icon" className="-mr-1 -mt-1 h-7 w-7 shrink-0" onClick={() => void copy()} title="Copy contract address" aria-label="Copy contract address">{copied ? <Check className="text-up" /> : <Copy />}</Button></div>
        </div>
        <div className="min-w-0 lg:pt-2 lg:text-right"><div className="font-mono break-all text-2xl font-medium sm:text-3xl">{fmtPrice(priceOf(pair))}</div><div className="mt-2 text-sm"><Change value={pair.priceChange?.h24} /> <span className="ml-1 text-xs text-muted-foreground">24H</span></div><div className="mt-3"><LiveTag /></div></div>
      </div>
      <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border lg:grid-cols-4">
        {[["Liquidity", fmtUsd(pair.liquidity?.usd)], ["24H Volume", fmtUsd(pair.volume?.h24)], ["Market Cap", fmtUsd(pair.marketCap)], ["Fully Diluted Value", fmtUsd(pair.fdv)]].map(([label, value]) => <div key={label} className="min-w-0 bg-card p-4 sm:p-5"><dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</dt><dd className="mt-2 truncate font-mono text-lg font-medium sm:text-xl">{value}</dd></div>)}
      </dl>
      <div className="grid items-start gap-6 2xl:grid-cols-[minmax(0,1fr)_300px]">
        <Panel title="Price chart" action={<a href={`https://dexscreener.com/${encodeURIComponent(chain)}/${encodeURIComponent(pair.pairAddress)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-semibold text-primary-hover hover:text-foreground">DexScreener <ExternalLink className="h-3 w-3" /></a>}>
          {chartOpen ? <iframe title={`${pair.baseToken.symbol} live DexScreener chart`} src={`https://dexscreener.com/${encodeURIComponent(chain)}/${encodeURIComponent(pair.pairAddress)}?embed=1&theme=dark&trades=0&info=0`} className="block h-[380px] w-full min-w-0 border-0 sm:h-[480px]" loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups" /> : <div className="flex h-80 flex-col items-center justify-center gap-3 px-5 text-center"><div className="mb-2 grid h-12 w-12 place-items-center rounded-lg border border-primary/25 bg-primary/10"><LineChart className="h-6 w-6 text-primary-hover" /></div><p className="text-sm font-semibold">Live price history on DexScreener</p><p className="max-w-sm text-xs leading-5 text-muted-foreground">Historical candles are not included in the public API. Load the provider's chart to view them.</p><Button variant="outline" size="sm" className="mt-2" onClick={() => setChartOpen(true)}>Load external chart <ExternalLink /></Button></div>}
        </Panel>
        <Panel title="Trading information"><dl className="space-y-5 p-5 text-sm">
          <div><dt className="mb-1.5 text-xs text-muted-foreground">Trading pair</dt><dd className="break-words font-semibold">{pair.baseToken.symbol} / {pair.quoteToken.symbol}</dd></div>
          <div><dt className="mb-1.5 text-xs text-muted-foreground">Exchange</dt><dd className="break-words capitalize">{pair.dexId}</dd></div>
          <div><dt className="mb-1.5 text-xs text-muted-foreground">Pair address</dt><dd className="break-all font-mono text-xs leading-5">{pair.pairAddress}</dd></div>
          <div className="flex justify-between border-t border-border pt-4"><dt className="text-muted-foreground">24H buys</dt><dd className="font-mono text-up">{pair.txns?.h24?.buys.toLocaleString() ?? "—"}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">24H sells</dt><dd className="font-mono text-down">{pair.txns?.h24?.sells.toLocaleString() ?? "—"}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Pair created</dt><dd className="text-right text-xs">{pair.pairCreatedAt ? new Date(pair.pairCreatedAt).toLocaleDateString("en-US", { timeZone: "UTC" }) : "—"}</dd></div>
        </dl></Panel>
      </div>
      <Panel title="Available trading pairs" className="mt-6"><ul className="divide-y divide-border">{pairs.map((p) => <li key={p.pairAddress}><Button variant="ghost" aria-pressed={pair.pairAddress === p.pairAddress} className="grid h-auto w-full grid-cols-[minmax(0,1fr)_auto] justify-between gap-3 rounded-none px-4 py-4 text-left text-xs sm:px-5" onClick={() => { setSelected(p.pairAddress); setChartOpen(false); }}><span className="min-w-0 truncate">{p.baseToken.symbol}/{p.quoteToken.symbol} · {p.dexId}</span><span className="shrink-0 font-mono text-muted-foreground">Liq {fmtUsd(p.liquidity?.usd)}</span></Button></li>)}</ul></Panel>
      {directoryProject && <Panel title="Evidence" className="mt-6">
        <div className="grid items-center gap-5 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:p-5">
          <div className="min-w-0">
            <div className="mb-3"><SampleTag /></div>
            <p className="text-sm font-semibold">Contribute evidence for {directoryProject.name}</p>
            <p className="mt-2 max-w-2xl text-xs leading-5 text-muted-foreground">Evidence supports assessment of this illustrative directory listing. Submission does not guarantee acceptance, verification or a particular score. Drafts are validated locally and are not saved or transmitted.</p>
          </div>
          <Button asChild className="w-full sm:w-auto"><Link to="/evidence-submit" search={{ project: directoryProject.id }}><FilePlus2 /> Contribute Evidence</Link></Button>
        </div>
      </Panel>}
      <p className="mt-5 text-xs leading-5 text-muted-foreground">Market data is provided by DexScreener, not an ONS endorsement. Prices can change quickly and liquidity may be limited.</p>
    </>}
  </div>;
}
