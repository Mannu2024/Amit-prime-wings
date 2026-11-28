import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { calculateEMI, formatINR, formatINRCompact, LoanType } from '../types/finance';

interface QuickEmiCalculatorProps {
  onApplyWithEstimate: (amount: number, loanType?: LoanType) => void;
}

const EMI_PRESETS: {
  label: string;
  loanType: LoanType;
  amount: number;
  rate: number;
  tenure: number;
}[] = [
  { label: 'Personal ₹5 Lakh', loanType: 'Personal Loan', amount: 500000, rate: 10.5, tenure: 36 },
  { label: 'Car ₹8 Lakh', loanType: 'Vehicle Loan', amount: 800000, rate: 9.25, tenure: 60 },
  { label: 'Home ₹35 Lakh', loanType: 'Home Loan', amount: 3500000, rate: 8.6, tenure: 180 },
];

export function QuickEmiCalculator({ onApplyWithEstimate }: QuickEmiCalculatorProps) {
  const [loanAmount, setLoanAmount] = useState<number>(500000);
  const [interestRate, setInterestRate] = useState<number>(10.5);
  const [tenureMonths, setTenureMonths] = useState<number>(36);
  const [activePreset, setActivePreset] = useState<string>('Personal ₹5 Lakh');
  const [activeLoanType, setActiveLoanType] = useState<LoanType>('Personal Loan');

  const { emi, totalInterest, totalPayment } = useMemo(
    () => calculateEMI(loanAmount, interestRate, tenureMonths),
    [loanAmount, interestRate, tenureMonths]
  );

  const principalPct =
    totalPayment > 0 ? Math.min(100, Math.round((loanAmount / totalPayment) * 100)) : 100;
  const interestPct = 100 - principalPct;

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const principalStroke = (principalPct / 100) * circumference;

  const formatTenureLabel = (months: number) => {
    const years = Math.floor(months / 12);
    const rem = months % 12;
    if (years === 0) return `${rem} months`;
    if (rem === 0) return `${years} ${years === 1 ? 'year' : 'years'} (${months} mo)`;
    return `${years}y ${rem}m`;
  };

  return (
    <div className="bg-[#F6F9FE] border border-[#C8D9F0] rounded-2xl p-6 sm:p-7 shadow-xl shadow-[#061229]/30 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-baseline justify-between gap-4 pb-4 border-b border-[#DCE7F7]">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0B1F44] tracking-tight">
              Quick EMI Calculator
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Plan your monthly budget in seconds
            </p>
          </div>
          <span className="text-xs font-semibold text-[#1A56DB] whitespace-nowrap">
            No CIBIL check
          </span>
        </div>

        {/* Friendly Indian Preset Switcher */}
        <div className="mt-4 flex items-center gap-1.5 p-1 bg-[#E5EEF9] rounded-xl border border-[#CDDDF2]">
          {EMI_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setLoanAmount(preset.amount);
                setInterestRate(preset.rate);
                setTenureMonths(preset.tenure);
                setActivePreset(preset.label);
                setActiveLoanType(preset.loanType);
              }}
              className={`flex-1 py-2 px-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                activePreset === preset.label
                  ? 'bg-[#0F2957] text-white shadow-xs'
                  : 'text-[#0F2957]/75 hover:text-[#0F2957]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="space-y-5 mt-5">
          {/* Loan amount */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-2">
              <div>
                <label
                  htmlFor="emi-amount"
                  className="text-xs font-semibold text-slate-700 block"
                >
                  Loan amount
                </label>
                <span className="text-xs font-semibold text-[#1A56DB]">
                  {formatINRCompact(loanAmount)}
                </span>
              </div>
              <div className="relative">
                <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-mono">
                  ₹
                </span>
                <input
                  id="emi-amount"
                  type="number"
                  min={25000}
                  max={10000000}
                  step={25000}
                  value={loanAmount}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (Number.isFinite(val)) {
                      setLoanAmount(Math.max(0, Math.min(10000000, val)));
                      setActivePreset('');
                    }
                  }}
                  className="w-36 pl-7 pr-3 py-2 text-right text-sm font-mono tabular-nums font-semibold text-[#0B1F44] bg-white border border-[#C8D9F0] rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                />
              </div>
            </div>
            <input
              type="range"
              aria-label="Loan amount slider"
              min={50000}
              max={10000000}
              step={25000}
              value={Math.min(10000000, Math.max(50000, loanAmount))}
              onChange={(e) => {
                setLoanAmount(Number(e.target.value));
                setActivePreset('');
              }}
              className="w-full pw-slider"
            />
            <div className="flex justify-between text-[11px] text-slate-500 font-mono tabular-nums mt-1.5">
              <span>₹50K</span>
              <span>₹25 Lakh</span>
              <span>₹1 Crore</span>
            </div>
          </div>

          {/* Interest rate & Tenure */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="emi-rate"
                  className="text-xs font-semibold text-slate-700"
                >
                  Interest rate (p.a.)
                </label>
                <div className="relative">
                  <input
                    id="emi-rate"
                    type="number"
                    min={6}
                    max={24}
                    step={0.1}
                    value={interestRate}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isFinite(val)) {
                        setInterestRate(Math.max(0, Math.min(36, val)));
                        setActivePreset('');
                      }
                    }}
                    className="w-20 pl-2 pr-5 py-1 text-right text-xs font-mono tabular-nums font-semibold text-[#0F2957] bg-[#F4F7FB] border border-slate-200 rounded-md focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                  />
                  <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-mono">
                    %
                  </span>
                </div>
              </div>
              <input
                type="range"
                aria-label="Interest rate slider"
                min={6.5}
                max={24}
                step={0.25}
                value={Math.min(24, Math.max(6.5, interestRate))}
                onChange={(e) => {
                  setInterestRate(Number(e.target.value));
                  setActivePreset('');
                }}
                className="w-full pw-slider"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono tabular-nums mt-1">
                <span>6.5%</span>
                <span>24%</span>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="emi-tenure"
                  className="text-xs font-semibold text-slate-700"
                >
                  Tenure
                </label>
                <span className="text-xs font-mono tabular-nums font-semibold text-[#0F2957]">
                  {formatTenureLabel(tenureMonths)}
                </span>
              </div>
              <input
                id="emi-tenure"
                type="range"
                aria-label="Tenure slider in months"
                min={6}
                max={240}
                step={6}
                value={tenureMonths}
                onChange={(e) => {
                  setTenureMonths(Number(e.target.value));
                  setActivePreset('');
                }}
                className="w-full pw-slider"
              />
              <div className="flex justify-between text-[11px] text-slate-500 font-mono tabular-nums mt-1">
                <span>6 mo</span>
                <span>20 yrs</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Financial Readout in Trusted Royal Navy */}
      <div className="mt-6 pt-5 border-t border-slate-100">
        <div className="bg-[#0F2957] text-white rounded-xl p-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-blue-200">Your monthly EMI</p>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-white mt-1">
                {formatINR(emi)}
              </p>
              <p className="text-xs text-blue-200/80 mt-1 font-mono tabular-nums">
                Total payable {formatINR(totalPayment)} ({formatINRCompact(totalPayment)})
              </p>
            </div>

            {/* Principal vs Interest Donut */}
            <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 64 64" className="w-16 h-16 -rotate-90" aria-hidden="true">
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="6"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="6"
                  strokeDasharray={`${principalStroke} ${circumference}`}
                  strokeLinecap="round"
                  className="transition-all duration-200"
                />
              </svg>
              <span className="absolute font-mono tabular-nums text-[11px] font-semibold text-white">
                {principalPct}%
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4 pt-3.5 border-t border-white/15 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-blue-100 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-xs bg-[#F59E0B] shrink-0" aria-hidden="true" />
                Principal
              </span>
              <span className="font-mono tabular-nums text-white font-medium">
                {formatINRCompact(loanAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-blue-100 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-xs bg-white/35 shrink-0" aria-hidden="true" />
                Interest ({interestPct}%)
              </span>
              <span className="font-mono tabular-nums text-white font-medium">
                {formatINRCompact(totalInterest)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Illustrative only. Actual rate depends on your profile and approval.
          </p>
          <button
            type="button"
            onClick={() => onApplyWithEstimate(loanAmount, activeLoanType)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1A56DB] hover:bg-[#1447B8] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Apply with this EMI
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
