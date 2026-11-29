# PrimeWings Finance Limited — Firestore Security Specification

## 1. Data Invariants
1. **Strict PII Isolation**: Customer enquiries (`/enquiries/{enquiryId}`) contain PII (`fullName`, `mobile`, `email`, `city`, `message`). Only verified administrators (`isAdmin()`) may `get`, `list`, `update`, or `delete` enquiries. Unauthenticated users and signed-in non-admin users have zero read access.
2. **Public Lead Capture Integrity**: Website visitors may submit new enquiries (`create`) ONLY when every required field conforms to exact type, enum, regex, and max-length limits, `consentAccepted == true`, `status == 'new'`, `adminNotes == ''`, and `createdAt == request.time && updatedAt == request.time`.
3. **Admin-Only State Transitions**: Only verified administrators may update enquiries, and updates may ONLY modify `status`, `adminNotes`, and `updatedAt`. All customer-submitted fields and `createdAt` remain strictly immutable.
4. **Verified Identity & Anti-Escalation**: Admin access requires `request.auth != null && request.auth.token.email_verified == true` and either an authorized admin email (`admin@primewingsfinance.com`, `k.manishthakur01@gmail.com`) or a trusted document in `/admins/{uid}`. Non-admins cannot create or alter `/admins/{uid}` records.
5. **Path Hardening & Resource Ceilings**: All document IDs (`enquiryId`, `adminUid`) must match `^[a-zA-Z0-9_\-]+$` with max length 128; all strings enforce explicit `.size()` ceilings to prevent Denial-of-Wallet attacks.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Create**: Valid enquiry payload plus ghost field `isVerified: true`. Expected: `PERMISSION_DENIED`.
2. **Status Pre-Approval Spoofing on Create**: Visitor submits an enquiry with `status: "approved"` instead of `"new"`. Expected: `PERMISSION_DENIED`.
3. **Admin Notes Injection on Create**: Visitor submits an enquiry with non-empty `adminNotes: "Pre-approved"`. Expected: `PERMISSION_DENIED`.
4. **Backdated Timestamp Tampering**: Visitor submits `createdAt` set to a client-chosen past timestamp instead of `serverTimestamp()`. Expected: `PERMISSION_DENIED`.
5. **Missing Consent Bypass**: Visitor submits `consentAccepted: false`. Expected: `PERMISSION_DENIED`.
6. **Oversized Message (Denial of Wallet)**: Visitor submits `message` exceeding 1,000 characters. Expected: `PERMISSION_DENIED`.
7. **Invalid Document ID Poisoning**: Create targeting `/enquiries/bad$id!with*spaces` or a >128 char ID. Expected: `PERMISSION_DENIED`.
8. **Unverified Admin Email Spoofing**: Request claiming `email: "k.manishthakur01@gmail.com"` with `email_verified: false` reading `/enquiries`. Expected: `PERMISSION_DENIED`.
9. **Non-Admin PII Read / Scrape**: Signed-in non-admin user attempting `get` or `list` on `/enquiries`. Expected: `PERMISSION_DENIED`.
10. **Immutable Customer Field Tampering on Update**: Admin attempting to mutate `fullName`, `amountNeeded`, or `createdAt` during an update. Expected: `PERMISSION_DENIED`.
11. **Value Poisoning on Whitelisted Key**: Admin attempting to update `status` to `"hacked_status"` or a boolean `true`. Expected: `PERMISSION_DENIED`.
12. **Self-Assigned Privilege Escalation**: Signed-in non-admin user attempting to create `/admins/{ownUid}` with `role: "admin"`. Expected: `PERMISSION_DENIED`.
