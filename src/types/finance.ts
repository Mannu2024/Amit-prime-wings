import type { Timestamp } from 'firebase/firestore';

export type RequestType = 'loan_application' | 'general_query';

export type LoanType =
  | 'Personal Loan'
  | 'Home Loan'
  | 'Business Loan'
  | 'Vehicle Loan'
  | 'Education Loan'
  | 'Loan Against Property'
  | 'Balance Transfer'
  | 'Gold Loan'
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

export type LoanCategory = 'personal' | 'property' | 'business';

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
    | 'home'
    | 'briefcase'
    | 'car'
    | 'graduation'
    | 'landmark'
    | 'repeat'
    | 'award';
}

export const LOAN_PRODUCTS: LoanProduct[] = [
  {
    id: 'personal',
    name: 'Personal Loan',
    shortLabel: 'Personal',
    category: 'personal',
    description:
      'Weddings, travel, medical bills or any urgent expense with flexible repayment.',
    highlight: 'No collateral required',
    indicativeRate: 'From 10.5% p.a.',
    tenureRange: '12–60 months',
    defaultAmount: 300000,
    iconKey: 'user',
  },
  {
    id: 'home',
    name: 'Home Loan',
    shortLabel: 'Home',
    category: 'property',
    description:
      'Buy, build or renovate your home with long tenures and manageable EMIs.',
    highlight: 'Long tenures up to 30 yrs',
    indicativeRate: 'From 8.5% p.a.',
    tenureRange: 'Up to 30 years',
    defaultAmount: 3500000,
    iconKey: 'home',
  },
  {
    id: 'business',
    name: 'Business Loan',
    shortLabel: 'Business',
    category: 'business',
    description:
      'Working capital and expansion funding for shops, startups and growing firms.',
    highlight: 'Tailored to cash flow',
    indicativeRate: 'From 11.25% p.a.',
    tenureRange: '12–60 months',
    defaultAmount: 1000000,
    iconKey: 'briefcase',
  },
  {
    id: 'vehicle',
    name: 'Vehicle Loan',
    shortLabel: 'Vehicle',
    category: 'personal',
    description:
      'Drive home a new or used car or two-wheeler with quick approvals.',
    highlight: 'New & pre-owned vehicles',
    indicativeRate: 'From 9.0% p.a.',
    tenureRange: '12–84 months',
    defaultAmount: 700000,
    iconKey: 'car',
  },
  {
    id: 'education',
    name: 'Education Loan',
    shortLabel: 'Education',
    category: 'personal',
    description:
      'Support your studies in India or abroad with student-friendly repayment.',
    highlight: 'India & global universities',
    indicativeRate: 'From 9.5% p.a.',
    tenureRange: 'Up to 15 years',
    defaultAmount: 1200000,
    iconKey: 'graduation',
  },
  {
    id: 'lap',
    name: 'Loan Against Property',
    shortLabel: 'Property',
    category: 'property',
    description: 'Unlock your property’s value for higher amounts.',
    highlight: 'Higher sanction limits',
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
      'Move your existing loan to a better rate and lower your monthly burden.',
    highlight: 'Lower your existing EMI',
    indicativeRate: 'Rate review',
    tenureRange: 'Flexible tenure',
    defaultAmount: 1500000,
    iconKey: 'repeat',
  },
  {
    id: 'gold',
    name: 'Gold Loan',
    shortLabel: 'Gold',
    category: 'business',
    description:
      'Instant funds against your gold with safe storage and easy release.',
    highlight: 'Fast disbursal & safe custody',
    indicativeRate: 'From 9.0% p.a.',
    tenureRange: '3–36 months',
    defaultAmount: 200000,
    iconKey: 'award',
  },
];

export const ALL_LOAN_TYPES: LoanType[] = [
  'Personal Loan',
  'Home Loan',
  'Business Loan',
  'Vehicle Loan',
  'Education Loan',
  'Loan Against Property',
  'Balance Transfer',
  'Gold Loan',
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

  // Standard 50% FOIR (Fixed Obligation to Income Ratio)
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
