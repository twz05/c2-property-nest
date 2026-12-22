import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Calculator } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { UpgradeGate } from "@/components/site/upgrade-gate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { site } from "@/config/site";
import { useMembership } from "@/hooks/use-membership";
import {
  calculateDeal,
  defaultInputs,
  estimateStampDuty,
  stressTest,
  type DealInputs,
} from "@/lib/deal-model";
import { interpretDeal } from "@/lib/deal.functions";
import { gbp } from "@/lib/properties";

const title = `C2 deal calculator | ${site.brand.name}`;
const description =
  "Appraise a UK children's home property in seconds: gross and net yield, cash-on-cash return, debt service cover, break-even rent and interest-rate stress tests.";

export const Route = createFileRoute("/deal-calculator")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DealCalculatorPage,
});

const num = (v: string) => Number(v.replace(/[^0-9.]/g, "")) || 0;

function DealCalculatorPage() {
  const membership = useMembership();
  const [inputs, setInputs] = useState<DealInputs>({
    ...defaultInputs,
    stampDuty: estimateStampDuty(defaultInputs.price),
  });
  const [aiText, setAiText] = useState<string | null>(null);
  const runAi = useServerFn(interpretDeal);

  const results = useMemo(() => calculateDeal(inputs), [inputs]);
  const stress = useMemo(() => stressTest(inputs), [inputs]);

  const set = (patch: Partial<DealInputs>) => setInputs((prev) => ({ ...prev, ...patch }));

  const analysis = useMutation({
    mutationFn: async () => {
      const summary = [
        `Purchase price: ${gbp(inputs.price)}`,
        `Refurbishment: ${gbp(inputs.refurb)}; fees: ${gbp(inputs.fees)}; stamp duty: ${gbp(inputs.stampDuty)}`,
        `Deposit: ${inputs.depositPct}% (${gbp(results.deposit)}); loan: ${gbp(results.loan)} at ${inputs.interestRate}% ${inputs.interestOnly ? "interest only" : `repayment over ${inputs.termYears} years`}`,
        `Operator rent: ${gbp(inputs.rentPcm)} pcm; running costs: ${gbp(inputs.runningCostsPa)} pa; void allowance ${inputs.voidPct}%`,
        `Results: gross yield ${results.grossYield.toFixed(2)}%, net yield on total cost ${results.netYield.toFixed(2)}%, cash-on-cash ${results.cashOnCash.toFixed(2)}%, DSCR ${results.dscr.toFixed(2)}, monthly cashflow ${gbp(results.monthlyCashflow)}, break-even rent ${gbp(results.breakEvenRentPcm)} pcm`,
        `Stress tests: ${stress.map((s) => `${s.label}: ${gbp(s.monthlyCashflow)}/mo, DSCR ${s.dscr.toFixed(2)}`).join("; ")}`,
      ].join("\n");
      const res = await runAi({ data: { summary } });
      if ("error" in res) throw new Error(res.error);
      return res.text;
    },
    onSuccess: (text) => setAiText(text),
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-14">
      <p className="eyebrow text-primary">Deal tools</p>
      <h1 className="mt-2 max-w-3xl font-display text-3xl font-bold sm:text-4xl">
        C2 deal calculator
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>
      <div className="gold-rule mt-5" />

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="border-t border-border py-5">
          <h2 className="font-display text-lg font-semibold">Your assumptions</h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Field
              id="price"
              label="Purchase price (£)"
              value={inputs.price}
              onChange={(v) => set({ price: v, stampDuty: estimateStampDuty(v) })}
            />
            <Field
              id="stamp"
              label="Stamp duty (£)"
              value={inputs.stampDuty}
              onChange={(v) => set({ stampDuty: v })}
            />
            <Field
              id="refurb"
              label="Refurb / conversion (£)"
              value={inputs.refurb}
              onChange={(v) => set({ refurb: v })}
            />
            <Field
              id="fees"
              label="Professional & planning fees (£)"
              value={inputs.fees}
              onChange={(v) => set({ fees: v })}
            />
            <Field
              id="deposit"
              label="Deposit (%)"
              value={inputs.depositPct}
              onChange={(v) => set({ depositPct: v })}
            />
            <Field
              id="rate"
              label="Interest rate (%)"
              value={inputs.interestRate}
              onChange={(v) => set({ interestRate: v })}
            />
            <Field
              id="rent"
              label="Operator rent (£ pcm)"
              value={inputs.rentPcm}
              onChange={(v) => set({ rentPcm: v })}
            />
            <Field
              id="costs"
              label="Running costs (£ pa)"
              value={inputs.runningCostsPa}
              onChange={(v) => set({ runningCostsPa: v })}
            />
            <Field
              id="void"
              label="Void allowance (%)"
              value={inputs.voidPct}
              onChange={(v) => set({ voidPct: v })}
            />
            <Field
              id="term"
              label="Mortgage term (years)"
              value={inputs.termYears}
              onChange={(v) => set({ termYears: v })}
            />
          </div>

          <div className="mt-4 flex items-center justify-between border-b border-border py-3">
            <Label htmlFor="io" className="text-sm">
              Interest-only facility
            </Label>
            <Switch
              id="io"
              checked={inputs.interestOnly}
              onCheckedChange={(v) => set({ interestOnly: v })}
            />
          </div>
        </div>

        <div className="space-y-6">
          <div className="border-t-2 border-primary bg-card p-5">
            <div className="flex items-center gap-2">
              <Calculator className="size-4 text-primary" />
              <h2 className="font-display text-lg font-semibold">Appraisal</h2>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              <Stat label="Total invested" value={gbp(results.totalInvested)} />
              <Stat label="Cash required" value={gbp(results.cashIn)} />
              <Stat label="Gross yield" value={`${results.grossYield.toFixed(2)}%`} highlight />
              <Stat label="Net yield" value={`${results.netYield.toFixed(2)}%`} highlight />
              <Stat label="Cash on cash" value={`${results.cashOnCash.toFixed(2)}%`} />
              <Stat label="DSCR" value={results.dscr.toFixed(2)} />
              <Stat label="Monthly cashflow" value={gbp(results.monthlyCashflow)} />
              <Stat label="Break even rent" value={`${gbp(results.breakEvenRentPcm)} pcm`} />
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">
              Indicative only. Not financial, tax, planning or regulatory advice.
            </p>
          </div>

          <div className="border-t border-border py-5">
            <h2 className="font-display text-lg font-semibold">Stress tests</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                    <th className="py-2">Scenario</th>
                    <th className="py-2 text-right">Cashflow / mo</th>
                    <th className="py-2 text-right">DSCR</th>
                  </tr>
                </thead>
                <tbody>
                  {stress.map((row) => (
                    <tr key={row.label} className="border-t border-border">
                      <td className="py-2">{row.label}</td>
                      <td
                        className={`py-2 text-right tabular-nums ${row.monthlyCashflow < 0 ? "text-destructive" : ""}`}
                      >
                        {gbp(row.monthlyCashflow)}
                      </td>
                      <td className="py-2 text-right tabular-nums">{row.dscr.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {membership.canUseDealTools ? (
            <div className="border-t border-border py-5">
              <div className="flex items-center gap-2">
                
                <h2 className="font-display text-lg font-semibold">AI interpretation</h2>
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">
                A written read on the numbers above, including the main risks to check.
              </p>
              <Button
                className="mt-3"
                size="sm"
                onClick={() => analysis.mutate()}
                disabled={analysis.isPending}
              >
                {analysis.isPending ? "Analysing..." : "Analyse this deal"}
              </Button>
              {aiText ? (
                <div className="mt-4 whitespace-pre-wrap rounded-lg border border-border bg-secondary/40 p-4 text-sm">
                  {aiText}
                </div>
              ) : null}
            </div>
          ) : (
            <UpgradeGate
              title="AI deal interpretation is a Pro Insights feature"
              body="Upgrade to Pro Insights for a written analysis of every appraisal, risk flags and next step checks alongside the calculator."
              cta="Upgrade to Pro Insights"
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <Label htmlFor={id} className="text-xs">
        {label}
      </Label>
      <Input
        id={id}
        inputMode="decimal"
        value={String(value)}
        onChange={(e) => onChange(num(e.target.value))}
        className="mt-1"
      />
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
    <div className="border-b border-border py-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd
        className={`mt-0.5 font-display text-lg font-semibold tabular-nums ${highlight ? "text-primary" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}
