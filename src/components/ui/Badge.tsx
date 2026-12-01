import { cn } from "@/lib/utils";
import type { Priority } from "@/lib/types";

export function TagBadge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-[var(--lavender-soft)] px-2.5 py-1 text-xs font-medium text-[#3d6b66]",
        className
      )}
    >
      {children}
    </span>
  );
}

const priorityStyles: Record<Priority, string> = {
  high: "bg-[var(--danger-soft)] text-[var(--danger)]",
  medium: "bg-[var(--warn-soft)] text-[var(--warn)]",
  low: "bg-[var(--mint-soft)] text-[var(--accent)]",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize",
        priorityStyles[priority]
      )}
    >
      {priority}
    </span>
  );
}

export function StatusBadge({
  children,
  tone = "peach",
}: {
  children: React.ReactNode;
  tone?: "peach" | "mint" | "lavender" | "muted";
}) {
  const tones = {
    peach: "bg-[var(--peach-soft)] text-[#1f6f64]",
    mint: "bg-[var(--mint-soft)] text-[#1f6f64]",
    lavender: "bg-[var(--lavender-soft)] text-[#3d6b66]",
    muted: "bg-white/60 text-[var(--ink-muted)]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        tones[tone]
      )}
    >
      {children}
    </span>
  );
}
