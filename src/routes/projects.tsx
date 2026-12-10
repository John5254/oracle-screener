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
  const filterLabel = "mb-2 block text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground";
  return <div className="mx-auto max-w-[1440px]">
    <PageHeader title="Trusted Projects" subtitle="Independent review. Transparent standards. A more considered starting point for discovery.">
      <Button asChild size="sm"><Link to="/submit">Submit a project <ArrowUpRight /></Link></Button>
    </PageHeader>
    <div className="mb-5 flex items-start gap-3 rounded-lg border border-primary/25 bg-primary/5 p-4 sm:p-5">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary-hover" />
      <div className="min-w-0 text-sm">
        <p className="font-semibold">Review is not a guarantee.</p>
        <p className="mt-1.5 leading-6 text-muted-foreground">“Verified” means reviewed and approved by the ONS team. It does not guarantee investment safety or future performance. <Link to="/about" className="font-semibold text-primary-hover hover:text-foreground">Read our standards →</Link></p>
      </div>
    </div>
    <div className="mb-5 flex items-start gap-2 text-xs leading-5 text-warning"><SampleTag /><span>Illustrative listings only. No real ONS approvals have been recorded.</span></div>
    <div className="mb-6 rounded-lg border border-border bg-card p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div><label htmlFor="project-search" className={filterLabel}>Search directory</label><div className="relative"><Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" /><input id="project-search" aria-label="Search projects" value={filters.q ?? ""} onChange={(e) => update({ q: e.target.value })} placeholder="Name, symbol or contract" className={inputCls + " pl-10"} /></div></div>
        <div><label htmlFor="project-chain" className={filterLabel}>Blockchain</label><select id="project-chain" aria-label="Project blockchain" value={filters.chain ?? ""} onChange={(e) => update({ chain: e.target.value })} className={inputCls}><option value="">All blockchains</option>{CHAINS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label htmlFor="project-category" className={filterLabel}>Category</label><select id="project-category" aria-label="Project category" value={filters.category ?? ""} onChange={(e) => update({ category: e.target.value })} className={inputCls}><option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label htmlFor="project-status" className={filterLabel}>Review status</label><select id="project-status" aria-label="Review status" value={filters.status ?? ""} onChange={(e) => update({ status: e.target.value })} className={inputCls}><option value="">All review statuses</option><option value="verified">Verified</option><option value="under_review">Under Review</option><option value="rejected">Rejected</option></select></div>
      </div>
      <div className="mt-4 grid grid-cols-1 items-center gap-2 sm:grid-cols-[minmax(0,1fr)_auto] border-t border-border pt-4 text-xs text-muted-foreground"><span>{rows.length} sample listings</span><span className="flex shrink-0 items-center gap-1.5"><BadgeCheck className="h-3.5 w-3.5 text-primary-hover" /> ONS review framework</span></div>
    </div>
    {rows.length === 0 ? <EmptyState label="No projects match these filters." /> : <div className="grid items-stretch gap-5 xl:grid-cols-2">
      {rows.map((p) => <article key={p.id} className="flex min-w-0 flex-col rounded-lg border border-border bg-card p-5 transition-colors hover:border-primary/35 sm:p-6">
        <div className="mb-4 grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
          <TokenIcon symbol={p.symbol} size="h-11 w-11" />
          <div className="min-w-0"><h2 className="break-words text-base font-semibold leading-6">{p.name}</h2><p className="mt-1 truncate text-xs text-muted-foreground">{p.symbol} · {chainName(p.chain)} · {p.category}</p></div>
          <div className="col-start-2"><StatusBadge status={p.status} /></div>
        </div>
        <p className="mb-5 text-sm leading-6 text-muted-foreground">{p.description}</p>
        <dl className="mt-auto space-y-3 border-t border-border pt-4 text-xs">
          <div><dt className="mb-1.5 text-muted-foreground">Contract address</dt><dd className="break-all font-mono leading-5">{p.contract}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-muted-foreground">Date approved</dt><dd className="text-right">Not recorded (sample)</dd></div>
        </dl>
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3 text-xs">
          <a href={p.website} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary-hover hover:text-foreground">Official website <ExternalLink className="h-3 w-3" /></a>
          {p.socials.map((s) => <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground">{s.label} <ExternalLink className="h-3 w-3" /></a>)}
          {p.id !== "example-rejected" && <Link to="/token/$chain/$address" params={{ chain: p.chain, address: p.contract }} className="ml-auto font-semibold text-primary-hover hover:text-foreground">Explore token →</Link>}
        </div>
      </article>)}
    </div>}
  </div>;
}
