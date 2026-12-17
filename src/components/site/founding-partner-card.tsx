import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Award, Landmark, Scale } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface FoundingPartnerCardProps {
  variant: "planning" | "finance";
  className?: string;
}

const config = {
  planning: {
    icon: Scale,
    eyebrow: "Founding Planning Partner",
    headline: "Need a C2 Change of Use or LDC? Speak to our Founding Planning Partner.",
    body: "Specialist town planners experienced in C3-to-C2 conversions, Lawful Development Certificates (LDCs), and local authority consultations across the UK.",
    cta: "Speak to our Planning Partner",
    category: "planning_consultant",
  },
  finance: {
    icon: Landmark,
    eyebrow: "Founding Finance Partner",
    headline: "Need specialist commercial finance on these numbers? Speak to our Founding Finance Partner.",
    body: "Access tailored C2 commercial mortgages, bridging finance, and development funding structured specifically for children's home investors and operators.",
    cta: "Speak to our Finance Partner",
    category: "finance_broker",
  },
} as const;

export function FoundingPartnerCard({ variant, className = "" }: FoundingPartnerCardProps) {
  const item = config[variant];
  const Icon = item.icon;

  return (
    <aside
      className={`rounded-lg border border-amber-500/40 bg-amber-50/60 p-5 dark:bg-amber-950/20 ${className}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Badge className="gap-1 bg-amber-600 text-white hover:bg-amber-700">
          <Award className="size-3.5" />
          {item.eyebrow}
        </Badge>
      </div>
      <div className="mt-3 flex items-start gap-3">
        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-md bg-amber-600/15 text-amber-700 dark:text-amber-400">
          <Icon className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-semibold leading-snug text-foreground">
            {item.headline}
          </h3>
          <p className="mt-1.5 text-sm text-muted-foreground">{item.body}</p>
          <div className="mt-4">
            <Button asChild size="sm">
              <Link to="/services" search={{ category: item.category } as never}>
                {item.cta} <ArrowUpRight className="ml-1 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </aside>
  );
}
