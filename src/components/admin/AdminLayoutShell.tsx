"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, Lock, ExternalLink, ShieldAlert, Bell, MessageSquareWarning } from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import { canAccessPath, ADMIN_PERMISSIONS, hasPermission } from "@/lib/permissions";

export default function AdminLayoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin/login";
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [adminName, setAdminName] = useState("Rare Admin");
  const [userRole, setUserRole] = useState("admin");
  const [staffSource, setStaffSource] = useState<"user" | "complaint_staff">("user");
  const [accountType, setAccountType] = useState<"staff" | "partner">("staff");
  const [teamType, setTeamType] = useState<"india" | "overseas" | "">("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadComplaintNotifications, setUnreadComplaintNotifications] = useState(0);

  useEffect(() => {
    if (isLoginPage) return;
    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) {
          setIsAuthenticated(true);
          res.json().then((data) => {
            if (data.user?.name) setAdminName(data.user.name);
            if (data.user?.role) setUserRole(data.user.role);
            if (data.user?.staffSource) setStaffSource(data.user.staffSource);
            if (data.user?.accountType) setAccountType(data.user.accountType);
            if (data.user?.teamType) setTeamType(data.user.teamType);
            if (Array.isArray(data.user?.permissions)) {
              setPermissions(data.user.permissions);
            }
          });
        } else {
          setIsAuthenticated(false);
        }
      })
      .catch(() => {
        setIsAuthenticated(false);
      });

    // Fetch unread website notifications count
    fetch("/api/notifications", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && typeof data.unreadCount === "number") {
          setUnreadNotifications(data.unreadCount);
        }
      })
      .catch(() => {});

    // Fetch unread complaint notifications count (separate system)
    fetch("/api/complaints/notifications", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && typeof data.unreadCount === "number") {
          setUnreadComplaintNotifications(data.unreadCount);
        }
      })
      .catch(() => {});
  }, [isLoginPage, pathname]);

  useEffect(() => {
    const handleNotifUpdate = (e: Event) => {
      const custom = e as CustomEvent<{ unreadCount?: number }>;
      if (typeof custom.detail?.unreadCount === "number") {
        setUnreadNotifications(custom.detail.unreadCount);
      }
    };
    const handleComplaintNotifUpdate = (e: Event) => {
      const custom = e as CustomEvent<{ unreadCount?: number }>;
      if (typeof custom.detail?.unreadCount === "number") {
        setUnreadComplaintNotifications(custom.detail.unreadCount);
      }
    };
    const handleComplaintsChanged = () => {
      fetch("/api/complaints/notifications", { cache: "no-store" })
        .then((res) => res.json())
        .then((data) => {
          if (data.success && typeof data.unreadCount === "number") {
            setUnreadComplaintNotifications(data.unreadCount);
          }
        })
        .catch(() => {});
    };
    window.addEventListener("rare:notifications-updated", handleNotifUpdate);
    window.addEventListener("rare:complaint-notifications-updated", handleComplaintNotifUpdate);
    window.addEventListener("rare:complaints-updated", handleComplaintsChanged);
    return () => {
      window.removeEventListener("rare:notifications-updated", handleNotifUpdate);
      window.removeEventListener("rare:complaint-notifications-updated", handleComplaintNotifUpdate);
      window.removeEventListener("rare:complaints-updated", handleComplaintsChanged);
    };
  }, []);

  if (isLoginPage) {
    return <div className="min-h-screen bg-[#f1f5f9] admin-font-clear">{children}</div>;
  }

  // Determine section title
  const getPageTitle = () => {
    if (pathname === "/admin") return "Admissions & Operations Hub";
    if (pathname === "/admin/students") return "Student Registration & Directory Hub";
    if (pathname === "/admin/students/register") return "Register New Candidate";
    if (pathname === "/admin/courses") return "Courses & Academic Programs Master";
    if (pathname === "/admin/letters/admission") return "Admission Letter Generation Engine";
    if (pathname === "/admin/letters/agreement") return "Partner Agreement & Authorization Letter Workflow";
    if (pathname === "/admin/letters") return "Letter Generation Workflows";
    if (pathname === "/admin/medical-certificates") return "Medical Certificates & Lab Reports (6 Forms)";
    if (pathname === "/admin/reports") return "Reports & Document History";
    if (pathname === "/admin/complaints") return "India Support Desk Panel";
    if (pathname === "/admin/complaints/create") return "Register Student Complaint";
    if (pathname === "/admin/complaints/assigned") return "Country / University Support Panel";
    if (pathname === "/admin/complaints/staff") return "Complaint Support Staff (India & Universities)";
    if (pathname === "/admin/complaints/notifications") return "Complaint Notifications";
    if (pathname.startsWith("/admin/complaints/")) return "Complaint Details & Resolution";
    if (pathname.startsWith("/admin/letters/preview/")) return "Official Document Print Sheet";
    if (pathname === "/admin/register") return "Super Admin Account Registration";
    if (pathname === "/admin/universities") return "Partner Universities & Study Cities";
    if (pathname === "/admin/invoices") return "Invoices & Billing Hub";
    if (pathname === "/admin/invoices/create") return "Generate Invoice / Fee Receipt";
    if (pathname === "/admin/invoices/customers") return "Customers & Student Clients";
    if (pathname === "/admin/invoices/settings") return "Company & Bank Settings";
    if (pathname === "/admin/fees") return "Student Fees & Accounts Portal";
    if (pathname === "/admin/salaries") return "Staff & Coordinator Salary Management";
    if (pathname === "/admin/expenses" || pathname.startsWith("/admin/expenses/")) return "Office Expenses";
    if (pathname.startsWith("/admin/invoices/")) return "Invoice Details";

    // Store & Inventory
    if (pathname === "/admin/inventory") return "Kitchen Inventory Dashboard";
    if (pathname === "/admin/inventory/inspections") return "Kitchen Inspection & Market Slips";
    if (pathname === "/admin/inventory/inspections/create") return "New Kitchen Stock Inspection";
    if (pathname === "/admin/inventory/inspections/ration-config") return "Hostel Ration Configuration";
    if (pathname.includes("/admin/inventory/inspections/") && pathname.endsWith("/slip")) return "Printable Market Purchase Slip";
    if (pathname === "/admin/inventory/purchases/create") return "New Inward Purchase Entry";
    if (pathname === "/admin/inventory/purchases") return "Inward Purchases History";
    if (pathname === "/admin/inventory/items") return "Kitchen Current Stock Master";
    if (pathname === "/admin/inventory/store") return "Physical Stock Update & Audit";
    if (pathname === "/admin/inventory/adjustments") return "Stock Adjustments & Wastage";
    if (pathname === "/admin/inventory/suppliers") return "Wholesale Suppliers Management";
    if (pathname === "/admin/inventory/payments") return "Purchase Payments Ledger";
    if (pathname === "/admin/inventory/reports/monthly") return "Monthly Kitchen Inward Report";

    // Management
    if (pathname === "/admin/attendance") return "Daily Attendance & Leave Hub";
    if (pathname === "/admin/activity-logs") return "User Activity & Audit Logs";
    if (pathname === "/admin/employees") return "Employees & Roles Management";
    if (pathname === "/admin/partners") return "Official Partners & Agents Management";
    if (pathname === "/admin/notifications") return "In-App Notifications Center";

    // CMS & Overseas
    if (pathname === "/admin/testimonials") return "Testimonials & Partner Reviews Hub";
    if (pathname === "/admin/universities") return "Countries, Universities & Courses";
    if (pathname === "/admin/banners") return "Hero Banner Slider Manager";
    if (pathname === "/admin/homepage-sections") return "Homepage Dynamic Sections CMS";
    if (pathname === "/admin/popup") return "Homepage Lead & B2B Popup Manager";
    if (pathname === "/admin/branding") return "Branding & Logos";
    if (pathname === "/admin/blogs") return "Blog & News Articles";
    if (pathname.startsWith("/admin/blogs/editor")) return "Blog & AIOSEO Editor";
    if (pathname.startsWith("/admin/blogs/seo")) return "Blog SEO Audit Dashboard";
    if (pathname === "/admin/settings") return "Global Site Settings";
    return "Rare Admin Portal";
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-black admin-font-clear antialiased flex flex-col">
      <AdminSidebar />
      <div className="md:pl-64 flex flex-col flex-1 min-h-screen bg-[#f8fafc] print:pl-0 print:bg-white">
        {/* Warning banner if not authenticated in dev */}
        {isAuthenticated === false && (
          <div className="bg-amber-400 text-slate-950 px-4 py-2 text-xs font-semibold flex items-center justify-between border-b border-amber-500 shadow-xs sticky top-0 z-30 print:hidden">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 text-slate-950 shrink-0" />
              <span>
                Not logged in as Admin. Edits in dev mode are allowed, but sign in to ensure full administrative access.
              </span>
            </div>
            <Link
              href="/admin/login"
              className="inline-flex items-center space-x-1 px-3 py-1 bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors shrink-0 text-xs font-bold"
            >
              <Lock className="w-3 h-3" />
              <span>Sign In</span>
            </Link>
          </div>
        )}

        {/* Minimal Top Navbar */}
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-sm border-b border-slate-200/70 px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="hidden sm:inline-flex items-center text-xs font-medium text-slate-400 shrink-0">
              {staffSource === "complaint_staff"
                ? teamType === "india"
                  ? "India Support Desk"
                  : "University Support Desk"
                : accountType === "partner"
                ? "Official Partner Portal"
                : "Rare Overseas ERP"}
            </span>
            <span className="text-slate-300 hidden sm:inline text-xs">/</span>
            <h2 className="text-sm font-semibold text-slate-900 tracking-tight truncate">
              {getPageTitle()}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {staffSource !== "complaint_staff" && (
              <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 mr-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Fall 2026-27 Intake</span>
              </span>
            )}

            {/* Dedicated Complaint Notifications Bell (Separate from Website Inquiries) */}
            {(userRole === "admin" ||
              hasPermission(userRole, permissions, "complaints_india") ||
              hasPermission(userRole, permissions, "complaints_mongolia")) && (
              <Link
                href="/admin/complaints/notifications"
                className="relative p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 rounded-lg transition-colors"
                title="Complaint Notifications"
                aria-label="Complaint Notifications"
              >
                <MessageSquareWarning className="w-4 h-4" />
                {unreadComplaintNotifications > 0 && (
                  <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 bg-rose-600 text-white text-[9px] font-semibold rounded-full flex items-center justify-center ring-2 ring-white">
                    {unreadComplaintNotifications > 99 ? "99+" : unreadComplaintNotifications}
                  </span>
                )}
              </Link>
            )}

            {/* Website Notifications & Inquiries Bell */}
            {(userRole === "admin" || hasPermission(userRole, permissions, "notifications")) && (
              <Link
                href="/admin/notifications"
                className="relative p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 rounded-lg transition-colors"
                title="Notifications & Inquiries Desk"
                aria-label="Notifications & Inquiries Desk"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 bg-slate-900 text-white text-[9px] font-semibold rounded-full flex items-center justify-center ring-2 ring-white">
                    {unreadNotifications > 99 ? "99+" : unreadNotifications}
                  </span>
                )}
              </Link>
            )}

            {staffSource !== "complaint_staff" && (
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 px-2.5 py-1.5 rounded-lg transition-colors"
                title="View Website"
              >
                <span className="hidden sm:inline">Website</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}

            <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />

            <div className="flex items-center gap-2 pl-1">
              <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-semibold text-[11px] flex items-center justify-center">
                {adminName.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs font-medium text-slate-700 hidden md:inline truncate max-w-[120px]">
                {adminName}
              </span>
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6 print:p-0 print:max-w-none print:space-y-0">
          {isAuthenticated === true && !canAccessPath(userRole, permissions, pathname) ? (
            <div className="bg-white rounded-3xl border border-rose-200 p-8 sm:p-12 text-center max-w-xl mx-auto my-8 shadow-sm space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-700 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
                  Access Restricted
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-2">
                  Permission Required for This Section
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  You do not have active permission to open this module. Ask your Super Admin to grant access from Employees &amp; Permissions.
                </p>
              </div>
              {permissions.length > 0 && (
                <div className="pt-2">
                  <Link
                    href={
                      ADMIN_PERMISSIONS.find((p) => p.key === permissions[0])?.routes[0] || "/admin"
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#002147] hover:bg-[#001733] text-white text-xs font-bold transition-colors"
                  >
                    Go to Allowed Workspace
                  </Link>
                </div>
              )}
            </div>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
