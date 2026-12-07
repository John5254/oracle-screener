// Thin client for the DexScreener public API (no key required, CORS enabled).
// All values shown in the app come from these responses; nothing is fabricated.
const BASE = "https://api.dexscreener.com";

export type Pair = {
  chainId: string;
  dexId: string;
  url: string;
  pairAddress: string;
  baseToken: { address: string; name: string; symbol: string };
  quoteToken: { address: string; name: string; symbol: string };
  priceUsd?: string;
  priceChange?: { h1?: number; h6?: number; h24?: number };
  liquidity?: { usd?: number };
  volume?: { h24?: number };
  txns?: { h24?: { buys: number; sells: number } };
  marketCap?: number;
  fdv?: number;
  pairCreatedAt?: number;
  info?: {
    imageUrl?: string;
    websites?: { label?: string; url: string }[];
    socials?: { type: string; url: string }[];
  };
};

export type TokenProfile = {
  url: string;
  chainId: string;
  tokenAddress: string;
  icon?: string;
  description?: string;
  links?: { type?: string; label?: string; url: string }[];
};

export type Boost = TokenProfile & { totalAmount?: number; amount?: number };

async function get<T>(path: string): Promise<T> {
  const res = await fetch(BASE + path);
  if (!res.ok) throw new Error(`Market data request failed (${res.status})`);
  return (await res.json()) as T;
}

export async function searchPairs(q: string): Promise<Pair[]> {
  const data = await get<{ pairs: Pair[] | null }>(`/latest/dex/search?q=${encodeURIComponent(q)}`);
  return data.pairs ?? [];
}

export async function tokenPairs(chainId: string, addresses: string[]): Promise<Pair[]> {
  if (addresses.length === 0) return [];
  const list = addresses.slice(0, 30).map(encodeURIComponent).join(",");
  const data = await get<Pair[] | null>(`/tokens/v1/${encodeURIComponent(chainId)}/${list}`);
  return data ?? [];
}

export const latestProfiles = () => get<TokenProfile[]>("/token-profiles/latest/v1");
export const topBoosts = () => get<Boost[]>("/token-boosts/top/v1");

/** Top boosted tokens resolved to their most liquid pair, one row per token. */
export async function trendingPairs(): Promise<Pair[]> {
  const boosts = (await topBoosts()).slice(0, 40);
  const byChain = new Map<string, string[]>();
  for (const b of boosts) byChain.set(b.chainId, [...(byChain.get(b.chainId) ?? []), b.tokenAddress]);
  const results = await Promise.all([...byChain].map(([c, a]) => tokenPairs(c, a).catch(() => [])));
  return bestPerToken(results.flat());
}

export function bestPerToken(pairs: Pair[]): Pair[] {
  const best = new Map<string, Pair>();
  for (const p of pairs) {
    const k = `${p.chainId}:${p.baseToken.address.toLowerCase()}`;
    const cur = best.get(k);
    if (!cur || (p.liquidity?.usd ?? 0) > (cur.liquidity?.usd ?? 0)) best.set(k, p);
  }
  return [...best.values()];
}

export const priceOf = (p: Pair) => (p.priceUsd ? Number(p.priceUsd) : null);
