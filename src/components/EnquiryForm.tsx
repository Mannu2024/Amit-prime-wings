import React, { useEffect, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { CheckCircle2, Clock, Mail, MapPin, Send, AlertCircle } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  ALL_LOAN_TYPES,
  formatINRCompact,
  LoanType,
  RequestType,
  VALIDATION_CONSTRAINTS,
} from '../types/finance';
import { BrandMark } from './BrandMark';

interface EnquiryFormProps {
  preselectedLoanType: LoanType;
  preselectedAmount: number | null;
  preselectedPartner?: string | null;
  preselectedRequestType?: RequestType;
}

interface FormErrors {
  fullName?: string;
  mobile?: string;
  email?: string;
  city?: string;
  amountNeeded?: string;
  message?: string;
  consentAccepted?: string;
  general?: string;
}

const QUICK_AMOUNTS = [
  { label: '₹2 Lakh', value: 200000 },
  { label: '₹5 Lakh', value: 500000 },
  { label: '₹10 Lakh', value: 1000000 },
  { label: '₹25 Lakh', value: 2500000 },
];

export function EnquiryForm({
  preselectedLoanType,
  preselectedAmount,
  preselectedPartner,
  preselectedRequestType = 'loan_application',
}: EnquiryFormProps) {
  const [requestType, setRequestType] = useState<RequestType>(preselectedRequestType);
  const [loanType, setLoanType] = useState<LoanType>(preselectedLoanType);
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [amountInput, setAmountInput] = useState<string>(
    preselectedAmount ? String(preselectedAmount) : ''
  );
  const [message, setMessage] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRefId, setSubmittedRefId] = useState<string | null>(null);

  useEffect(() => {
    setRequestType(preselectedRequestType);
  }, [preselectedRequestType]);

  useEffect(() => {
    setLoanType(preselectedLoanType);
    if (preselectedLoanType !== 'General' && preselectedRequestType === 'loan_application') {
      setRequestType('loan_application');
    }
  }, [preselectedLoanType, preselectedRequestType]);

  useEffect(() => {
    if (preselectedAmount !== null && preselectedAmount > 0) {
      setAmountInput(String(preselectedAmount));
      setRequestType('loan_application');
    }
  }, [preselectedAmount]);

  useEffect(() => {
    if (preselectedPartner) {
      setRequestType('loan_application');
      setMessage((prev) => {
        const cleaned = prev.replace(/^Preferred lender: [^\n]+\n?/i, '').trim();
        return cleaned
          ? `Preferred lender: ${preselectedPartner}\n${cleaned}`
          : `Preferred lender: ${preselectedPartner}`;
      });
    }
  }, [preselectedPartner]);

  const normalizeMobile = (raw: string) =>
    raw
      .replace(/[()]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    const trimmedName = fullName.trim();
    const trimmedMobile = normalizeMobile(mobile);
    const trimmedEmail = email.trim();
    const trimmedCity = city.trim();
    const trimmedMessage = message.trim();

    if (
      trimmedName.length < VALIDATION_CONSTRAINTS.fullName.minLength ||
      trimmedName.length > VALIDATION_CONSTRAINTS.fullName.maxLength
    ) {
      next.fullName = 'Enter your full name (2–100 characters).';
    }

    if (
      trimmedMobile.length < VALIDATION_CONSTRAINTS.mobile.minLength ||
      trimmedMobile.length > VALIDATION_CONSTRAINTS.mobile.maxLength ||
      !VALIDATION_CONSTRAINTS.mobile.pattern.test(trimmedMobile)
    ) {
      next.mobile = 'Enter a valid 10-digit Indian mobile number.';
    }

    if (
      trimmedEmail.length < VALIDATION_CONSTRAINTS.email.minLength ||
      trimmedEmail.length > VALIDATION_CONSTRAINTS.email.maxLength ||
      !VALIDATION_CONSTRAINTS.email.pattern.test(trimmedEmail)
    ) {
      next.email = 'Enter a valid email address.';
    }

    if (
      trimmedCity.length < VALIDATION_CONSTRAINTS.city.minLength ||
      trimmedCity.length > VALIDATION_CONSTRAINTS.city.maxLength
    ) {
      next.city = 'Enter your city (e.g. Noida, Delhi, Mumbai).';
    }

    const numericAmount = amountInput.trim() === '' ? 0 : Number(amountInput);
    if (
      !Number.isFinite(numericAmount) ||
      numericAmount < VALIDATION_CONSTRAINTS.amountNeeded.min ||
      numericAmount > VALIDATION_CONSTRAINTS.amountNeeded.max
    ) {
      next.amountNeeded = 'Enter a valid amount between ₹0 and ₹50 Crore.';
    } else if (requestType === 'loan_application' && numericAmount <= 0) {
      next.amountNeeded = 'Enter the loan amount you need.';
    }

    if (trimmedMessage.length > VALIDATION_CONSTRAINTS.message.maxLength) {
      next.message = 'Message must be 1,000 characters or fewer.';
    }

    if (!consentAccepted) {
      next.consentAccepted =
        'Please confirm that you agree to be contacted and accept the terms & privacy policy.';
    }

    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const normalizedAmount =
        amountInput.trim() === '' ? 0 : Math.round(Number(amountInput));
      const payload = {
        requestType,
        loanType: requestType === 'general_query' ? loanType || 'General' : loanType,
        fullName: fullName.trim().slice(0, VALIDATION_CONSTRAINTS.fullName.maxLength),
        mobile: normalizeMobile(mobile).slice(0, VALIDATION_CONSTRAINTS.mobile.maxLength),
        email: email.trim().toLowerCase().slice(0, VALIDATION_CONSTRAINTS.email.maxLength),
        city: city.trim().slice(0, VALIDATION_CONSTRAINTS.city.maxLength),
        amountNeeded: normalizedAmount,
        message: message.trim().slice(0, VALIDATION_CONSTRAINTS.message.maxLength),
        consentAccepted: true,
        status: 'new',
        adminNotes: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'enquiries'), payload);
      setSubmittedRefId(docRef.id);
      setFullName('');
      setMobile('');
      setEmail('');
      setCity('');
      setAmountInput('');
      setMessage('');
      setConsentAccepted(false);
      setErrors({});
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      try {
        handleFirestoreError(error, OperationType.CREATE, 'enquiries');
      } catch {
        if (code === 'permission-denied') {
          setErrors({
            general:
              'Submissions are currently blocked by database permissions. Please publish the Firestore security rules in Firebase Console and try again.',
          });
        } else if (code === 'resource-exhausted') {
          setErrors({
            general:
              'Daily database quota has been reached. Please try again tomorrow or email admin@primewingsfinance.com.',
          });
        } else if (code === 'unavailable') {
          setErrors({
            general:
              'Could not reach the database right now. Please check your internet connection and try again.',
          });
        } else {
          setErrors({
            general:
              'We could not submit your request right now. Please verify your details and try again.',
          });
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const parsedAmount = Number(amountInput);

  return (
    <section id="apply" className="py-20 bg-[#DCE7F6] border-t border-[#C5D6EE]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Royal Navy Trust & Support Panel */}
          <div className="lg:col-span-5 bg-[#0B1F44] text-white rounded-2xl p-7 sm:p-9 flex flex-col justify-between shadow-lg shadow-[#0B1F44]/15">
            <div>
              <div className="mb-5">
                <BrandMark light size="sm" />
              </div>
              <p className="text-xs font-semibold text-[#F59E0B]">
                Free loan consultation
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white mt-2 leading-tight">
                Apply or ask us anything
              </h2>
              <p className="text-sm sm:text-base text-blue-100/90 mt-3 leading-relaxed">
                Send a loan application or a general query. Our loan advisor will call you back
                with clear options tailored to your profile.
              </p>

              <ul className="space-y-3.5 mt-7 text-sm text-blue-50">
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0" />
                  <span>Free consultation &amp; rate comparison</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0" />
                  <span>No obligation to proceed</span>
                </li>
                <li className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-[#F59E0B] shrink-0" />
                  <span>Personalised options for salaried &amp; self-employed</span>
                </li>
              </ul>
            </div>

            <div className="mt-10 pt-6 border-t border-white/15 space-y-3.5 text-sm text-blue-100">
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>
                  <strong className="font-semibold text-white">Office hours:</strong> 09:00 am –
                  05:00 pm (Mon – Sat)
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>B Block, Sector 2, Noida, Uttar Pradesh 201301, India</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p>
                    <a
                      href="mailto:admin@primewingsfinance.com"
                      className="hover:text-[#F59E0B] transition-colors"
                    >
                      admin@primewingsfinance.com
                    </a>
                  </p>
                  <p>
                    <a
                      href="mailto:hr@primewingsfinance.com"
                      className="hover:text-[#F59E0B] transition-colors"
                    >
                      hr@primewingsfinance.com
                    </a>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Clean Application Form */}
          <div className="lg:col-span-7 bg-[#F6F9FE] border border-[#C5D6EE] rounded-2xl p-6 sm:p-8 shadow-sm">
            {submittedRefId ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#0F2957]">
                  Application received!
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  Thank you for choosing PrimeWings Finance Limited. Our team will review your
                  details and contact you during office hours (09:00 am – 05:00 pm).
                </p>
                <p className="text-xs text-slate-500">
                  Reference ID:{' '}
                  <span className="font-mono font-semibold text-[#0F2957]">{submittedRefId}</span>
                </p>
                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => setSubmittedRefId(null)}
                    className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1A56DB] hover:bg-[#1447B8] rounded-lg transition-colors whitespace-nowrap"
                  >
                    Submit another request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {errors.general && (
                  <div className="flex items-start gap-2.5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
                    <span>{errors.general}</span>
                  </div>
                )}

                {/* Request type */}
                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-2">
                    Request type
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F4F7FB] border border-slate-200/80 rounded-xl">
                    <button
                      type="button"
                      onClick={() => {
                        setRequestType('loan_application');
                        if (loanType === 'General') setLoanType('Personal Loan');
                      }}
                      className={`py-2 px-3 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        requestType === 'loan_application'
                          ? 'bg-[#1A56DB] text-white shadow-xs'
                          : 'text-slate-600 hover:text-[#0F2957]'
                      }`}
                    >
                      Loan application
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRequestType('general_query');
                        setLoanType('General');
                      }}
                      className={`py-2 px-3 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        requestType === 'general_query'
                          ? 'bg-[#1A56DB] text-white shadow-xs'
                          : 'text-slate-600 hover:text-[#0F2957]'
                      }`}
                    >
                      General query
                    </button>
                  </div>
                </div>

                {/* Loan type & Amount */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="apply-loan-type"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Loan type
                    </label>
                    <select
                      id="apply-loan-type"
                      value={loanType}
                      onChange={(e) => setLoanType(e.target.value as LoanType)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFD] border border-slate-200 rounded-lg text-[#0F2957] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                    >
                      {ALL_LOAN_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="apply-amount"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Amount needed (₹){' '}
                        {requestType === 'general_query' && (
                          <span className="text-slate-400 font-normal">(optional)</span>
                        )}
                      </label>
                      {Number.isFinite(parsedAmount) && parsedAmount > 0 && (
                        <span className="text-xs font-medium text-[#1A56DB]">
                          {formatINRCompact(parsedAmount)}
                        </span>
                      )}
                    </div>
                    <input
                      id="apply-amount"
                      type="number"
                      min={0}
                      max={VALIDATION_CONSTRAINTS.amountNeeded.max}
                      placeholder="e.g. 500000"
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8FAFD] border border-slate-200 rounded-lg text-[#0F2957] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                    />
                    {errors.amountNeeded && (
                      <p className="text-xs text-red-700 mt-1">{errors.amountNeeded}</p>
                    )}
                  </div>
                </div>

                {/* Quick Lakh Amount Selector for Indian Users */}
                {requestType === 'loan_application' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-500">Quick select:</span>
                    {QUICK_AMOUNTS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setAmountInput(String(item.value))}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                          amountInput === String(item.value)
                            ? 'bg-[#EEF4FF] border-[#1A56DB] text-[#1A56DB]'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:text-[#0F2957]'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Name & Mobile */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="apply-name"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Full name
                    </label>
                    <input
                      id="apply-name"
                      type="text"
                      required
                      maxLength={VALIDATION_CONSTRAINTS.fullName.maxLength}
                      placeholder="e.g. Rajesh Kumar Sharma"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFD] border border-slate-200 rounded-lg text-[#0F2957] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                    />
                    {errors.fullName && (
                      <p className="text-xs text-red-700 mt-1">{errors.fullName}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="apply-mobile"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Mobile number
                    </label>
                    <div className="relative flex">
                      <span className="inline-flex items-center px-3 text-xs font-mono font-semibold text-slate-600 bg-slate-100 border border-r-0 border-slate-200 rounded-l-lg">
                        +91
                      </span>
                      <input
                        id="apply-mobile"
                        type="tel"
                        required
                        maxLength={VALIDATION_CONSTRAINTS.mobile.maxLength}
                        placeholder="98765 43210"
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#F8FAFD] border border-slate-200 rounded-r-lg text-[#0F2957] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                      />
                    </div>
                    {errors.mobile && (
                      <p className="text-xs text-red-700 mt-1">{errors.mobile}</p>
                    )}
                  </div>
                </div>

                {/* Email & City */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="apply-email"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Email
                    </label>
                    <input
                      id="apply-email"
                      type="email"
                      required
                      maxLength={VALIDATION_CONSTRAINTS.email.maxLength}
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFD] border border-slate-200 rounded-lg text-[#0F2957] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-700 mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="apply-city"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      City
                    </label>
                    <input
                      id="apply-city"
                      type="text"
                      required
                      maxLength={VALIDATION_CONSTRAINTS.city.maxLength}
                      placeholder="Noida, Delhi NCR, Mumbai..."
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFD] border border-slate-200 rounded-lg text-[#0F2957] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                    />
                    {errors.city && (
                      <p className="text-xs text-red-700 mt-1">{errors.city}</p>
                    )}
                  </div>
                </div>

                {/* Message */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="apply-message"
                      className="block text-xs font-semibold text-slate-700"
                    >
                      Message
                    </label>
                    <span className="text-xs text-slate-400 font-mono tabular-nums">
                      {message.length}/{VALIDATION_CONSTRAINTS.message.maxLength}
                    </span>
                  </div>
                  <textarea
                    id="apply-message"
                    rows={3}
                    maxLength={VALIDATION_CONSTRAINTS.message.maxLength}
                    placeholder="Tell us if you are salaried or self-employed, preferred tenure, or any question..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFD] border border-slate-200 rounded-lg text-[#0F2957] focus:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB] resize-y"
                  />
                  {errors.message && (
                    <p className="text-xs text-red-700 mt-1">{errors.message}</p>
                  )}
                </div>

                {/* Consent checkbox */}
                <div>
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentAccepted}
                      onChange={(e) => setConsentAccepted(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#1A56DB] focus:ring-[#1A56DB]"
                    />
                    <span className="text-xs text-slate-600 leading-relaxed">
                      I agree to be contacted and accept the terms &amp; privacy policy.
                    </span>
                  </label>
                  {errors.consentAccepted && (
                    <p className="text-xs text-red-700 mt-1">{errors.consentAccepted}</p>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold text-white bg-[#1A56DB] hover:bg-[#1447B8] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#1A56DB]"
                  >
                    <Send className="w-4 h-4" />
                    {submitting
                      ? 'Submitting...'
                      : requestType === 'loan_application'
                      ? 'Submit loan application'
                      : 'Send enquiry'}
                  </button>
                  <p className="text-xs text-slate-500">
                    Your details stay confidential and secure.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
