export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="4" className="fill-primary" />
      <circle cx="16" cy="16" r="8" fill="none" strokeWidth="3" className="stroke-primary-foreground" />
      <path d="M16 4v6M16 22v6" strokeWidth="2" className="stroke-primary-foreground" />
    </svg>
  );
}
