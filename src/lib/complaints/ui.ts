export type ComplaintStatus =
  | "New"
  | "Assigned"
  | "Accepted"
  | "Contacted"
  | "In Progress"
  | "Resolved";

export type ComplaintPriority = "Low" | "Medium" | "High" | "Urgent";

export interface ComplaintUpdateItem {
  _id?: string;
  status: ComplaintStatus;
  note: string;
  actionType:
    | "registered"
    | "assigned"
    | "accepted"
    | "contacted"
    | "progress"
    | "resolved";
  updatedByName: string;
  updatedByEmail: string;
  updatedByRole: string;
  createdAt: string;
}

export interface ComplaintEmailLogItem {
  _id?: string;
  event:
    | "student_registered"
    | "employee_assigned"
    | "student_accepted"
    | "student_status_updated";
  to: string;
  status: "sent" | "failed" | "skipped";
  messageId?: string;
  error?: string;
  timestamp: string;
}

export interface ComplaintRecord {
  _id: string;
  complaintId: string;
  studentId?: string | null;
  studentCode?: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  studentCountry?: string;
  studentUniversity?: string;
  category: string;
  priority: ComplaintPriority;
  subject: string;
  description: string;
  status: ComplaintStatus;
  registeredBy: {
    userId: string;
    name: string;
    email: string;
    phone?: string;
  };
  assignedTo?: {
    userId: string;
    name: string;
    email: string;
    phone?: string;
    assignedCountry?: string;
    assignedUniversity?: string;
    assignedAt?: string;
    assignedByName?: string;
  } | null;
  acceptedAt?: string | null;
  contactedAt?: string | null;
  resolvedAt?: string | null;
  resolutionSummary?: string;
  updates: ComplaintUpdateItem[];
  emailLogs: ComplaintEmailLogItem[];
  createdAt: string;
  updatedAt: string;
}

export interface MongoliaEmployeeOption {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  designation?: string;
  assignedCountry?: string;
  assignedUniversity?: string;
  assignedUniversities?: string[];
}

export interface UniversityOption {
  name: string;
  country: string;
}

export interface StudentOption {
  _id: string;
  studentCode: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  university: string;
}

export const COMPLAINT_STATUS_ORDER: ComplaintStatus[] = [
  "New",
  "Assigned",
  "Accepted",
  "Contacted",
  "In Progress",
  "Resolved",
];

export const COMPLAINT_CATEGORIES = [
  "Hostel & Mess",
  "University & Academics",
  "Visa & Documentation",
  "Fees & Billing",
  "Health & Safety",
  "General Support",
] as const;

export const COMPLAINT_PRIORITIES: ComplaintPriority[] = [
  "Low",
  "Medium",
  "High",
  "Urgent",
];

export function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "New":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "Assigned":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "Accepted":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "Contacted":
      return "bg-sky-50 text-sky-700 border-sky-200";
    case "In Progress":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Resolved":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function getPriorityBadgeClass(priority: string): string {
  switch (priority) {
    case "Urgent":
      return "bg-rose-100 text-rose-800 border-rose-300";
    case "High":
      return "bg-orange-50 text-orange-700 border-orange-200";
    case "Medium":
      return "bg-slate-100 text-slate-700 border-slate-200";
    case "Low":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export function formatEmployeeOptionLabel(emp: MongoliaEmployeeOption): string {
  const unis =
    emp.assignedUniversities && emp.assignedUniversities.length > 0
      ? emp.assignedUniversities.join(", ")
      : emp.assignedUniversity || "All Campuses";
  return `${emp.name} • ${emp.assignedCountry || "Abroad"} (${unis}) • ${emp.email}${
    emp.phone ? ` • ${emp.phone}` : ""
  }`;
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}
