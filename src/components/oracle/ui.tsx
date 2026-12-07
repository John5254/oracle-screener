import type { ReactNode } from "react";
import { AlertTriangle, Inbox, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ReviewStatus } from "@/lib/projects";
import { STATUS_META } from "@/lib/projects";

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-sm border border-border bg-card", className)}>
      {title && (
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function LiveTag() {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
      <span className="h-1.5 w-1.5 rounded-full bg-up" /> DexScreener API
    </span>
  );
}

export function SampleTag() {
  return (
    <span className="rounded-sm border border-warning/40 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-warning">
      Sample data
    </span>
  );
}

export function LoadingState({ label = "Loading market data…" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-muted-foreground">
      <Loader2 className="h-4 w-4 animate-spin" /> {label}
    </div>
  );
}

export function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-10 text-center text-sm text-muted-foreground">
      <Inbox className="h-5 w-5" /> {label}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-4 py-10 text-center text-sm text-muted-foreground">
      <AlertTriangle className="h-5 w-5 text-down" />
      Market data could not be loaded right now.
      {onRetry && (
        <button onClick={onRetry} className="rounded-sm border border-border px-3 py-1.5 text-foreground hover:bg-accent">
          Try again
        </button>
      )}
    </div>
  );
}

export function Change({ value }: { value: number | undefined | null }) {
  if (value === undefined || value === null) return <span className="text-muted-foreground">—</span>;
  return (
    <span className={cn("font-mono", value > 0 ? "text-up" : value < 0 ? "text-down" : "text-muted-foreground")}>
      {(value > 0 ? "+" : "") + value.toFixed(2)}%
    </span>
  );
}

export function StatusBadge({ status }: { status: ReviewStatus }) {
  const cls =
    status === "verified" ? "border-primary/40 text-primary" : status === "under_review" ? "border-warning/40 text-warning" : "border-down/40 text-down";
  return (
    <span title={STATUS_META[status].desc} className={cn("inline-flex shrink-0 items-center rounded-sm border px-1.5 py-0.5 text-[11px] font-medium", cls)}>
      {STATUS_META[status].label}
    </span>
  );
}

export function TokenIcon({ src, symbol, size = "h-7 w-7" }: { src?: string | undefined; symbol: string; size?: string }) {
  if (src) return <img src={src} alt="" loading="lazy" className={cn(size, "shrink-0 rounded-full bg-muted object-cover")} />;
  return (
    <span aria-hidden className={cn(size, "grid shrink-0 place-items-center rounded-full bg-muted font-mono text-[10px] text-muted-foreground")}>
      {symbol.slice(0, 2).toUpperCase()}
    </span>
  );
}

export const inputCls =
  "h-9 w-full rounded-sm border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";
