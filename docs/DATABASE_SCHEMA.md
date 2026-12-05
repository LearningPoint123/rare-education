# RARE GLOBAL — Student Management & Admission Portal
## Complete Database Schema Plan (MongoDB + Mongoose)

**Version:** 1.0  
**Date:** 05 December 2026  
**Database:** MongoDB Atlas (Replica Set — supports multi-document ACID transactions)

---

## 1. Collection Inventory (26 Core Collections)

### A. Identity, Roles & Security
1. **`users`** (Super Admin & Employee accounts)
   - `_id`, `name`, `email` (unique), `phone`, `passwordHash` (bcrypt), `role` (`SUPER_ADMIN` | `EMPLOYEE`), `roleId` (ref `roles`), `permissions: string[]`, `department`, `designation`, `isActive`, `mustChangePassword`, `lastLoginAt`, `failedLoginAttempts`, `lockedUntil`, `timestamps`.
   - Indexes: `{ email: 1 }` (unique), `{ role: 1, isActive: 1 }`.
2. **`roles`**
   - `_id`, `name` (unique: `SUPER_ADMIN`, `EMPLOYEE`, `STUDENT`), `description`, `permissionKeys: string[]`, `isSystem: boolean`, `timestamps`.
3. **`permissions`**
   - `_id`, `key` (unique, e.g. `payments.approve`, `students.register`), `module`, `label`, `description`.

---

### B. Master Data Management
4. **`countries`** (`CountryDestination` upgraded)
   - `_id`, `name` (unique), `slug` (unique), `countryCode` (e.g. `+998`), `isoCode` (e.g. `UZ`, unique), `currency` (e.g. `USD`, `UZS`), `flag`, `isActive`, `timestamps`.
5. **`universities`** (`University` upgraded)
   - `_id`, `name`, `slug` (unique), `countryId` (ref `countries`, indexed), `countryName`, `city`, `logoUrl`, `address`, `website`, `contactEmail`, `contactPhone`, `description`, `partnershipStatus` (`Official Contractor` | `Direct Partner` | `Active` | `Paused`), `internalNotes`, `isActive`, `timestamps`.
   - Indexes: `{ countryId: 1, isActive: 1 }`, `{ slug: 1 }` (unique).
6. **`courses`** (`CourseProgram` upgraded)
   - `_id`, `name`, `courseCode` (unique per university), `universityId` (ref `universities`, indexed), `countryId` (ref `countries`), `durationYears` (number, e.g. 5 or 6), `teachingLanguage` (default `English`), `description`, `isActive`, `timestamps`.
   - Indexes: `{ universityId: 1, isActive: 1 }`, `{ universityId: 1, courseCode: 1 }` (unique).
7. **`academic_sessions`** (NEW)
   - `_id`, `sessionName` (e.g. `Fall 2026-2027`, unique), `admissionYear` (e.g. `2026`), `intake` (`September` | `February` | `Spring` | `Fall`), `startDate`, `endDate`, `status` (`Active` | `Upcoming` | `Closed`), `timestamps`.
8. **`course_years`** (NEW)
   - `_id`, `courseId` (ref `courses`, indexed), `yearNumber` (1..6), `label` (e.g. `Year 1`, `Year 2`), `isActive`, `timestamps`.
   - Unique index: `{ courseId: 1, yearNumber: 1 }`.

---

### C. Dynamic Fee Package Builder
9. **`fee_packages`** (NEW)
   - `_id`, `packageCode` (unique), `name`, `countryId`, `universityId`, `courseId`, `academicSessionId`, `currency` (`USD` | `INR` | `EUR`), `totalCompulsoryAmount`, `totalOptionalAmount`, `grandTotalAmount`, `currentVersion` (number, starts at 1), `status` (`Active` | `Draft` | `Archived`), `createdBy`, `updatedBy`, `timestamps`.
   - Unique index: `{ universityId: 1, courseId: 1, academicSessionId: 1 }`.
10. **`fee_components`** (NEW)
    - `_id`, `feePackageId` (ref `fee_packages`, indexed), `courseYearId` (ref `course_years`, nullable for one-time), `yearNumber` (0 for one-time, 1..6 for yearly), `componentName` (`Tuition Fee` | `Hostel Fee` | `Mess Fee` | `Visa Fee` | `Residence Permit` | `Insurance` | `Medical` | `Airport Pickup` | `Registration Fee` | `Other Charges`), `customLabel`, `amount` (min 0), `currency`, `isCompulsory: boolean`, `dueDate`, `billingFrequency` (`One-Time` | `Annual` | `Semester` | `Instalment`), `isActive: boolean`, `sortOrder`, `timestamps`.
11. **`package_versions`** (NEW)
    - `_id`, `feePackageId` (ref `fee_packages`, indexed), `versionNumber`, `snapshotComponents: [...]`, `grandTotalAmount`, `changeSummary`, `createdBy`, `createdAt`.
    - Unique index: `{ feePackageId: 1, versionNumber: 1 }`.

---

### D. Students, Admissions & Education
12. **`students`** (Upgraded from `StudentPortalAccount`)
    - `_id`, `studentId` (unique, e.g. `RARE-2027-0001`), `username` (unique), `passwordHash` (bcrypt — NEVER plain text), `mustChangePassword` (boolean, default `true`), `passwordChangedAt`, `fullName`, `fatherName`, `motherName`, `guardianName`, `dateOfBirth`, `gender`, `nationality`, `mobile`, `whatsapp`, `email`, `address: { line1, city, state, pincode, country }`, `emergencyContact: { name, relation, phone }`, `passport: { applicable, number, issueDate, expiryDate, placeOfIssue }`, `assignedEmployeeId` (ref `users`, indexed), `avatarUrl`, `isActive`, `createdBy`, `timestamps`.
    - Unique indexes: `{ studentId: 1 }`, `{ username: 1 }`, sparse unique `{ "passport.number": 1 }`.
13. **`admissions`** (NEW)
    - `_id`, `applicationRef` (unique), `studentId` (ref `students`, indexed), `countryId`, `universityId`, `courseId`, `academicSessionId`, `intake`, `admissionYear`, `assignedEmployeeId` (ref `users`, indexed), `currentStage` (`Registration` | `Documentation` | `University Application` | `University Decision` | `Admission Letter` | `Visa Processing` | `Travel & Departure` | `University Enrolment`), `currentStatus` (`In Progress` | `Action Required` | `Completed` | `On Hold` | `Withdrawn`), `stageHistory: [{ stage, status, updatedBy, updatedAt, remarks, evidenceDocId }]`, `timestamps`.
14. **`education_records`** (NEW)
    - `_id`, `studentId` (ref `students`, unique index), `tenth: { schoolOrBoard, passingYear, percentageOrMarks }`, `twelfth: { schoolOrBoard, passingYear, percentageOrMarks, pcbMarks }`, `neet: { year, score, rollNumber, qualified }`, `additionalQualifications`, `timestamps`.

---

### E. Versioned Private Document Management
15. **`student_documents`** (NEW)
    - `_id`, `studentId` (ref `students`, indexed), `admissionId` (ref `admissions`), `documentType` (`Passport` | `Photograph` | `10th Marksheet` | `12th Marksheet` | `NEET Scorecard` | `Birth Certificate` | `Medical Certificate` | `Other`), `label`, `currentStatus` (`Not Uploaded` | `Submitted` | `Under Review` | `Verified` | `Re-upload Required` | `Re-submitted` | `Rejected`), `currentVersion` (number), `versions: [{ versionNumber, storageKey, originalFileName, mimeType, sizeBytes, sha256, uploadedByRole, uploadedById, uploadedAt, status, reviewedBy, reviewedAt, remarks }]`, `isMandatory`, `timestamps`.
    - Note: Previous entries in `versions[]` are **append-only** and never overwritten or deleted during correction workflows.
16. **`document_reviews`** (NEW)
    - `_id`, `studentDocumentId` (ref `student_documents`, indexed), `studentId`, `versionNumber`, `action` (`Under Review` | `Verified` | `Re-upload Required` | `Rejected`), `remarks`, `reviewedBy` (ref `users`), `reviewedAt`.
17. **`document_exceptions`** (NEW)
    - `_id`, `studentDocumentId`, `studentId`, `reason`, `approvedBy` (ref `users` — Super Admin only), `validUntil`, `status` (`Active` | `Resolved` | `Expired`), `createdAt`.

---

### F. Financial Ledger, Payments, Approvals, Receipts & Refunds
18. **`student_fee_accounts`** (NEW — Immutable Admission Snapshot)
    - `_id`, `studentId` (ref `students`, indexed), `admissionId` (ref `admissions`, unique), `sourceFeePackageId`, `sourcePackageVersion`, `currency`, `totalPayable`, `totalAdjustments`, `totalApprovedPaid`, `totalPendingApproval`, `totalCredits`, `remainingBalance`, `status` (`Unpaid` | `Partially Paid` | `Fully Paid` | `Overdue`), `snapshotCreatedAt`, `timestamps`.
19. **`student_fee_items`** (NEW — Component-wise Snapshot)
    - `_id`, `feeAccountId` (ref `student_fee_accounts`, indexed), `studentId` (indexed), `sourceComponentId`, `componentName`, `yearNumber`, `billingFrequency`, `isCompulsory`, `dueDate`, `currency`, `payableAmount`, `approvedAdjustments`, `approvedPaid`, `pendingApprovalAmount`, `applicableCredits`, `remainingBalance`, `status` (`Unpaid` | `Partially Paid` | `Fully Paid` | `Overdue`), `adjustmentHistory: [{ deltaAmount, reason, authorizedBy, authorizedAt }]`, `timestamps`.
20. **`payment_transactions`** (NEW)
    - `_id`, `paymentId` (unique, e.g. `PAY-2026-0001`), `studentId` (indexed), `admissionId`, `feeAccountId`, `feeItemId` (ref `student_fee_items`, indexed), `yearNumber`, `componentName`, `amount` (positive), `currency`, `exchangeRate` (default 1), `baseAmountINR`, `paymentDate`, `paymentMethod` (`Cash` | `UPI` | `Online Transfer` | `Bank Transfer`), `transactionRef` (sparse unique index for non-cash UTR/ref), `cashDetails: { provisionalReceiptNo, receivedByEmployeeId, collectionLocation }`, `proofStorageKey`, `employeeRemarks`, `submittedBy` (ref `users`, indexed), `submittedAt`, `status` (`Draft` | `Pending Approval` | `Under Review` | `Clarification Required` | `Approved` | `Rejected` | `Reversed` | `Refunded`), `clarificationRemarks`, `rejectionRemarks`, `approvedBy`, `approvedAt`, `receiptId`, `timestamps`.
21. **`payment_approvals`** (NEW)
    - `_id`, `paymentTransactionId` (ref `payment_transactions`, indexed), `action` (`Submitted` | `Under Review` | `Clarification Requested` | `Approved` | `Rejected`), `actorId` (ref `users`), `actorRole`, `remarks`, `createdAt`.
22. **`fee_ledger`** (NEW — Append-Only Financial Ledger)
    - `_id`, `ledgerRef` (unique), `studentId` (indexed), `feeAccountId` (indexed), `feeItemId` (indexed), `paymentTransactionId` (ref `payment_transactions`), `refundId` (ref `refunds`), `entryType` (`PAYMENT` | `ADJUSTMENT` | `REVERSAL` | `REFUND` | `CREDIT`), `direction` (`CREDIT` | `DEBIT`), `amount`, `currency`, `exchangeRate`, `balanceAfter`, `postedBy` (Super Admin ID), `postedAt`, `remarks`.
    - **Idempotency Unique Index:** `{ paymentTransactionId: 1, entryType: 1 }` (partial filter `entryType: "PAYMENT"`) → guarantees a payment can NEVER be posted twice.
23. **`receipts`** (NEW — Official Post-Approval PDF Receipts)
    - `_id`, `receiptNumber` (unique, e.g. `RG-RCPT-2026-0001`), `receiptType` (`OFFICIAL` | `PROVISIONAL_CASH`), `paymentTransactionId` (unique for `OFFICIAL`), `studentId` (indexed), `studentCode`, `studentName`, `universityName`, `courseName`, `componentName`, `amount`, `currency`, `paymentDate`, `paymentMethod`, `transactionRef`, `approvalRef`, `approvedByName`, `pdfStorageKey`, `issuedAt`, `isVoided`, `voidReason`.
24. **`refunds`** (NEW)
    - `_id`, `refundRef` (unique), `paymentTransactionId`, `studentId`, `feeAccountId`, `feeItemId`, `type` (`REFUND` | `REVERSAL`), `amount`, `currency`, `reason`, `processedBy` (Super Admin only), `processedAt`, `ledgerEntryId`, `timestamps`.

---

### G. Notifications & Audit Logs
25. **`notifications`** (`InAppNotification` upgraded)
    - `_id`, `recipientType` (`USER` | `STUDENT`), `recipientId` (indexed), `eventType` (11 SRS events), `title`, `message`, `entityType`, `entityId`, `actionUrl`, `isRead`, `readAt`, `channels: { inApp, emailStatus, whatsappStatus }`, `createdAt`.
26. **`audit_logs`** (`ActivityLog` upgraded — Immutable)
    - `_id`, `actorId`, `actorName`, `actorRole`, `action`, `module`, `entityType`, `entityId`, `beforeState`, `afterState`, `ipAddress`, `userAgent`, `createdAt`.
    - Indexes: `{ module: 1, createdAt: -1 }`, `{ actorId: 1, createdAt: -1 }`, `{ entityType: 1, entityId: 1 }`.
