import type { ProgrammeStatus } from "@/data/rsii";

const STATUS_STYLES: Record<ProgrammeStatus, string> = {
  Active:
    "bg-burgundy/10 text-burgundy border border-burgundy/25",
  Upcoming:
    "bg-navy/10 text-navy border border-navy/25",
  Planned:
    "bg-gold/25 text-ink border border-gold/60",
};

const STATUS_DESCRIPTIONS: Record<ProgrammeStatus, string> = {
  Active: "Currently running",
  Upcoming: "Confirmed and preparing to begin",
  Planned: "Being developed; not yet confirmed to launch",
};

export function StatusBadge({
  status,
  showTooltipText = false,
}: {
  status: ProgrammeStatus;
  showTooltipText?: boolean;
}) {
  return (
    <span
      title={STATUS_DESCRIPTIONS[status]}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase ${STATUS_STYLES[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === "Active"
            ? "bg-burgundy"
            : status === "Upcoming"
              ? "bg-navy"
              : "bg-muted"
        }`}
        aria-hidden="true"
      />
      <span>{status}</span>
      {showTooltipText && (
        <span className="font-normal normal-case tracking-normal opacity-80">
          — {STATUS_DESCRIPTIONS[status]}
        </span>
      )}
    </span>
  );
}

export function PendingNoticeBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-navy/20 bg-ivory-soft px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-navy">
      {label}
    </span>
  );
}

