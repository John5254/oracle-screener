import { z } from "zod";
import { CHAINS } from "./chains";

const text = (max: number) => z.string().trim().min(1, "This field is required.").max(max, `Use ${max} characters or fewer.`);
const publicUrl = z.string().trim().max(500).refine((s) => {
  try { const u = new URL(s); return u.protocol === "https:" && !u.username && !u.password && Boolean(u.hostname.includes(".")); } catch { return false; }
}, "Enter a complete https:// URL.");
export const submissionSchema = z.object({
  projectName: text(100), tokenName: text(100), symbol: text(20).regex(/^[\w$.-]+$/, "Use letters, numbers, $, dots or hyphens."),
  chain: text(40).refine((s) => CHAINS.some((c) => c.id === s), "Select a supported blockchain."),
  contract: text(128).regex(/^[a-zA-Z0-9:_-]+$/, "Enter a valid contract address without spaces."),
  website: publicUrl,
  telegram: z.union([z.literal(""), publicUrl.refine((s) => new URL(s).hostname === "t.me", "Use an https://t.me/ link.")]),
  x: z.union([z.literal(""), publicUrl.refine((s) => ["x.com", "twitter.com"].includes(new URL(s).hostname), "Use an https://x.com/ link.")]),
  description: text(2000).min(40, "Add at least 40 characters about your project."),
  email: z.string().trim().email("Enter a valid contact email.").max(255),
  consent: z.boolean().refine((s) => s, "Confirm that you understand the review process."),
}).superRefine((data, ctx) => {
  const evm = ["ethereum", "bsc", "base", "arbitrum", "polygon", "avalanche", "optimism"];
  if (evm.includes(data.chain) && !/^0x[0-9a-fA-F]{40}$/.test(data.contract)) ctx.addIssue({ code: "custom", path: ["contract"], message: "EVM contracts must be 0x followed by 40 hexadecimal characters." });
  if (data.chain === "solana" && !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(data.contract)) ctx.addIssue({ code: "custom", path: ["contract"], message: "Enter a valid Solana base58 address (32–44 characters)." });
});
export type Submission = z.infer<typeof submissionSchema>;
// Only moderation can assign a final status. This adapter is for the future server-side writer.
export function pendingSubmission(input: unknown) {
  const { consent: _consent, ...data } = submissionSchema.parse(input);
  return { ...data, status: "under_review" as const, approvedAt: null };
}
