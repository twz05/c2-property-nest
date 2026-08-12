import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Presentational paywall block used wherever Free members hit gated detail.
 */
export function UpgradeGate({
  title,
  body,
  cta = "See membership options",
  compact,
}: {
  title: string;
  body: string;
  cta?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? "rounded-lg border border-dashed border-border bg-secondary/50 p-4"
          : "panel-elevated p-5"
      }
    >
      <span className="flex size-9 items-center justify-center rounded-lg surface-gold">
        <Lock className="size-4" />
      </span>
      <h3 className="mt-3 font-display text-base font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild size="sm">
          <Link to="/pricing">{cta}</Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link to="/auth">Sign in</Link>
        </Button>
      </div>
    </div>
  );
}
