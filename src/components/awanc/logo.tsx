export function AwancMark({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path d="M9 23 L16 8 L23 23" className="stroke-primary-foreground" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="19" r="1.9" className="fill-signal" />
    </svg>
  );
}

export function AwancWordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <AwancMark />
      <span className="text-[15px] font-semibold tracking-tight">
        Awanc <span className="font-normal text-muted-foreground">Design</span>
      </span>
    </span>
  );
}
