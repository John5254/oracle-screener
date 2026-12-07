export type Chain = { id: string; name: string; short: string };

// Chain ids match DexScreener's chainId values.
export const CHAINS: Chain[] = [
  { id: "ethereum", name: "Ethereum", short: "ETH" },
  { id: "solana", name: "Solana", short: "SOL" },
  { id: "bsc", name: "BNB Chain", short: "BSC" },
  { id: "base", name: "Base", short: "BASE" },
  { id: "arbitrum", name: "Arbitrum", short: "ARB" },
  { id: "polygon", name: "Polygon", short: "POL" },
  { id: "avalanche", name: "Avalanche", short: "AVAX" },
  { id: "optimism", name: "Optimism", short: "OP" },
  { id: "ton", name: "TON", short: "TON" },
  { id: "sui", name: "Sui", short: "SUI" },
];

export function chainName(id: string): string {
  return CHAINS.find((c) => c.id === id)?.name ?? id.charAt(0).toUpperCase() + id.slice(1);
}
