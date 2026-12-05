export interface PermissionDefinition {
  key: string;
  label: string;
  description: string;
  routes: string[];
  colorClass: string;
}

export const ADMIN_PERMISSIONS: PermissionDefinition[] = [
  {
    key: "dashboard",
    label: "Leads & Admissions CRM",
    description: "View dashboard KPIs, student leads pipeline, stages, and add new leads",
    routes: ["/admin"],
    colorClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    key: "students",
    label: "Students, University Fees, Letters & Reports",
    description: "Register students, manage enrolled students directory, submit university fee updates, view fee structures & generate letters",
    routes: [
      "/admin/students",
      "/admin/students/register-portal",
      "/admin/university-fees",
      "/admin/fee-structures",
      "/admin/letters",
      "/admin/reports",
    ],
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    key: "invoices",
    label: "Invoicing & Billing",
    description: "Generate fee invoices, manage customers, and update bank/company billing settings",
    routes: ["/admin/invoices"],
    colorClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    key: "fees_salaries",
    label: "Fees & Staff Salaries",
    description: "Record student fee receipts and process coordinator/staff salary disbursements",
    routes: ["/admin/fees", "/admin/salaries"],
    colorClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    key: "office_expenses",
    label: "Office Expenses",
    description: "Add, edit, view, export, and print daily office expenses",
    routes: ["/admin/expenses"],
    colorClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    key: "inventory",
    label: "Kitchen Store & Inventory",
    description: "Manage hostel mess stock, inspections, market slips, suppliers & purchase payments",
    routes: ["/admin/inventory"],
    colorClass: "bg-orange-50 text-orange-700 border-orange-200",
  },
  {
    key: "cms",
    label: "Website CMS & Destinations",
    description: "Edit countries, universities, courses, banners, homepage popup, testimonials, FAQs & blogs",
    routes: [
      "/admin/universities",
      "/admin/courses",
      "/admin/banners",
      "/admin/homepage-sections",
      "/admin/popup",
      "/admin/testimonials",
      "/admin/faqs",
      "/admin/blogs",
      "/admin/branding",
      "/admin/settings",
    ],
    colorClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    key: "notifications",
    label: "Notifications & Enquiries",
    description: "View website contact/popup enquiry alerts and synchronize student inquiries",
    routes: ["/admin/notifications"],
    colorClass: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  {
    key: "employees",
    label: "Employees & Audit Logs",
    description: "Create/delete staff accounts, assign/remove permissions, and inspect activity logs",
    routes: ["/admin/employees", "/admin/activity-logs", "/admin/register"],
    colorClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    key: "self_attendance",
    label: "Self Attendance & Leave",
    description: "Log in daily to mark personal Check-In / Check-Out, work mode & apply for leave",
    routes: ["/admin/attendance"],
    colorClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
  {
    key: "attendance",
    label: "Team Attendance Manager",
    description: "View, manage, mark, edit & approve daily attendance and leave requests for all staff",
    routes: ["/admin/attendance"],
    colorClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
];

export const ALL_PERMISSION_KEYS = ADMIN_PERMISSIONS.map((p) => p.key);

export const PERMISSION_PRESETS: { name: string; keys: string[] }[] = [
  {
    name: "Attendance Only Staff",
    keys: ["self_attendance"],
  },
  {
    name: "Admission Counselor",
    keys: ["dashboard", "students", "notifications", "self_attendance"],
  },
  {
    name: "Accountant & Billing",
    keys: ["dashboard", "invoices", "fees_salaries", "office_expenses", "notifications", "self_attendance"],
  },
  {
    name: "Kitchen / Hostel Manager",
    keys: ["inventory", "self_attendance"],
  },
  {
    name: "CMS & Marketing Editor",
    keys: ["cms", "notifications", "self_attendance"],
  },
  {
    name: "HR & Attendance Lead",
    keys: ["self_attendance", "attendance", "employees", "fees_salaries"],
  },
  {
    name: "Full Manager",
    keys: ALL_PERMISSION_KEYS,
  },
];

export function hasPermission(
  role: string | undefined,
  permissions: string[] | undefined,
  requiredKey: string
): boolean {
  if (role === "admin") return true;
  if (!Array.isArray(permissions)) return false;
  return permissions.includes(requiredKey);
}

export function getPermissionForPath(pathname: string): string | null {
  if (pathname === "/admin") return "dashboard";
  for (const perm of ADMIN_PERMISSIONS) {
    for (const route of perm.routes) {
      if (route === "/admin") continue;
      if (pathname === route || pathname.startsWith(`${route}/`)) {
        return perm.key;
      }
    }
  }
  return null;
}

export function canAccessPath(
  role: string | undefined,
  permissions: string[] | undefined,
  pathname: string
): boolean {
  if (role === "admin") return true;
  // Every authenticated employee can access their own employee dashboard, attendance, student registration, university fee submission, and notifications
  if (
    pathname === "/employee" ||
    pathname.startsWith("/employee/") ||
    pathname === "/admin/attendance" ||
    pathname.startsWith("/admin/attendance/") ||
    pathname === "/admin/students/register-portal" ||
    pathname === "/admin/university-fees" ||
    pathname === "/admin/fee-structures" ||
    pathname === "/admin/notifications"
  ) {
    return true;
  }
  const required = getPermissionForPath(pathname);
  if (!required) return true;
  return hasPermission(role, permissions, required);
}
