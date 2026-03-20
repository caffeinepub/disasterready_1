import { SeverityType, StatusType } from "../backend";

export function SeverityBadge({
  severity,
}: { severity: SeverityType | string }) {
  const config = {
    [SeverityType.critical]: {
      label: "CRITICAL",
      bg: "oklch(0.25 0.10 24)",
      color: "oklch(0.75 0.18 24)",
      border: "oklch(0.40 0.15 24)",
    },
    [SeverityType.high]: {
      label: "HIGH",
      bg: "oklch(0.25 0.09 40)",
      color: "oklch(0.78 0.16 40)",
      border: "oklch(0.45 0.12 40)",
    },
    [SeverityType.medium]: {
      label: "MEDIUM",
      bg: "oklch(0.25 0.08 75)",
      color: "oklch(0.78 0.16 75)",
      border: "oklch(0.50 0.12 75)",
    },
    [SeverityType.low]: {
      label: "LOW",
      bg: "oklch(0.20 0.04 140)",
      color: "oklch(0.65 0.12 140)",
      border: "oklch(0.35 0.08 140)",
    },
  } as Record<
    string,
    { label: string; bg: string; color: string; border: string }
  >;

  const c = config[severity] ?? config[SeverityType.low];
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold tracking-widest border"
      style={{ backgroundColor: c.bg, color: c.color, borderColor: c.border }}
    >
      {c.label}
    </span>
  );
}

export function StatusBadge({ status }: { status: StatusType | string }) {
  const config = {
    [StatusType.active]: {
      label: "ACTIVE",
      bg: "oklch(0.22 0.09 24)",
      color: "oklch(0.72 0.18 24)",
      border: "oklch(0.38 0.14 24)",
    },
    [StatusType.contained]: {
      label: "CONTAINED",
      bg: "oklch(0.24 0.08 75)",
      color: "oklch(0.78 0.16 75)",
      border: "oklch(0.48 0.12 75)",
    },
    [StatusType.resolved]: {
      label: "RESOLVED",
      bg: "oklch(0.19 0.005 230)",
      color: "oklch(0.55 0.008 230)",
      border: "oklch(0.30 0.009 230)",
    },
  } as Record<
    string,
    { label: string; bg: string; color: string; border: string }
  >;

  const c = config[status] ?? config[StatusType.resolved];
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold tracking-widest border"
      style={{ backgroundColor: c.bg, color: c.color, borderColor: c.border }}
    >
      {c.label}
    </span>
  );
}
