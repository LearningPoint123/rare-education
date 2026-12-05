# RARE GLOBAL — Student Management & Admission Portal
## Phased Development Roadmap

**Version:** 1.0  
**Date:** 05 December 2026  
**Rule:** Execute strictly phase by phase. Test and verify every module before advancing to the next phase.

---

## Phase 0: Architecture, Audit & Planning Documents (Current Phase — DONE)
- Inspect existing workspace (`D:\Rare edu\rareeducation`) and catalog all 33 models, 50+ APIs, `/admin` and `/student` routes.
- Identify security and financial integrity gaps in existing code.
- Deliver all 6 Master Documents in `docs/`.

---

## Phase 1: Security, Auth, RBAC, Private Storage & Audit Foundation
**Deliverables:**
1. Harden `src/lib/auth.ts` (strict `JWT_SECRET` enforcement, separate Super Admin / Employee / Student session helpers).
2. Create backend guards in `src/lib/guards/`:
   - `requireAuth.ts`
   - `requireRole.ts` (`SUPER_ADMIN`, `EMPLOYEE`, `STUDENT`)
   - `requireOwnership.ts` (Employee assigned-student isolation & Student self-only isolation)
   - `rateLimit.ts` (login & password-reset protection)
3. Build `src/lib/storage/privateStorage.ts`:
   - MIME + extension + size validation
   - SHA-256 checksum
   - Private storage outside `public/` (`storage/private/` + pluggable Cloudinary Authenticated / S3 adapter)
   - Authenticated download streaming helper
4. Build centralized `src/lib/audit.ts` for immutable `AuditLog` recording.
5. Add `zod` validation schemas & standardized API error response helpers.

**Phase 1 Exit Criteria:**
- Unauthenticated or wrong-role calls to protected APIs return `401`/`403`.
- Sensitive files cannot be accessed via direct public URL.

---

## Phase 2: Master Data Management & Dynamic Fee Package Builder
**Deliverables:**
1. Upgrade `CountryDestination` (ISO code, country code, currency, flag, status), `University` (country ref, partnership status, contact, internal notes), and `CourseProgram` (university ref, course code, duration, teaching language).
2. Create `AcademicSession` and `CourseYear` models + `/api/master/*` CRUD endpoints + Admin Master Data UI.
3. Build **Dynamic Fee Package Builder** (`FeePackage`, `FeeComponent`, `PackageVersion`):
   - Hierarchy: `Country → University → Course → Academic Session → Course Year → Fee Components`
   - Support One-Time, Annual, Semester, Instalment, Compulsory/Optional, Due Date, Auto Total Calculation, and Version History.
   - `/api/fee-packages/resolve` endpoint for registration auto-fetch.

**Phase 2 Exit Criteria:**
- Dependent filtering (`Country → University → Course → Session`) works end-to-end.
- Editing a master package increments `PackageVersion` without affecting existing snapshots.

---

## Phase 3: Employee Management & 7-Step Student Registration
**Deliverables:**
1. Upgrade `User` + `Role` + `Permission` models and `/admin/employees` management UI.
2. Create `Student` (upgraded from `StudentPortalAccount`), `Admission`, and `EducationRecord` models:
   - Atomic unique Student ID generator (`RARE-YYYY-XXXX`).
   - Bcrypt-hashed temporary password + `mustChangePassword: true` (remove plain-text `"123456"` default).
   - Strict `assignedEmployeeId` linkage.
3. Build 7-step `/admin/students/register` wizard:
   - Step 1: Personal Info
   - Step 2: Admission Info (dependent dropdowns)
   - Step 3: Education Info (10th, 12th, PCB, NEET)
   - Step 4: Passport Info (conditional)
   - Step 5: Initial Document Uploads (private storage)
   - Step 6: Auto-fetched Fee Package Review
   - Step 7: Atomic Account Provisioning + Immutable `StudentFeeAccount` & `StudentFeeItem` Snapshot creation + temporary credentials display.

**Phase 3 Exit Criteria:**
- Employee registers student → unique `RARE-YYYY-XXXX` created, temp password hashed, immutable fee snapshot attached, student cannot self-register.

---

## Phase 4: Versioned Student Document Management
**Deliverables:**
1. Create `StudentDocument`, `DocumentReview`, and `DocumentException` models.
2. Build `/api/documents/*` (upload, review, exception, private signed download).
3. Implement 7-status workflow: `Not Uploaded → Submitted → Under Review → Verified / Re-upload Required → Re-submitted → Rejected`.
4. Build Admin/Employee Document Verification Queue UI with secure preview, verification, correction remarks, and full version history (append-only, never overwrites previous versions).

**Phase 4 Exit Criteria:**
- Employee requests re-upload with remarks → Student uploads v2 → both v1 and v2 remain intact with complete metadata.

---

## Phase 5: 12-Section Student Self-Service Portal
**Deliverables:**
1. Build dedicated `/student` responsive portal shell with forced first-login password change middleware/guard.
2. Implement all 12 navigation modules:
   1. Dashboard (KPIs, Progress, Doc %, Fee Summary)
   2. My Profile
   3. My Education
   4. My Admission (8-stage timeline)
   5. My Documents (view status, read remarks, re-upload corrected docs, view history)
   6. My Fee Package (admission snapshot)
   7. My Fee Account (component-wise payable/paid/pending/balance)
   8. Payment History
   9. My Receipts (download official approved PDFs)
   10. Notifications
   11. Support
   12. Change Password

**Phase 5 Exit Criteria:**
- Student can log in only with employee-provisioned account, must change temp password on first login, and gets `403` if attempting to access any other student's ID/file.

---

## Phase 6: Fee Collection, Approval Queue, Atomic Ledger & Official PDF Receipts
**Deliverables:**
1. Create `StudentFeeAccount`, `StudentFeeItem`, `PaymentTransaction`, `PaymentApproval`, `FeeLedger`, `Receipt`, and `Refund` models.
2. Build Employee Fee Collection UI & `/api/payments` (`Cash`, `UPI`, `Online Transfer`, `Bank Transfer`, duplicate UTR validation, payment proof upload, `Draft` or `Pending Approval`, provisional cash acknowledgement).
3. Build Super Admin **Payment Approval Queue** (`/admin/payments/approvals`):
   - Maker-checker rule (Employee cannot approve own payment).
   - Approve / Reject (mandatory remarks) / Request Clarification (mandatory remarks).
   - Idempotent atomic MongoDB transaction posting to `FeeLedger` and recalculating `StudentFeeItem` & `StudentFeeAccount`.
4. Build Official **PDF Receipt Generator** (`pdf-lib` / `pdfkit`) triggered strictly after Super Admin approval, stored in private storage, downloadable by Student & authorized staff.
5. Build Authorized Fee Adjustment & Refund/Reversal flows (counter-entries in `FeeLedger`, never editing/deleting approved records).

**Phase 6 Exit Criteria:**
- Pending & rejected payments never increase approved paid balance.
- Approved payment posts to `FeeLedger` exactly once (idempotent).
- Official PDF receipt generates only post-approval.

---

## Phase 7: Admission Progress Tracker, Notifications, Reports, Analytics & Acceptance Testing
**Deliverables:**
1. Upgrade Admission Progress Tracking to full 8-stage timeline (`Registration → Documentation → University Application → University Decision → Admission Letter → Visa Processing → Travel & Departure → University Enrolment`) with remarks & supporting evidence.
2. Wire all 11 event-driven In-App Notification triggers + future Email/WhatsApp adapter hooks.
3. Upgrade Super Admin Dashboard with 10 real DB-driven KPI cards + analytics charts (Country, University, Course, Monthly Collections).
4. Build all 15 filterable Reports with **Excel (`.xlsx`) & PDF** export + Immutable Audit Logs viewer.
5. Execute the complete **20-Point Acceptance Testing Checklist** (Section 23 of Master SRS) and verify production `npm run build` + security audit.
