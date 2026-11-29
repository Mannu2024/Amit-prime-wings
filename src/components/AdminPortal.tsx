import { type FormEvent, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Timestamp,
} from 'firebase/firestore';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Mail,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  auth,
  BOOTSTRAPPED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
  PORTAL_ADMIN_EMAIL,
} from '../firebase';
import {
  ENQUIRY_STATUS_OPTIONS,
  EnquiryRecord,
  EnquiryStatus,
  formatINR,
  RequestType,
  VALIDATION_CONSTRAINTS,
} from '../types/finance';
import { BrandMark } from './BrandMark';

interface AdminPortalProps {
  onBackToWebsite: () => void;
}

function formatTimestamp(ts: Timestamp | null): { date: string; time: string } {
  if (!ts) return { date: 'Just now', time: '' };
  const d = ts.toDate();
  return {
    date: d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    time: d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}

function getStatusColorClasses(status: EnquiryStatus): string {
  switch (status) {
    case 'new':
      return 'text-blue-800 border-blue-200 bg-blue-50';
    case 'in_review':
      return 'text-amber-800 border-amber-200 bg-amber-50';
    case 'contacted':
      return 'text-slate-800 border-slate-300 bg-slate-100';
    case 'approved':
      return 'text-emerald-800 border-emerald-200 bg-emerald-50';
    case 'closed':
      return 'text-slate-500 border-slate-200 bg-slate-50';
  }
}

export function AdminPortal({ onBackToWebsite }: AdminPortalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(true);
  const [dataError, setDataError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | RequestType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | EnquiryStatus>('all');

  // Interactive UI states
  const [selectedEnquiryId, setSelectedEnquiryId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSavedFeedback, setNotesSavedFeedback] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EnquiryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const verifyAdminRole = async (currentUser: User) => {
    const normalizedEmail = currentUser.email?.toLowerCase() ?? '';
    const isAllowedAdminEmail =
      normalizedEmail === PORTAL_ADMIN_EMAIL.toLowerCase() ||
      normalizedEmail === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

    if (isAllowedAdminEmail) {
      setIsAdmin(true);
      return;
    }

    const adminDocRef = doc(db, 'admins', currentUser.uid);
    const snap = await getDoc(adminDocRef);
    setIsAdmin(snap.exists() && snap.data()?.role === 'admin');
  };

  // Track Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthError(null);
      if (!currentUser) {
        setIsAdmin(false);
        setAuthReady(true);
        setEnquiries([]);
        setLoadingEnquiries(false);
        return;
      }

      setCheckingRole(true);
      try {
        await verifyAdminRole(currentUser);
      } catch (error) {
        console.error('Admin verification failed:', error);
        setIsAdmin(false);
      } finally {
        setCheckingRole(false);
        setAuthReady(true);
      }
    });

    return () => unsubscribe();
  }, []);

  // Attach real-time Firestore listener ONLY when auth is ready and user is a verified admin
  useEffect(() => {
    if (!authReady || checkingRole || !user || !isAdmin) {
      return;
    }

    setLoadingEnquiries(true);
    setDataError(null);

    const enquiriesQuery = query(
      collection(db, 'enquiries'),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      enquiriesQuery,
      (snapshot) => {
        const list: EnquiryRecord[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            requestType: (data.requestType as RequestType) || 'loan_application',
            loanType: data.loanType || 'General',
            fullName: data.fullName || '',
            mobile: data.mobile || '',
            email: data.email || '',
            city: data.city || '',
            amountNeeded: typeof data.amountNeeded === 'number' ? data.amountNeeded : 0,
            message: data.message || '',
            consentAccepted: Boolean(data.consentAccepted),
            status: (data.status as EnquiryStatus) || 'new',
            adminNotes: typeof data.adminNotes === 'string' ? data.adminNotes : '',
            createdAt: (data.createdAt as Timestamp | null) || null,
            updatedAt: (data.updatedAt as Timestamp | null) || null,
          };
        });
        setEnquiries(list);
        setLoadingEnquiries(false);
      },
      (error) => {
        setLoadingEnquiries(false);
        setDataError('Unable to load enquiries. Check your admin permissions.');
        try {
          handleFirestoreError(error, OperationType.LIST, 'enquiries');
        } catch {
          // Structured error logged via handleFirestoreError
        }
      }
    );

    return () => unsubscribe();
  }, [authReady, checkingRole, user, isAdmin]);

  const selectedEnquiry = useMemo(
    () => enquiries.find((item) => item.id === selectedEnquiryId) ?? null,
    [enquiries, selectedEnquiryId]
  );

  useEffect(() => {
    if (selectedEnquiry) {
      setNotesDraft(selectedEnquiry.adminNotes);
      setNotesSavedFeedback(false);
    }
  }, [selectedEnquiry]);

  const stats = useMemo(() => {
    let newCount = 0;
    let loanApps = 0;
    let generalQueries = 0;

    for (const item of enquiries) {
      if (item.status === 'new') newCount += 1;
      if (item.requestType === 'loan_application') loanApps += 1;
      if (item.requestType === 'general_query') generalQueries += 1;
    }

    return {
      total: enquiries.length,
      newCount,
      loanApps,
      generalQueries,
    };
  }, [enquiries]);

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (typeFilter !== 'all' && item.requestType !== typeFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.mobile.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.loanType.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [enquiries, searchQuery, typeFilter, statusFilter]);

  const handleEmailSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError(null);

    const normalizedEmail = loginEmail.trim().toLowerCase();
    if (!normalizedEmail) {
      setAuthError('Please enter your administrator email.');
      return;
    }

    if (normalizedEmail !== PORTAL_ADMIN_EMAIL.toLowerCase()) {
      setAuthError('Invalid email or password.');
      return;
    }

    if (!loginPassword) {
      setAuthError('Please enter your administrator password.');
      return;
    }

    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, normalizedEmail, loginPassword);
      setLoginEmail('');
      setLoginPassword('');
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';

      if (code === 'auth/operation-not-allowed') {
        setAuthError(
          'Email/Password sign-in is not yet enabled in Firebase Authentication. Enable it in your Firebase Console.'
        );
      } else if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setAuthError('Invalid email or password.');
      } else if (code === 'auth/too-many-requests') {
        setAuthError('Too many failed sign-in attempts. Please wait a few minutes and try again.');
      } else {
        setAuthError('Could not sign in right now. Please check your credentials and try again.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setSelectedEnquiryId(null);
    setLoginEmail('');
    setLoginPassword('');
    await signOut(auth);
  };

  const handleStatusChange = async (enquiryId: string, nextStatus: EnquiryStatus) => {
    setUpdatingId(enquiryId);
    setDataError(null);
    try {
      await updateDoc(doc(db, 'enquiries', enquiryId), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      setDataError('Failed to update enquiry status.');
      try {
        handleFirestoreError(error, OperationType.UPDATE, `enquiries/${enquiryId}`);
      } catch {
        // Logged via handleFirestoreError
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveNotes = async () => {
    if (!selectedEnquiry) return;
    setSavingNotes(true);
    setNotesSavedFeedback(false);
    setDataError(null);
    try {
      const sanitizedNotes = notesDraft
        .trim()
        .slice(0, VALIDATION_CONSTRAINTS.adminNotes.maxLength);
      await updateDoc(doc(db, 'enquiries', selectedEnquiry.id), {
        adminNotes: sanitizedNotes,
        updatedAt: serverTimestamp(),
      });
      setNotesSavedFeedback(true);
    } catch (error) {
      setDataError('Failed to save internal notes.');
      try {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `enquiries/${selectedEnquiry.id}`
        );
      } catch {
        // Logged via handleFirestoreError
      }
    } finally {
      setSavingNotes(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDataError(null);
    try {
      await deleteDoc(doc(db, 'enquiries', deleteTarget.id));
      if (selectedEnquiryId === deleteTarget.id) {
        setSelectedEnquiryId(null);
      }
      setDeleteTarget(null);
    } catch (error) {
      setDataError('Failed to delete enquiry.');
      try {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `enquiries/${deleteTarget.id}`
        );
      } catch {
        // Logged via handleFirestoreError
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleCopy = (value: string, key: string) => {
    void navigator.clipboard?.writeText(value);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((curr) => (curr === key ? null : curr));
    }, 1500);
  };

  const handleExportCsv = () => {
    const headers = [
      'Reference ID',
      'Received',
      'Type',
      'Customer',
      'City',
      'Mobile',
      'Email',
      'Loan Type',
      'Amount (INR)',
      'Status',
      'Message',
      'Admin Notes',
    ];

    const escapeCsv = (val: string | number) => {
      const str = String(val ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = filteredEnquiries.map((item) => {
      const ts = item.createdAt ? item.createdAt.toDate().toISOString() : '';
      return [
        item.id,
        ts,
        item.requestType === 'loan_application' ? 'Loan application' : 'General query',
        item.fullName,
        item.city,
        item.mobile,
        item.email,
        item.loanType,
        item.amountNeeded,
        item.status,
        item.message,
        item.adminNotes,
      ]
        .map(escapeCsv)
        .join(',');
    });

    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `primewings-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#E6EEF8] text-slate-900 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0B1F44] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
          <div className="flex items-center gap-6 min-w-0">
            <a
              href="#admin"
              className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F59E0B] rounded"
            >
              <BrandMark label="PrimeWings Admin Portal" light />
            </a>
            <button
              type="button"
              onClick={onBackToWebsite}
              className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-blue-100 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to website
            </button>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={onBackToWebsite}
              className="sm:hidden inline-flex items-center gap-1 text-xs font-medium text-blue-100 hover:text-white whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Website
            </button>
            {user && (
              <div className="flex items-center gap-3">
                <span className="hidden md:inline text-xs text-blue-100 max-w-48 truncate">
                  {user.email}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-white/10 border border-white/15 hover:bg-white/15 rounded-lg transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-8">
        {!authReady || checkingRole ? (
          <div className="py-24 text-center">
            <p className="text-sm text-slate-500">Loading…</p>
          </div>
        ) : !user ? (
          /* Email & Password Sign-In Gate */
          <div className="max-w-md mx-auto my-12 bg-[#F6F9FE] border border-slate-300/80 rounded-2xl p-8 shadow-sm">
            <div className="mb-5">
              <BrandMark label="PrimeWings Finance" />
            </div>
            <div className="flex items-center gap-2 text-[#1A56DB] mb-3">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-xs font-semibold tracking-wide text-slate-600">
                Authorized personnel only
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold text-[#0F2957] tracking-tight">
              Admin Portal Sign In
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Sign in with your administrator email and password to review loan applications,
              respond to enquiries, and update statuses.
            </p>

            {authError && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleEmailSignIn} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Admin email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={loginEmail}
                    onChange={(e) => {
                      setLoginEmail(e.target.value);
                      setAuthError(null);
                    }}
                    placeholder="Enter admin email"
                    className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => {
                      setLoginPassword(e.target.value);
                      setAuthError(null);
                    }}
                    placeholder="Enter administrator password"
                    className="w-full pl-9 pr-10 py-2.5 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A56DB]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={signingIn}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1A56DB] hover:bg-[#1447B8] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
              >
                {signingIn ? 'Signing in...' : 'Sign in to Admin Portal'}
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-200 text-center">
              <button
                type="button"
                onClick={onBackToWebsite}
                className="text-xs font-medium text-slate-600 hover:text-[#0F2957] transition-colors"
              >
                ← Back to PrimeWings Finance website
              </button>
            </div>
          </div>
        ) : !isAdmin ? (
          /* Non-Admin Access Denied State */
          <div className="max-w-md mx-auto my-12 bg-[#F6F9FE] border border-slate-300/80 rounded-xl p-8">
            <div className="flex items-center gap-2.5 text-amber-700 mb-3">
              <ShieldAlert className="w-5 h-5" />
              <span className="text-xs font-semibold">Access restricted</span>
            </div>
            <h1 className="font-display text-xl font-bold text-slate-900">
              Admin permissions required
            </h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Signed in as <strong className="text-slate-900">{user.email}</strong>. This account
              is not listed as a PrimeWings Finance administrator.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2 text-sm font-medium text-white bg-[#0B1F44] hover:bg-[#0F2957] rounded-lg transition-colors whitespace-nowrap"
              >
                Switch account
              </button>
              <button
                type="button"
                onClick={onBackToWebsite}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
              >
                Back to website
              </button>
            </div>
          </div>
        ) : (
          /* Authenticated Admin Dashboard */
          <div className="space-y-6">
            {/* KPI Summary Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs font-medium text-slate-500">Total</p>
                <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900 mt-1.5">
                  {stats.total}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs font-medium text-slate-500">New</p>
                <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-blue-700 mt-1.5">
                  {stats.newCount}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs font-medium text-slate-500">Loan applications</p>
                <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900 mt-1.5">
                  {stats.loanApps}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <p className="text-xs font-medium text-slate-500">General queries</p>
                <p className="font-mono tabular-nums text-2xl sm:text-3xl font-semibold text-slate-900 mt-1.5">
                  {stats.generalQueries}
                </p>
              </div>
            </div>

            {dataError && (
              <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-700" />
                <span>{dataError}</span>
              </div>
            )}

            {/* Controls Toolbar */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
                  {/* Search */}
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search customer, city, phone, loan..."
                      className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                    />
                  </div>

                  {/* Type segmented filter */}
                  <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start">
                    {(
                      [
                        { value: 'all', label: 'All' },
                        { value: 'loan_application', label: 'Loans' },
                        { value: 'general_query', label: 'Queries' },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.value}
                        type="button"
                        onClick={() => setTypeFilter(tab.value)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          typeFilter === tab.value
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as 'all' | EnquiryStatus)
                    }
                    className="px-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    <option value="all">All statuses</option>
                    {ENQUIRY_STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={handleExportCsv}
                    disabled={filteredEnquiries.length === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>
              </div>

              {/* Enquiries Data Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[920px]">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                      <th className="py-3 px-4 whitespace-nowrap">Received</th>
                      <th className="py-3 px-4 whitespace-nowrap">Type</th>
                      <th className="py-3 px-4 whitespace-nowrap">Customer</th>
                      <th className="py-3 px-4 whitespace-nowrap">Contact</th>
                      <th className="py-3 px-4 whitespace-nowrap">Loan / Amount</th>
                      <th className="py-3 px-4 whitespace-nowrap">Message</th>
                      <th className="py-3 px-4 whitespace-nowrap">Status</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {loadingEnquiries ? (
                      Array.from({ length: 4 }).map((_, idx) => (
                        <tr key={idx} className="animate-pulse">
                          <td className="py-3.5 px-4">
                            <div className="h-3.5 w-20 bg-slate-100 rounded" />
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="h-3.5 w-24 bg-slate-100 rounded" />
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="h-3.5 w-28 bg-slate-100 rounded" />
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="h-3.5 w-32 bg-slate-100 rounded" />
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="h-3.5 w-28 bg-slate-100 rounded" />
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="h-3.5 w-36 bg-slate-100 rounded" />
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="h-7 w-24 bg-slate-100 rounded" />
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="h-7 w-16 bg-slate-100 rounded ml-auto" />
                          </td>
                        </tr>
                      ))
                    ) : filteredEnquiries.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-16 px-4 text-center">
                          <p className="text-sm font-medium text-slate-700">
                            {enquiries.length === 0
                              ? 'No enquiries yet.'
                              : 'No matching enquiries found.'}
                          </p>
                          <p className="text-xs text-slate-500 mt-1">
                            {enquiries.length === 0
                              ? 'New loan applications and general queries from the website will appear here in real time.'
                              : 'Try clearing your search or status filter.'}
                          </p>
                          {enquiries.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setSearchQuery('');
                                setTypeFilter('all');
                                setStatusFilter('all');
                              }}
                              className="mt-3 px-3.5 py-1.5 text-xs font-medium text-blue-700 hover:text-blue-900"
                            >
                              Reset filters
                            </button>
                          )}
                        </td>
                      </tr>
                    ) : (
                      filteredEnquiries.map((item) => {
                        const formatted = formatTimestamp(item.createdAt);
                        return (
                          <tr
                            key={item.id}
                            className="hover:bg-slate-50/80 transition-colors align-top"
                          >
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="font-mono tabular-nums text-xs font-medium text-slate-900">
                                {formatted.date}
                              </div>
                              {formatted.time && (
                                <div className="font-mono tabular-nums text-xs text-slate-400 mt-0.5">
                                  {formatted.time}
                                </div>
                              )}
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="text-xs font-medium text-slate-700">
                                {item.requestType === 'loan_application'
                                  ? 'Loan application'
                                  : 'General query'}
                              </span>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="font-medium text-slate-900 leading-snug">
                                {item.fullName}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5">{item.city}</div>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono tabular-nums text-xs text-slate-900">
                                  {item.mobile}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(item.mobile, `m-${item.id}`)}
                                  title="Copy mobile number"
                                  className="text-slate-400 hover:text-slate-700 p-0.5"
                                >
                                  {copiedKey === `m-${item.id}` ? (
                                    <Check className="w-3 h-3 text-emerald-700" />
                                  ) : (
                                    <Copy className="w-3 h-3" />
                                  )}
                                </button>
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5 max-w-[190px] truncate">
                                {item.email}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <div className="text-xs font-medium text-slate-800">
                                {item.loanType}
                              </div>
                              <div className="font-mono tabular-nums text-xs font-semibold text-slate-900 mt-0.5">
                                {item.amountNeeded > 0 ? formatINR(item.amountNeeded) : '—'}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 max-w-[220px]">
                              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                                {item.message || '—'}
                              </p>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <select
                                aria-label={`Status for ${item.fullName}`}
                                value={item.status}
                                disabled={updatingId === item.id}
                                onChange={(e) =>
                                  handleStatusChange(
                                    item.id,
                                    e.target.value as EnquiryStatus
                                  )
                                }
                                className={`px-2.5 py-1 text-xs font-medium border rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${getStatusColorClasses(
                                  item.status
                                )}`}
                              >
                                {ENQUIRY_STATUS_OPTIONS.map((opt) => (
                                  <option
                                    key={opt.value}
                                    value={opt.value}
                                    className="bg-white text-slate-900"
                                  >
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </td>

                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setSelectedEnquiryId(item.id)}
                                  title="View details and notes"
                                  className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(item)}
                                  title="Delete enquiry"
                                  className="p-1.5 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Enquiry Detail Slide-Over Drawer */}
      {selectedEnquiry && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-slate-900/35"
          role="dialog"
          aria-modal="true"
          aria-label="Enquiry details"
        >
          <div className="bg-white w-full max-w-lg h-full border-l border-slate-200 flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-base font-bold text-slate-900">
                  {selectedEnquiry.fullName}
                </h2>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Ref: {selectedEnquiry.id}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedEnquiryId(null)}
                aria-label="Close drawer"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Request type</p>
                  <p className="font-medium text-slate-900 mt-0.5">
                    {selectedEnquiry.requestType === 'loan_application'
                      ? 'Loan application'
                      : 'General query'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Loan product</p>
                  <p className="font-medium text-slate-900 mt-0.5">
                    {selectedEnquiry.loanType}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Amount needed</p>
                  <p className="font-mono tabular-nums font-semibold text-slate-900 mt-0.5">
                    {selectedEnquiry.amountNeeded > 0
                      ? formatINR(selectedEnquiry.amountNeeded)
                      : 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">City</p>
                  <p className="font-medium text-slate-900 mt-0.5">{selectedEnquiry.city}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Mobile</p>
                  <p className="font-mono tabular-nums text-slate-900 mt-0.5">
                    {selectedEnquiry.mobile}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="text-slate-900 mt-0.5 break-all">{selectedEnquiry.email}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-500 mb-1.5">Customer message</p>
                <p className="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                  {selectedEnquiry.message || 'No message provided.'}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <label
                  htmlFor="drawer-status"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Status
                </label>
                <select
                  id="drawer-status"
                  value={selectedEnquiry.status}
                  onChange={(e) =>
                    handleStatusChange(
                      selectedEnquiry.id,
                      e.target.value as EnquiryStatus
                    )
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                >
                  {ENQUIRY_STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="drawer-notes"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Internal admin notes
                  </label>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    {notesDraft.length}/{VALIDATION_CONSTRAINTS.adminNotes.maxLength}
                  </span>
                </div>
                <textarea
                  id="drawer-notes"
                  rows={4}
                  maxLength={VALIDATION_CONSTRAINTS.adminNotes.maxLength}
                  value={notesDraft}
                  onChange={(e) => {
                    setNotesDraft(e.target.value);
                    setNotesSavedFeedback(false);
                  }}
                  placeholder="Record call outcomes, KYC status, or offered interest rate..."
                  className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 resize-y"
                />
                <div className="mt-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={savingNotes}
                    onClick={handleSaveNotes}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {savingNotes ? 'Saving...' : 'Save notes'}
                  </button>
                  {notesSavedFeedback && (
                    <span className="text-xs font-medium text-emerald-700 inline-flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Saved
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm delete enquiry"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
            <h3 className="font-display text-lg font-bold text-slate-900">
              Delete enquiry?
            </h3>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              This will permanently remove the enquiry from{' '}
              <strong className="text-slate-900">{deleteTarget.fullName}</strong> (
              {deleteTarget.loanType}). This action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-semibold text-white bg-red-700 hover:bg-red-800 disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap"
              >
                {deleting ? 'Deleting...' : 'Delete enquiry'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
