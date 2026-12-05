# RARE GLOBAL — Student Management & Admission Portal
## Role & Permission Matrix (RBAC)

**Version:** 1.0  
**Date:** 05 December 2026

---

## 1. Primary User Roles

| Role Key | Display Name | Scope & Isolation Rule |
|---|---|---|
| `SUPER_ADMIN` | Super Admin | Full unrestricted system access; sole financial approver & refund/reversal authority |
| `EMPLOYEE` | Employee / Counsellor | Scoped strictly to **assigned students** (`assignedEmployeeId === session.userId`); cannot approve own payments or edit approved ledger entries |
| `STUDENT` | Student | Scoped strictly to **own records** (`studentId === session.studentId`); no self-registration; forced password change on first login |

---

## 2. Module-by-Module Permission Matrix

| Module / Action | SUPER_ADMIN | EMPLOYEE | STUDENT |
|---|:---:|:---:|:---:|
| **Dashboard & Analytics** | | | |
| View Global Executive Dashboard & Analytics Charts | ✅ | ❌ | ❌ |
| View Assigned Students Summary Dashboard | ✅ | ✅ | ❌ |
| View Personal Student Dashboard | ❌ | ❌ | ✅ (Own) |
| **Master Data Management** | | | |
| Manage Countries (Add/Edit/Activate/Deactivate) | ✅ | Read-Only | ❌ |
| Manage Universities (Add/Edit/Partnership Status) | ✅ | Read-Only | ❌ |
| Manage Courses & Course Years (Year 1–6) | ✅ | Read-Only | ❌ |
| Manage Academic Sessions | ✅ | Read-Only | ❌ |
| **Fee Package Builder** | | | |
| Create / Edit / Version Master Fee Packages | ✅ | ❌ | ❌ |
| Resolve / View Active Fee Package during Registration | ✅ | ✅ | ❌ |
| View Own Admission-Time Fee Package Snapshot | ✅ | ✅ (Assigned) | ✅ (Own) |
| Authorize Adjustment to Existing Student Fee Snapshot | ✅ (Audit Logged) | ❌ | ❌ |
| **Employee & Role Management** | | | |
| Create / Edit / Deactivate Employees & Assign Roles | ✅ | ❌ | ❌ |
| Manage System Settings | ✅ | ❌ | ❌ |
| **Student Registration & Profile** | | | |
| Register New Student (7-Step Wizard) | ✅ | ✅ | ❌ (No Self-Reg) |
| View All Students | ✅ | ❌ | ❌ |
| View & Update Assigned Students (Permitted Fields) | ✅ | ✅ (Assigned) | ❌ |
| View Own Profile & Education Details | ❌ | ❌ | ✅ (Own) |
| Force Password Reset for Student | ✅ | ❌ | ❌ |
| Change Own Password | ✅ | ✅ | ✅ (Mandatory 1st Login) |
| **Document Management (Private Storage)** | | | |
| Upload Initial Student Documents | ✅ | ✅ (Assigned) | ❌ |
| Preview & Download Student Documents | ✅ | ✅ (Assigned) | ✅ (Own Only) |
| Review Documents (Verify / Request Re-upload / Reject) | ✅ | ✅ (Assigned) | ❌ |
| Upload Corrected Document Version (Re-upload) | ✅ | ✅ (Assigned) | ✅ (Own, when requested) |
| Approve Document Exceptions | ✅ | ❌ | ❌ |
| Delete / Overwrite Historical Document Versions | ❌ (Blocked) | ❌ (Blocked) | ❌ (Blocked) |
| **Admission Progress Tracking (8 Stages)** | | | |
| Update Admission Stage, Remarks & Evidence | ✅ | ✅ (Assigned) | ❌ |
| View Admission Progress Timeline | ✅ | ✅ (Assigned) | ✅ (Own) |
| **Fee Collection, Approval & Ledger** | | | |
| Record Student Payment (`Draft` / `Pending Approval`) | ✅ | ✅ (Assigned) | ❌ |
| Edit Payment in `Draft` or `Clarification Required` | ✅ | ✅ (Own Subm.) | ❌ |
| **Approve / Reject / Request Clarification on Payment** | **✅ ONLY** | **❌ BLOCKED** | **❌ BLOCKED** |
| Approve Own Submitted Payment | ❌ (Maker-Checker) | ❌ | ❌ |
| Edit or Delete Approved Financial Ledger Record | ❌ (Immutable) | ❌ (Immutable) | ❌ (Immutable) |
| Process Refunds & Reversals (Counter-Entry in Ledger) | ✅ ONLY | ❌ | ❌ |
| View Component-wise Fee Ledger & Pending Balances | ✅ | ✅ (Assigned) | ✅ (Own) |
| **Receipts** | | | |
| Auto-Generate Official PDF Receipt (Post-Approval Only) | System (On Approval) | ❌ | ❌ |
| Issue Provisional Cash Collection Acknowledgement | ✅ | ✅ (Assigned) | ❌ |
| Download Official Approved PDF Receipt | ✅ | ✅ (Assigned) | ✅ (Own Only) |
| **Notifications, Reports & Audit Logs** | | | |
| Receive Relevant In-App Notifications | ✅ | ✅ | ✅ (Own) |
| View & Export All 15 Financial & Admission Reports (Excel/PDF) | ✅ | ❌ | ❌ |
| View Immutable Audit Logs | ✅ | ❌ | ❌ |

---

## 3. Non-Negotiable Enforcement Rules
1. **Backend Always Wins:** Frontend hides unauthorized UI, AND every API handler re-validates JWT, role, and ownership.
2. **Self-Approval Prevention:** Even if a Super Admin records a payment, an optional strict maker-checker flag logs and enforces dual verification where multiple Super Admins exist; Employees can NEVER approve any payment.
3. **Zero Cross-Student Leakage:** Every Student API filters strictly by `{ studentId: session.studentId }`. Passing another student's ID in URL params returns `403 Forbidden`.
4. **Immutable Financial History:** `FeeLedger` has no `PUT`/`DELETE` APIs. Only append-only `PAYMENT`, `ADJUSTMENT`, `REVERSAL`, `REFUND`, and `CREDIT` entries are permitted.
