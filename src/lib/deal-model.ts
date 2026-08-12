/**
 * Deterministic C2 deal appraisal model.
 * All money values are in whole pounds unless stated otherwise.
 */

export type DealInputs = {
  /** Purchase price of the property. */
  price: number;
  /** Refurbishment / conversion budget. */
  refurb: number;
  /** Professional, planning and registration fees. */
  fees: number;
  /** Stamp duty (auto-estimated but user editable). */
  stampDuty: number;
  /** Deposit as a percentage of price. */
  depositPct: number;
  /** Annual interest rate on the debt (%). */
  interestRate: number;
  /** Whether the loan is interest only. */
  interestOnly: boolean;
  /** Mortgage term in years (used when repayment). */
  termYears: number;
  /** Expected monthly rent from the operator lease. */
  rentPcm: number;
  /** Annual running costs (insurance, compliance, management, maintenance). */
  runningCostsPa: number;
  /** Void allowance as a percentage of gross rent. */
  voidPct: number;
};

export type DealResults = {
  totalInvested: number;
  deposit: number;
  loan: number;
  cashIn: number;
  grossRentPa: number;
  effectiveRentPa: number;
  debtServicePa: number;
  netOperatingIncome: number;
  netProfitPa: number;
  monthlyCashflow: number;
  grossYield: number;
  netYield: number;
  cashOnCash: number;
  dscr: number;
  breakEvenRentPcm: number;
  paybackYears: number | null;
};

export const defaultInputs: DealInputs = {
  price: 350000,
  refurb: 40000,
  fees: 12000,
  stampDuty: 0,
  depositPct: 25,
  interestRate: 6.5,
  interestOnly: true,
  termYears: 25,
  rentPcm: 4500,
  runningCostsPa: 6000,
  voidPct: 5,
};

/** England & NI additional-property stamp duty estimate. */
export function estimateStampDuty(price: number): number {
  if (price <= 0) return 0;
  const bands: Array<[number, number]> = [
    [125000, 0.05],
    [250000, 0.07],
    [925000, 0.1],
    [1500000, 0.15],
    [Number.POSITIVE_INFINITY, 0.17],
  ];
  let remaining = price;
  let lower = 0;
  let due = 0;
  for (const [upper, rate] of bands) {
    if (remaining <= 0) break;
    const slice = Math.max(0, Math.min(price, upper) - lower);
    due += slice * rate;
    remaining -= slice;
    lower = upper;
  }
  return Math.round(due);
}

function annualRepayment(loan: number, ratePct: number, years: number): number {
  const r = ratePct / 100 / 12;
  const n = Math.max(1, years) * 12;
  if (loan <= 0) return 0;
  if (r === 0) return loan / years;
  const monthly = (loan * r) / (1 - Math.pow(1 + r, -n));
  return monthly * 12;
}

export function calculateDeal(input: DealInputs): DealResults {
  const price = Math.max(0, input.price);
  const deposit = (price * Math.min(100, Math.max(0, input.depositPct))) / 100;
  const loan = Math.max(0, price - deposit);
  const totalInvested = price + input.refurb + input.fees + input.stampDuty;
  const cashIn = deposit + input.refurb + input.fees + input.stampDuty;

  const grossRentPa = Math.max(0, input.rentPcm) * 12;
  const effectiveRentPa = grossRentPa * (1 - Math.min(100, Math.max(0, input.voidPct)) / 100);
  const netOperatingIncome = effectiveRentPa - Math.max(0, input.runningCostsPa);

  const debtServicePa = input.interestOnly
    ? loan * (input.interestRate / 100)
    : annualRepayment(loan, input.interestRate, input.termYears);

  const netProfitPa = netOperatingIncome - debtServicePa;

  return {
    totalInvested,
    deposit,
    loan,
    cashIn,
    grossRentPa,
    effectiveRentPa,
    debtServicePa,
    netOperatingIncome,
    netProfitPa,
    monthlyCashflow: netProfitPa / 12,
    grossYield: price > 0 ? (grossRentPa / price) * 100 : 0,
    netYield: totalInvested > 0 ? (netOperatingIncome / totalInvested) * 100 : 0,
    cashOnCash: cashIn > 0 ? (netProfitPa / cashIn) * 100 : 0,
    dscr: debtServicePa > 0 ? netOperatingIncome / debtServicePa : 0,
    breakEvenRentPcm: (Math.max(0, input.runningCostsPa) + debtServicePa) / 12,
    paybackYears: netProfitPa > 0 ? cashIn / netProfitPa : null,
  };
}

export type StressRow = {
  label: string;
  netProfitPa: number;
  monthlyCashflow: number;
  dscr: number;
};

/** Interest-rate and void stress tests around the base case. */
export function stressTest(input: DealInputs): StressRow[] {
  const scenarios: Array<{ label: string; patch: Partial<DealInputs> }> = [
    { label: "Base case", patch: {} },
    { label: "Rates +1%", patch: { interestRate: input.interestRate + 1 } },
    { label: "Rates +2%", patch: { interestRate: input.interestRate + 2 } },
    { label: "Rent -10%", patch: { rentPcm: input.rentPcm * 0.9 } },
    { label: "6-month void", patch: { voidPct: Math.max(input.voidPct, 50) } },
    {
      label: "Rates +2% & rent -10%",
      patch: { interestRate: input.interestRate + 2, rentPcm: input.rentPcm * 0.9 },
    },
  ];
  return scenarios.map(({ label, patch }) => {
    const r = calculateDeal({ ...input, ...patch });
    return {
      label,
      netProfitPa: r.netProfitPa,
      monthlyCashflow: r.monthlyCashflow,
      dscr: r.dscr,
    };
  });
}
