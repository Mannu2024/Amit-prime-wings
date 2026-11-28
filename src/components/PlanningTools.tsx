import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';
import {
  calculateEligibility,
  calculateEMI,
  formatINR,
  formatINRCompact,
} from '../types/finance';

interface PlanningToolsProps {
  onUseEligibleAmount: (amount: number) => void;
}

const INCOME_PRESETS = [
  { label: '₹35K / mo', income: 35000, emi: 3000, age: 26 },
  { label: '₹75K / mo', income: 75000, emi: 10000, age: 31 },
  { label: '₹1.5L / mo', income: 150000, emi: 25000, age: 37 },
];

export function PlanningTools({ onUseEligibleAmount }: PlanningToolsProps) {
  // Eligibility Checker state
  const [monthlyIncome, setMonthlyIncome] = useState<number>(75000);
  const [existingEmi, setExistingEmi] = useState<number>(10000);
  const [age, setAge] = useState<number>(31);
  const [eligTenure, setEligTenure] = useState<number>(60);

  // Compare Loan Options state
  const [compareAmount, setCompareAmount] = useState<number>(1000000);
  const [tenureA, setTenureA] = useState<number>(48);
  const [rateA, setRateA] = useState<number>(10.25);
  const [tenureB, setTenureB] = useState<number>(60);
  const [rateB, setRateB] = useState<number>(11.0);

  const eligibility = useMemo(
    () => calculateEligibility(monthlyIncome, existingEmi, age, 10.5, eligTenure),
    [monthlyIncome, existingEmi, age, eligTenure]
  );

  const optionA = useMemo(
    () => calculateEMI(compareAmount, rateA, tenureA),
    [compareAmount, rateA, tenureA]
  );
  const optionB = useMemo(
    () => calculateEMI(compareAmount, rateB, tenureB),
    [compareAmount, rateB, tenureB]
  );

  const interestDiff = Math.abs(optionA.totalInterest - optionB.totalInterest);
  const emiDiff = Math.abs(optionA.emi - optionB.emi);
  const lowerCostOption =
    optionA.totalPayment === optionB.totalPayment
      ? null
      : optionA.totalPayment < optionB.totalPayment
      ? 'Option A'
      : 'Option B';
  const lowerEmiOption =
    Math.round(optionA.emi) === Math.round(optionB.emi)
      ? null
      : optionA.emi < optionB.emi
      ? 'Option A'
      : 'Option B';

  const foirTotal = Math.max(1, monthlyIncome * 0.5);
  const existingBarPct = Math.min(100, Math.round((existingEmi / foirTotal) * 100));
  const availableBarPct = Math.max(0, 100 - existingBarPct);

  const maxPayable = Math.max(1, optionA.totalPayment, optionB.totalPayment);
  const barAPct = Math.round((optionA.totalPayment / maxPayable) * 100);
  const barBPct = Math.round((optionB.totalPayment / maxPayable) * 100);

  return (
    <section id="tools" className="py-20 bg-[#DCE7F6] border-y border-[#C5D6EE]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#1A56DB]">
              Free Indian loan planning tools
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F44] mt-1.5">
              Smart tools to plan better
            </h2>
            <p className="text-base text-slate-700 mt-2">
              Know what you can borrow and compare two offers side by side before applying.
            </p>
          </div>
          <p className="text-xs font-medium text-slate-600">
            Zero CIBIL score impact · Instant estimates
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Eligibility Checker */}
          <div className="bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-[#0B1F44]">
                  Eligibility Checker
                </h3>
                <div className="flex items-center gap-1 p-0.5 bg-[#E6EFFB] border border-[#CDDDF2] rounded-lg">
                  {INCOME_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setMonthlyIncome(p.income);
                        setExistingEmi(p.emi);
                        setAge(p.age);
                      }}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-colors whitespace-nowrap ${
                        monthlyIncome === p.income && existingEmi === p.emi
                          ? 'bg-[#0F2957] text-white'
                          : 'text-[#0F2957]/75 hover:text-[#0F2957]'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="text-sm text-slate-600 mt-1.5">
                Enter your monthly income and current EMIs to see your safe loan limit.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                <div>
                  <label
                    htmlFor="elig-income"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Monthly income (₹)
                  </label>
                  <input
                    id="elig-income"
                    type="number"
                    min={0}
                    step={5000}
                    value={monthlyIncome}
                    onChange={(e) => setMonthlyIncome(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-[#0F2957] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="elig-existing"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Existing monthly EMIs (₹)
                  </label>
                  <input
                    id="elig-existing"
                    type="number"
                    min={0}
                    step={1000}
                    value={existingEmi}
                    onChange={(e) => setExistingEmi(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-[#0F2957] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="elig-age"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Age (years)
                  </label>
                  <input
                    id="elig-age"
                    type="number"
                    min={18}
                    max={75}
                    value={age}
                    onChange={(e) => setAge(Math.max(18, Math.min(75, Number(e.target.value))))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-[#0F2957] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="elig-tenure"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Preferred tenure
                  </label>
                  <select
                    id="elig-tenure"
                    value={eligTenure}
                    onChange={(e) => setEligTenure(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-[#0F2957] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                  >
                    <option value={24}>2 years (24 mo)</option>
                    <option value={36}>3 years (36 mo)</option>
                    <option value={48}>4 years (48 mo)</option>
                    <option value={60}>5 years (60 mo)</option>
                    <option value={84}>7 years (84 mo)</option>
                    <option value={120}>10 years (120 mo)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-200">
              {eligibility.eligible ? (
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Indicatively eligible
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      {availableBarPct}% safe EMI headroom available
                    </span>
                  </div>

                  <div className="mt-2.5 h-2 w-full rounded-full bg-slate-200 overflow-hidden flex">
                    <div
                      className="h-full bg-slate-400 transition-all duration-200"
                      style={{ width: `${existingBarPct}%` }}
                    />
                    <div
                      className="h-full bg-emerald-600 transition-all duration-200"
                      style={{ width: `${availableBarPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500 mt-1.5">
                    <span>Current EMIs ({formatINR(existingEmi)})</span>
                    <span>Available EMI ({formatINR(eligibility.maxEmiCapacity)})</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4 bg-white border border-slate-200 rounded-xl p-4">
                    <div>
                      <p className="text-xs text-slate-500">You can borrow up to</p>
                      <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#0F2957] mt-0.5">
                        {formatINRCompact(eligibility.maxLoanAmount)}
                      </p>
                      <p className="text-[11px] font-mono tabular-nums text-slate-400">
                        {formatINR(eligibility.maxLoanAmount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Comfortable EMI limit</p>
                      <p className="font-mono tabular-nums text-xl sm:text-2xl font-bold text-[#0F2957] mt-0.5">
                        {formatINR(eligibility.maxEmiCapacity)}
                      </p>
                      <p className="text-[11px] text-slate-400">per month</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-500">{eligibility.reason}</p>
                    <button
                      type="button"
                      onClick={() => onUseEligibleAmount(eligibility.maxLoanAmount)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1A56DB] hover:bg-[#1447B8] rounded-lg transition-colors whitespace-nowrap"
                    >
                      Apply with this amount
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <div className="flex items-start gap-2.5 text-amber-900">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                    <div>
                      <p className="text-sm font-semibold">Talk to our advisor for options</p>
                      <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                        {eligibility.reason}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Compare Loan Options */}
          <div className="bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl p-6 sm:p-7 flex flex-col justify-between shadow-sm">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0B1F44]">
                Compare loan options
              </h3>
              <p className="text-sm text-slate-600 mt-1.5">
                Compare two interest rate &amp; tenure offers to see which saves you more money.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="cmp-amount"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Loan amount (₹)
                    </label>
                    <span className="text-xs font-medium text-[#1A56DB]">
                      {formatINRCompact(compareAmount)}
                    </span>
                  </div>
                  <input
                    id="cmp-amount"
                    type="number"
                    min={10000}
                    step={50000}
                    value={compareAmount}
                    onChange={(e) => setCompareAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-[#0F2957] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#0F2957]">
                      Option A – tenure (mo) &amp; rate (%)
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        aria-label="Option A tenure in months"
                        type="number"
                        min={3}
                        max={360}
                        value={tenureA}
                        onChange={(e) =>
                          setTenureA(Math.max(1, Math.min(360, Number(e.target.value))))
                        }
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-[#0F2957] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                      />
                      <input
                        aria-label="Option A interest rate percentage"
                        type="number"
                        min={1}
                        max={36}
                        step={0.25}
                        value={rateA}
                        onChange={(e) =>
                          setRateA(Math.max(0, Math.min(36, Number(e.target.value))))
                        }
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-[#0F2957] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#0F2957]">
                      Option B – tenure (mo) &amp; rate (%)
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        aria-label="Option B tenure in months"
                        type="number"
                        min={3}
                        max={360}
                        value={tenureB}
                        onChange={(e) =>
                          setTenureB(Math.max(1, Math.min(360, Number(e.target.value))))
                        }
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-[#0F2957] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                      />
                      <input
                        aria-label="Option B interest rate percentage"
                        type="number"
                        min={1}
                        max={36}
                        step={0.25}
                        value={rateB}
                        onChange={(e) =>
                          setRateB(Math.max(0, Math.min(36, Number(e.target.value))))
                        }
                        className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-slate-200 rounded-lg text-[#0F2957] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Visual Cost Comparison */}
            <div className="mt-6 pt-5 border-t border-slate-200 space-y-4">
              <div className="space-y-3 bg-white border border-slate-200 rounded-xl p-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-semibold text-[#0F2957]">
                      Option A ({tenureA} mo @ {rateA}%)
                    </span>
                    <span className="font-mono tabular-nums font-bold text-[#0F2957]">
                      {formatINR(optionA.emi)}/mo
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1A56DB] rounded-full transition-all duration-200"
                      style={{ width: `${barAPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-mono tabular-nums text-slate-500 mt-1">
                    Interest {formatINR(optionA.totalInterest)} · Total {formatINR(optionA.totalPayment)}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="font-semibold text-[#0F2957]">
                      Option B ({tenureB} mo @ {rateB}%)
                    </span>
                    <span className="font-mono tabular-nums font-bold text-[#0F2957]">
                      {formatINR(optionB.emi)}/mo
                    </span>
                  </div>
                  <div className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#F59E0B] rounded-full transition-all duration-200"
                      style={{ width: `${barBPct}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-mono tabular-nums text-slate-500 mt-1">
                    Interest {formatINR(optionB.totalInterest)} · Total {formatINR(optionB.totalPayment)}
                  </p>
                </div>
              </div>

              <div className="text-xs text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                {lowerCostOption ? (
                  <span>
                    <strong className="text-[#0F2957]">{lowerCostOption}</strong> saves{' '}
                    <span className="font-mono tabular-nums font-semibold text-emerald-700">
                      {formatINR(interestDiff)}
                    </span>{' '}
                    in total interest
                  </span>
                ) : (
                  <span>Both options have identical total cost</span>
                )}
                {lowerEmiOption && (
                  <>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span>
                      <strong className="text-[#0F2957]">{lowerEmiOption}</strong> lowers monthly
                      EMI by{' '}
                      <span className="font-mono tabular-nums font-semibold text-[#0F2957]">
                        {formatINR(emiDiff)}
                      </span>
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
