import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  Car,
  Check,
  ChevronDown,
  Clock,
  Factory,
  FileText,
  GraduationCap,
  Hammer,
  Headphones,
  Home,
  KeyRound,
  Landmark,
  Layers,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Repeat,
  Shield,
  Stethoscope,
  TrendingUp,
  Truck,
  User,
  X,
  Zap,
} from 'lucide-react';
import {
  FAQ_ITEMS,
  LENDING_PARTNERS,
  LOAN_CATEGORY_TABS,
  LOAN_PRODUCTS,
  LoanCategory,
  LoanProduct,
  LoanType,
} from '../types/finance';
import { BrandMark } from './BrandMark';
import { EnquiryForm } from './EnquiryForm';
import { LendingPartners } from './LendingPartners';
import { PlanningTools } from './PlanningTools';
import { QuickEmiCalculator } from './QuickEmiCalculator';

interface PublicWebsiteProps {
  onOpenAdminPortal: () => void;
}

const INDIAN_HOME_IMG = '/src/assets/images/indian_home_family_1795888983369.jpg';
const INDIAN_BUSINESS_IMG = '/src/assets/images/indian_business_growth_1795888986264.jpg';
const INDIAN_VEHICLE_IMG = '/src/assets/images/indian_vehicle_milestone_1795888984621.jpg';

type DocProfile = 'all' | 'salaried' | 'self_employed';

const DOCUMENT_LISTS: Record<DocProfile, string[]> = {
  all: [
    'Identity proof (Aadhaar / Passport / Voter ID)',
    'Address proof',
    'PAN card',
    'Latest salary slips (salaried)',
    'Recent bank statements',
    'Business proof & ITR (self-employed)',
  ],
  salaried: [
    'Identity proof (Aadhaar / Passport / Voter ID)',
    'Current address proof (Utility bill / Rent agreement)',
    'PAN card',
    'Latest 3 months salary slips & Form 16',
    'Last 6 months salary account bank statements',
    'Employment ID or company offer letter',
  ],
  self_employed: [
    'Identity proof (Aadhaar / Passport / Voter ID)',
    'Residence & office address proof',
    'PAN card (individual & business)',
    'Business registration / GST / Shop Act proof',
    'Last 2 years ITR with computation & balance sheet',
    'Last 6–12 months business & personal bank statements',
  ],
};

function LoanProductIcon({ iconKey }: { iconKey: LoanProduct['iconKey'] }) {
  const cls = 'w-5 h-5 text-[#1A56DB]';
  switch (iconKey) {
    case 'user':
      return <User className={cls} />;
    case 'stethoscope':
      return <Stethoscope className={cls} />;
    case 'graduation':
      return <GraduationCap className={cls} />;
    case 'layers':
      return <Layers className={cls} />;
    case 'home':
      return <Home className={cls} />;
    case 'landmark':
      return <Landmark className={cls} />;
    case 'repeat':
      return <Repeat className={cls} />;
    case 'hammer':
      return <Hammer className={cls} />;
    case 'car':
      return <Car className={cls} />;
    case 'key':
      return <KeyRound className={cls} />;
    case 'truck':
      return <Truck className={cls} />;
    case 'briefcase':
      return <Briefcase className={cls} />;
    case 'building':
      return <Building2 className={cls} />;
    case 'factory':
      return <Factory className={cls} />;
    case 'award':
      return <Award className={cls} />;
    case 'trending':
      return <TrendingUp className={cls} />;
  }
}

export function PublicWebsite({ onOpenAdminPortal }: PublicWebsiteProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedLoanType, setSelectedLoanType] = useState<LoanType>('Personal Loan');
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<string | null>(null);
  const [loanCategory, setLoanCategory] = useState<'all' | LoanCategory>('all');
  const [docProfile, setDocProfile] = useState<DocProfile>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleProducts = useMemo(() => {
    if (loanCategory === 'all') return LOAN_PRODUCTS;
    return LOAN_PRODUCTS.filter((p) => p.category === loanCategory);
  }, [loanCategory]);

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const scrollToSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectLoanAndApply = (loanName: LoanType, defaultAmt?: number) => {
    setSelectedLoanType(loanName);
    if (defaultAmt) {
      setSelectedAmount(defaultAmt);
    }
    scrollToSection('apply');
  };

  const handleApplyWithEstimate = (amount: number, loanType?: LoanType) => {
    setSelectedAmount(amount);
    if (loanType) {
      setSelectedLoanType(loanType);
    }
    scrollToSection('apply');
  };

  const handleSelectPartner = (partnerName: string) => {
    setSelectedPartner(partnerName);
    scrollToSection('apply');
  };

  return (
    <div id="top" className="min-h-screen bg-[#E8F0FA] text-slate-900">
      {/* Strict 3-Zone Royal Navy Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0B1F44]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded"
          >
            <BrandMark light />
          </a>

          {/* Zone 2: Clean single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-blue-100"
          >
            <a
              href="#loans"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Loans
            </a>
            <a
              href="#partners"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Partners
            </a>
            <a
              href="#how"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              How it works
            </a>
            <a
              href="#tools"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Tools
            </a>
            <a
              href="#faq"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              FAQ
            </a>
            <button
              type="button"
              onClick={onOpenAdminPortal}
              className="text-[#FBBF24] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Admin portal
            </button>
          </nav>

          {/* Zone 3: Single primary action (+ mobile menu trigger) */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#apply"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('apply');
              }}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-[#0B1F44] bg-[#F59E0B] hover:bg-[#fbbf24] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Apply now
            </a>
            <button
              type="button"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 text-blue-100 hover:text-white rounded-lg border border-white/20"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0F2957] border-t border-white/10 px-5 py-4 space-y-2">
            {[
              { label: 'Loans', id: 'loans' },
              { label: 'Bank & NBFC Partners', id: 'partners' },
              { label: 'How it works', id: 'how' },
              { label: 'Tools', id: 'tools' },
              { label: 'Documents', id: 'docs' },
              { label: 'FAQ', id: 'faq' },
              { label: 'Contact', id: 'contact' },
            ].map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className="block py-2 text-sm font-medium text-blue-100 hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAdminPortal();
              }}
              className="block w-full text-left py-2 text-sm font-semibold text-[#FBBF24]"
            >
              Admin portal
            </button>
            <div className="pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => scrollToSection('apply')}
                className="w-full py-2.5 px-4 text-sm font-semibold text-[#0B1F44] bg-[#F59E0B] hover:bg-[#fbbf24] rounded-lg transition-colors"
              >
                Apply now
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Rich Indian Institutional Royal Blue Hero */}
      <section className="relative bg-gradient-to-br from-[#0B1F44] via-[#12326B] to-[#1A4694] text-white pt-10 pb-16 sm:pt-14 sm:pb-20 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-0 w-[560px] h-[560px] rounded-full bg-[#3B82F6]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-36 -left-24 w-[480px] h-[480px] rounded-full bg-[#F59E0B]/10 blur-3xl"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Hero Left Value Proposition + Warm Indian Family Preview */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-between gap-7"
            >
              <div>
                <p className="text-xs font-semibold tracking-wide text-[#FBBF24]">
                  Fast · Simple · Transparent · Partnered with leading Indian Banks &amp; NBFCs
                </p>

                <h1
                  className="font-display font-extrabold tracking-tight text-white mt-3.5 leading-[1.12]"
                  style={{
                    fontSize: 'clamp(2.15rem, 4vw, 3.35rem)',
                    textWrap: 'balance',
                  }}
                >
                  Give your plans the wings they deserve.
                </h1>

                <p className="text-base sm:text-lg text-blue-100/95 mt-4 leading-relaxed max-w-xl tracking-[0.01em]">
                  Personal, home, business, MSME, vehicle, gold and education loans with a simple
                  online process and a team that guides you at every step.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <a
                    href="#apply"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('apply');
                    }}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B1F44] bg-[#F59E0B] hover:bg-[#fbbf24] rounded-xl shadow-md shadow-[#061229]/25 transition-colors whitespace-nowrap"
                  >
                    Apply for a loan
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="#tools"
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection('tools');
                    }}
                    className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/18 border border-white/25 rounded-xl transition-colors whitespace-nowrap"
                  >
                    Check eligibility
                  </a>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-blue-100 font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-[#FBBF24]" />
                    100% online application
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-[#FBBF24]" />
                    Minimal paperwork
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4 text-[#FBBF24]" />
                    Clear terms
                  </span>
                </div>
              </div>

              {/* Warm Indian Family Editorial Card on Soft Pearl Surface */}
              <div className="bg-[#F6F9FE] text-slate-900 border border-[#C8D9F0] rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch shadow-lg shadow-[#061229]/20">
                <div className="sm:col-span-5 relative min-h-[150px] bg-slate-200">
                  {!failedImages.heroFamily ? (
                    <img
                      src={INDIAN_HOME_IMG}
                      alt="Happy Indian couple relaxing in their sunlit modern home"
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed('heroFamily')}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#DCE7F6] to-[#C8D9F0]" />
                  )}
                </div>
                <div className="sm:col-span-7 p-4 sm:p-5 flex flex-col justify-center">
                  <p className="text-xs font-semibold text-[#1A56DB]">
                    Built for salaried &amp; self-employed Indians
                  </p>
                  <p className="font-display text-sm font-bold text-[#0B1F44] mt-1">
                    Compare offers from {LENDING_PARTNERS.length}+ Indian Banks &amp; NBFCs
                  </p>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    Speak directly with our Noida team between 09:00 am – 05:00 pm with zero
                    hidden charges.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Hero Right Quick EMI Calculator */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <QuickEmiCalculator onApplyWithEstimate={handleApplyWithEstimate} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Full-width 4-Column Trust & KPI Band on Soft Banking Blue */}
      <section className="bg-[#DCE7F6] border-b border-[#C5D6EE]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#C5D6EE]">
            {[
              {
                figure: `${LOAN_PRODUCTS.length}`,
                label: 'Loan categories',
                detail: 'Retail, property, vehicle & MSME',
              },
              {
                figure: `${LENDING_PARTNERS.length}+`,
                label: 'Bank & NBFC partners',
                detail: 'Top private, PSU & NBFC lenders',
              },
              {
                figure: '100%',
                label: 'Online application',
                detail: 'Simple 4-step digital process',
              },
              {
                figure: '9–5',
                label: 'Office hours',
                detail: 'Direct support from our team',
              },
            ].map((kpi) => (
              <div key={kpi.label} className="py-6 sm:py-7 px-4 lg:px-6 first:pl-0">
                <p className="font-display tabular-nums text-2xl sm:text-3xl font-extrabold text-[#1A56DB]">
                  {kpi.figure}
                </p>
                <p className="text-sm font-bold text-[#0B1F44] mt-1">{kpi.label}</p>
                <p className="text-xs text-slate-600 mt-0.5">{kpi.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* All 16 Loan Categories — Rich Mist-Blue Canvas with Warm Indian Milestone Cards */}
      <section id="loans" className="py-20 bg-[#E8F0FA]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#1A56DB]">
                Complete Indian lending catalog
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F44] mt-1.5">
                Loans for every need
              </h2>
              <p className="text-base text-slate-700 mt-2">
                Browse all {LOAN_PRODUCTS.length} loan categories across personal, home, vehicle,
                MSME business, gold and secured lending.
              </p>
            </div>

            {/* Interactive Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F6F9FE] border border-[#C5D6EE] rounded-xl self-start">
              {LOAN_CATEGORY_TABS.map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setLoanCategory(tab.value)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    loanCategory === tab.value
                      ? 'bg-[#0F2957] text-white'
                      : 'text-slate-700 hover:text-[#0B1F44] hover:bg-[#E8F0FA]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Authentic Indian Milestone Photography Cards */}
          {loanCategory === 'all' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              {[
                {
                  key: 'home',
                  img: INDIAN_HOME_IMG,
                  alt: 'Happy Indian couple in their sunlit modern apartment living room',
                  rate: 'From 8.5% p.a. · Up to 30 yrs',
                  title: 'Home Loan & Property',
                  loanType: 'Home Loan' as LoanType,
                  amount: 3500000,
                  desc: 'Buy, build or renovate your family home with manageable EMIs and clear terms.',
                },
                {
                  key: 'business',
                  img: INDIAN_BUSINESS_IMG,
                  alt: 'Indian business owner and colleague planning growth in a bright modern office',
                  rate: 'From 10.5% p.a. · Flexible tenure',
                  title: 'Business & MSME Loans',
                  loanType: 'Business Loan' as LoanType,
                  amount: 1000000,
                  desc: 'Working capital, cash credit and expansion funding for shops, startups and Indian firms.',
                },
                {
                  key: 'vehicle',
                  img: INDIAN_VEHICLE_IMG,
                  alt: 'Smiling Indian family standing proudly next to their new white SUV',
                  rate: 'From 9.0% p.a. · Quick approval',
                  title: 'Car, Used Car & Fleet Loans',
                  loanType: 'Vehicle Loan' as LoanType,
                  amount: 800000,
                  desc: 'Drive home a new or pre-owned family car, two-wheeler or commercial vehicle smoothly.',
                },
              ].map((card) => (
                <div
                  key={card.key}
                  className="group bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#1A56DB]/60 hover:shadow-md hover:shadow-[#0B1F44]/8 transition-all duration-150"
                >
                  <div>
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#DCE7F6]">
                      {!failedImages[card.key] ? (
                        <img
                          src={card.img}
                          alt={card.alt}
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(card.key)}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#DCE7F6] to-[#C8D9F0]" />
                      )}
                    </div>
                    <div className="p-6">
                      <p className="text-xs font-mono tabular-nums font-semibold text-[#1A56DB]">
                        {card.rate}
                      </p>
                      <h3 className="font-display text-lg font-bold text-[#0B1F44] mt-1.5">
                        {card.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">{card.desc}</p>
                    </div>
                  </div>
                  <div className="px-6 pb-6">
                    <button
                      type="button"
                      onClick={() => handleSelectLoanAndApply(card.loanType, card.amount)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A56DB] hover:text-[#0B1F44] transition-colors whitespace-nowrap"
                    >
                      Apply now
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Complete 16-Loan Products Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {visibleProducts.map((product) => (
              <div
                key={product.id}
                className="group bg-[#F6F9FE] border border-[#C5D6EE] hover:border-[#1A56DB]/60 rounded-2xl p-6 flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#0B1F44]/8"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-[#E2ECFB] border border-[#C8D9F0] flex items-center justify-center">
                      <LoanProductIcon iconKey={product.iconKey} />
                    </div>
                    <span className="text-xs font-mono tabular-nums font-semibold text-[#1A56DB]">
                      {product.indicativeRate}
                    </span>
                  </div>

                  <h3 className="font-display text-base font-bold text-[#0B1F44]">
                    {product.name}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-[#DCE7F6]">
                  <p className="text-xs text-slate-500">
                    {product.highlight} · {product.tenureRange}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectLoanAndApply(product.name, product.defaultAmount)
                    }
                    className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A56DB] group-hover:text-[#0B1F44] transition-colors whitespace-nowrap"
                  >
                    Apply
                    <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Banking & NBFC Lending Partners */}
      <LendingPartners onSelectPartner={handleSelectPartner} />

      {/* Get funded in 4 easy steps — Deep Royal Banking Navy Section */}
      <section id="how" className="py-20 bg-[#0F2957] text-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#FBBF24]">
              Simple online journey
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1.5">
              Get funded in 4 easy steps
            </h2>
            <p className="text-base text-blue-100/90 mt-2">
              No long queues. No confusing forms.
            </p>
          </div>

          <div className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div
              aria-hidden="true"
              className="hidden lg:block absolute top-11 left-10 right-10 h-px bg-white/15"
            />
            {[
              {
                num: '01',
                title: 'Apply online',
                desc: 'Fill the short form with your details and requirement.',
              },
              {
                num: '02',
                title: 'Upload documents',
                desc: 'Share your KYC and income proofs securely.',
              },
              {
                num: '03',
                title: 'Verification & approval',
                desc: 'Our team compares offers and confirms your best lender match.',
              },
              {
                num: '04',
                title: 'Receive funds',
                desc: 'Once approved, the amount goes directly to your bank account.',
              },
            ].map((step) => (
              <div
                key={step.num}
                className="relative bg-[#16366E] border border-white/12 rounded-2xl p-6"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#F59E0B] font-mono tabular-nums text-sm font-bold text-[#0B1F44]">
                  {step.num}
                </span>
                <h3 className="font-display text-base font-bold text-white mt-4">
                  {step.title}
                </h3>
                <p className="text-sm text-blue-100/85 mt-2 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Smart tools to plan better */}
      <PlanningTools onUseEligibleAmount={(amt) => handleApplyWithEstimate(amt)} />

      {/* Documents & Eligibility with Salaried / Self-Employed Switcher */}
      <section id="docs" className="py-20 bg-[#E8F0FA]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-[#1A56DB]">
              Quick checklist
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F44] mt-1.5">
              Documents &amp; eligibility
            </h2>
            <p className="text-base text-slate-700 mt-2">
              Keep these handy for a smooth, fast approval process.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl p-6 sm:p-8 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DCE7F6]">
                <h3 className="font-display text-lg font-bold text-[#0B1F44]">
                  Documents required
                </h3>
                <div className="inline-flex items-center p-0.5 bg-[#E5EEF9] border border-[#CDDDF2] rounded-lg">
                  {(
                    [
                      { value: 'all', label: 'All' },
                      { value: 'salaried', label: 'Salaried' },
                      { value: 'self_employed', label: 'Self-Employed' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setDocProfile(opt.value)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        docProfile === opt.value
                          ? 'bg-[#0F2957] text-white'
                          : 'text-[#0F2957]/75 hover:text-[#0F2957]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              <ul className="mt-5 space-y-3.5 text-sm text-slate-700">
                {DOCUMENT_LISTS[docProfile].map((docItem) => (
                  <li key={docItem} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#1A56DB] shrink-0 mt-0.5" />
                    <span>{docItem}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl p-6 sm:p-8 shadow-xs">
              <h3 className="font-display text-lg font-bold text-[#0B1F44] pb-4 border-b border-[#DCE7F6]">
                Basic eligibility
              </h3>
              <ul className="mt-5 space-y-3.5 text-sm text-slate-700">
                {[
                  'Indian resident aged 21–60 years',
                  'Steady source of income (salaried or self-employed)',
                  'Good repayment history',
                  'Active Indian bank account',
                  'Minimum income as per loan type',
                  'Final approval subject to lender policy',
                ].map((rule) => (
                  <li key={rule} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Why choose PrimeWings Finance — Rich Midnight Banking Band */}
      <section className="py-20 bg-[#102A54] text-white border-t border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#FBBF24]">
              Trusted customer service
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1.5">
              Why choose PrimeWings Finance
            </h2>
            <p className="text-base text-blue-100/90 mt-2">
              Borrowing should feel clear, respectful and confident.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Zap,
                title: 'Quick processing',
                desc: 'A digital-first process that saves your time.',
              },
              {
                icon: Shield,
                title: 'Secure & private',
                desc: 'Your data is handled with care and confidentiality.',
              },
              {
                icon: Headphones,
                title: 'Dedicated support',
                desc: 'Talk to a real person at every step.',
              },
              {
                icon: FileText,
                title: 'Transparent terms',
                desc: 'Know rates, fees and tenure before you sign.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="border border-white/12 rounded-2xl p-6 bg-[#17386E] hover:bg-[#1C4282] transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/10 text-[#FBBF24] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-blue-100/85 mt-2 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Apply or ask us anything */}
      <EnquiryForm
        preselectedLoanType={selectedLoanType}
        preselectedAmount={selectedAmount}
        preselectedPartner={selectedPartner}
      />

      {/* Frequently asked questions on Soft Mist-Blue Canvas */}
      <section id="faq" className="py-20 bg-[#E8F0FA] border-t border-[#C5D6EE]">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <div className="mb-10">
            <p className="text-xs font-semibold text-[#1A56DB]">
              Clear answers
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F44] mt-1.5">
              Frequently asked questions
            </h2>
            <p className="text-base text-slate-700 mt-2">
              Quick answers to common questions.
            </p>
          </div>

          <div className="bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl px-6 divide-y divide-[#DCE7F6]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left focus:outline-none focus-visible:text-[#1A56DB]"
                  >
                    <span className="font-display text-base font-semibold text-[#0B1F44]">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#1A56DB]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="pb-5 text-sm text-slate-700 leading-relaxed pr-8">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ready to take off? CTA Band */}
      <section className="py-16 bg-gradient-to-r from-[#0F2957] via-[#143775] to-[#1A4694] text-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Ready to take off?
            </h2>
            <p className="text-sm sm:text-base text-blue-100 mt-2">
              Start your application today and let us help you reach your goal.
            </p>
          </div>
          <a
            href="#apply"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('apply');
            }}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B1F44] bg-[#F59E0B] hover:bg-[#fbbf24] rounded-xl transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
          >
            Apply now
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* Quiet Institutional Footer */}
      <footer id="contact" className="bg-[#081733] text-slate-300 pt-14 pb-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="lg:col-span-4 space-y-3">
              <BrandMark light />
              <p className="text-sm text-blue-200/80 leading-relaxed max-w-xs">
                Simple, transparent loans for individuals and businesses across India.
              </p>
            </div>

            <div className="lg:col-span-2">
              <h4 className="font-display text-sm font-semibold text-white mb-4">Loans</h4>
              <ul className="space-y-2.5 text-sm text-blue-200/75">
                {(
                  [
                    { label: 'Personal', type: 'Personal Loan' },
                    { label: 'Home', type: 'Home Loan' },
                    { label: 'Business & MSME', type: 'Business Loan' },
                    { label: 'Vehicle & Fleet', type: 'Vehicle Loan' },
                    { label: 'Gold & Securities', type: 'Gold Loan' },
                  ] as const
                ).map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => handleSelectLoanAndApply(item.type)}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h4 className="font-display text-sm font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2.5 text-sm text-blue-200/75">
                <li>
                  <a href="#partners" className="hover:text-white transition-colors">
                    Bank &amp; NBFC Partners
                  </a>
                </li>
                <li>
                  <a href="#how" className="hover:text-white transition-colors">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#tools" className="hover:text-white transition-colors">
                    Tools
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-white transition-colors">
                    FAQ
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenAdminPortal}
                    className="text-[#FBBF24] hover:text-white font-medium transition-colors"
                  >
                    Admin portal
                  </button>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-4 space-y-3 text-sm text-blue-200/80">
              <h4 className="font-display text-sm font-semibold text-white mb-4">
                PrimeWings Finance Limited
              </h4>
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                <span>B Block, Sector 2, Noida, Uttar Pradesh 201301, India</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FBBF24] shrink-0" />
                <a
                  href="mailto:admin@primewingsfinance.com"
                  className="hover:text-white transition-colors"
                >
                  admin@primewingsfinance.com
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FBBF24] shrink-0" />
                <a
                  href="mailto:hr@primewingsfinance.com"
                  className="hover:text-white transition-colors"
                >
                  hr@primewingsfinance.com
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#FBBF24] shrink-0" />
                <span>Open 09:00 am – 05:00 pm</span>
              </p>
            </div>
          </div>

          <p className="pt-8 text-xs text-blue-200/60 leading-relaxed">
            Loan approval, rates and terms are subject to lender policy and your credit profile.
            EMI figures are illustrative. © 2026 PrimeWings Finance Limited. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Compact Enquire Now Floating Action */}
      <button
        type="button"
        onClick={() => scrollToSection('apply')}
        className="fixed bottom-5 right-5 z-20 inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B1F44] bg-[#F59E0B] hover:bg-[#fbbf24] shadow-lg shadow-[#061229]/30 rounded-xl transition-colors whitespace-nowrap"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        Enquire now
      </button>
    </div>
  );
}
