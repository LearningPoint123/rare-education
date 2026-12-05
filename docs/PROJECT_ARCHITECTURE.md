# RARE GLOBAL — Student Management & Admission Portal
## Project Architecture Document

**Version:** 1.0  
**Date:** 05 December 2026  
**Workspace:** `D:\Rare edu\rareeducation`

---

## 1. Executive Architectural Decision

We are upgrading the existing **Rare Education / RARE GLOBAL** Next.js 16 + React 19 + TypeScript + MongoDB/Mongoose platform into a full-scale, production-grade **Student Management & Admission Portal** using a **Modular Monolith Architecture** inside Next.js App Router.

### Why Modular Monolith (Cleanly Separated Frontend & Backend Layers)?
- **Preserves all existing live features:** Public marketing website, SEO, Blog CMS, Media Library, Admin CRM, Invoices, Attendance, and Inventory remain 100% intact.
- **Logical Frontend/Backend Separation:**
  - `src/app/(portal|admin|student)/**` → Pure UI / Client & Server Pages
  - `src/app/api/**` → Thin REST API Route Controllers (validation + auth guard + HTTP response)
  - `src/services/**` → Pure Business Logic Layer (Fee Snapshot Engine, Atomic Ledger Engine, Approval Workflow, Document Versioning, PDF Receipt Generator, Notification Dispatcher)
  - `src/lib/guards/**` → Backend RBAC, Session Verification, Student Data Isolation, Rate Limiting
  - `src/models/**` → Strict Mongoose Schemas with indexes, unique constraints, and validation rules
  - `src/lib/storage/**` → Pluggable Private Storage Provider (`storage/private/` locally + Cloudinary Authenticated / S3 / R2 in production)

---

## 2. Target Folder Structure

```text
rareeducation/
├── docs/
│   ├── PROJECT_ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── API_DOCUMENTATION.md
│   ├── ROLE_PERMISSION_MATRIX.md
│   ├── DEVELOPMENT_ROADMAP.md
│   └── IMPLEMENTATION_STATUS.md
├── storage/
│   └── private/                         # NEVER inside public/ — gitignored & served only via signed API
│       ├── student-documents/
│       ├── payment-proofs/
│       └── receipts/
├── src/
│   ├── lib/
│   │   ├── auth.ts                      # JWT sign/verify (strict env secret, no fallback in prod)
│   │   ├── dbConnect.ts                 # Cached MongoDB connection
│   │   ├── guards/
│   │   │   ├── requireAuth.ts           # Verifies admin/employee or student JWT cookie
│   │   │   ├── requireRole.ts           # Enforces SUPER_ADMIN | EMPLOYEE | STUDENT
│   │   │   ├── requireOwnership.ts      # Student isolation & Employee assigned-student guard
│   │   │   └── rateLimit.ts             # Sliding-window login & sensitive endpoint rate limiter
│   │   ├── storage/
│   │   │   └── privateStorage.ts        # Private upload, MIME/size check, signed download stream
│   │   ├── audit.ts                     # Centralized immutable AuditLog writer
│   │   └── pdf/
│   │       └── receiptGenerator.ts      # Official RARE GLOBAL PDF receipt generator (post-approval only)
│   ├── models/                          # All 26 MongoDB/Mongoose collections
│   │   ├── User.ts
│   │   ├── Role.ts
│   │   ├── Permission.ts
│   │   ├── CountryDestination.ts        # Upgraded with ISO, currency, code, status
│   │   ├── University.ts                # Upgraded with partnershipStatus, contact, internalNotes
│   │   ├── CourseProgram.ts             # Upgraded with courseCode, teachingLanguage, duration
│   │   ├── AcademicSession.ts           # NEW
│   │   ├── CourseYear.ts                # NEW
│   │   ├── FeePackage.ts                # NEW
│   │   ├── FeeComponent.ts              # NEW
│   │   ├── PackageVersion.ts            # NEW
│   │   ├── Student.ts                   # NEW/Upgraded (RARE-YYYY-XXXX, hashed pwd, mustChangePassword)
│   │   ├── Admission.ts                 # NEW (8-stage progress timeline + history)
│   │   ├── EducationRecord.ts           # NEW (10th, 12th, PCB, NEET)
│   │   ├── StudentDocument.ts           # NEW (versioned private docs)
│   │   ├── DocumentReview.ts            # NEW (review history & remarks)
│   │   ├── DocumentException.ts         # NEW (Super Admin exception overrides)
│   │   ├── StudentFeeAccount.ts         # NEW (immutable admission snapshot + totals)
│   │   ├── StudentFeeItem.ts            # NEW (component-wise payable/paid/pending/balance)
│   │   ├── PaymentTransaction.ts        # NEW (Draft -> Pending -> Approved/Rejected/Reversed/Refunded)
│   │   ├── PaymentApproval.ts           # NEW (maker-checker approval trail)
│   │   ├── FeeLedger.ts                 # NEW (append-only financial ledger)
│   │   ├── Receipt.ts                   # NEW (official PDF receipts generated post-approval)
│   │   ├── Refund.ts                    # NEW (refund & reversal records)
│   │   ├── InAppNotification.ts         # Upgraded with 11 event triggers
│   │   └── ActivityLog.ts               # Upgraded immutable AuditLog
│   ├── services/
│   │   ├── feePackageService.ts         # Package builder, version snapshot, total calculator
│   │   ├── studentRegistrationService.ts# Atomic 7-step registration + RARE-YYYY-XXXX + snapshot
│   │   ├── documentService.ts           # Upload, review, re-upload versioning (never overwrite)
│   │   ├── paymentService.ts            # Record payment, duplicate UTR check, validation
│   │   ├── approvalLedgerService.ts     # Idempotent atomic approval, ledger posting, balance math
│   │   ├── admissionTrackingService.ts  # 8-stage timeline transitions & evidence
│   │   ├── notificationService.ts       # In-app + future Email/WhatsApp adapter hooks
│   │   └── reportService.ts             # 15 DB-driven reports + Excel/PDF exporters
│   └── app/
│       ├── admin/                       # Super Admin & Employee Portal
│       │   ├── page.tsx                 # Live DB-driven KPIs + Analytics Charts
│       │   ├── master/                  # Countries, Universities, Courses, Sessions, Years
│       │   ├── fee-packages/            # Dynamic Fee Package Builder & Version History
│       │   ├── students/                # Directory, 7-Step Registration, Detail & 8-Stage Tracker
│       │   ├── documents/               # Document Verification Queue & Exceptions
│       │   ├── payments/                # Fee Collection + Super Admin Approval Queue + Ledger + Refunds
│       │   ├── receipts/                # Official Receipt Register
│       │   ├── reports/                 # 15 Filterable Reports (Excel + PDF Export)
│       │   ├── employees/               # Staff Accounts, Roles & Student Assignment
│       │   └── activity-logs/           # Immutable Audit Logs
│       └── student/                     # 12-Section Student Self-Service Portal
│           ├── page.tsx                 # Dashboard (KPIs, Progress, Doc %, Fee Summary)
│           ├── profile/page.tsx         # My Profile
│           ├── education/page.tsx       # My Education
│           ├── admission/page.tsx       # My Admission (8-stage timeline)
│           ├── documents/page.tsx       # My Documents (status, remarks, re-upload)
│           ├── fee-package/page.tsx     # My Fee Package (admission snapshot)
│           ├── fee-account/page.tsx     # My Fee Account (component-wise ledger)
│           ├── payments/page.tsx        # Payment History
│           ├── receipts/page.tsx        # My Receipts (PDF downloads)
│           ├── notifications/page.tsx   # Notifications
│           ├── support/page.tsx         # Contact Support Desk
│           └── change-password/page.tsx # Mandatory first-login & voluntary password change
```

---

## 3. Core Security & Financial Integrity Architecture

### A. Authentication & Role-Based Access Control (RBAC)
1. **Three Primary Roles:** `SUPER_ADMIN`, `EMPLOYEE`, `STUDENT`.
2. **HTTP-Only Secure Cookies:** Separate JWT cookies (`rare_admin_token` for Super Admin/Employee, `rare_student_token` for Student).
3. **Backend-First Enforcement:** Every API route invokes `requireRole([...])` before touching the database.
4. **Data Isolation:**
   - `STUDENT` routes always read `studentId` from the verified JWT session — never from query params or request body.
   - `EMPLOYEE` routes filter students, documents, and payments by `assignedEmployeeId === session.userId` (unless Super Admin).
5. **No Student Self-Registration:** Student accounts are created exclusively during Employee/Super Admin registration with bcrypt-hashed temporary passwords and `mustChangePassword: true`.

### B. Private Document Storage Flow
- Sensitive files (Passports, Marksheets, NEET Scorecards, Payment Proofs, Official PDF Receipts) are **NEVER** stored in `public/`.
- Files are validated (strict MIME magic bytes + extension allowlist + max 5MB–10MB size limit) and saved to `storage/private/` (or private S3/R2/Cloudinary Authenticated bucket).
- Downloads go through `GET /api/documents/[id]/download` or `GET /api/receipts/[id]/download`, which verifies JWT + RBAC + ownership before streaming the file with `Content-Disposition` and `Cache-Control: private, no-store`.

### C. Atomic & Idempotent Financial Engine
1. **Immutable Admission Snapshot:** On registration, the active `FeePackage` + `FeeComponent[]` is deep-copied into `StudentFeeAccount` + `StudentFeeItem[]`. Future edits to master fee packages NEVER alter existing students.
2. **Maker-Checker Approval Rule:** An employee who submits a `PaymentTransaction` (`submittedBy`) is strictly blocked from approving it (`approverId !== submittedBy`, and only `SUPER_ADMIN` can approve).
3. **Balance Formula:**
   $$\text{Remaining Balance} = \text{Payable Amount} + \text{Approved Adjustments} - \text{Approved Payments} - \text{Applicable Credits}$$
4. **Pending/Rejected Exclusion:** Only `Approved` transactions post to `FeeLedger` and reduce `Remaining Balance`. `Pending Approval` amounts are tracked and displayed separately.
5. **Idempotent Atomic Posting:** Approval runs inside a MongoDB transaction (`session.withTransaction`) with a unique `paymentTransactionId` index on `FeeLedger` (`entryType: "PAYMENT"`) so duplicate ledger posting is mathematically impossible.
6. **No Direct Edit/Delete on Approved Records:** Corrections occur only via `Refund` / `Reversal` entries that post counter-entries in `FeeLedger`, preserving 100% audit history.

---

## 4. Open Business Decisions to Confirm Before Phase 1
1. **Private Storage Target for Production (Render):** Render's local disk is ephemeral on redeploy. Recommended: **Cloudflare R2** or **AWS S3** or **Cloudinary Authenticated Private Storage** (already installed `cloudinary` SDK in `package.json`). Local `storage/private/` works for dev/VPS.
2. **Exchange Rate Policy:** Fixed exchange rate per academic session, or manual exchange rate captured per payment transaction? (Architecture supports storing `exchangeRate` on every `PaymentTransaction` & `FeeLedger` entry.)
3. **Notification Delivery Channels:** Phase 1–6 builds complete In-App Notifications + clean adapter interface for **Email (Resend/SMTP)** and **WhatsApp Business API** when API keys are added.
