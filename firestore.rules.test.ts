/**
 * Security Rules Verification Specification for PrimeWings Finance Limited
 * Covers the "Dirty Dozen" adversarial payloads defined in security_spec.md.
 *
 * Run against the Firebase Emulator Suite when validating rules locally:
 *   firebase emulators:exec "npx tsx firestore.rules.test.ts"
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'create' | 'get' | 'list' | 'update' | 'delete';
  actor: 'anonymous' | 'nonAdminVerified' | 'unverifiedAdminEmail' | 'verifiedAdmin';
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const validBaseEnquiry = {
  requestType: 'loan_application',
  loanType: 'Personal Loan',
  fullName: 'Aarav Sharma',
  mobile: '+91 9876543210',
  email: 'aarav.sharma@example.com',
  city: 'Noida',
  amountNeeded: 500000,
  message: 'Looking for a 36-month personal loan.',
  consentAccepted: true,
  status: 'new',
  adminNotes: '',
};

export const dirtyDozenPayloads: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Shadow Field Injection on Create',
    collectionPath: 'enquiries/enq_001',
    operation: 'create',
    actor: 'anonymous',
    payload: { ...validBaseEnquiry, isVerified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Status Pre-Approval Spoofing on Create',
    collectionPath: 'enquiries/enq_002',
    operation: 'create',
    actor: 'anonymous',
    payload: { ...validBaseEnquiry, status: 'approved' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Admin Notes Injection on Create',
    collectionPath: 'enquiries/enq_003',
    operation: 'create',
    actor: 'anonymous',
    payload: { ...validBaseEnquiry, adminNotes: 'Pre-approved internally' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Backdated Timestamp Tampering',
    collectionPath: 'enquiries/enq_004',
    operation: 'create',
    actor: 'anonymous',
    payload: { ...validBaseEnquiry, createdAt: '2020-01-01T00:00:00Z', updatedAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Missing Consent Bypass',
    collectionPath: 'enquiries/enq_005',
    operation: 'create',
    actor: 'anonymous',
    payload: { ...validBaseEnquiry, consentAccepted: false },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Oversized Message (Denial of Wallet)',
    collectionPath: 'enquiries/enq_006',
    operation: 'create',
    actor: 'anonymous',
    payload: { ...validBaseEnquiry, message: 'A'.repeat(1001) },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Invalid Document ID Poisoning',
    collectionPath: `enquiries/${'x'.repeat(140)}`,
    operation: 'create',
    actor: 'anonymous',
    payload: { ...validBaseEnquiry },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Unverified Admin Email Spoofing',
    collectionPath: 'enquiries',
    operation: 'list',
    actor: 'unverifiedAdminEmail',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Non-Admin PII Read / Scrape',
    collectionPath: 'enquiries',
    operation: 'list',
    actor: 'nonAdminVerified',
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable Customer Field Tampering on Update',
    collectionPath: 'enquiries/enq_existing',
    operation: 'update',
    actor: 'verifiedAdmin',
    payload: { amountNeeded: 9999999, status: 'approved' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value Poisoning on Whitelisted Key',
    collectionPath: 'enquiries/enq_existing',
    operation: 'update',
    actor: 'verifiedAdmin',
    payload: { status: 'hacked_status' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Self-Assigned Privilege Escalation',
    collectionPath: 'admins/attacker_uid',
    operation: 'create',
    actor: 'nonAdminVerified',
    payload: {
      email: 'attacker@example.com',
      displayName: 'Attacker',
      role: 'admin',
      addedBy: 'attacker_uid',
    },
    expectedResult: 'PERMISSION_DENIED',
  },
];
