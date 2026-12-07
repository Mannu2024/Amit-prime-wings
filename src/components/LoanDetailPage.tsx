import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  Clock,
  FileCheck2,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import {
  calculateEMI,
  formatINR,
  formatINRCompact,
  LENDING_PARTNERS,
  LendingPartner,
  LOAN_CATEGORY_TABS,
  LOAN_PRODUCTS,
  LoanCategory,
  LoanProduct,
  LoanType,
} from '../types/finance';
import { LoanProductIcon } from './LoanProductIcon';

interface LoanDetailPageProps {
  product: LoanProduct;
  onBackToLoans: () => void;
  onGoHome: () => void;
  onOpenLoan: (loanId: string) => void;
  onOpenPartner: (partnerId: string) => void;
  onApply: (loanType: LoanType, amount?: number, partnerName?: string | null) => void;
}

const CATEGORY_METADATA: Record<
  LoanCategory,
  {
    rateDefault: number;
    tenureDefaultMonths: number;
    maxTenureMonths: number;
    maxAmount: number;
    benefits: string[];
    eligibility: string[];
    documents: string[];
    partnerKeywords: string[];
  }
> = {
  personal: {
    rateDefault: 10.5,
    tenureDefaultMonths: 48,
    maxTenureMonths: 84,
    maxAmount: 5000000,
    benefits: [
      'Zero collateral or security required for qualifying salaried and professional applicants',
      'Flexible repayment tenures from 12 to 72 months tailored to your monthly budget',
      'Compare offers across multiple banks and NBFCs with one simple online request',
      'Transparent processing fees and foreclosure terms explained before sanction',
    ],
    eligibility: [
      'Indian resident aged 21–60 years (up to 65 for practicing professionals)',
      'Minimum steady monthly income or verified professional practice vintage',
      'Healthy repayment track record and active Indian bank account',
      'Clean KYC verification (Aadhaar & PAN)',
    ],
    documents: [
      'Identity & address proof (Aadhaar / Passport / Voter ID)',
      'PAN card',
      'Latest 3 months salary slips & Form 16 (salaried) or 2 years ITR (self-employed)',
      'Last 6 months primary bank account statements',
    ],
    partnerKeywords: ['Personal', 'Professional', 'Education', 'Overdraft'],
  },
  property: {
    rateDefault: 8.65,
    tenureDefaultMonths: 180,
    maxTenureMonths: 360,
    maxAmount: 50000000,
    benefits: [
      'Long repayment tenures up to 30 years to keep monthly EMIs comfortable',
      'Competitive floating and fixed interest options from leading PSU & private banks',
      'Balance transfer & top-up assistance to lower your existing home loan rate',
      'Dedicated advisor guidance through legal, technical valuation and sanction stages',
    ],
    eligibility: [
      'Salaried individuals, self-employed professionals, and business owners aged 21–65',
      'Clear property title and approved building / society documentation',
      'Stable income history with verifiable bank credits and ITR / salary records',
      'Co-applicant income clubbing available to boost loan eligibility',
    ],
    documents: [
      'KYC documents (Aadhaar, PAN, residence proof) for applicant & co-applicant',
      'Last 3 months salary slips + Form 16 or last 2–3 years audited ITR',
      'Last 6–12 months bank statements',
      'Property chain documents, allotment letter / sale agreement & existing loan statement (for BT)',
    ],
    partnerKeywords: ['Home', 'LAP', 'Balance Transfer'],
  },
  vehicle: {
    rateDefault: 9.25,
    tenureDefaultMonths: 60,
    maxTenureMonths: 84,
    maxAmount: 10000000,
    benefits: [
      'High on-road funding for new cars, certified pre-owned vehicles and commercial fleets',
      'Fast valuation, RC transfer assistance and smooth dealer payout coordination',
      'Fixed monthly EMIs so your household or fleet cash flow stays predictable',
      'Options available for first-time buyers, salaried professionals and fleet operators',
    ],
    eligibility: [
      'Indian resident aged 21–65 years with valid driving / identity proofs',
      'Minimum 1 year employment stability or 2 years business / fleet track record',
      'Active bank account with regular monthly income or business receipts',
      'Vehicle age & valuation within partner bank / NBFC policy (for used vehicles)',
    ],
    documents: [
      'Identity & address proof (Aadhaar, PAN, utility bill / rent agreement)',
      'Income proof (salary slips / ITR) & last 6 months bank statements',
      'Vehicle proforma invoice (new) or RC copy + insurance + valuation (used)',
      'Existing fleet permits & track record (for commercial vehicle operators)',
    ],
    partnerKeywords: ['Car', 'Auto', 'Vehicle', 'Used Car', 'Two-Wheeler', 'Commercial'],
  },
  business: {
    rateDefault: 11.25,
    tenureDefaultMonths: 48,
    maxTenureMonths: 72,
    maxAmount: 30000000,
    benefits: [
      'Tailored working capital, term loans and machinery funding for Indian MSMEs',
      'Assessment based on GST turnover, banking cash flows and ITR strength',
      'Revolving cash credit / overdraft options so you pay interest only on funds used',
      'Dedicated relationship manager support from Noida Sector 2 for documentation',
    ],
    eligibility: [
      'Proprietorships, partnerships, LLPs and private limited Indian businesses',
      'Minimum 2–3 years business vintage with active GST / business registration',
      'Healthy current account banking turnover and audited financial statements',
      'Promoters aged 23–65 years with clean repayment record',
    ],
    documents: [
      'Business registration proof (GST certificate, Udyam MSME, Shop Act / Incorporation)',
      'KYC & PAN of business entity and all directors / partners / proprietor',
      'Last 2 years ITR with computation, balance sheet & P&L statement',
      'Last 12 months business current account statements & machinery quotation (if applicable)',
    ],
    partnerKeywords: ['Business', 'MSME', 'SME', 'Machinery'],
  },
  secured: {
    rateDefault: 9.25,
    tenureDefaultMonths: 24,
    maxTenureMonths: 60,
    maxAmount: 10000000,
    benefits: [
      'Lower interest rates backed by gold jewellery, mutual funds, shares or fixed deposits',
      'Rapid valuation and fast disbursal with minimal income documentation',
      'Keep your long-term investments compounding while meeting short-term liquidity needs',
      'Flexible bullet, interest-only or standard EMI repayment options depending on lender',
    ],
    eligibility: [
      'Indian resident aged 21–70 years holding eligible gold ornaments or approved securities',
      'Valid KYC (Aadhaar & PAN) and active Indian bank account',
      'Hallmarked gold ornaments or demat mutual funds / equity shares on approved lender list',
      'Zero minimum credit score barrier on select secured partner products',
    ],
    documents: [
      'Identity proof (Aadhaar / Passport / Voter ID)',
      'PAN card & address proof',
      'Bank account details / cancelled cheque for direct disbursal',
      'Demat holding statement / CAS (for Loan Against Securities)',
    ],
    partnerKeywords: ['Gold', 'Securities', 'LAP'],
  },
};

export function LoanDetailPage({
  product,
  onBackToLoans,
  onGoHome,
  onOpenLoan,
  onOpenPartner,
  onApply,
}: LoanDetailPageProps) {
  const meta = CATEGORY_METADATA[product.category];
  const categoryLabel =
    LOAN_CATEGORY_TABS.find((t) => t.value === product.category)?.label ?? 'Loans';

  const [amount, setAmount] = useState<number>(product.defaultAmount);
  const [rate, setRate] = useState<number>(meta.rateDefault);
  const [tenureMonths, setTenureMonths] = useState<number>(meta.tenureDefaultMonths);

  useEffect(() => {
    setAmount(product.defaultAmount);
    setRate(CATEGORY_METADATA[product.category].rateDefault);
    setTenureMonths(CATEGORY_METADATA[product.category].tenureDefaultMonths);
  }, [product]);

  const emiSummary = useMemo(
    () => calculateEMI(amount, rate, tenureMonths),
    [amount, rate, tenureMonths]
  );

  const matchingPartners: LendingPartner[] = useMemo(() => {
    const matched = LENDING_PARTNERS.filter((partner) =>
      meta.partnerKeywords.some((kw) =>
        partner.products.toLowerCase().includes(kw.toLowerCase())
      )
    );
    return (matched.length > 0 ? matched : LENDING_PARTNERS).slice(0, 6);
  }, [meta.partnerKeywords]);

  const relatedLoans = useMemo(
    () =>
      LOAN_PRODUCTS.filter(
        (item) => item.category === product.category && item.id !== product.id
      ),
    [product]
  );

  return (
    <div className="bg-[#E8F0FA]">
      {/* Page Hero Banner */}
      <section className="bg-gradient-to-br from-[#0B1F44] via-[#12326B] to-[#1A4694] text-white py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-blue-200 mb-6"
          >
            <button
              type="button"
              onClick={onGoHome}
              className="hover:text-white transition-colors"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-blue-300/70" />
            <button
              type="button"
              onClick={onBackToLoans}
              className="hover:text-white transition-colors"
            >
              Loans
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-blue-300/70" />
            <span className="text-[#FBBF24] font-medium">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-white/12 border border-white/20 flex items-center justify-center shrink-0">
                  <LoanProductIcon iconKey={product.iconKey} className="w-6 h-6 text-[#FBBF24]" />
                </div>
                <p className="text-xs font-semibold text-[#FBBF24]">
                  {categoryLabel} · {product.highlight}
                </p>
              </div>

              <h1
                className="font-display font-extrabold tracking-tight text-white leading-[1.12]"
                style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)', textWrap: 'balance' }}
              >
                {product.name}
              </h1>

              <p className="text-base sm:text-lg text-blue-100/95 mt-4 leading-relaxed max-w-2xl">
                {product.description}
              </p>

              {/* Key Specs Bar */}
              <div className="mt-7 grid grid-cols-3 gap-4 pt-6 border-t border-white/15 max-w-xl">
                <div>
                  <p className="text-xs text-blue-200/80">Indicative rate</p>
                  <p className="font-mono tabular-nums text-base sm:text-lg font-bold text-white mt-1">
                    {product.indicativeRate}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-blue-200/80">Tenure range</p>
                  <p className="font-mono tabular-nums text-base sm:text-lg font-bold text-white mt-1">
                    {product.tenureRange}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-blue-200/80">Typical ticket</p>
                  <p className="font-mono tabular-nums text-base sm:text-lg font-bold text-[#FBBF24] mt-1">
                    {formatINRCompact(product.defaultAmount)}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onApply(product.name, amount)}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B1F44] bg-[#F59E0B] hover:bg-[#fbbf24] rounded-xl shadow-md shadow-[#061229]/25 transition-colors whitespace-nowrap"
                >
                  Apply for {product.name}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onBackToLoans}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/18 border border-white/20 rounded-xl transition-colors whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" />
                  All 16 loan services
                </button>
              </div>
            </div>

            {/* Right Interactive Loan-Specific EMI Estimator */}
            <div className="lg:col-span-5">
              <div className="bg-[#F6F9FE] text-slate-900 border border-[#C8D9F0] rounded-2xl p-6 shadow-xl shadow-[#061229]/30">
                <div className="flex items-baseline justify-between gap-2 pb-3.5 border-b border-[#DCE7F6]">
                  <h2 className="font-display text-base sm:text-lg font-bold text-[#0B1F44]">
                    {product.shortLabel} Loan EMI Estimator
                  </h2>
                  <span className="text-xs font-semibold text-[#1A56DB] whitespace-nowrap">
                    No CIBIL impact
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-slate-700">Loan amount</span>
                      <span className="font-mono tabular-nums font-bold text-[#0B1F44]">
                        {formatINR(amount)} ({formatINRCompact(amount)})
                      </span>
                    </div>
                    <input
                      type="range"
                      min={50000}
                      max={meta.maxAmount}
                      step={50000}
                      value={amount}
                      onChange={(e) => setAmount(Number(e.target.value))}
                      aria-label="Estimated loan amount"
                      className="w-full"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-slate-700">Interest</span>
                        <span className="font-mono tabular-nums font-bold text-[#0B1F44]">
                          {rate.toFixed(2)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={7.5}
                        max={20}
                        step={0.25}
                        value={rate}
                        onChange={(e) => setRate(Number(e.target.value))}
                        aria-label="Estimated interest rate"
                        className="w-full"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-slate-700">Tenure</span>
                        <span className="font-mono tabular-nums font-bold text-[#0B1F44]">
                          {tenureMonths >= 12 && tenureMonths % 12 === 0
                            ? `${tenureMonths / 12} yrs`
                            : `${tenureMonths} mo`}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={6}
                        max={meta.maxTenureMonths}
                        step={6}
                        value={tenureMonths}
                        onChange={(e) => setTenureMonths(Number(e.target.value))}
                        aria-label="Estimated repayment tenure"
                        className="w-full"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 p-4 rounded-xl bg-[#0B1F44] text-white">
                  <p className="text-xs text-blue-200">Estimated monthly EMI</p>
                  <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#FBBF24] mt-0.5">
                    {formatINR(emiSummary.emi)}
                  </p>
                  <div className="mt-3 pt-3 border-t border-white/15 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-blue-200/80 block">Total interest</span>
                      <span className="font-mono tabular-nums font-semibold text-white">
                        {formatINR(emiSummary.totalInterest)}
                      </span>
                    </div>
                    <div>
                      <span className="text-blue-200/80 block">Total payable</span>
                      <span className="font-mono tabular-nums font-semibold text-white">
                        {formatINR(emiSummary.totalPayment)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onApply(product.name, amount)}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#1A56DB] hover:bg-[#1447B8] rounded-xl transition-colors"
                >
                  Apply with this estimate
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits, Eligibility & Documents */}
      <section className="py-16 bg-[#E8F0FA]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl p-6">
            <div className="flex items-center gap-2.5 text-[#1A56DB] mb-3">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-xs font-semibold">Key advantages</span>
            </div>
            <h2 className="font-display text-lg font-bold text-[#0B1F44] pb-3 border-b border-[#DCE7F6]">
              Why choose this loan
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-700 leading-relaxed">
              {meta.benefits.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#1A56DB] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl p-6">
            <div className="flex items-center gap-2.5 text-emerald-700 mb-3">
              <Clock className="w-5 h-5" />
              <span className="text-xs font-semibold">Who can apply</span>
            </div>
            <h2 className="font-display text-lg font-bold text-[#0B1F44] pb-3 border-b border-[#DCE7F6]">
              Eligibility criteria
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-700 leading-relaxed">
              {meta.eligibility.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl p-6">
            <div className="flex items-center gap-2.5 text-[#B45309] mb-3">
              <FileCheck2 className="w-5 h-5" />
              <span className="text-xs font-semibold">Checklist</span>
            </div>
            <h2 className="font-display text-lg font-bold text-[#0B1F44] pb-3 border-b border-[#DCE7F6]">
              Documents required
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-700 leading-relaxed">
              {meta.documents.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#1A56DB] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Recommended Partner Banks & NBFCs for this Loan */}
      <section className="py-16 bg-[#DCE7F6] border-t border-[#C5D6EE]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold text-[#1A56DB]">Partner lenders</p>
            <h2 className="font-display text-2xl font-bold text-[#0B1F44] mt-1">
              Banks &amp; NBFCs offering {product.name}
            </h2>
            <p className="text-sm text-slate-700 mt-1.5">
              Select a lending partner to view their dedicated page or request an offer directly.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchingPartners.map((partner) => (
              <div
                key={partner.id}
                className="bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-10 h-10 rounded-xl font-display text-xs font-extrabold flex items-center justify-center shrink-0 ${partner.accentBg} ${partner.accentText}`}
                    >
                      {partner.code}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display text-sm font-bold text-[#0B1F44] truncate">
                        {partner.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1">
                        {partner.type === 'bank' ? (
                          <Landmark className="w-3 h-3 text-[#1A56DB]" />
                        ) : (
                          <Building2 className="w-3 h-3 text-[#B45309]" />
                        )}
                        <span>{partner.categoryLabel}</span>
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                    {partner.products}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-[#DCE7F6] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenPartner(partner.id)}
                    className="text-xs font-semibold text-slate-700 hover:text-[#0B1F44] transition-colors whitespace-nowrap"
                  >
                    Partner details
                  </button>
                  <button
                    type="button"
                    onClick={() => onApply(product.name, amount, partner.name)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A56DB] hover:text-[#0B1F44] transition-colors whitespace-nowrap"
                  >
                    Apply with {partner.code}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Loan Services in Same Category */}
      {relatedLoans.length > 0 && (
        <section className="py-16 bg-[#E8F0FA] border-t border-[#C5D6EE]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold text-[#1A56DB]">More in {categoryLabel}</p>
                <h2 className="font-display text-2xl font-bold text-[#0B1F44] mt-1">
                  Explore related loan services
                </h2>
              </div>
              <button
                type="button"
                onClick={onBackToLoans}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A56DB] hover:text-[#0B1F44] whitespace-nowrap"
              >
                View all {LOAN_PRODUCTS.length} loans
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedLoans.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onOpenLoan(item.id)}
                  className="group text-left bg-[#F6F9FE] border border-[#C5D6EE] hover:border-[#1A56DB] rounded-2xl p-5 flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#0B1F44]/8"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="w-9 h-9 rounded-xl bg-[#E2ECFB] border border-[#C8D9F0] flex items-center justify-center">
                        <LoanProductIcon iconKey={item.iconKey} className="w-4 h-4 text-[#1A56DB]" />
                      </div>
                      <span className="text-xs font-mono tabular-nums font-semibold text-[#1A56DB]">
                        {item.indicativeRate}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#0B1F44]">
                      {item.name}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#DCE7F6] flex items-center justify-between text-xs font-semibold text-[#1A56DB] group-hover:text-[#0B1F44]">
                    <span>Open loan page</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
