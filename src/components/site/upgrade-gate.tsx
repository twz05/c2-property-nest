import { Link } from "@tanstack/react-router";
import { CheckCircle2, Lock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * Presentational paywall / sign-in unlock block with a high-converting modal
 * used wherever visitors or Free members hit gated detail.
 */
export function UpgradeGate({
  title,
  body,
  cta = "Unlock full details",
  compact,
}: {
  title: string;
  body: string;
  cta?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        className={
          compact
            ? "rounded-md border-l-2 border-primary bg-secondary/50 p-4"
            : "rounded-md border border-border border-t-2 border-t-primary bg-card p-5"
        }
      >
        <span className="inline-flex text-primary">
          <Lock className="size-4" />
        </span>
        <h3 className="mt-3 font-display text-base font-semibold">{title}</h3>
        <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button" size="sm" onClick={() => setOpen(true)}>
            {cta}
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link to="/auth">Free sign in</Link>
          </Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">{title}</DialogTitle>
            <DialogDescription>{body}</DialogDescription>
          </DialogHeader>
          <ul className="space-y-2 py-2 text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>Full property description, floorplans &amp; planning reference numbers</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>Direct enquiry access to landlords, sourcers &amp; specialist agents</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>1-click NDA unlock for discreet off-market C2 opportunities</span>
            </li>
          </ul>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Button asChild className="flex-1">
              <Link to="/auth" onClick={() => setOpen(false)}>
                Create free account
              </Link>
            </Button>
            <Button asChild variant="outline" className="flex-1">
              <Link to="/pricing" onClick={() => setOpen(false)}>
                View membership plans
              </Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
