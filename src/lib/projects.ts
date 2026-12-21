// Directory data model. Prepared for Firestore: a `projects` collection with these fields,
// written only by the moderation tools. Until it is connected, the entries below are
// clearly labelled SAMPLE listings and are not real reviews.
export type ReviewStatus = "verified" | "under_review" | "rejected";

export type Project = {
  id: string;
  name: string;
  logo?: string;
  description: string;
  chain: string;
  symbol: string;
  contract: string;
  website: string;
  category: string;
  socials: { label: string; url: string }[];
  status: ReviewStatus;
  approvedAt: string | null;
  sample: true;
};

export const CATEGORIES = ["DeFi", "Infrastructure", "Gaming", "Stablecoin", "Exchange"];

export const STATUS_META: Record<ReviewStatus, { label: string; desc: string }> = {
  verified: { label: "Verified", desc: "Reviewed and approved by the ONS team." },
  under_review: { label: "Under Review", desc: "Awaiting assessment." },
  rejected: { label: "Rejected", desc: "Not approved." },
};

// Well-known public tokens used purely to demonstrate the listing layout.
export function getProjectById(id: string | undefined): Project | undefined {
  if (!id) return undefined;
  return SAMPLE_PROJECTS.find((project) => project.id === id);
}

export const SAMPLE_PROJECTS: Project[] = [
  {
    id: "uniswap", name: "Uniswap", description: "Decentralized exchange protocol for automated token swaps on Ethereum and other EVM networks.",
    chain: "ethereum", symbol: "UNI", contract: "0x1f9840a85d5af5bf1d1762f925bdaddc4201f984", website: "https://uniswap.org",
    category: "Exchange", socials: [{ label: "X", url: "https://x.com/Uniswap" }], status: "verified", approvedAt: null, sample: true,
  },
  {
    id: "chainlink", name: "Chainlink", description: "Decentralized oracle network providing external data to smart contracts.",
    chain: "ethereum", symbol: "LINK", contract: "0x514910771af9ca656af840dff83e8264ecf986ca", website: "https://chain.link",
    category: "Infrastructure", socials: [{ label: "X", url: "https://x.com/chainlink" }], status: "verified", approvedAt: null, sample: true,
  },
  {
    id: "jupiter", name: "Jupiter", description: "Liquidity aggregator routing swaps across Solana decentralized exchanges.",
    chain: "solana", symbol: "JUP", contract: "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN", website: "https://jup.ag",
    category: "DeFi", socials: [{ label: "X", url: "https://x.com/JupiterExchange" }], status: "under_review", approvedAt: null, sample: true,
  },
  {
    id: "aerodrome", name: "Aerodrome", description: "Liquidity and trading hub on the Base network.",
    chain: "base", symbol: "AERO", contract: "0x940181a94a35a4569e4529a3cdfb74e38fd98631", website: "https://aerodrome.finance",
    category: "DeFi", socials: [{ label: "X", url: "https://x.com/AerodromeFi" }], status: "under_review", approvedAt: null, sample: true,
  },
  {
    id: "example-rejected", name: "Example Rejected Listing", description: "Placeholder demonstrating how a rejected submission appears. Not a real project.",
    chain: "bsc", symbol: "EXMPL", contract: "0x0000000000000000000000000000000000000000", website: "https://example.com",
    category: "Gaming", socials: [], status: "rejected", approvedAt: null, sample: true,
  },
];
