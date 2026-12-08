import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, BadgeCheck, ExternalLink, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CHAINS, chainName } from "@/lib/chains";
import { CATEGORIES, SAMPLE_PROJECTS } from "@/lib/projects";
import { pageHead } from "@/lib/metadata";
import { EmptyState, PageHeader, SampleTag, StatusBadge, TokenIcon, inputCls } from "@/components/oracle/ui";

type Filters = { q?: string; chain?: string; category?: string; status?: string };
export const Route = createFileRoute("/projects")({
  validateSearch: (s: Record<string, unknown>): Filters => ({
    ...(typeof s["q"] === "string" ? { q: s["q"] } : {}),
    ...(typeof s["chain"] === "string" ? { chain: s["chain"] } : {}),
    ...(typeof s["category"] === "string" ? { category: s["category"] } : {}),
    ...(typeof s["status"] === "string" ? { status: s["status"] } : {}),
  }),
  head: () => pageHead("Trusted Projects", "Explore the ONS project directory and transparent internal review standards. Sample listings are not actual endorsements."),
  component: Projects,
});
function Projects() {
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const update = (patch: Filters) => void navigate({ to: ".", replace: true, search: (prev) => ({ ...prev, ...patch }) });
  const rows = SAMPLE_PROJECTS.filter((p) =>
    (!filters.chain || p.chain === filters.chain) && (!filters.category || p.category === filters.category) &&
    (!filters.status || p.status === filters.status) &&
    (!filters.q || `${p.name} ${p.symbol} ${p.contract}`.toLowerCase().includes(filters.q.toLowerCase()))
  );
  return <div className="mx-auto max-w-7xl">
    <PageHeader title="Trusted Projects" subtitle="Independent review. Transparent standards. A more considered starting point for discovery.">
      <Button asChild size="sm"><Link to="/submit">Submit a project <ArrowUpRight /></Link></Button>
    </PageHeader>
    <div className="mb-6 flex items-start gap-3 border-l-2 border-primary bg-primary/5 p-4">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
      <div className="min-w-0 text-sm">
        <p className="font-medium">Review is not a guarantee.</p>
        <p className="mt-1 text-muted-foreground">“Verified” means reviewed and approved by the ONS team. It does not guarantee investment safety or future performance. <Link to="/about" className="text-primary">Read our standards →</Link></p>
      </div>
    </div>
    <div className="mb-4 flex items-center gap-2 text-xs text-warning"><SampleTag /><span>Illustrative listings only. No real ONS approvals have been recorded.</span></div>
    <div className="mb-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><input aria-label="Search projects" value={filters.q ?? ""} onChange={(e) => update({ q: e.target.value })} placeholder="Search projects" className={inputCls + " pl-9"} /></div>
      <select aria-label="Project blockchain" value={filters.chain ?? ""} onChange={(e) => update({ chain: e.target.value })} className={inputCls}><option value="">All blockchains</option>{CHAINS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
      <select aria-label="Project category" value={filters.category ?? ""} onChange={(e) => update({ category: e.target.value })} className={inputCls}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
      <select aria-label="Review status" value={filters.status ?? ""} onChange={(e) => update({ status: e.target.value })} className={inputCls}><option value="">All review statuses</option><option value="verified">Verified</option><option value="under_review">Under Review</option><option value="rejected">Rejected</option></select>
    </div>
    <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground"><span>{rows.length} sample listings</span><span className="flex items-center gap-1"><BadgeCheck className="h-3.5 w-3.5" /> ONS review framework</span></div>
    {rows.length === 0 ? <EmptyState label="No projects match these filters." /> : <div className="grid gap-4 lg:grid-cols-2">
      {rows.map((p) => <article key={p.id} className="flex flex-col rounded-sm border border-border bg-card p-5">
        <div className="mb-3 grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
          <TokenIcon symbol={p.symbol} size="h-10 w-10" />
          <div className="min-w-0"><h2 className="truncate text-base font-semibold">{p.name}</h2><p className="text-xs text-muted-foreground">{p.symbol} · {chainName(p.chain)} · {p.category}</p></div>
          <StatusBadge status={p.status} />
        </div>
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
        <dl className="mt-auto space-y-2 border-t border-border pt-3 text-xs">
          <div><dt className="mb-1 text-muted-foreground">Contract address</dt><dd className="break-all font-mono">{p.contract}</dd></div>
          <div className="flex justify-between"><dt className="text-muted-foreground">Date approved</dt><dd>Not recorded (sample)</dd></div>
        </dl>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
          <a href={p.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary">Official website <ExternalLink className="h-3 w-3" /></a>
          {p.socials.map((s) => <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">{s.label} <ExternalLink className="h-3 w-3" /></a>)}
          {p.id !== "example-rejected" && <Link to="/token/$chain/$address" params={{ chain: p.chain, address: p.contract }} className="ml-auto text-primary">Explore token →</Link>}
        </div>
      </article>)}
    </div>}
  </div>;
}
