import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { gbp } from "@/lib/properties";

export function InvestmentCalculator({
  defaultPrice = 250000,
  defaultRent = 4000,
}: {
  defaultPrice?: number;
  defaultRent?: number;
}) {
  const [price, setPrice] = useState(String(defaultPrice));
  const [rent, setRent] = useState(String(defaultRent));
  const [costs, setCosts] = useState("25000");

  const result = useMemo(() => {
    const p = Number(price) || 0;
    const r = Number(rent) || 0;
    const c = Number(costs) || 0;
    const annual = r * 12;
    const total = p + c;
    return {
      annual,
      total,
      gross: p > 0 ? (annual / p) * 100 : 0,
      net: total > 0 ? (annual / total) * 100 : 0,
    };
  }, [price, rent, costs]);

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="eyebrow text-muted-foreground">Investment calculator</p>
      <h3 className="mt-1 text-lg font-semibold">Yield on a C2 lease</h3>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div>
          <Label htmlFor="calc-price" className="text-xs">
            Purchase price (£)
          </Label>
          <Input
            id="calc-price"
            inputMode="numeric"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/[^0-9]/g, ""))}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="calc-rent" className="text-xs">
            Lease income (£ pcm)
          </Label>
          <Input
            id="calc-rent"
            inputMode="numeric"
            value={rent}
            onChange={(e) => setRent(e.target.value.replace(/[^0-9]/g, ""))}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="calc-costs" className="text-xs">
            Conversion &amp; fees (£)
          </Label>
          <Input
            id="calc-costs"
            inputMode="numeric"
            value={costs}
            onChange={(e) => setCosts(e.target.value.replace(/[^0-9]/g, ""))}
            className="mt-1"
          />
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Annual income" value={gbp(result.annual)} />
        <Stat label="Total invested" value={gbp(result.total)} />
        <Stat label="Gross yield" value={`${result.gross.toFixed(1)}%`} highlight />
        <Stat label="Yield on total cost" value={`${result.net.toFixed(1)}%`} highlight />
      </dl>

      <p className="mt-4 text-xs text-muted-foreground">
        Indicative only. Figures exclude voids, management, maintenance and finance costs.
      </p>
    </div>
  );
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-lg bg-secondary p-3">
      <dt className="text-[11px] font-medium text-muted-foreground">{label}</dt>
      <dd
        className={`font-display text-lg font-bold ${highlight ? "text-yield" : "text-foreground"}`}
      >
        {value}
      </dd>
    </div>
  );
}
