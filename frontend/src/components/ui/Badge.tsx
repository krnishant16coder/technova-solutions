import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

type Tone = "default" | "primary" | "success" | "warning" | "danger" | "info" | "muted";

const tones: Record<Tone, string> = {
  default: "border-white/10 bg-white/5 text-white/80",
  primary: "border-primary/30 bg-primary/15 text-accent",
  success: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  warning: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  danger: "border-red-400/25 bg-red-400/10 text-red-300",
  info: "border-sky-400/25 bg-sky-400/10 text-sky-300",
  muted: "border-white/10 bg-white/[0.03] text-muted",
};

export function Badge({ tone = "default", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function statusTone(status: string): Tone {
  switch (status) {
    case "NEW":
      return "primary";
    case "CONTACTED":
    case "IN_DISCUSSION":
      return "info";
    case "PROPOSAL_SENT":
      return "warning";
    case "CONVERTED":
    case "PUBLISHED":
      return "success";
    case "REJECTED":
      return "danger";
    default:
      return "muted";
  }
}
