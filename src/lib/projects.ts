// ORACLE project directory data model.
// Listing status, verification status and risk flags are independent.

export type ListingStatus =
  | "under_review"
  | "published"
  | "rejected";

export type VerificationStatus =
  | "unverified"
  | "partially_verified"
  | "verified";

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

  listingStatus: ListingStatus;
  verificationStatus: VerificationStatus;
  isFlagged: boolean;

  approvedAt: string | null;
  sample: true;
};

export const CATEGORIES = [
  "DeFi",
  "Infrastructure",
  "Gaming",
  "Stablecoin",
  "Exchange",
];

export const LISTING_STATUS_META: Record<
  ListingStatus,
  { label: string; desc: string }
> = {
  under_review: {
    label: "Under Review",
    desc: "Submitted and awaiting ORACLE review.",
  },
  published: {
    label: "Published",
    desc: "Approved for inclusion in the public directory.",
  },
  rejected: {
    label: "Rejected",
    desc: "Not approved for publication.",
  },
};

export const VERIFICATION_STATUS_META: Record<
  VerificationStatus,
  { label: string; desc: string }
> = {
  unverified: {
    label: "Unverified",
    desc: "No completed ORACLE verification assessment.",
  },
  partially_verified: {
    label: "Partially Verified",
    desc: "Some verification requirements have been assessed.",
  },
  verified: {
    label: "Verified",
    desc: "Completed the applicable ORACLE verification requirements.",
  },
};

// Sample projects are for layout demonstration only.
// They are not real ORACLE assessments or endorsements.

export function getProjectById(
  id: string | undefined,
): Project | undefined {
  if (!id) return undefined;
  return SAMPLE_PROJECTS.find((project) => project.id === id);
}

export const SAMPLE_PROJECTS: Project[] = [
  {
    id: "uniswap",
    name: "Uniswap",
    description:
      "Decentralized exchange protocol for automated token swaps on Ethereum and other EVM networks.",
    chain: "ethereum",
    symbol: "UNI",
    contract: "0x1f9840a85d5af5bf1d1762f925bdaddc4201f984",
    website: "https://uniswap.org",
    category: "Exchange",
    socials: [{ label: "X", url: "https://x.com/Uniswap" }],
    listingStatus: "published",
    verificationStatus: "unverified",
    isFlagged: false,
    approvedAt: null,
    sample: true,
  },
  {
    id: "chainlink",
    name: "Chainlink",
    description:
      "Decentralized oracle network providing external data to smart contracts.",
    chain: "ethereum",
    symbol: "LINK",
    contract: "0x514910771af9ca656af840dff83e8264ecf986ca",
    website: "https://chain.link",
    category: "Infrastructure",
    socials: [{ label: "X", url: "https://x.com/chainlink" }],
    listingStatus: "published",
    verificationStatus: "unverified",
    isFlagged: false,
    approvedAt: null,
    sample: true,
  },
  {
    id: "jupiter",
    name: "Jupiter",
    description:
      "Liquidity aggregator routing swaps across Solana decentralized exchanges.",
    chain: "solana",
    symbol: "JUP",
    contract: "JUPyiw rYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN".replace(" ", ""),
    website: "https://jup.ag",
    category: "DeFi",
    socials: [{ label: "X", url: "https://x.com/JupiterExchange" }],
    listingStatus: "under_review",
    verificationStatus: "unverified",
    isFlagged: false,
    approvedAt: null,
    sample: true,
  },
  {
    id: "aerodrome",
    name: "Aerodrome",
    description:
      "Liquidity and trading hub on the Base network.",
    chain: "base",
    symbol: "AERO",
    contract: "0x940181a94a35a4569e4529a3cdfb74e38fd98631",
    website: "https://aerodrome.finance",
    category: "DeFi",
    socials: [{ label: "X", url: "https://x.com/AerodromeFi" }],
    listingStatus: "under_review",
    verificationStatus: "unverified",
    isFlagged: false,
    approvedAt: null,
    sample: true,
  },
];
