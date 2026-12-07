import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  Headphones,
  Landmark,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Shield,
  X,
  Zap,
} from 'lucide-react';
import {
  FAQ_ITEMS,
  LENDING_PARTNERS,
  LOAN_CATEGORY_TABS,
  LOAN_PRODUCTS,
  LoanCategory,
  LoanType,
  RequestType,
} from '../types/finance';
import { BrandMark } from './BrandMark';
import { EnquiryForm } from './EnquiryForm';
import { LendingPartners } from './LendingPartners';
import { LoanDetailPage } from './LoanDetailPage';
import { LoanProductIcon } from './LoanProductIcon';
import { PartnerDetailPage } from './PartnerDetailPage';
import { PlanningTools } from './PlanningTools';
import { QuickEmiCalculator } from './QuickEmiCalculator';

interface PublicWebsiteProps {
  onOpenAdminPortal: () => void;
}

type PublicRoute =
  | { page: 'home' }
  | { page: 'loans' }
  | { page: 'loan-detail'; loanId: string }
  | { page: 'partners' }
  | { page: 'partner-detail'; partnerId: string }
  | { page: 'how' }
  | { page: 'tools' }
  | { page: 'faq' }
  | { page: 'apply' };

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

function parseRouteFromHash(): PublicRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!raw || raw === 'top' || raw === 'home') {
    return { page: 'home' };
  }
  if (raw === 'loans') {
    return { page: 'loans' };
  }
  if (raw.startsWith('loans/')) {
    const loanId = raw.slice('loans/'.length);
    if (LOAN_PRODUCTS.some((p) => p.id === loanId)) {
      return { page: 'loan-detail', loanId };
    }
    return { page: 'loans' };
  }
  if (raw === 'partners') {
    return { page: 'partners' };
  }
  if (raw.startsWith('partners/')) {
    const partnerId = raw.slice('partners/'.length);
    if (LENDING_PARTNERS.some((p) => p.id === partnerId)) {
      return { page: 'partner-detail', partnerId };
    }
    return { page: 'partners' };
  }
  if (raw === 'how' || raw === 'how-it-works' || raw === 'docs') {
    return { page: 'how' };
  }
  if (raw === 'tools') {
    return { page: 'tools' };
  }
  if (raw === 'faq' || raw === 'contact') {
    return { page: 'faq' };
  }
  if (raw === 'apply') {
    return { page: 'apply' };
  }
  return { page: 'home' };
}

function routeToHash(route: PublicRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'loans':
      return '#/loans';
    case 'loan-detail':
      return `#/loans/${route.loanId}`;
    case 'partners':
      return '#/partners';
    case 'partner-detail':
      return `#/partners/${route.partnerId}`;
    case 'how':
      return '#/how-it-works';
    case 'tools':
      return '#/tools';
    case 'faq':
      return '#/faq';
    case 'apply':
      return '#/apply';
  }
}

export function PublicWebsite({ onOpenAdminPortal }: PublicWebsiteProps) {
  const [route, setRoute] = useState<PublicRoute>(() => parseRouteFromHash());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedLoanType, setSelectedLoanType] = useState<LoanType>('Personal Loan');
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [selectedPartner, setSelectedPartner] = useState<string | null>(null);
  const [selectedRequestType, setSelectedRequestType] =
    useState<RequestType>('loan_application');

  const [loanCategory, setLoanCategory] = useState<'all' | LoanCategory>('all');
  const [docProfile, setDocProfile] = useState<DocProfile>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseRouteFromHash());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = useCallback((nextRoute: PublicRoute) => {
    setMobileMenuOpen(false);
    const targetHash = routeToHash(nextRoute);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0 });
  }, []);

  const visibleProducts = useMemo(() => {
    if (loanCategory === 'all') return LOAN_PRODUCTS;
    return LOAN_PRODUCTS.filter((p) => p.category === loanCategory);
  }, [loanCategory]);

  const homeFeaturedPartners = useMemo(
    () => [
      ...LENDING_PARTNERS.filter((p) => p.type === 'bank').slice(0, 4),
      ...LENDING_PARTNERS.filter((p) => p.type === 'nbfc').slice(0, 4),
    ],
    []
  );

  const activeLoanProduct = useMemo(() => {
    if (route.page !== 'loan-detail') return null;
    return LOAN_PRODUCTS.find((p) => p.id === route.loanId) ?? null;
  }, [route]);

  const activePartner = useMemo(() => {
    if (route.page !== 'partner-detail') return null;
    return LENDING_PARTNERS.find((p) => p.id === route.partnerId) ?? null;
  }, [route]);

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const openApplyPage = (options?: {
    loanType?: LoanType;
    amount?: number | null;
    partnerName?: string | null;
    requestType?: RequestType;
  }) => {
    if (options?.loanType) {
      setSelectedLoanType(options.loanType);
    }
    if (options?.amount !== undefined) {
      setSelectedAmount(options.amount);
    }
    if (options?.partnerName !== undefined) {
      setSelectedPartner(options.partnerName);
    }
    setSelectedRequestType(options?.requestType ?? 'loan_application');
    navigate({ page: 'apply' });
  };

  const handleApplyWithEstimate = (amount: number, loanType?: LoanType) => {
    openApplyPage({
      loanType: loanType ?? selectedLoanType,
      amount,
      requestType: 'loan_application',
    });
  };

  const isNavActive = (key: 'loans' | 'partners' | 'how' | 'tools' | 'faq') => {
    if (key === 'loans') return route.page === 'loans' || route.page === 'loan-detail';
    if (key === 'partners') return route.page === 'partners' || route.page === 'partner-detail';
    return route.page === key;
  };

  const navLinkClass = (active: boolean) =>
    `py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
      active
        ? 'text-white border-[#F59E0B] font-semibold'
        : 'text-blue-100 border-transparent hover:text-white'
    }`;

  return (
    <div id="top" className="min-h-screen bg-[#E8F0FA] text-slate-900 flex flex-col">
      {/* Strict 3-Zone Royal Navy Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0B1F44]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              navigate({ page: 'home' });
            }}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded"
          >
            <BrandMark light />
          </a>

          {/* Zone 2: Clean single-line nav links (each opens its own dedicated page) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            <a
              href="#/loans"
              onClick={(e) => {
                e.preventDefault();
                navigate({ page: 'loans' });
              }}
              className={navLinkClass(isNavActive('loans'))}
            >
              Loans
            </a>
            <a
              href="#/partners"
              onClick={(e) => {
                e.preventDefault();
                navigate({ page: 'partners' });
              }}
              className={navLinkClass(isNavActive('partners'))}
            >
              Partners
            </a>
            <a
              href="#/how-it-works"
              onClick={(e) => {
                e.preventDefault();
                navigate({ page: 'how' });
              }}
              className={navLinkClass(isNavActive('how'))}
            >
              How it works
            </a>
            <a
              href="#/tools"
              onClick={(e) => {
                e.preventDefault();
                navigate({ page: 'tools' });
              }}
              className={navLinkClass(isNavActive('tools'))}
            >
              Tools
            </a>
            <a
              href="#/faq"
              onClick={(e) => {
                e.preventDefault();
                navigate({ page: 'faq' });
              }}
              className={navLinkClass(isNavActive('faq'))}
            >
              FAQ
            </a>
          </nav>

          {/* Zone 3: Single primary action (+ mobile menu trigger) */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#/apply"
              onClick={(e) => {
                e.preventDefault();
                openApplyPage({ requestType: 'loan_application' });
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
          <div className="lg:hidden bg-[#0F2957] border-t border-white/10 px-5 py-4 space-y-1.5">
            {(
              [
                { label: 'Home', target: { page: 'home' } as PublicRoute },
                { label: 'All 16 Loans', target: { page: 'loans' } as PublicRoute },
                { label: 'Bank & NBFC Partners', target: { page: 'partners' } as PublicRoute },
                { label: 'How it works & Documents', target: { page: 'how' } as PublicRoute },
                { label: 'EMI & Eligibility Tools', target: { page: 'tools' } as PublicRoute },
                { label: 'FAQ & Support', target: { page: 'faq' } as PublicRoute },
              ] as const
            ).map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => navigate(item.target)}
                className={`block w-full text-left py-2.5 px-2 rounded-lg text-sm font-medium transition-colors ${
                  route.page === item.target.page
                    ? 'bg-white/10 text-[#FBBF24] font-semibold'
                    : 'text-blue-100 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => openApplyPage({ requestType: 'loan_application' })}
                className="w-full py-2.5 px-4 text-sm font-semibold text-[#0B1F44] bg-[#F59E0B] hover:bg-[#fbbf24] rounded-lg transition-colors"
              >
                Apply now
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Routed Page Content */}
      <main className="flex-1">
        {/* ================= HOME PAGE ================= */}
        {route.page === 'home' && (
          <>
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
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-6 flex flex-col justify-between gap-7"
                  >
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-[#FBBF24]">
                        Fast · Simple · Transparent · Partnered with leading Indian Banks &amp;
                        NBFCs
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
                        Personal, home, business, MSME, vehicle, gold and education loans with a
                        simple online process and a team that guides you at every step.
                      </p>

                      <div className="mt-7 flex flex-wrap items-center gap-3.5">
                        <button
                          type="button"
                          onClick={() => openApplyPage({ requestType: 'loan_application' })}
                          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B1F44] bg-[#F59E0B] hover:bg-[#fbbf24] rounded-xl shadow-md shadow-[#061229]/25 transition-colors whitespace-nowrap"
                        >
                          Apply for a loan
                          <ArrowRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate({ page: 'tools' })}
                          className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold text-white bg-white/10 hover:bg-white/18 border border-white/25 rounded-xl transition-colors whitespace-nowrap"
                        >
                          Check eligibility
                        </button>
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

                    {/* Warm Indian Family Editorial Card */}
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
                    transition={{ duration: 0.4, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
                    className="lg:col-span-6"
                  >
                    <QuickEmiCalculator onApplyWithEstimate={handleApplyWithEstimate} />
                  </motion.div>
                </div>
              </div>
            </section>

            {/* Full-width 4-Column Interactive KPI Band */}
            <section className="bg-[#DCE7F6] border-b border-[#C5D6EE]">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#C5D6EE]">
                  {[
                    {
                      figure: `${LOAN_PRODUCTS.length}`,
                      label: 'Loan categories',
                      detail: 'Explore all loan pages',
                      target: { page: 'loans' } as PublicRoute,
                    },
                    {
                      figure: `${LENDING_PARTNERS.length}+`,
                      label: 'Bank & NBFC partners',
                      detail: 'View partner directory',
                      target: { page: 'partners' } as PublicRoute,
                    },
                    {
                      figure: '100%',
                      label: 'Online application',
                      detail: 'See 4-step process & docs',
                      target: { page: 'how' } as PublicRoute,
                    },
                    {
                      figure: '9–5',
                      label: 'Office hours',
                      detail: 'FAQs & direct support',
                      target: { page: 'faq' } as PublicRoute,
                    },
                  ].map((kpi) => (
                    <button
                      key={kpi.label}
                      type="button"
                      onClick={() => navigate(kpi.target)}
                      className="group text-left py-6 sm:py-7 px-4 lg:px-6 first:pl-0 hover:bg-[#D1E0F4]/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1A56DB]"
                    >
                      <p className="font-display tabular-nums text-2xl sm:text-3xl font-extrabold text-[#1A56DB]">
                        {kpi.figure}
                      </p>
                      <p className="text-sm font-bold text-[#0B1F44] mt-1 group-hover:text-[#1A56DB] transition-colors">
                        {kpi.label}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">{kpi.detail}</p>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Featured Loan Categories Preview (each opens its own dedicated page) */}
            <section className="py-18 bg-[#E8F0FA]">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div className="max-w-2xl">
                    <p className="text-xs font-semibold text-[#1A56DB]">
                      Dedicated pages for every loan service
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F44] mt-1.5">
                      Loans for every need
                    </h2>
                    <p className="text-base text-slate-700 mt-2">
                      Select any loan category below to open its full details, EMI estimator,
                      document checklist, and matching lenders.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'loans' })}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F2957] hover:bg-[#1A56DB] rounded-xl transition-colors whitespace-nowrap self-start sm:self-auto"
                  >
                    View all {LOAN_PRODUCTS.length} loans
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                {/* 3 Milestone Photography Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  {[
                    {
                      key: 'home',
                      loanId: 'home',
                      img: INDIAN_HOME_IMG,
                      alt: 'Happy Indian couple in their sunlit modern apartment living room',
                      rate: 'From 8.5% p.a. · Up to 30 yrs',
                      title: 'Home Loan & Property',
                      desc: 'Buy, build or renovate your family home with manageable EMIs and clear terms.',
                    },
                    {
                      key: 'business',
                      loanId: 'business',
                      img: INDIAN_BUSINESS_IMG,
                      alt: 'Indian business owner and colleague planning growth in a bright modern office',
                      rate: 'From 11.25% p.a. · Flexible tenure',
                      title: 'Business & MSME Loans',
                      desc: 'Working capital, cash credit and expansion funding for shops, startups and Indian firms.',
                    },
                    {
                      key: 'vehicle',
                      loanId: 'vehicle',
                      img: INDIAN_VEHICLE_IMG,
                      alt: 'Smiling Indian family standing proudly next to their new white SUV',
                      rate: 'From 9.0% p.a. · Quick approval',
                      title: 'Car, Used Car & Fleet Loans',
                      desc: 'Drive home a new or pre-owned family car, two-wheeler or commercial vehicle smoothly.',
                    },
                  ].map((card) => (
                    <button
                      key={card.key}
                      type="button"
                      onClick={() => navigate({ page: 'loan-detail', loanId: card.loanId })}
                      className="group text-left bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#1A56DB] hover:shadow-md hover:shadow-[#0B1F44]/8 transition-all duration-150"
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
                          <h3 className="font-display text-lg font-bold text-[#0B1F44] mt-1.5 group-hover:text-[#1A56DB] transition-colors">
                            {card.title}
                          </h3>
                          <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                            {card.desc}
                          </p>
                        </div>
                      </div>
                      <div className="px-6 pb-6">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1A56DB] group-hover:text-[#0B1F44] transition-colors">
                          Explore service
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Popular Loan Quick Directory (8 services) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {LOAN_PRODUCTS.slice(0, 8).map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => navigate({ page: 'loan-detail', loanId: product.id })}
                      className="group text-left bg-[#F6F9FE] border border-[#C5D6EE] hover:border-[#1A56DB] rounded-2xl p-5 flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#0B1F44]/8"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="w-9 h-9 rounded-xl bg-[#E2ECFB] border border-[#C8D9F0] flex items-center justify-center">
                            <LoanProductIcon
                              iconKey={product.iconKey}
                              className="w-4 h-4 text-[#1A56DB]"
                            />
                          </div>
                          <span className="text-xs font-mono tabular-nums font-semibold text-[#1A56DB]">
                            {product.indicativeRate}
                          </span>
                        </div>
                        <h3 className="font-display text-sm font-bold text-[#0B1F44] group-hover:text-[#1A56DB] transition-colors">
                          {product.name}
                        </h3>
                        <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                          {product.highlight} · {product.tenureRange}
                        </p>
                      </div>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#1A56DB] group-hover:text-[#0B1F44]">
                        View details
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Partner Banks & NBFCs Preview Strip */}
            <section className="py-18 bg-[#DCE7F6] border-t border-[#C5D6EE]">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div className="max-w-2xl">
                    <p className="text-xs font-semibold text-[#1A56DB]">
                      Trusted Indian banking &amp; NBFC network
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F44] mt-1.5">
                      Leading Banks &amp; Top NBFCs
                    </h2>
                    <p className="text-sm sm:text-base text-slate-700 mt-2">
                      Click any bank or NBFC to open its dedicated partner page and check loan
                      options.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'partners' })}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#0F2957] hover:bg-[#1A56DB] rounded-xl transition-colors whitespace-nowrap self-start sm:self-auto"
                  >
                    All {LENDING_PARTNERS.length} partners
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {homeFeaturedPartners.map((partner) => (
                    <button
                      key={partner.id}
                      type="button"
                      onClick={() => navigate({ page: 'partner-detail', partnerId: partner.id })}
                      className="group text-left bg-[#F6F9FE] border border-[#C5D6EE] hover:border-[#1A56DB] rounded-2xl p-4 flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-10 h-10 rounded-xl font-display text-xs font-extrabold flex items-center justify-center shrink-0 ${partner.accentBg} ${partner.accentText}`}
                        >
                          {partner.code}
                        </span>
                        <div className="min-w-0">
                          <h3 className="font-display text-sm font-bold text-[#0B1F44] truncate group-hover:text-[#1A56DB]">
                            {partner.name}
                          </h3>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                            {partner.type === 'bank' ? (
                              <Landmark className="w-3 h-3 text-[#1A56DB] shrink-0" />
                            ) : (
                              <Building2 className="w-3 h-3 text-[#B45309] shrink-0" />
                            )}
                            <span className="truncate">{partner.categoryLabel}</span>
                          </p>
                        </div>
                      </div>
                      <span className="mt-3 pt-2.5 border-t border-[#DCE7F6] inline-flex items-center justify-between text-xs font-semibold text-[#1A56DB] group-hover:text-[#0B1F44]">
                        <span>Open partner page</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* Why choose PrimeWings Finance */}
            <section className="py-18 bg-[#102A54] text-white border-t border-white/10">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div className="max-w-2xl">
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
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'how' })}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FBBF24] hover:text-white transition-colors whitespace-nowrap self-start sm:self-auto"
                  >
                    See how it works
                    <ArrowRight className="w-4 h-4" />
                  </button>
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
                        <p className="text-sm text-blue-100/85 mt-2 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================= ALL LOANS PAGE ================= */}
        {route.page === 'loans' && (
          <>
            <section className="bg-gradient-to-br from-[#0B1F44] via-[#12326B] to-[#1A4694] text-white py-12 sm:py-14">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <nav
                  aria-label="Breadcrumb"
                  className="flex items-center gap-1.5 text-xs text-blue-200 mb-4"
                >
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'home' })}
                    className="hover:text-white transition-colors"
                  >
                    Home
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-300/70" />
                  <span className="text-[#FBBF24] font-medium">All Loan Services</span>
                </nav>
                <h1
                  className="font-display font-extrabold tracking-tight text-white"
                  style={{ fontSize: 'clamp(1.95rem, 3.6vw, 2.85rem)' }}
                >
                  Complete Indian Loan Catalog
                </h1>
                <p className="text-sm sm:text-base text-blue-100/90 mt-2.5 max-w-2xl leading-relaxed">
                  Browse all {LOAN_PRODUCTS.length} loan categories. Click any service to open its
                  dedicated page with a custom EMI estimator, document checklist, and partner banks.
                </p>
              </div>
            </section>

            <section className="py-14 bg-[#E8F0FA]">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                {/* Interactive Category Filter Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F6F9FE] border border-[#C5D6EE] rounded-xl self-start mb-10 inline-flex">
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

                {/* Complete 16-Loan Products Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {visibleProducts.map((product) => (
                    <div
                      key={product.id}
                      className="group bg-[#F6F9FE] border border-[#C5D6EE] hover:border-[#1A56DB] rounded-2xl p-6 flex flex-col justify-between transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:shadow-[#0B1F44]/8"
                    >
                      <button
                        type="button"
                        onClick={() => navigate({ page: 'loan-detail', loanId: product.id })}
                        className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB] rounded-lg"
                      >
                        <div className="flex items-center justify-between gap-3 mb-4">
                          <div className="w-10 h-10 rounded-xl bg-[#E2ECFB] border border-[#C8D9F0] flex items-center justify-center">
                            <LoanProductIcon iconKey={product.iconKey} />
                          </div>
                          <span className="text-xs font-mono tabular-nums font-semibold text-[#1A56DB]">
                            {product.indicativeRate}
                          </span>
                        </div>

                        <h2 className="font-display text-base font-bold text-[#0B1F44] group-hover:text-[#1A56DB] transition-colors">
                          {product.name}
                        </h2>
                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                          {product.description}
                        </p>
                      </button>

                      <div className="mt-5 pt-4 border-t border-[#DCE7F6]">
                        <p className="text-xs text-slate-500">
                          {product.highlight} · {product.tenureRange}
                        </p>
                        <div className="mt-3 flex items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => navigate({ page: 'loan-detail', loanId: product.id })}
                            className="text-xs font-semibold text-slate-700 hover:text-[#0B1F44] transition-colors whitespace-nowrap"
                          >
                            View details
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              openApplyPage({
                                loanType: product.name,
                                amount: product.defaultAmount,
                              })
                            }
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A56DB] hover:text-[#0B1F44] transition-colors whitespace-nowrap"
                          >
                            Apply
                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================= INDIVIDUAL LOAN DETAIL PAGE ================= */}
        {route.page === 'loan-detail' && activeLoanProduct && (
          <LoanDetailPage
            product={activeLoanProduct}
            onGoHome={() => navigate({ page: 'home' })}
            onBackToLoans={() => navigate({ page: 'loans' })}
            onOpenLoan={(loanId) => navigate({ page: 'loan-detail', loanId })}
            onOpenPartner={(partnerId) => navigate({ page: 'partner-detail', partnerId })}
            onApply={(loanType, amount, partnerName) =>
              openApplyPage({
                loanType,
                amount: amount ?? null,
                partnerName: partnerName ?? null,
                requestType: 'loan_application',
              })
            }
          />
        )}

        {/* ================= PARTNERS DIRECTORY PAGE ================= */}
        {route.page === 'partners' && (
          <>
            <section className="bg-gradient-to-br from-[#0B1F44] via-[#12326B] to-[#1A4694] text-white py-12 sm:py-14">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <nav
                  aria-label="Breadcrumb"
                  className="flex items-center gap-1.5 text-xs text-blue-200 mb-4"
                >
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'home' })}
                    className="hover:text-white transition-colors"
                  >
                    Home
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-300/70" />
                  <span className="text-[#FBBF24] font-medium">Bank &amp; NBFC Partners</span>
                </nav>
                <h1
                  className="font-display font-extrabold tracking-tight text-white"
                  style={{ fontSize: 'clamp(1.95rem, 3.6vw, 2.85rem)' }}
                >
                  Bank &amp; NBFC Lending Partners
                </h1>
                <p className="text-sm sm:text-base text-blue-100/90 mt-2.5 max-w-2xl leading-relaxed">
                  Compare rates and eligibility across India’s top private banks, public sector
                  banks and major NBFCs. Open any lender to view covered products.
                </p>
              </div>
            </section>

            <LendingPartners
              standalonePage
              onOpenPartner={(partnerId) => navigate({ page: 'partner-detail', partnerId })}
              onSelectPartner={(partnerName) =>
                openApplyPage({
                  partnerName,
                  requestType: 'loan_application',
                })
              }
            />
          </>
        )}

        {/* ================= INDIVIDUAL PARTNER DETAIL PAGE ================= */}
        {route.page === 'partner-detail' && activePartner && (
          <PartnerDetailPage
            partner={activePartner}
            onGoHome={() => navigate({ page: 'home' })}
            onBackToPartners={() => navigate({ page: 'partners' })}
            onOpenLoan={(loanId) => navigate({ page: 'loan-detail', loanId })}
            onOpenPartner={(partnerId) => navigate({ page: 'partner-detail', partnerId })}
            onApplyWithPartner={(partnerName, loanType, amount) =>
              openApplyPage({
                partnerName,
                loanType,
                amount: amount ?? null,
                requestType: 'loan_application',
              })
            }
          />
        )}

        {/* ================= HOW IT WORKS & DOCUMENTS PAGE ================= */}
        {route.page === 'how' && (
          <>
            <section className="bg-gradient-to-br from-[#0B1F44] via-[#12326B] to-[#1A4694] text-white py-12 sm:py-14">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <nav
                  aria-label="Breadcrumb"
                  className="flex items-center gap-1.5 text-xs text-blue-200 mb-4"
                >
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'home' })}
                    className="hover:text-white transition-colors"
                  >
                    Home
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-300/70" />
                  <span className="text-[#FBBF24] font-medium">How It Works &amp; Documents</span>
                </nav>
                <h1
                  className="font-display font-extrabold tracking-tight text-white"
                  style={{ fontSize: 'clamp(1.95rem, 3.6vw, 2.85rem)' }}
                >
                  Get funded in 4 easy steps
                </h1>
                <p className="text-sm sm:text-base text-blue-100/90 mt-2.5 max-w-2xl leading-relaxed">
                  A clear, transparent process with minimal paperwork for salaried employees and
                  self-employed Indian applicants.
                </p>
              </div>
            </section>

            {/* 4 Easy Steps */}
            <section className="py-16 bg-[#0F2957] text-white border-t border-white/10">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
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
                      <h2 className="font-display text-base font-bold text-white mt-4">
                        {step.title}
                      </h2>
                      <p className="text-sm text-blue-100/85 mt-2 leading-relaxed">{step.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Documents & Eligibility */}
            <section className="py-16 bg-[#E8F0FA]">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <div className="max-w-2xl mb-10">
                  <p className="text-xs font-semibold text-[#1A56DB]">Quick checklist</p>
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
          </>
        )}

        {/* ================= TOOLS PAGE ================= */}
        {route.page === 'tools' && (
          <>
            <section className="bg-gradient-to-br from-[#0B1F44] via-[#12326B] to-[#1A4694] text-white py-12 sm:py-14">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <nav
                  aria-label="Breadcrumb"
                  className="flex items-center gap-1.5 text-xs text-blue-200 mb-4"
                >
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'home' })}
                    className="hover:text-white transition-colors"
                  >
                    Home
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-300/70" />
                  <span className="text-[#FBBF24] font-medium">EMI &amp; Eligibility Tools</span>
                </nav>
                <h1
                  className="font-display font-extrabold tracking-tight text-white"
                  style={{ fontSize: 'clamp(1.95rem, 3.6vw, 2.85rem)' }}
                >
                  Loan Calculators &amp; Planning Tools
                </h1>
                <p className="text-sm sm:text-base text-blue-100/90 mt-2.5 max-w-2xl leading-relaxed">
                  Calculate your monthly EMI, estimate your maximum eligible loan amount, and
                  compare two offers side by side with zero CIBIL impact.
                </p>
              </div>
            </section>

            {/* Quick EMI Calculator Section */}
            <section className="py-14 bg-[#E8F0FA]">
              <div className="max-w-4xl mx-auto px-5 sm:px-8">
                <QuickEmiCalculator onApplyWithEstimate={handleApplyWithEstimate} />
              </div>
            </section>

            {/* Eligibility Checker & Loan Comparison */}
            <PlanningTools onUseEligibleAmount={(amt) => handleApplyWithEstimate(amt)} />
          </>
        )}

        {/* ================= FAQ & SUPPORT PAGE ================= */}
        {route.page === 'faq' && (
          <>
            <section className="bg-gradient-to-br from-[#0B1F44] via-[#12326B] to-[#1A4694] text-white py-12 sm:py-14">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <nav
                  aria-label="Breadcrumb"
                  className="flex items-center gap-1.5 text-xs text-blue-200 mb-4"
                >
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'home' })}
                    className="hover:text-white transition-colors"
                  >
                    Home
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-300/70" />
                  <span className="text-[#FBBF24] font-medium">FAQ &amp; Support</span>
                </nav>
                <h1
                  className="font-display font-extrabold tracking-tight text-white"
                  style={{ fontSize: 'clamp(1.95rem, 3.6vw, 2.85rem)' }}
                >
                  Frequently Asked Questions
                </h1>
                <p className="text-sm sm:text-base text-blue-100/90 mt-2.5 max-w-2xl leading-relaxed">
                  Straightforward answers on approval timelines, CIBIL score safety, fees, and how
                  to reach our Noida Sector 2 support desk.
                </p>
              </div>
            </section>

            <section className="py-16 bg-[#E8F0FA]">
              <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-8 bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl px-6 divide-y divide-[#DCE7F6]">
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

                {/* Direct Support Sidebar */}
                <div className="lg:col-span-4 bg-[#0B1F44] text-white rounded-2xl p-6 sm:p-7 space-y-5">
                  <div>
                    <p className="text-xs font-semibold text-[#FBBF24]">Still have a question?</p>
                    <h2 className="font-display text-xl font-bold mt-1">
                      Talk to PrimeWings Support
                    </h2>
                    <p className="text-sm text-blue-100/85 mt-2 leading-relaxed">
                      Send us a general enquiry and our loan advisor will reply during office hours.
                    </p>
                  </div>

                  <div className="space-y-3 text-sm text-blue-100 pt-4 border-t border-white/15">
                    <p className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#FBBF24] shrink-0 mt-0.5" />
                      <span>B Block, Sector 2, Noida, Uttar Pradesh 201301, India</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Clock className="w-4 h-4 text-[#FBBF24] shrink-0" />
                      <span>09:00 am – 05:00 pm (Mon – Sat)</span>
                    </p>
                    <p className="flex items-center gap-2.5">
                      <Mail className="w-4 h-4 text-[#FBBF24] shrink-0" />
                      <a
                        href="mailto:admin@primewingsfinance.com"
                        className="hover:text-[#FBBF24] transition-colors"
                      >
                        admin@primewingsfinance.com
                      </a>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      openApplyPage({
                        loanType: 'General',
                        amount: null,
                        partnerName: null,
                        requestType: 'general_query',
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#0B1F44] bg-[#F59E0B] hover:bg-[#fbbf24] rounded-xl transition-colors"
                  >
                    Ask a question
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {/* ================= APPLY / ENQUIRY PAGE ================= */}
        {route.page === 'apply' && (
          <>
            <section className="bg-gradient-to-br from-[#0B1F44] via-[#12326B] to-[#1A4694] text-white py-10 sm:py-12">
              <div className="max-w-6xl mx-auto px-5 sm:px-8">
                <nav
                  aria-label="Breadcrumb"
                  className="flex items-center gap-1.5 text-xs text-blue-200 mb-4"
                >
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'home' })}
                    className="hover:text-white transition-colors"
                  >
                    Home
                  </button>
                  <ChevronRight className="w-3.5 h-3.5 text-blue-300/70" />
                  <span className="text-[#FBBF24] font-medium">Apply Online</span>
                </nav>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <h1
                      className="font-display font-extrabold tracking-tight text-white"
                      style={{ fontSize: 'clamp(1.85rem, 3.4vw, 2.65rem)' }}
                    >
                      Online Loan Application &amp; Enquiry
                    </h1>
                    <p className="text-sm sm:text-base text-blue-100/90 mt-2 max-w-2xl">
                      Submit your requirement once — our team compares partner offers and calls you
                      back with transparent terms.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'loans' })}
                      className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/18 border border-white/20 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Browse all loans
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'tools' })}
                      className="px-4 py-2 text-xs font-semibold text-white bg-white/10 hover:bg-white/18 border border-white/20 rounded-lg transition-colors whitespace-nowrap"
                    >
                      EMI calculator
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <EnquiryForm
              preselectedLoanType={selectedLoanType}
              preselectedAmount={selectedAmount}
              preselectedPartner={selectedPartner}
              preselectedRequestType={selectedRequestType}
            />
          </>
        )}

        {/* Shared Bottom CTA Band (shown on every page except Apply) */}
        {route.page !== 'apply' && (
          <section className="py-14 bg-gradient-to-r from-[#0F2957] via-[#143775] to-[#1A4694] text-white">
            <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                  Ready to take off?
                </h2>
                <p className="text-sm sm:text-base text-blue-100 mt-2">
                  Start your application today and let us help you reach your goal.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openApplyPage({ requestType: 'loan_application' })}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#0B1F44] bg-[#F59E0B] hover:bg-[#fbbf24] rounded-xl transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
              >
                Apply now
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        )}
      </main>

      {/* Quiet Institutional Footer */}
      <footer id="contact" className="bg-[#081733] text-slate-300 pt-14 pb-10">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="lg:col-span-4 space-y-3">
              <button
                type="button"
                onClick={() => navigate({ page: 'home' })}
                className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded"
              >
                <BrandMark light size="lg" />
              </button>
              <p className="text-sm text-blue-200/80 leading-relaxed max-w-xs">
                Simple, transparent loans for individuals and businesses across India.
              </p>
            </div>

            <div className="lg:col-span-2">
              <h4 className="font-display text-sm font-semibold text-white mb-4">Loans</h4>
              <ul className="space-y-2.5 text-sm text-blue-200/75">
                {(
                  [
                    { label: 'Personal Loan', loanId: 'personal' },
                    { label: 'Home Loan', loanId: 'home' },
                    { label: 'Business Loan', loanId: 'business' },
                    { label: 'Vehicle Loan', loanId: 'vehicle' },
                    { label: 'Gold Loan', loanId: 'gold' },
                  ] as const
                ).map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => navigate({ page: 'loan-detail', loanId: item.loanId })}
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
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'partners' })}
                    className="hover:text-white transition-colors"
                  >
                    Bank &amp; NBFC Partners
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'how' })}
                    className="hover:text-white transition-colors"
                  >
                    How it works
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'tools' })}
                    className="hover:text-white transition-colors"
                  >
                    Tools
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'faq' })}
                    className="hover:text-white transition-colors"
                  >
                    FAQ
                  </button>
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

      {/* Compact Enquire Now Floating Action (hidden on Apply page) */}
      {route.page !== 'apply' && (
        <button
          type="button"
          onClick={() => openApplyPage({ requestType: 'loan_application' })}
          className="fixed bottom-5 right-5 z-20 inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B1F44] bg-[#F59E0B] hover:bg-[#fbbf24] shadow-lg shadow-[#061229]/30 rounded-xl transition-colors whitespace-nowrap"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Enquire now
        </button>
      )}
    </div>
  );
}
