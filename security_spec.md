# Security Specification for CaseLoop Firestore

## 1. Data Invariants
- Each user profile `/users/{userId}` belongs solely to the authenticated user where `request.auth.uid == userId`.
- User filings `/users/{userId}/cases/{caseId}` are strictly subcollected under the authenticated user's ID.
- Users can only read, create, update, and delete their own cases.
- PII and legal filings are isolated per user to guarantee zero cross-tenant contamination.
- Single document IDs must adhere to standard length and regex checks (`isValidId`).
- System safety net blocks all unspecified read/write operations by default.

## 2. The Dirty Dozen Adversarial Payloads
1. Unauthorized profile read by another user (`users/{otherUid}`) -> DENIED
2. Unauthorized profile write by unauthenticated user -> DENIED
3. Profile creation with spoofed userId mismatch (`users/{uid}` with payload `userId: otherUid`) -> DENIED
4. Case creation under another user's subcollection (`users/{otherUid}/cases/{caseId}`) -> DENIED
5. Case listing across arbitrary users without auth -> DENIED
6. Single document ID poisoning (1.5KB invalid character ID) -> DENIED
7. Case document update without authenticated ownership -> DENIED
8. Case deletion attempt by unauthenticated user -> DENIED
9. Root wildcard access (`/{document=**}`) -> DENIED
10. Case creation with missing required fields -> DENIED
11. PII data scraping via unfiltered queries -> DENIED
12. Modifying case immutable owner ID -> DENIED
