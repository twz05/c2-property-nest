import { cn } from "@/lib/utils";
import { c2StatusLabels, type C2Status } from "@/lib/properties";

const tone: Record<C2Status, string> = {
  c2_approved: "bg-accent text-accent-foreground border-primary/25",
  existing_operational: "bg-accent text-accent-foreground border-primary/25",
  c2_potential: "bg-yield/15 text-yield-foreground border-yield/40",
  planning_submitted: "bg-secondary text-secondary-foreground border-border",
  former_care_home: "bg-navy/10 text-navy border-navy/20",
  former_childrens_home: "bg-navy/10 text-navy border-navy/20",
};

export function StatusBadge({ status, className }: { status: C2Status; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-1 text-[11px] font-semibold",
        tone[status],
        className,
      )}
    >
      {c2StatusLabels[status]}
    </span>
  );
}
