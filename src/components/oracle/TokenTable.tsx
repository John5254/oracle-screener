import { Link } from "@tanstack/react-router";
import type { Pair } from "@/lib/dexscreener";
import { priceOf } from "@/lib/dexscreener";
import { chainName } from "@/lib/chains";
import { fmtPrice, fmtUsd } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Change, TokenIcon } from "./ui";

export function TokenTable({ pairs, compact = false }: { pairs: Pair[]; compact?: boolean }) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className={cn("w-full text-sm", compact ? "min-w-[700px]" : "min-w-[860px]")}>
          <thead>
            <tr className="border-b border-border bg-secondary/30 text-left text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
              <th className="px-4 py-3 font-semibold sm:px-5">Token</th>
              <th className="px-3 py-3 font-semibold">Chain</th>
              <th className="px-3 py-3 text-right font-semibold">Price</th>
              <th className="px-3 py-3 text-right font-semibold">24H</th>
              <th className="px-3 py-3 text-right font-semibold">Liquidity</th>
              <th className="px-3 py-3 text-right font-semibold">24H Volume</th>
              {!compact && <th className="px-4 py-3 text-right font-semibold sm:px-5">Market Cap</th>}
            </tr>
          </thead>
          <tbody>
            {pairs.map((p) => (
              <tr key={p.chainId + p.pairAddress} className="border-b border-border/60 transition-colors last:border-0 hover:bg-accent/45">
                <td className="px-4 py-3 sm:px-5">
                  <Link to="/token/$chain/$address" params={{ chain: p.chainId, address: p.baseToken.address }} className="flex min-w-0 items-center gap-3">
                    <TokenIcon src={p.info?.imageUrl} symbol={p.baseToken.symbol} />
                    <span className="min-w-0">
                      <span className="block truncate text-[13px] font-semibold">{p.baseToken.symbol}<span className="font-normal text-muted-foreground">/{p.quoteToken.symbol}</span></span>
                      <span className="mt-0.5 block max-w-[15rem] truncate text-[11px] text-muted-foreground">{p.baseToken.name} · {p.dexId}</span>
                    </span>
                  </Link>
                </td>
                <td className="whitespace-nowrap px-3 py-3 text-xs text-muted-foreground">{chainName(p.chainId)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs font-medium">{fmtPrice(priceOf(p))}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right"><Change value={p.priceChange?.h24} /></td>
                <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs">{fmtUsd(p.liquidity?.usd)}</td>
                <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs">{fmtUsd(p.volume?.h24)}</td>
                {!compact && <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs sm:px-5">{fmtUsd(p.marketCap ?? p.fdv)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="divide-y divide-border/70 md:hidden">
        {pairs.map((p) => (
          <li key={p.chainId + p.pairAddress}>
            <Link to="/token/$chain/$address" params={{ chain: p.chainId, address: p.baseToken.address }} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 transition-colors active:bg-accent">
              <TokenIcon src={p.info?.imageUrl} symbol={p.baseToken.symbol} size="h-10 w-10" />
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-semibold">{p.baseToken.symbol}<span className="font-normal text-muted-foreground">/{p.quoteToken.symbol}</span></span>
                <span className="mt-1 block truncate text-[11px] text-muted-foreground">{chainName(p.chainId)} · {p.dexId}</span>
                <span className="mt-1 block truncate font-mono text-[10px] text-muted-foreground">Liq {fmtUsd(p.liquidity?.usd)} · Vol {fmtUsd(p.volume?.h24)}</span>
              </span>
              <span className="text-right">
                <span className="block whitespace-nowrap font-mono text-xs font-medium">{fmtPrice(priceOf(p))}</span>
                <span className="mt-1 block"><Change value={p.priceChange?.h24} /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
