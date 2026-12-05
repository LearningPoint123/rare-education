# RARE GLOBAL — Student Management & Admission Portal
## REST API Documentation

**Version:** 1.0  
**Date:** 05 December 2026  
**Base Path:** `/api`  
**Auth Mechanism:** HTTP-only signed JWT cookie (`rare_admin_token` for Super Admin/Employee, `rare_student_token` for Student)

---

## 1. Authentication & Session APIs
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public (Rate-limited) | Super Admin / Employee login; sets HTTP-only cookie |
| `POST` | `/api/auth/logout` | Authenticated Staff | Clears admin session cookie & logs audit event |
| `GET` | `/api/auth/me` | `SUPER_ADMIN`, `EMPLOYEE` | Returns current authenticated user, role & permissions |
| `POST` | `/api/auth/change-password` | `SUPER_ADMIN`, `EMPLOYEE` | Password update with current password verification |
| `POST` | `/api/student/auth/login` | Public (Rate-limited) | Student login via Student ID / Username / Email + bcrypt password |
| `POST` | `/api/student/auth/logout` | `STUDENT` | Clears student session cookie |
| `GET` | `/api/student/auth/me` | `STUDENT` | Returns student profile & `mustChangePassword` flag |
| `POST` | `/api/student/auth/change-password` | `STUDENT` | Mandatory first-login & voluntary password change |

> **Security Rule:** No public student self-registration endpoint exists.

---

## 2. Super Admin Dashboard & Analytics APIs
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/dashboard/summary` | `SUPER_ADMIN`, `EMPLOYEE` | Real DB-driven KPIs (Super Admin: global; Employee: assigned students only) |
| `GET` | `/api/dashboard/analytics` | `SUPER_ADMIN` | Country-wise, University-wise, Course-wise & Monthly Collection chart datasets |

---

## 3. Master Data APIs
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/master/countries` | `SUPER_ADMIN`, `EMPLOYEE` | List/search/filter countries |
| `POST` / `PATCH` / `DELETE` | `/api/master/countries`, `/api/master/countries/[id]` | `SUPER_ADMIN` | Create, edit, activate/deactivate country |
| `GET` | `/api/master/universities` | `SUPER_ADMIN`, `EMPLOYEE` | List universities (filterable by `countryId` for dependent dropdown) |
| `POST` / `PATCH` / `DELETE` | `/api/master/universities`, `/api/master/universities/[id]` | `SUPER_ADMIN` | Manage universities |
| `GET` | `/api/master/courses` | `SUPER_ADMIN`, `EMPLOYEE` | List courses (filterable by `universityId` for dependent dropdown) |
| `POST` / `PATCH` / `DELETE` | `/api/master/courses`, `/api/master/courses/[id]` | `SUPER_ADMIN` | Manage courses |
| `GET` | `/api/master/sessions` | `SUPER_ADMIN`, `EMPLOYEE` | List academic sessions |
| `POST` / `PATCH` | `/api/master/sessions`, `/api/master/sessions/[id]` | `SUPER_ADMIN` | Create/update sessions |
| `GET` / `POST` / `PATCH` | `/api/master/course-years` | `SUPER_ADMIN` (GET: `EMPLOYEE`) | Configure Year 1..6 structure per course |

---

## 4. Dynamic Fee Package Builder APIs
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/fee-packages` | `SUPER_ADMIN`, `EMPLOYEE` | Search packages by `countryId`, `universityId`, `courseId`, `sessionId` |
| `GET` | `/api/fee-packages/resolve` | `SUPER_ADMIN`, `EMPLOYEE` | Auto-fetch active package + components during Student Registration Step 6 |
| `POST` | `/api/fee-packages` | `SUPER_ADMIN` | Create new fee package with components & version 1 |
| `PATCH` | `/api/fee-packages/[id]` | `SUPER_ADMIN` | Update package & auto-increment `PackageVersion` (does NOT alter existing student snapshots) |
| `GET` | `/api/fee-packages/[id]/versions` | `SUPER_ADMIN` | View complete package version history |

---

## 5. Employee & Role Management APIs
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` / `POST` | `/api/employees` | `SUPER_ADMIN` | List/create employees with role & permissions |
| `PATCH` / `DELETE` | `/api/employees/[id]` | `SUPER_ADMIN` | Update employee permissions, deactivate, reset password |
| `GET` | `/api/roles` | `SUPER_ADMIN` | List roles & permission catalog |

---

## 6. Student Registration, Directory & Admission Tracking APIs
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `POST` | `/api/students/register` | `SUPER_ADMIN`, `EMPLOYEE` | Atomic 7-step registration: creates `Student` (`RARE-YYYY-XXXX`), `Admission`, `EducationRecord`, hashed temp password, initial docs & immutable `StudentFeeAccount` snapshot |
| `GET` | `/api/students` | `SUPER_ADMIN`, `EMPLOYEE` | Paginated search/filter directory (Employee sees only `assignedEmployeeId === self`) |
| `GET` / `PATCH` | `/api/students/[id]` | `SUPER_ADMIN`, `EMPLOYEE` (assigned) | View/update permitted student profile & education fields |
| `PATCH` | `/api/admissions/[id]/stage` | `SUPER_ADMIN`, `EMPLOYEE` (assigned) | Update 8-stage admission progress with date, remarks & optional evidence |
| `POST` | `/api/students/[id]/reset-password` | `SUPER_ADMIN` | Generate new temporary password + set `mustChangePassword: true` |

---

## 7. Student Document Management APIs (Private Storage)
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/documents?studentId=...` | `SUPER_ADMIN`, `EMPLOYEE` (assigned) | List all documents & full version history for a student |
| `POST` | `/api/documents/upload` | `SUPER_ADMIN`, `EMPLOYEE` (assigned) | Upload new document or new version (validates MIME/size, saves privately) |
| `POST` | `/api/documents/[id]/review` | `SUPER_ADMIN`, `EMPLOYEE` (assigned) | Mark `Under Review`, `Verified`, `Re-upload Required` (remarks mandatory), or `Rejected` |
| `POST` | `/api/documents/[id]/exception` | `SUPER_ADMIN` | Record formal document exception override |
| `GET` | `/api/documents/[id]/download?version=N` | `SUPER_ADMIN`, `EMPLOYEE` (assigned), `STUDENT` (own) | Verifies RBAC + ownership & streams private file securely |

---

## 8. Student Self-Service Portal APIs (Strict Self-Isolation)
All `/api/student/*` routes derive `studentId` exclusively from the verified `rare_student_token` JWT cookie.

| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/student/dashboard` | `STUDENT` | Personal KPIs: progress, doc completion %, payable, approved paid, pending, remaining |
| `GET` | `/api/student/profile` | `STUDENT` | View personal, passport & emergency details |
| `GET` | `/api/student/education` | `STUDENT` | View 10th, 12th, PCB & NEET records |
| `GET` | `/api/student/admission` | `STUDENT` | View university, course, session & 8-stage timeline |
| `GET` | `/api/student/documents` | `STUDENT` | View document statuses, employee remarks & version history |
| `POST` | `/api/student/documents/[id]/reupload` | `STUDENT` | Upload corrected version (only when `Not Uploaded` or `Re-upload Required`; preserves old versions) |
| `GET` | `/api/student/fee-package` | `STUDENT` | View immutable admission-time fee package snapshot |
| `GET` | `/api/student/fee-account` | `STUDENT` | View component-wise balances & ledger entries |
| `GET` | `/api/student/payments` | `STUDENT` | View payment submission & approval history |
| `GET` | `/api/student/receipts` | `STUDENT` | List official approved receipts |
| `GET` | `/api/student/receipts/[id]/download` | `STUDENT` | Download own official PDF receipt |
| `GET` / `PATCH` | `/api/student/notifications` | `STUDENT` | List & mark personal notifications as read |
| `POST` | `/api/student/support` | `STUDENT` | Submit support inquiry to RARE GLOBAL support desk |

---

## 9. Fee Collection, Approval Queue, Ledger, Receipts & Refunds APIs
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` | `/api/fees/accounts/[studentId]` | `SUPER_ADMIN`, `EMPLOYEE` (assigned) | View student's `StudentFeeAccount`, `StudentFeeItem[]` & `FeeLedger[]` |
| `POST` | `/api/fees/accounts/[studentId]/adjust` | `SUPER_ADMIN` | Authorized fee adjustment with mandatory reason + audit log + ledger entry |
| `GET` | `/api/payments` | `SUPER_ADMIN`, `EMPLOYEE` | List payment submissions (Employee sees own/assigned; Super Admin sees all + approval queue) |
| `POST` | `/api/payments` | `SUPER_ADMIN`, `EMPLOYEE` | Record Cash/UPI/Online/Bank payment (`Draft` or `Pending Approval`); validates positive amount, balance, duplicate UTR & proof |
| `PATCH` | `/api/payments/[id]` | `SUPER_ADMIN`, `EMPLOYEE` (owner) | Edit only when status is `Draft` or `Clarification Required` (NEVER when `Approved`) |
| `POST` | `/api/payments/[id]/approve` | `SUPER_ADMIN` ONLY | **Maker-checker + Idempotent Atomic Transaction:** posts `FeeLedger`, updates `StudentFeeItem` & `StudentFeeAccount`, generates official PDF `Receipt`, sends notification |
| `POST` | `/api/payments/[id]/reject` | `SUPER_ADMIN` ONLY | Reject payment with mandatory remarks (does NOT affect paid balance) |
| `POST` | `/api/payments/[id]/clarify` | `SUPER_ADMIN` ONLY | Request clarification from submitting employee with mandatory remarks |
| `GET` | `/api/receipts` | `SUPER_ADMIN`, `EMPLOYEE` (assigned) | Receipt register |
| `GET` | `/api/receipts/[id]/download` | `SUPER_ADMIN`, `EMPLOYEE` (assigned), `STUDENT` (own) | Secure private PDF receipt download |
| `POST` | `/api/refunds` | `SUPER_ADMIN` ONLY | Process refund or reversal (posts reversing `FeeLedger` entry, voids receipt if reversed, preserves original transaction) |

---

## 10. Notifications, Reports & Audit Log APIs
| Method | Endpoint | Allowed Roles | Description |
|---|---|---|---|
| `GET` / `PATCH` | `/api/notifications` | `SUPER_ADMIN`, `EMPLOYEE` | List & mark notifications read |
| `GET` | `/api/reports/[reportType]` | `SUPER_ADMIN` | Query any of the 15 SRS reports with date/country/university/course/employee filters |
| `GET` | `/api/reports/[reportType]/export?format=xlsx|pdf` | `SUPER_ADMIN` | Export filtered report to Excel (`.xlsx`) or PDF |
| `GET` | `/api/audit-logs` | `SUPER_ADMIN` | Paginated, filterable immutable audit log viewer |
