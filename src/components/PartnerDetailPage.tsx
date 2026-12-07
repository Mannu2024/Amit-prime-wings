import { useMemo } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import {
  LENDING_PARTNERS,
  LendingPartner,
  LOAN_PRODUCTS,
  LoanProduct,
  LoanType,
} from '../types/finance';
import { LoanProductIcon } from './LoanProductIcon';

interface PartnerDetailPageProps {
  partner: LendingPartner;
  onBackToPartners: () => void;
  onGoHome: () => void;
  onOpenLoan: (loanId: string) => void;
  onOpenPartner: (partnerId: string) => void;
  onApplyWithPartner: (partnerName: string, loanType?: LoanType, amount?: number) => void;
}

function getPartnerMatchingLoans(partner: LendingPartner): LoanProduct[] {
  const text = partner.products.toLowerCase();
  const matched = LOAN_PRODUCTS.filter((loan) => {
    const name = loan.name.toLowerCase();
    const short = loan.shortLabel.toLowerCase();
    if (text.includes('personal') && loan.id === 'personal') return true;
    if (text.includes('professional') && loan.id === 'professional') return true;
    if (text.includes('education') && loan.id === 'education') return true;
    if (text.includes('overdraft') && loan.id === 'overdraft') return true;
    if (text.includes('home') && (loan.id === 'home' || loan.id === 'home-topup')) return true;
    if (text.includes('lap') && loan.id === 'lap') return true;
    if (text.includes('balance transfer') && loan.id === 'balance-transfer') return true;
    if (
      (text.includes('car') || text.includes('auto') || text.includes('two-wheeler') || text.includes('vehicle')) &&
      loan.id === 'vehicle'
    )
      return true;
    if ((text.includes('used car') || text.includes('pre-owned')) && loan.id === 'used-car')
      return true;
    if (text.includes('commercial') && loan.id === 'commercial-vehicle') return true;
    if ((text.includes('business') || text.includes('sme')) && loan.id === 'business') return true;
    if ((text.includes('msme') || text.includes('sme')) && loan.id === 'msme-wc') return true;
    if (text.includes('machinery') && loan.id === 'machinery') return true;
    if (text.includes('gold') && loan.id === 'gold') return true;
    if (text.includes('securities') && loan.id === 'las') return true;
    return text.includes(name) || text.includes(short);
  });

  return matched.length > 0 ? matched : LOAN_PRODUCTS.slice(0, 4);
}

export function PartnerDetailPage({
  partner,
  onBackToPartners,
  onGoHome,
  onOpenLoan,
  onOpenPartner,
  onApplyWithPartner,
}: PartnerDetailPageProps) {
  const matchingLoans = useMemo(() => getPartnerMatchingLoans(partner), [partner]);
  const peerPartners = useMemo(
    () =>
      LENDING_PARTNERS.filter((p) => p.type === partner.type && p.id !== partner.id).slice(0, 4),
    [partner]
  );

  return (
    <div className="bg-[#E8F0FA]">
      {/* Partner Hero Banner */}
      <section className="bg-gradient-to-br from-[#0B1F44] via-[#12326B] to-[#1A4694] text-white py-12 sm:py-16">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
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
              onClick={onBackToPartners}
              className="hover:text-white transition-colors"
            >
              Partners
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-blue-300/70" />
            <span className="text-[#FBBF24] font-medium">{partner.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-4 mb-4">
                <span
                  className={`w-14 h-14 rounded-2xl font-display text-base font-extrabold flex items-center justify-center shrink-0 border border-white/20 shadow-md ${partner.accentBg} ${partner.accentText}`}
                >
                  {partner.code}
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#FBBF24] flex items-center gap-1.5">
                    {partner.type === 'bank' ? (
                      <Landmark className="w-3.5 h-3.5" />
                    ) : (
                      <Building2 className="w-3.5 h-3.5" />
                    )}
                    <span>{partner.categoryLabel}</span>
                  </p>
                  <h1
                    className="font-display font-extrabold tracking-tight text-white mt-0.5"
                    style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.75rem)' }}
                  >
                    {partner.name}
                  </h1>
                </div>
              </div>

              <p className="text-base text-blue-100/95 leading-relaxed max-w-2xl mt-3">
                Apply for {partner.name} loan products through PrimeWings Finance Limited with
                guided documentation, clear rate comparisons, and single-point advisor support from
                application to disbursal.
              </p>

              <p className="text-xs sm:text-sm text-blue-200 mt-4">
                Key coverage: <strong className="text-white">{partner.products}</strong>
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() =>
                    onApplyWithPartner(
                      partner.name,
                      matchingLoans[0]?.name,
                      matchingLoans[0]?.defaultAmount
                    )
                  }
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B1F44] bg-[#F59E0B] hover:bg-[#fbbf24] rounded-xl shadow-md shadow-[#061229]/25 transition-colors whitespace-nowrap"
                >
                  Apply with {partner.name}
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onBackToPartners}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/18 border border-white/20 rounded-xl transition-colors whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" />
                  All 16 partners
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 bg-[#14336A] border border-white/15 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-[#FBBF24] mb-3">
                <ShieldCheck className="w-5 h-5" />
                <span className="text-xs font-semibold">Applying via PrimeWings</span>
              </div>
              <ul className="space-y-3 text-sm text-blue-100">
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                  <span>Compare {partner.name} alongside 15+ other banks &amp; NBFCs</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                  <span>Document review before login so your file stays clean</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                  <span>Dedicated human support during 09:00 am – 05:00 pm</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Loans Available with this Partner */}
      <section className="py-16 bg-[#E8F0FA]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold text-[#1A56DB]">Eligible products</p>
            <h2 className="font-display text-2xl font-bold text-[#0B1F44] mt-1">
              Loan categories available with {partner.name}
            </h2>
            <p className="text-sm text-slate-700 mt-1.5">
              Open any loan category to estimate your EMI and view documents, or apply directly
              with {partner.name} selected.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {matchingLoans.map((loan) => (
              <div
                key={loan.id}
                className="bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#E2ECFB] border border-[#C8D9F0] flex items-center justify-center">
                      <LoanProductIcon iconKey={loan.iconKey} />
                    </div>
                    <span className="text-xs font-mono tabular-nums font-semibold text-[#1A56DB]">
                      {loan.indicativeRate}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#0B1F44]">{loan.name}</h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{loan.description}</p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#DCE7F6] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenLoan(loan.id)}
                    className="text-xs font-semibold text-slate-700 hover:text-[#0B1F44] transition-colors whitespace-nowrap"
                  >
                    Loan details
                  </button>
                  <button
                    type="button"
                    onClick={() => onApplyWithPartner(partner.name, loan.name, loan.defaultAmount)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A56DB] hover:text-[#0B1F44] transition-colors whitespace-nowrap"
                  >
                    Apply now
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Other Partners of Same Type */}
      <section className="py-14 bg-[#DCE7F6] border-t border-[#C5D6EE]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold text-[#1A56DB]">Compare alternatives</p>
              <h2 className="font-display text-xl font-bold text-[#0B1F44] mt-1">
                Other {partner.type === 'bank' ? 'leading banks' : 'top NBFCs'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onBackToPartners}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A56DB] hover:text-[#0B1F44]"
            >
              View all partners
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {peerPartners.map((peer) => (
              <button
                key={peer.id}
                type="button"
                onClick={() => onOpenPartner(peer.id)}
                className="group text-left bg-[#F6F9FE] border border-[#C5D6EE] hover:border-[#1A56DB] rounded-2xl p-4 transition-all duration-150 hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-9 h-9 rounded-xl font-display text-xs font-extrabold flex items-center justify-center shrink-0 ${peer.accentBg} ${peer.accentText}`}
                  >
                    {peer.code}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-sm font-bold text-[#0B1F44] truncate">
                      {peer.name}
                    </h3>
                    <p className="text-[11px] text-slate-500 truncate">{peer.categoryLabel}</p>
                  </div>
                </div>
                <p className="text-xs text-[#1A56DB] font-semibold mt-3 inline-flex items-center gap-1 group-hover:text-[#0B1F44]">
                  Open partner page
                  <ArrowRight className="w-3.5 h-3.5" />
                </p>
              </button>
            ))}
          </div>

          <p className="mt-6 text-xs text-slate-600 leading-relaxed">
            PrimeWings Finance Limited helps borrowers compare and process loan applications across
            partner banks and NBFCs. All lender names belong to their respective institutions; final
            interest rates and sanction terms are subject to individual lender policy.
          </p>
        </div>
      </section>
    </div>
  );
}
