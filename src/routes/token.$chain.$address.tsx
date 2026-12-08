import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Check, Copy, ExternalLink, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { tokenPairs, priceOf } from "@/lib/dexscreener";
import { chainName } from "@/lib/chains";
import { fmtPrice, fmtUsd } from "@/lib/format";
import { pageHead } from "@/lib/metadata";
import { Change, EmptyState, ErrorState, LiveTag, LoadingState, Panel, TokenIcon } from "@/components/oracle/ui";

export const Route = createFileRoute("/token/$chain/$address")({
  head: () => pageHead("Token Details", "Inspect live token price, liquidity, trading pairs and market activity via DexScreener."),
  component: TokenDetail,
});

function TokenDetail() {
  const { chain, address } = Route.useParams();
  const valid = /^[a-z0-9-]{1,40}$/.test(chain) && /^[A-Za-z0-9:_-]{1,128}$/.test(address);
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

  return <div className="mx-auto max-w-7xl">
    <Link to="/explorer" className="mb-5 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"><ArrowLeft className="h-3 w-3" /> Token Explorer</Link>
    {query.isPending ? <LoadingState /> : query.isError ? <ErrorState onRetry={() => void query.refetch()} /> : !pair ? <EmptyState label="No market information is available for this token on this network." /> : <>
      <div className="mb-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <TokenIcon src={pair.info?.imageUrl} symbol={pair.baseToken.symbol} size="h-12 w-12" />
            <div className="min-w-0"><h1 className="break-words text-xl font-semibold">{pair.baseToken.name} <span className="text-sm text-muted-foreground">{pair.baseToken.symbol}</span></h1><p className="mt-1 text-xs text-muted-foreground">{chainName(chain)} · No ONS verification recorded</p></div>
          </div>
          <div className="mt-3 flex items-start gap-2"><span className="break-all font-mono text-xs text-muted-foreground">{address}</span><Button variant="ghost" size="icon" className="h-6 w-6 shrink-0" onClick={() => void copy()} title="Copy contract address" aria-label="Copy contract address">{copied ? <Check /> : <Copy />}</Button></div>
        </div>
        <div className="sm:text-right"><div className="font-mono text-2xl font-medium">{fmtPrice(priceOf(pair))}</div><div className="mt-1 text-sm"><Change value={pair.priceChange?.h24} /> <span className="text-xs text-muted-foreground">24H</span></div><div className="mt-2"><LiveTag /></div></div>
      </div>
      <dl className="mb-5 grid grid-cols-2 divide-x divide-border border-y border-border lg:grid-cols-4">
        {[["Liquidity", fmtUsd(pair.liquidity?.usd)], ["24H Volume", fmtUsd(pair.volume?.h24)], ["Market Cap", fmtUsd(pair.marketCap)], ["Fully Diluted Value", fmtUsd(pair.fdv)]].map(([label, value]) => <div key={label} className="min-w-0 px-4 py-4"><dt className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</dt><dd className="mt-1 font-mono text-lg">{value}</dd></div>)}
      </dl>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
        <Panel title="Price chart" action={<a href={`https://dexscreener.com/${encodeURIComponent(chain)}/${encodeURIComponent(pair.pairAddress)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary">DexScreener <ExternalLink className="h-3 w-3" /></a>}>
          {chartOpen ? <iframe title={`${pair.baseToken.symbol} live DexScreener chart`} src={`https://dexscreener.com/${encodeURIComponent(chain)}/${encodeURIComponent(pair.pairAddress)}?embed=1&theme=dark&trades=0&info=0`} className="h-[480px] w-full border-0" loading="lazy" sandbox="allow-scripts allow-same-origin allow-popups" /> : <div className="flex h-80 flex-col items-center justify-center gap-3 px-5 text-center"><LineChart className="h-8 w-8 text-muted-foreground" /><p className="text-sm font-medium">Live price history on DexScreener</p><p className="max-w-sm text-xs text-muted-foreground">Historical candles are not included in the public API. Load the provider's chart to view them.</p><Button variant="outline" size="sm" onClick={() => setChartOpen(true)}>Load external chart <ExternalLink /></Button></div>}
        </Panel>
        <Panel title="Trading information"><dl className="space-y-4 p-4 text-sm">
          <div><dt className="mb-1 text-xs text-muted-foreground">Trading pair</dt><dd>{pair.baseToken.symbol} / {pair.quoteToken.symbol}</dd></div>
          <div><dt className="mb-1 text-xs text-muted-foreground">Exchange</dt><dd className="capitalize">{pair.dexId}</dd></div>
          <div><dt className="mb-1 text-xs text-muted-foreground">Pair address</dt><dd className="break-all font-mono text-xs">{pair.pairAddress}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">24H buys</dt><dd className="font-mono text-up">{pair.txns?.h24?.buys.toLocaleString() ?? "—"}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">24H sells</dt><dd className="font-mono text-down">{pair.txns?.h24?.sells.toLocaleString() ?? "—"}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Pair created</dt><dd className="text-xs">{pair.pairCreatedAt ? new Date(pair.pairCreatedAt).toLocaleDateString("en-US", { timeZone: "UTC" }) : "—"}</dd></div>
        </dl></Panel>
      </div>
      <Panel title="Available trading pairs" className="mt-5"><ul className="divide-y divide-border">{pairs.map((p) => <li key={p.pairAddress}><Button variant="ghost" className="h-auto w-full justify-between rounded-none px-4 py-3 text-xs" onClick={() => { setSelected(p.pairAddress); setChartOpen(false); }}><span className="truncate">{p.baseToken.symbol}/{p.quoteToken.symbol} · {p.dexId}</span><span className="shrink-0 font-mono text-muted-foreground">Liq {fmtUsd(p.liquidity?.usd)}</span></Button></li>)}</ul></Panel>
      <p className="mt-4 text-xs text-muted-foreground">Market data is provided by DexScreener, not an ONS endorsement. Prices can change quickly and liquidity may be limited.</p>
    </>}
  </div>;
}