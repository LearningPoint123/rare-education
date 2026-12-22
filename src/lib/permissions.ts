export interface PermissionDefinition {
  key: string;
  group:
    | "Core & CRM"
    | "Students & Admissions"
    | "Accounts, Fees & Inventory"
    | "HR, Staff & Attendance"
    | "Website CMS";
  label: string;
  description: string;
  routes: string[];
  colorClass: string;
}

export const PERMISSION_GROUPS: PermissionDefinition["group"][] = [
  "Core & CRM",
  "Students & Admissions",
  "Accounts, Fees & Inventory",
  "HR, Staff & Attendance",
  "Website CMS",
];

export const ADMIN_PERMISSIONS: PermissionDefinition[] = [
  // 1. Core & CRM
  {
    key: "dashboard",
    group: "Core & CRM",
    label: "Dashboard & Leads CRM",
    description: "View main dashboard KPIs, student leads pipeline & stages",
    routes: ["/admin"],
    colorClass: "bg-sky-50 text-sky-700 border-sky-200",
  },
  {
    key: "notifications",
    group: "Core & CRM",
    label: "Notifications & Enquiries",
    description: "View website enquiries, contact alerts & approval notifications",
    routes: ["/admin/notifications"],
    colorClass: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },

  // 2. Students & Admissions (Per-Page Granular)
  {
    key: "portal_master",
    group: "Students & Admissions",
    label: "Portal Countries, Unis & Courses",
    description: "Manage internal portal countries, universities, logos & courses",
    routes: ["/admin/portal-master"],
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    key: "students_directory",
    group: "Students & Admissions",
    label: "Students Directory",
    description: "View enrolled students list, edit profiles & print A4 admission letters",
    routes: ["/admin/students"],
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    key: "students_register",
    group: "Students & Admissions",
    label: "Register New Student",
    description: "Admit new students with personal details, documents & fee setup",
    routes: ["/admin/students/register"],
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    key: "fee_structures",
    group: "Students & Admissions",
    label: "University Fee Structures",
    description: "View & manage year-wise university fee templates, sessions & components",
    routes: ["/admin/fee-structures"],
    colorClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    key: "university_fees",
    group: "Students & Admissions",
    label: "University Fee Approvals & Ledger",
    description: "Submit university fee payment proofs & manage Super Admin approval queue",
    routes: ["/admin/university-fees"],
    colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  {
    key: "letters",
    group: "Students & Admissions",
    label: "Admission & Agreement Letters",
    description: "Generate official A4 admission letters & 2-page partner agreements",
    routes: ["/admin/letters"],
    colorClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    key: "medical_certificates",
    group: "Students & Admissions",
    label: "Medical Certificates & Lab Reports",
    description: "Generate & print 6-form medical fitness certificates & lab test reports with shared branding",
    routes: ["/admin/medical-certificates"],
    colorClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
  {
    key: "reports",
    group: "Students & Admissions",
    label: "Reports & History",
    description: "View & export admissions, fees, salaries, kitchen & letter reports",
    routes: ["/admin/reports"],
    colorClass: "bg-cyan-50 text-cyan-700 border-cyan-200",
  },
  {
    key: "complaints_india",
    group: "Students & Admissions",
    label: "Complaints: India Support Desk",
    description: "Register student complaints, assign Country/University staff & monitor all updates",
    routes: ["/admin/complaints", "/admin/complaints/create"],
    colorClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    key: "complaints_mongolia",
    group: "Students & Admissions",
    label: "Complaints: Country / University Support Desk",
    description: "Dedicated assigned queue to accept, contact students & resolve country/university complaints",
    routes: ["/admin/complaints/assigned", "/admin/complaints"],
    colorClass: "bg-amber-50 text-amber-800 border-amber-200",
  },

  // 3. Accounts, Fees & Inventory (Per-Page Granular)
  {
    key: "invoices",
    group: "Accounts, Fees & Inventory",
    label: "Invoicing & Billing",
    description: "Create fee invoices, manage customers & company billing settings",
    routes: ["/admin/invoices"],
    colorClass: "bg-blue-50 text-blue-700 border-blue-200",
  },
  {
    key: "fees",
    group: "Accounts, Fees & Inventory",
    label: "Student Fee Receipts",
    description: "Record & track student fee receipts and deposits",
    routes: ["/admin/fees"],
    colorClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    key: "salaries",
    group: "Accounts, Fees & Inventory",
    label: "Staff Salaries & Payouts",
    description: "Process monthly staff retainers, commissions & salary payouts",
    routes: ["/admin/salaries"],
    colorClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  {
    key: "office_expenses",
    group: "Accounts, Fees & Inventory",
    label: "Office Expenses",
    description: "Add, edit, view, export & print daily office expenses",
    routes: ["/admin/expenses"],
    colorClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    key: "inventory",
    group: "Accounts, Fees & Inventory",
    label: "Kitchen Store & Inventory",
    description: "Manage hostel mess stock, inspections, market slips & suppliers",
    routes: ["/admin/inventory"],
    colorClass: "bg-orange-50 text-orange-700 border-orange-200",
  },

  // 4. HR, Staff & Attendance (Per-Page Granular)
  {
    key: "self_attendance",
    group: "HR, Staff & Attendance",
    label: "Self Attendance & Leave",
    description: "Mark daily personal Check-In / Check-Out & apply for leave",
    routes: ["/admin/attendance"],
    colorClass: "bg-teal-50 text-teal-700 border-teal-200",
  },
  {
    key: "attendance",
    group: "HR, Staff & Attendance",
    label: "Team Attendance Manager",
    description: "View, edit & approve daily attendance and leaves for all staff",
    routes: ["/admin/attendance"],
    colorClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  {
    key: "employees",
    group: "HR, Staff & Attendance",
    label: "Employees, Partners & Permissions",
    description: "Create/edit staff & official partner accounts, compensation & portal permissions",
    routes: ["/admin/employees", "/admin/partners", "/admin/register"],
    colorClass: "bg-rose-50 text-rose-700 border-rose-200",
  },
  {
    key: "activity_logs",
    group: "HR, Staff & Attendance",
    label: "Audit & Activity Logs",
    description: "Inspect complete system audit trail & staff activity logs",
    routes: ["/admin/activity-logs"],
    colorClass: "bg-slate-100 text-slate-700 border-slate-200",
  },

  // 5. Website CMS (Per-Page Granular)
  {
    key: "cms_universities",
    group: "Website CMS",
    label: "CMS: Website Countries & Unis",
    description: "Edit public website partner countries, universities & courses",
    routes: ["/admin/universities", "/admin/courses"],
    colorClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    key: "cms_blogs",
    group: "Website CMS",
    label: "CMS: Blogs & Articles",
    description: "Create, edit & publish SEO blog articles and cover images",
    routes: ["/admin/blogs"],
    colorClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    key: "cms_banners",
    group: "Website CMS",
    label: "CMS: Hero Banners & Slider",
    description: "Manage homepage hero slider banners & promotional visuals",
    routes: ["/admin/banners"],
    colorClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    key: "cms_homepage",
    group: "Website CMS",
    label: "CMS: Homepage Sections & Popup",
    description: "Edit homepage dynamic sections & Lead/B2B modal popup",
    routes: ["/admin/homepage-sections", "/admin/popup"],
    colorClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    key: "cms_testimonials",
    group: "Website CMS",
    label: "CMS: Testimonials & FAQs",
    description: "Manage student video/text reviews & homepage FAQ items",
    routes: ["/admin/testimonials", "/admin/faqs"],
    colorClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    key: "cms_resources",
    group: "Website CMS",
    label: "CMS: Events, Gallery & Careers",
    description: "Manage campus gallery, events & career job postings",
    routes: ["/admin/resources", "/admin/careers"],
    colorClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    key: "cms_media",
    group: "Website CMS",
    label: "CMS: Media Library (WebP)",
    description: "Upload, compress & convert website images to WebP",
    routes: ["/admin/media"],
    colorClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
  {
    key: "cms_settings",
    group: "Website CMS",
    label: "CMS: Branding & Site Settings",
    description: "Edit website logo, contact info, social links & settings",
    routes: ["/admin/branding", "/admin/settings"],
    colorClass: "bg-purple-50 text-purple-700 border-purple-200",
  },
];

export const ALL_PERMISSION_KEYS = ADMIN_PERMISSIONS.map((p) => p.key);

// Backward compatibility: map old grouped keys to new per-page keys
const LEGACY_PERMISSION_MAP: Record<string, string[]> = {
  students: [
    "portal_master",
    "students_directory",
    "students_register",
    "fee_structures",
    "university_fees",
    "letters",
    "medical_certificates",
    "reports",
  ],
  fees_salaries: ["fees", "salaries"],
  complaints: ["complaints_india", "complaints_mongolia"],
  employees: ["employees", "activity_logs"],
  cms: [
    "cms_universities",
    "cms_blogs",
    "cms_banners",
    "cms_homepage",
    "cms_testimonials",
    "cms_resources",
    "cms_media",
    "cms_settings",
  ],
};

export function expandLegacyPermissions(keys: string[] | undefined): string[] {
  if (!Array.isArray(keys)) return [];
  const expanded = new Set<string>();
  for (const k of keys) {
    if (ALL_PERMISSION_KEYS.includes(k)) {
      expanded.add(k);
    }
    if (LEGACY_PERMISSION_MAP[k]) {
      for (const child of LEGACY_PERMISSION_MAP[k]) {
        expanded.add(child);
      }
    }
  }
  return Array.from(expanded);
}

export const PERMISSION_PRESETS: { name: string; keys: string[] }[] = [
  {
    name: "Attendance Only Staff",
    keys: ["self_attendance"],
  },
  {
    name: "Admission Counselor",
    keys: [
      "dashboard",
      "students_directory",
      "students_register",
      "fee_structures",
      "university_fees",
      "notifications",
      "self_attendance",
    ],
  },
  {
    name: "Accountant & Billing",
    keys: [
      "dashboard",
      "invoices",
      "fees",
      "salaries",
      "office_expenses",
      "university_fees",
      "reports",
      "notifications",
      "self_attendance",
    ],
  },
  {
    name: "Kitchen / Hostel Manager",
    keys: ["inventory", "self_attendance"],
  },
  {
    name: "CMS & Marketing Editor",
    keys: [
      "cms_universities",
      "cms_blogs",
      "cms_banners",
      "cms_homepage",
      "cms_testimonials",
      "cms_resources",
      "cms_media",
      "notifications",
      "self_attendance",
    ],
  },
  {
    name: "HR & Attendance Lead",
    keys: ["self_attendance", "attendance", "employees", "activity_logs", "salaries"],
  },
  {
    name: "India Support (Complaints)",
    keys: [
      "dashboard",
      "students_directory",
      "complaints_india",
      "notifications",
      "self_attendance",
    ],
  },
  {
    name: "Country / University Support (Complaints)",
    keys: [
      "complaints_mongolia",
      "notifications",
      "self_attendance",
    ],
  },
  {
    name: "Official Partner (Admissions & Fees)",
    keys: [
      "dashboard",
      "students_directory",
      "students_register",
      "fee_structures",
      "university_fees",
      "letters",
      "notifications",
    ],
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
  if (permissions.includes(requiredKey)) return true;

  // Check if user has a legacy group key covering this granular key
  for (const [legacyKey, children] of Object.entries(LEGACY_PERMISSION_MAP)) {
    if (permissions.includes(legacyKey) && children.includes(requiredKey)) {
      return true;
    }
  }

  // If checking a legacy group key directly, return true if ANY child key is granted
  if (LEGACY_PERMISSION_MAP[requiredKey]) {
    return LEGACY_PERMISSION_MAP[requiredKey].some((child) => permissions.includes(child));
  }

  return false;
}

export function getPermissionForPath(pathname: string): string | null {
  if (pathname === "/admin") return "dashboard";

  // Match longest route prefix first so /admin/students/register beats /admin/students
  let bestKey: string | null = null;
  let bestLen = -1;

  for (const perm of ADMIN_PERMISSIONS) {
    for (const route of perm.routes) {
      if (route === "/admin") continue;
      if (pathname === route || pathname.startsWith(`${route}/`)) {
        if (route.length > bestLen) {
          bestLen = route.length;
          bestKey = perm.key;
        }
      }
    }
  }
  return bestKey;
}

export function canAccessPath(
  role: string | undefined,
  permissions: string[] | undefined,
  pathname: string
): boolean {
  if (role === "admin") return true;
  if (
    pathname === "/employee" ||
    pathname.startsWith("/employee/") ||
    pathname === "/admin/attendance" ||
    pathname.startsWith("/admin/attendance/")
  ) {
    return true;
  }
  if (
    pathname === "/admin/complaints/staff" ||
    pathname.startsWith("/admin/complaints/staff/") ||
    pathname === "/admin/email-settings" ||
    pathname.startsWith("/admin/email-settings/")
  ) {
    return role === "admin";
  }
  if (
    pathname === "/admin/complaints/create" ||
    pathname.startsWith("/admin/complaints/create/")
  ) {
    return hasPermission(role, permissions, "complaints_india");
  }
  if (
    pathname === "/admin/complaints/assigned" ||
    pathname.startsWith("/admin/complaints/assigned/")
  ) {
    return hasPermission(role, permissions, "complaints_mongolia");
  }
  if (
    pathname === "/admin/complaints/notifications" ||
    pathname.startsWith("/admin/complaints/notifications/")
  ) {
    return (
      hasPermission(role, permissions, "complaints_india") ||
      hasPermission(role, permissions, "complaints_mongolia")
    );
  }
  if (pathname === "/admin/complaints") {
    return (
      hasPermission(role, permissions, "complaints_india") ||
      hasPermission(role, permissions, "complaints_mongolia")
    );
  }
  if (pathname.startsWith("/admin/complaints/")) {
    return (
      hasPermission(role, permissions, "complaints_india") ||
      hasPermission(role, permissions, "complaints_mongolia")
    );
  }
  const required = getPermissionForPath(pathname);
  if (!required) return true;
  return hasPermission(role, permissions, required);
}
