import type { ReactNode } from "react";
import { AlertTriangle, Inbox, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LISTING_STATUS_META,
  VERIFICATION_STATUS_META,
  type ListingStatus,
  type VerificationStatus,
} from "@/lib/projects";

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-6 grid min-w-0 grid-cols-1 items-end gap-4 border-b border-border pb-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-6 lg:pb-6">
      <div className="min-w-0">
        <div className="mb-2 h-0.5 w-7 bg-primary" aria-hidden="true" />
        <h1 className="break-words text-2xl font-semibold leading-tight sm:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("min-w-0 overflow-hidden rounded-lg border border-border bg-card", className)}>
      {title && (
        <div className="grid grid-cols-1 items-center gap-2 border-b border-border px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-3 sm:px-5">
          <h2 className="min-w-0 break-words text-sm font-semibold leading-5 text-foreground">{title}</h2>
          {action && <div className="flex shrink-0 items-center">{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function LiveTag() {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
      <span className="h-1.5 w-1.5 rounded-full bg-up" /> DexScreener API
    </span>
  );
}

export function SampleTag() {
  return (
    <span className="whitespace-nowrap rounded-sm border border-warning/40 bg-warning/5 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-warning">
      Sample data
    </span>
  );
}

export function LoadingState({ label = "Loading market data…" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 px-4 py-12 text-sm text-muted-foreground">
      <Loader2 className="h-4 w-4 animate-spin text-primary-hover" /> {label}
    </div>
  );
}

export function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center text-sm text-muted-foreground">
      <Inbox className="h-5 w-5 text-primary-hover" /> {label}
    </div>
  );
}

export function ErrorState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-4 py-12 text-center text-sm text-muted-foreground">
      <AlertTriangle className="h-5 w-5 text-down" />
      Market data could not be loaded right now.
      {onRetry && (
        <button onClick={onRetry} className="rounded-md border border-border px-3 py-1.5 text-foreground transition-colors hover:border-primary/50 hover:bg-accent">
          Try again
        </button>
      )}
    </div>
  );
}

export function Change({ value }: { value: number | undefined | null }) {
  if (value === undefined || value === null) return <span className="text-muted-foreground">—</span>;
  return (
    <span className={cn("font-mono text-[13px] font-medium", value > 0 ? "text-up" : value < 0 ? "text-down" : "text-muted-foreground")}>
      {(value > 0 ? "+" : "") + value.toFixed(2)}%
    </span>
  );
}

export function ListingStatusBadge({ status }: { status: ListingStatus }) {
  const cls =
    status === "published"
      ? "border-positive/40 bg-positive/5 text-positive"
      : status === "under_review"
        ? "border-warning/40 bg-warning/5 text-warning"
        : "border-down/40 bg-down/5 text-down";

  return (
    <span title={LISTING_STATUS_META[status].desc} className={cn("inline-flex shrink-0 items-center whitespace-nowrap rounded-sm border px-2 py-1 text-[10px] font-semibold uppercase tracking-wide", cls)}>
      {LISTING_STATUS_META[status].label}
    </span>
  );
}

export function VerificationStatusBadge({ status }: { status: VerificationStatus }) {
  const cls =
    status === "verified"
      ? "border-positive/40 bg-positive/5 text-positive"
      : status === "partially_verified"
        ? "border-primary/40 bg-primary/5 text-primary-hover"
        : "border-border bg-muted text-muted-foreground";

  return (
    <span title={VERIFICATION_STATUS_META[status].desc} className={cn("inline-flex shrink-0 items-center whitespace-nowrap rounded-sm border px-2 py-1 text-[10px] font-semibold uppercase tracking-wide", cls)}>
      {VERIFICATION_STATUS_META[status].label}
    </span>
  );
}

// Compatibility component for existing call sites.
// New directory code should use the explicit badge components above.
export function StatusBadge({
  status,
}: {
  status: ListingStatus | VerificationStatus;
}) {
  if (status === "partially_verified") {
    return <VerificationStatusBadge status={status} />;
  }

  if (status === "verified") {
    return <VerificationStatusBadge status={status} />;
  }

  return <ListingStatusBadge status={status} />;
}

export function TokenIcon({ src, symbol, size = "h-8 w-8" }: { src?: string | undefined; symbol: string; size?: string }) {
  if (src) return <img src={src} alt="" loading="lazy" className={cn(size, "shrink-0 rounded-full border border-border/60 bg-muted object-cover")} />;
  return (
    <span aria-hidden className={cn(size, "grid shrink-0 place-items-center rounded-full border border-primary/25 bg-primary/10 font-mono text-[10px] font-semibold text-primary-hover")}>
      {symbol.slice(0, 2).toUpperCase()}
    </span>
  );
}

export const inputCls =
  "h-11 min-w-0 w-full rounded-md border border-input bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 hover:border-primary/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/20";
