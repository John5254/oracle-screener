import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Eye, Scale, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/metadata";
import { PageHeader, StatusBadge } from "@/components/oracle/ui";
export const Route = createFileRoute("/about")({
  head: () => pageHead("About ONS & Review Standards", "Our commitment to transparent crypto discovery, independent project review and clearly sourced market data."),
  component: About,
});
function About() {
  return <div className="mx-auto max-w-5xl">
    <PageHeader title="About ONS" subtitle="Discover. Investigate. Verify. Protect." />
    <section className="mb-8 border-b border-border pb-8"><div className="mb-3 flex items-center gap-2 text-xs uppercase tracking-wider text-primary"><Eye className="h-4 w-4" /> A clearer view of Web3</div><h2 className="mb-4 text-xl font-semibold">Market intelligence, with an independent lens.</h2><p className="max-w-3xl text-sm leading-7 text-muted-foreground">ORACLE SCREENER brings multi-chain market discovery and a carefully moderated project directory into one place. Open markets move fast. Our aim is to help you find useful information, distinguish facts from claims, and make your own informed decisions — without presenting a listing as a promise.</p></section>
    <div className="grid gap-8 md:grid-cols-2">
      <section><h2 className="mb-4 flex items-center gap-2 text-base font-semibold"><Scale className="h-5 w-5 text-primary" /> Transparency first</h2><div className="space-y-4 text-sm leading-6 text-muted-foreground"><p>Market information comes from the DexScreener public API. Coverage is limited to the trading pairs returned by that provider; it is not a complete view of the cryptocurrency market. We show missing values as unavailable rather than inventing them.</p><p>Directory entries are separate from market data. During this first stage, directory examples are explicitly labeled as samples and do not represent actual ONS reviews.</p><p>We do not offer investment advice, guarantees, or automatic verification.</p></div></section>
      <section><h2 className="mb-4 flex items-center gap-2 text-base font-semibold"><ShieldCheck className="h-5 w-5 text-primary" /> The review process</h2><ol className="space-y-4 text-sm">{[
        ["01", "Submission", "Projects provide their identity, network, contract address, official links and team contact. Submissions are free."],
        ["02", "Manual assessment", "The ONS team checks consistency of the supplied information, public project presence and available disclosures. Additional evidence may be requested."],
        ["03", "Review decision", "A reviewer decides whether to approve, keep under review, or reject the listing. Submitting does not confer verification."],
        ["04", "Ongoing accountability", "New evidence or material changes can lead to reassessment. A past review is not a permanent assurance."],
      ].map(([n, title, desc]) => <li key={n} className="flex gap-3"><span className="pt-0.5 font-mono text-xs text-primary">{n}</span><div><h3 className="font-medium">{title}</h3><p className="mt-1 leading-6 text-muted-foreground">{desc}</p></div></li>)}</ol></section>
    </div>
    <section className="mt-8 border-y border-border py-6"><h2 className="mb-5 text-base font-semibold">What each status means</h2><div className="grid gap-5 md:grid-cols-3"><div><StatusBadge status="verified" /><p className="mt-3 text-sm leading-6 text-muted-foreground">Reviewed and approved by the ONS team. This is an internal review, not a financial audit or a guarantee of safety.</p></div><div><StatusBadge status="under_review" /><p className="mt-3 text-sm leading-6 text-muted-foreground">Awaiting assessment or further information. No approval has been granted.</p></div><div><StatusBadge status="rejected" /><p className="mt-3 text-sm leading-6 text-muted-foreground">Not approved for listing. A rejection is not a claim that a project is fraudulent.</p></div></div></section>
    <section className="py-7"><h2 className="mb-3 text-base font-semibold">Why some projects are not listed</h2><p className="max-w-3xl text-sm leading-7 text-muted-foreground">A project may not have applied, may still be under review, may have insufficient or inconsistent information, or may not meet the directory's standards. Absence from the directory is not a verdict. Likewise, visibility in market search is not verification.</p></section>
    <div className="flex flex-col gap-4 rounded-lg border border-warning/30 bg-warning/5 p-5 sm:flex-row sm:items-center sm:justify-between"><p className="max-w-2xl text-sm leading-6 text-muted-foreground">Crypto assets carry significant risk. Verification does not guarantee investment safety or future performance. Always conduct your own research.</p><Button asChild variant="outline" size="sm"><Link to="/submit">Submit a project <ArrowUpRight /></Link></Button></div>
  </div>;
}
