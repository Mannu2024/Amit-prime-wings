import type { Timestamp } from 'firebase/firestore';

export type RequestType = 'loan_application' | 'general_query';

export type LoanType =
  | 'Personal Loan'
  | 'Professional Loan'
  | 'Education Loan'
  | 'Debt Consolidation / Overdraft'
  | 'Home Loan'
  | 'Loan Against Property'
  | 'Balance Transfer'
  | 'Home Top-Up & Renovation'
  | 'Vehicle Loan'
  | 'Used Car Loan'
  | 'Commercial Vehicle Loan'
  | 'Business Loan'
  | 'MSME / Working Capital'
  | 'Machinery & Equipment Loan'
  | 'Gold Loan'
  | 'Loan Against Securities'
  | 'General';

export type EnquiryStatus = 'new' | 'in_review' | 'contacted' | 'approved' | 'closed';

export interface EnquiryRecord {
  id: string;
  requestType: RequestType;
  loanType: LoanType;
  fullName: string;
  mobile: string;
  email: string;
  city: string;
  amountNeeded: number;
  message: string;
  consentAccepted: boolean;
  status: EnquiryStatus;
  adminNotes: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName: string;
  role: 'admin';
  addedBy: string;
  createdAt: Timestamp | null;
}

// Verbatim constraints synchronized with firebase-blueprint.json & firestore.rules
export const VALIDATION_CONSTRAINTS = {
  fullName: { minLength: 2, maxLength: 100 },
  mobile: { minLength: 10, maxLength: 15, pattern: /^[0-9+\-\s]{10,15}$/ },
  email: { minLength: 5, maxLength: 120, pattern: /^[^@\s]+@[^@\s]+\.[^@\s]+$/ },
  city: { minLength: 2, maxLength: 80 },
  amountNeeded: { min: 0, max: 500000000 },
  message: { maxLength: 1000 },
  adminNotes: { maxLength: 2000 },
  docIdPattern: /^[a-zA-Z0-9_-]{1,128}$/,
} as const;

export type LoanCategory = 'personal' | 'property' | 'vehicle' | 'business' | 'secured';

export interface LoanProduct {
  id: string;
  name: Exclude<LoanType, 'General'>;
  shortLabel: string;
  category: LoanCategory;
  description: string;
  highlight: string;
  indicativeRate: string;
  tenureRange: string;
  defaultAmount: number;
  iconKey:
    | 'user'
    | 'stethoscope'
    | 'graduation'
    | 'layers'
    | 'home'
    | 'landmark'
    | 'repeat'
    | 'hammer'
    | 'car'
    | 'key'
    | 'truck'
    | 'briefcase'
    | 'building'
    | 'factory'
    | 'award'
    | 'trending';
}

export const LOAN_CATEGORY_TABS: { value: 'all' | LoanCategory; label: string }[] = [
  { value: 'all', label: 'All 16 Loans' },
  { value: 'personal', label: 'Personal & Education' },
  { value: 'property', label: 'Home & Property' },
  { value: 'vehicle', label: 'Vehicle & Fleet' },
  { value: 'business', label: 'Business & MSME' },
  { value: 'secured', label: 'Gold & Securities' },
];

export const LOAN_PRODUCTS: LoanProduct[] = [
  // Personal & Education
  {
    id: 'personal',
    name: 'Personal Loan',
    shortLabel: 'Personal',
    category: 'personal',
    description:
      'Weddings, travel, medical bills or any urgent family expense with flexible repayment.',
    highlight: 'No collateral needed',
    indicativeRate: 'From 10.5% p.a.',
    tenureRange: '12–60 months',
    defaultAmount: 500000,
    iconKey: 'user',
  },
  {
    id: 'professional',
    name: 'Professional Loan',
    shortLabel: 'Professional',
    category: 'personal',
    description:
      'Dedicated funding for Doctors, CAs, CS and Architects for clinics, offices or growth.',
    highlight: 'Higher eligibility limits',
    indicativeRate: 'From 10.25% p.a.',
    tenureRange: '12–72 months',
    defaultAmount: 1500000,
    iconKey: 'stethoscope',
  },
  {
    id: 'education',
    name: 'Education Loan',
    shortLabel: 'Education',
    category: 'personal',
    description:
      'Support higher studies in India or abroad with moratorium and student-friendly EMIs.',
    highlight: 'India & global campuses',
    indicativeRate: 'From 9.5% p.a.',
    tenureRange: 'Up to 15 years',
    defaultAmount: 1200000,
    iconKey: 'graduation',
  },
  {
    id: 'overdraft',
    name: 'Debt Consolidation / Overdraft',
    shortLabel: 'Overdraft',
    category: 'personal',
    description:
      'Combine high-cost EMIs into one payment or access a flexible credit line when needed.',
    highlight: 'Pay interest on usage',
    indicativeRate: 'From 10.75% p.a.',
    tenureRange: 'Flexible line',
    defaultAmount: 600000,
    iconKey: 'layers',
  },

  // Home & Property
  {
    id: 'home',
    name: 'Home Loan',
    shortLabel: 'Home',
    category: 'property',
    description:
      'Buy, build or renovate your home with long tenures and manageable monthly EMIs.',
    highlight: 'Up to 30-year tenure',
    indicativeRate: 'From 8.5% p.a.',
    tenureRange: 'Up to 30 years',
    defaultAmount: 3500000,
    iconKey: 'home',
  },
  {
    id: 'lap',
    name: 'Loan Against Property',
    shortLabel: 'Property',
    category: 'property',
    description:
      'Unlock residential or commercial property value for business or personal milestones.',
    highlight: 'High sanction value',
    indicativeRate: 'From 9.25% p.a.',
    tenureRange: 'Up to 15 years',
    defaultAmount: 2500000,
    iconKey: 'landmark',
  },
  {
    id: 'balance-transfer',
    name: 'Balance Transfer',
    shortLabel: 'Transfer',
    category: 'property',
    description:
      'Shift your existing home, LAP or personal loan to a better interest rate and save EMI.',
    highlight: 'Reduce existing EMI',
    indicativeRate: 'Rate review',
    tenureRange: 'Flexible tenure',
    defaultAmount: 2000000,
    iconKey: 'repeat',
  },
  {
    id: 'home-topup',
    name: 'Home Top-Up & Renovation',
    shortLabel: 'Top-Up',
    category: 'property',
    description:
      'Extra funding over your current home loan for interiors, furnishing or extensions.',
    highlight: 'Minimal extra paperwork',
    indicativeRate: 'From 8.75% p.a.',
    tenureRange: 'Up to 20 years',
    defaultAmount: 1000000,
    iconKey: 'hammer',
  },

  // Vehicles & Fleet
  {
    id: 'vehicle',
    name: 'Vehicle Loan',
    shortLabel: 'Vehicle',
    category: 'vehicle',
    description:
      'Drive home a brand-new car or two-wheeler with fast sanction and high on-road funding.',
    highlight: 'New cars & 2-wheelers',
    indicativeRate: 'From 9.0% p.a.',
    tenureRange: '12–84 months',
    defaultAmount: 800000,
    iconKey: 'car',
  },
  {
    id: 'used-car',
    name: 'Used Car Loan',
    shortLabel: 'Used Car',
    category: 'vehicle',
    description:
      'Easy financing for certified pre-owned cars with quick valuation and RC transfer aid.',
    highlight: 'Pre-owned car funding',
    indicativeRate: 'From 11.0% p.a.',
    tenureRange: '12–60 months',
    defaultAmount: 500000,
    iconKey: 'key',
  },
  {
    id: 'commercial-vehicle',
    name: 'Commercial Vehicle Loan',
    shortLabel: 'Commercial',
    category: 'vehicle',
    description:
      'Finance trucks, buses, tempos and logistics fleets for individual owners and operators.',
    highlight: 'New & used fleet',
    indicativeRate: 'From 10.5% p.a.',
    tenureRange: '12–60 months',
    defaultAmount: 1500000,
    iconKey: 'truck',
  },

  // Business & MSME
  {
    id: 'business',
    name: 'Business Loan',
    shortLabel: 'Business',
    category: 'business',
    description:
      'Unsecured growth capital for shops, traders, startups and established Indian firms.',
    highlight: 'Quick GST / ITR review',
    indicativeRate: 'From 11.25% p.a.',
    tenureRange: '12–60 months',
    defaultAmount: 1000000,
    iconKey: 'briefcase',
  },
  {
    id: 'msme-wc',
    name: 'MSME / Working Capital',
    shortLabel: 'MSME',
    category: 'business',
    description:
      'Cash credit, OD limits and invoice funding to manage inventory and day-to-day operations.',
    highlight: 'Revolving credit limit',
    indicativeRate: 'From 10.5% p.a.',
    tenureRange: '12–60 months',
    defaultAmount: 2500000,
    iconKey: 'building',
  },
  {
    id: 'machinery',
    name: 'Machinery & Equipment Loan',
    shortLabel: 'Machinery',
    category: 'business',
    description:
      'Upgrade factory machinery, medical instruments or industrial equipment without cash strain.',
    highlight: 'Asset-backed funding',
    indicativeRate: 'From 10.75% p.a.',
    tenureRange: '12–72 months',
    defaultAmount: 2000000,
    iconKey: 'factory',
  },

  // Gold & Securities
  {
    id: 'gold',
    name: 'Gold Loan',
    shortLabel: 'Gold',
    category: 'secured',
    description:
      'Instant funds against your gold jewellery with insured vault storage and easy release.',
    highlight: 'Same-day disbursal',
    indicativeRate: 'From 9.0% p.a.',
    tenureRange: '3–36 months',
    defaultAmount: 200000,
    iconKey: 'award',
  },
  {
    id: 'las',
    name: 'Loan Against Securities',
    shortLabel: 'Securities',
    category: 'secured',
    description:
      'Raise liquidity against mutual funds, shares or FDs while keeping your investments growing.',
    highlight: 'No need to redeem units',
    indicativeRate: 'From 9.5% p.a.',
    tenureRange: 'Overdraft facility',
    defaultAmount: 500000,
    iconKey: 'trending',
  },
];

export type PartnerType = 'bank' | 'nbfc';

export interface LendingPartner {
  id: string;
  name: string;
  code: string;
  type: PartnerType;
  categoryLabel: string;
  products: string;
  accentBg: string;
  accentText: string;
}

export const LENDING_PARTNERS: LendingPartner[] = [
  // Leading Indian Banks
  {
    id: 'hdfc',
    name: 'HDFC Bank',
    code: 'HB',
    type: 'bank',
    categoryLabel: 'Private Sector Bank',
    products: 'Personal · Home · Car · Business · LAP',
    accentBg: 'bg-[#0F2957]',
    accentText: 'text-white',
  },
  {
    id: 'icici',
    name: 'ICICI Bank',
    code: 'IC',
    type: 'bank',
    categoryLabel: 'Private Sector Bank',
    products: 'Home · Personal · Auto · Overdraft',
    accentBg: 'bg-[#9A3412]',
    accentText: 'text-white',
  },
  {
    id: 'sbi',
    name: 'State Bank of India',
    code: 'SBI',
    type: 'bank',
    categoryLabel: 'Public Sector Bank',
    products: 'Home · Education · Car · Gold Loan',
    accentBg: 'bg-[#1D4ED8]',
    accentText: 'text-white',
  },
  {
    id: 'axis',
    name: 'Axis Bank',
    code: 'AX',
    type: 'bank',
    categoryLabel: 'Private Sector Bank',
    products: 'Personal · Home · Balance Transfer · MSME',
    accentBg: 'bg-[#881337]',
    accentText: 'text-white',
  },
  {
    id: 'kotak',
    name: 'Kotak Mahindra Bank',
    code: 'KM',
    type: 'bank',
    categoryLabel: 'Private Sector Bank',
    products: 'Business · Home · LAP · Personal',
    accentBg: 'bg-[#B91C1C]',
    accentText: 'text-white',
  },
  {
    id: 'idfc',
    name: 'IDFC FIRST Bank',
    code: 'ID',
    type: 'bank',
    categoryLabel: 'Private Sector Bank',
    products: 'Personal · Professional · Business · Home',
    accentBg: 'bg-[#7F1D1D]',
    accentText: 'text-white',
  },
  {
    id: 'indusind',
    name: 'IndusInd Bank',
    code: 'IN',
    type: 'bank',
    categoryLabel: 'Private Sector Bank',
    products: 'Vehicle · Commercial Fleet · Personal',
    accentBg: 'bg-[#7C2D12]',
    accentText: 'text-white',
  },
  {
    id: 'bob',
    name: 'Bank of Baroda',
    code: 'BoB',
    type: 'bank',
    categoryLabel: 'Public Sector Bank',
    products: 'Home · Education · MSME · Vehicle',
    accentBg: 'bg-[#C2410C]',
    accentText: 'text-white',
  },

  // Top Indian NBFCs & HFCs
  {
    id: 'bajaj',
    name: 'Bajaj Finserv',
    code: 'BF',
    type: 'nbfc',
    categoryLabel: 'Leading NBFC',
    products: 'Personal · Professional · Business · LAP',
    accentBg: 'bg-[#0369A1]',
    accentText: 'text-white',
  },
  {
    id: 'tata-capital',
    name: 'Tata Capital',
    code: 'TC',
    type: 'nbfc',
    categoryLabel: 'Leading NBFC',
    products: 'Home · Personal · Used Car · Business',
    accentBg: 'bg-[#1E3A8A]',
    accentText: 'text-white',
  },
  {
    id: 'aditya-birla',
    name: 'Aditya Birla Finance',
    code: 'AB',
    type: 'nbfc',
    categoryLabel: 'Leading NBFC',
    products: 'Business · Personal · LAP · Securities',
    accentBg: 'bg-[#991B1B]',
    accentText: 'text-white',
  },
  {
    id: 'lt-finance',
    name: 'L&T Finance',
    code: 'LT',
    type: 'nbfc',
    categoryLabel: 'Leading NBFC',
    products: 'Home · SME Business · Two-Wheeler',
    accentBg: 'bg-[#1E293B]',
    accentText: 'text-[#FBBF24]',
  },
  {
    id: 'piramal',
    name: 'Piramal Finance',
    code: 'PF',
    type: 'nbfc',
    categoryLabel: 'NBFC & Housing Finance',
    products: 'Home Loan · LAP · MSME · Used Car',
    accentBg: 'bg-[#B45309]',
    accentText: 'text-white',
  },
  {
    id: 'poonawalla',
    name: 'Poonawalla Fincorp',
    code: 'PW',
    type: 'nbfc',
    categoryLabel: 'Leading NBFC',
    products: 'Professional · Business · Pre-Owned Car',
    accentBg: 'bg-[#0F766E]',
    accentText: 'text-white',
  },
  {
    id: 'hero-fincorp',
    name: 'Hero FinCorp',
    code: 'HF',
    type: 'nbfc',
    categoryLabel: 'Leading NBFC',
    products: 'Personal · Two-Wheeler · Machinery · SME',
    accentBg: 'bg-[#334155]',
    accentText: 'text-white',
  },
  {
    id: 'muthoot',
    name: 'Muthoot Finance',
    code: 'MF',
    type: 'nbfc',
    categoryLabel: 'Gold & Secured NBFC',
    products: 'Gold Loan · Home Finance · Vehicle',
    accentBg: 'bg-[#92400E]',
    accentText: 'text-white',
  },
];

export const ALL_LOAN_TYPES: LoanType[] = [
  'Personal Loan',
  'Professional Loan',
  'Education Loan',
  'Debt Consolidation / Overdraft',
  'Home Loan',
  'Loan Against Property',
  'Balance Transfer',
  'Home Top-Up & Renovation',
  'Vehicle Loan',
  'Used Car Loan',
  'Commercial Vehicle Loan',
  'Business Loan',
  'MSME / Working Capital',
  'Machinery & Equipment Loan',
  'Gold Loan',
  'Loan Against Securities',
  'General',
];

export const ENQUIRY_STATUS_OPTIONS: { value: EnquiryStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'in_review', label: 'In review' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'approved', label: 'Approved' },
  { value: 'closed', label: 'Closed' },
];

export const FAQ_ITEMS = [
  {
    question: 'How long does approval take?',
    answer:
      'Timelines vary by loan type and document verification. Our team will share an estimate when they contact you.',
  },
  {
    question: 'Do the tools on this page affect my credit score?',
    answer: 'No. They are only estimates and do not check your credit report.',
  },
  {
    question: 'Can I repay my loan early?',
    answer:
      'Prepayment terms depend on the loan product. Please ask our team before applying.',
  },
  {
    question: 'Are there any processing fees?',
    answer:
      'Charges vary by product and are shared upfront in your loan offer.',
  },
  {
    question: 'Can self-employed applicants apply?',
    answer: 'Yes, with the relevant income and business documents.',
  },
];

export function formatINR(value: number): string {
  if (!Number.isFinite(value)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatINRCompact(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return '₹0';
  if (value >= 10000000) {
    const cr = value / 10000000;
    return `₹${Number.isInteger(cr) ? cr : cr.toFixed(2).replace(/\.?0+$/, '')} Cr`;
  }
  if (value >= 100000) {
    const lakh = value / 100000;
    return `₹${Number.isInteger(lakh) ? lakh : lakh.toFixed(1).replace(/\.0$/, '')} Lakh`;
  }
  if (value >= 1000) {
    const k = value / 1000;
    return `₹${Number.isInteger(k) ? k : k.toFixed(1).replace(/\.0$/, '')}K`;
  }
  return `₹${Math.round(value)}`;
}

export function calculateEMI(
  principal: number,
  annualRatePercent: number,
  tenureMonths: number
): { emi: number; totalPayment: number; totalInterest: number } {
  const P = Math.max(0, principal);
  const n = Math.max(1, Math.round(tenureMonths));
  const r = Math.max(0, annualRatePercent) / 12 / 100;

  if (P === 0) {
    return { emi: 0, totalPayment: 0, totalInterest: 0 };
  }

  if (r === 0) {
    const emi = P / n;
    return { emi, totalPayment: P, totalInterest: 0 };
  }

  const factor = Math.pow(1 + r, n);
  const emi = (P * r * factor) / (factor - 1);
  const totalPayment = emi * n;
  const totalInterest = Math.max(0, totalPayment - P);

  return { emi, totalPayment, totalInterest };
}

export function calculateEligibility(
  monthlyIncome: number,
  existingEmi: number,
  age: number,
  annualRatePercent = 10.5,
  preferredMonths = 60
): {
  eligible: boolean;
  reason: string;
  maxEmiCapacity: number;
  maxLoanAmount: number;
  effectiveTenureMonths: number;
} {
  if (age < 21 || age > 60) {
    return {
      eligible: false,
      reason: 'Basic eligibility requires applicant age between 21 and 60 years.',
      maxEmiCapacity: 0,
      maxLoanAmount: 0,
      effectiveTenureMonths: 0,
    };
  }

  if (monthlyIncome < 15000) {
    return {
      eligible: false,
      reason: 'Minimum steady monthly income of ₹15,000 is typically required.',
      maxEmiCapacity: 0,
      maxLoanAmount: 0,
      effectiveTenureMonths: 0,
    };
  }

  const foirLimit = monthlyIncome * 0.5;
  const maxEmiCapacity = Math.max(0, foirLimit - Math.max(0, existingEmi));

  if (maxEmiCapacity < 1500) {
    return {
      eligible: false,
      reason:
        'Existing monthly EMIs exceed the recommended 50% income repayment ratio.',
      maxEmiCapacity: 0,
      maxLoanAmount: 0,
      effectiveTenureMonths: 0,
    };
  }

  const maxMonthsByAge = Math.max(12, (65 - age) * 12);
  const effectiveTenureMonths = Math.min(preferredMonths, maxMonthsByAge);
  const r = annualRatePercent / 12 / 100;
  const factor = Math.pow(1 + r, effectiveTenureMonths);
  const maxLoanAmount = (maxEmiCapacity * (factor - 1)) / (r * factor);

  return {
    eligible: true,
    reason: 'Based on a 50% repayment capacity estimate (no credit score impact).',
    maxEmiCapacity,
    maxLoanAmount: Math.floor(maxLoanAmount / 1000) * 1000,
    effectiveTenureMonths,
  };
}
