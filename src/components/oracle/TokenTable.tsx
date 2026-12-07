import { Link } from "@tanstack/react-router";
import type { Pair } from "@/lib/dexscreener";
import { priceOf } from "@/lib/dexscreener";
import { chainName } from "@/lib/chains";
import { fmtPrice, fmtUsd } from "@/lib/format";
import { Change, TokenIcon } from "./ui";

export function TokenTable({ pairs, compact = false }: { pairs: Pair[]; compact?: boolean }) {
  return (
    <>
      {/* Desktop table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-2 font-medium">Token</th>
              <th className="px-3 py-2 font-medium">Chain</th>
              <th className="px-3 py-2 text-right font-medium">Price</th>
              <th className="px-3 py-2 text-right font-medium">24H</th>
              <th className="px-3 py-2 text-right font-medium">Liquidity</th>
              <th className="px-3 py-2 text-right font-medium">24H Volume</th>
              {!compact && <th className="px-4 py-2 text-right font-medium">Market Cap</th>}
            </tr>
          </thead>
          <tbody>
            {pairs.map((p) => (
              <tr key={p.chainId + p.pairAddress} className="border-b border-border/60 last:border-0 hover:bg-accent/50">
                <td className="px-4 py-2.5">
                  <Link to="/token/$chain/$address" params={{ chain: p.chainId, address: p.baseToken.address }} className="flex min-w-0 items-center gap-2.5">
                    <TokenIcon src={p.info?.imageUrl} symbol={p.baseToken.symbol} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{p.baseToken.symbol}<span className="text-muted-foreground">/{p.quoteToken.symbol}</span></span>
                      <span className="block max-w-[14rem] truncate text-xs text-muted-foreground">{p.baseToken.name} · {p.dexId}</span>
                    </span>
                  </Link>
                </td>
                <td className="px-3 py-2.5 text-muted-foreground">{chainName(p.chainId)}</td>
                <td className="px-3 py-2.5 text-right font-mono">{fmtPrice(priceOf(p))}</td>
                <td className="px-3 py-2.5 text-right"><Change value={p.priceChange?.h24} /></td>
                <td className="px-3 py-2.5 text-right font-mono">{fmtUsd(p.liquidity?.usd)}</td>
                <td className="px-3 py-2.5 text-right font-mono">{fmtUsd(p.volume?.h24)}</td>
                {!compact && <td className="px-4 py-2.5 text-right font-mono">{fmtUsd(p.marketCap ?? p.fdv)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Mobile list */}
      <ul className="divide-y divide-border/60 md:hidden">
        {pairs.map((p) => (
          <li key={p.chainId + p.pairAddress}>
            <Link to="/token/$chain/$address" params={{ chain: p.chainId, address: p.baseToken.address }} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 active:bg-accent">
              <TokenIcon src={p.info?.imageUrl} symbol={p.baseToken.symbol} size="h-9 w-9" />
              <span className="min-w-0">
                <span className="block truncate font-medium">{p.baseToken.symbol}<span className="text-muted-foreground">/{p.quoteToken.symbol}</span></span>
                <span className="block truncate text-xs text-muted-foreground">{chainName(p.chainId)} · Liq {fmtUsd(p.liquidity?.usd)} · Vol {fmtUsd(p.volume?.h24)}</span>
              </span>
              <span className="text-right text-sm">
                <span className="block font-mono">{fmtPrice(priceOf(p))}</span>
                <span className="block text-xs"><Change value={p.priceChange?.h24} /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
