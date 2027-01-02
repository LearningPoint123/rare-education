"use client";

import { useState, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  Lock,
  ExternalLink,
  ShieldAlert,
  Bell,
  MessageSquareWarning,
  LogOut,
  ChevronDown,
  Check,
  Palette,
} from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import { canAccessPath, ADMIN_PERMISSIONS, hasPermission } from "@/lib/permissions";
import {
  AdminThemeMode,
  ADMIN_THEME_OPTIONS,
  ADMIN_THEME_EVENT,
  readStoredAdminTheme,
  saveAndBroadcastAdminTheme,
} from "@/lib/adminTheme";

export default function AdminLayoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";
  const [loggingOut, setLoggingOut] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [adminName, setAdminName] = useState("Rare Admin");
  const [userRole, setUserRole] = useState("admin");
  const [staffSource, setStaffSource] = useState<"user" | "complaint_staff">("user");
  const [accountType, setAccountType] = useState<"staff" | "partner">("staff");
  const [teamType, setTeamType] = useState<"india" | "overseas" | "">("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadComplaintNotifications, setUnreadComplaintNotifications] = useState(0);
  const [themeMode, setThemeMode] = useState<AdminThemeMode>("sidebar-dark");
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const themeDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const initialTheme = readStoredAdminTheme();
    queueMicrotask(() => setThemeMode(initialTheme));

    const handleThemeSync = (e: Event) => {
      const custom = e as CustomEvent<{ mode?: AdminThemeMode }>;
      if (custom.detail?.mode) {
        setThemeMode(custom.detail.mode);
      }
    };
    window.addEventListener(ADMIN_THEME_EVENT, handleThemeSync);
    return () => {
      window.removeEventListener(ADMIN_THEME_EVENT, handleThemeSync);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        themeDropdownRef.current &&
        !themeDropdownRef.current.contains(event.target as Node)
      ) {
        setThemeDropdownOpen(false);
      }
    };
    if (themeDropdownOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [themeDropdownOpen]);

  const handleSelectTheme = (nextMode: AdminThemeMode) => {
    setThemeMode(nextMode);
    saveAndBroadcastAdminTheme(nextMode);
    setThemeDropdownOpen(false);
  };

  const isDarkMain = themeMode === "dark";
  const currentThemeOption =
    ADMIN_THEME_OPTIONS.find((opt) => opt.id === themeMode) || ADMIN_THEME_OPTIONS[1];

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

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
      setLoggingOut(false);
    }
  };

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
    <div
      className={`min-h-screen admin-font-clear antialiased flex flex-col transition-colors duration-200 ${
        isDarkMain
          ? "admin-theme-dark bg-[#09090b] text-slate-100"
          : "bg-[#f3f6fc] text-black"
      }`}
    >
      <AdminSidebar />
      <div
        className={`md:pl-64 flex flex-col flex-1 min-h-screen transition-colors duration-200 print:pl-0 print:bg-white ${
          isDarkMain ? "bg-[#09090b]" : "bg-[#f3f6fc]"
        }`}
      >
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
              className="inline-flex items-center space-x-1 px-3 py-1 bg-[#0071E3] text-white rounded-md hover:bg-[#005bb8] transition-colors shrink-0 text-xs font-bold"
            >
              <Lock className="w-3 h-3" />
              <span>Sign In</span>
            </Link>
          </div>
        )}

        {/* Minimal Top Navbar */}
        <header
          className={`sticky top-0 z-20 backdrop-blur-sm border-b px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between transition-colors duration-200 print:hidden ${
            isDarkMain
              ? "bg-[#09090b]/95 border-[#27272a]"
              : "bg-white/90 border-slate-200/70"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`hidden sm:inline-flex items-center text-xs font-medium shrink-0 ${
                isDarkMain ? "text-slate-400" : "text-slate-400"
              }`}
            >
              {staffSource === "complaint_staff"
                ? teamType === "india"
                  ? "India Support Desk"
                  : "University Support Desk"
                : accountType === "partner"
                ? "Official Partner Portal"
                : "Rare Overseas ERP"}
            </span>
            <span className={`hidden sm:inline text-xs ${isDarkMain ? "text-slate-600" : "text-slate-300"}`}>/</span>
            <h2
              className={`text-sm font-semibold tracking-tight truncate ${
                isDarkMain ? "text-white" : "text-slate-900"
              }`}
            >
              {getPageTitle()}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {staffSource !== "complaint_staff" && (
              <span
                className={`hidden xl:inline-flex items-center gap-1.5 text-[11px] font-medium mr-1 ${
                  isDarkMain ? "text-slate-400" : "text-slate-500"
                }`}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span>Fall 2026-27 Intake</span>
              </span>
            )}

            {/* 3-Mode Admin Theme Dropdown */}
            <div className="relative" ref={themeDropdownRef}>
              <button
                type="button"
                onClick={() => setThemeDropdownOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  isDarkMain
                    ? "bg-[#18181b] hover:bg-[#27272a] text-slate-200 border-[#27272a]"
                    : "bg-slate-50/90 hover:bg-slate-100 text-slate-700 border-slate-200/90"
                }`}
                title="Change Admin Color Theme"
                aria-label="Change Admin Color Theme"
              >
                {/* Mini Dual-Tone Theme Swatch */}
                <span className="inline-flex w-4 h-3 rounded-[3px] overflow-hidden border border-slate-400/50 shrink-0">
                  <span
                    className={`w-1.5 h-full ${
                      themeMode === "light" ? "bg-white" : "bg-[#09090b]"
                    }`}
                  />
                  <span
                    className={`flex-1 h-full ${
                      themeMode === "dark" ? "bg-[#18181b]" : "bg-[#e2e8f0]"
                    }`}
                  />
                </span>
                <Palette className={`w-3.5 h-3.5 sm:hidden ${isDarkMain ? "text-sky-400" : "text-slate-600"}`} />
                <span className="hidden sm:inline">{currentThemeOption.shortLabel}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    themeDropdownOpen ? "rotate-180" : ""
                  } ${isDarkMain ? "text-slate-400" : "text-slate-500"}`}
                />
              </button>

              {themeDropdownOpen && (
                <div
                  className={`absolute right-0 mt-2 w-64 rounded-xl shadow-xl border p-1.5 z-50 ${
                    isDarkMain
                      ? "bg-[#111318] border-[#27272a] text-slate-100"
                      : "bg-white border-slate-200 text-slate-800"
                  }`}
                >
                  <div
                    className={`px-2.5 py-1.5 mb-1 border-b ${
                      isDarkMain ? "border-[#27272a]" : "border-slate-100"
                    }`}
                  >
                    <p
                      className={`text-[10px] font-semibold uppercase tracking-wider ${
                        isDarkMain ? "text-slate-400" : "text-slate-400"
                      }`}
                    >
                      Admin Color Theme
                    </p>
                  </div>
                  <div className="space-y-1">
                    {ADMIN_THEME_OPTIONS.map((opt) => {
                      const active = themeMode === opt.id;
                      const sidebarSwatch =
                        opt.id === "light" ? "bg-white border-r border-slate-300" : "bg-[#09090b]";
                      const mainSwatch =
                        opt.id === "dark" ? "bg-[#18181b]" : "bg-[#f1f5f9]";

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectTheme(opt.id)}
                          className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                            active
                              ? isDarkMain
                                ? "bg-[#1e293b]/80 text-white border border-sky-500/40"
                                : "bg-slate-100 text-slate-950 border border-slate-200"
                              : isDarkMain
                              ? "hover:bg-[#18181b] text-slate-300 border border-transparent"
                              : "hover:bg-slate-50 text-slate-700 border border-transparent"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            {/* Mini Layout Preview Icon */}
                            <span
                              className={`inline-flex w-7 h-5 rounded-md overflow-hidden border shrink-0 shadow-2xs ${
                                isDarkMain ? "border-slate-600" : "border-slate-300"
                              }`}
                            >
                              <span className={`w-2.5 h-full ${sidebarSwatch}`} />
                              <span className={`flex-1 h-full ${mainSwatch}`} />
                            </span>
                            <div className="min-w-0">
                              <p
                                className={`text-xs font-semibold truncate ${
                                  active
                                    ? isDarkMain
                                      ? "text-white"
                                      : "text-slate-950"
                                    : isDarkMain
                                    ? "text-slate-200"
                                    : "text-slate-800"
                                }`}
                              >
                                {opt.label}
                              </p>
                              <p
                                className={`text-[10px] truncate ${
                                  isDarkMain ? "text-slate-400" : "text-slate-500"
                                }`}
                              >
                                {opt.description}
                              </p>
                            </div>
                          </div>
                          {active && (
                            <Check
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isDarkMain ? "text-sky-400" : "text-blue-600"
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Dedicated Complaint Notifications Bell (Separate from Website Inquiries) */}
            {(userRole === "admin" ||
              hasPermission(userRole, permissions, "complaints_india") ||
              hasPermission(userRole, permissions, "complaints_mongolia")) && (
              <Link
                href="/admin/complaints/notifications"
                className={`relative p-2 rounded-lg transition-colors ${
                  isDarkMain
                    ? "text-slate-400 hover:text-white hover:bg-[#18181b]"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
                title="Complaint Notifications"
                aria-label="Complaint Notifications"
              >
                <MessageSquareWarning className="w-4 h-4" />
                {unreadComplaintNotifications > 0 && (
                  <span
                    className={`absolute top-1 right-1 min-w-[15px] h-[15px] px-1 bg-rose-600 text-white text-[9px] font-semibold rounded-full flex items-center justify-center ring-2 ${
                      isDarkMain ? "ring-[#09090b]" : "ring-white"
                    }`}
                  >
                    {unreadComplaintNotifications > 99 ? "99+" : unreadComplaintNotifications}
                  </span>
                )}
              </Link>
            )}

            {/* Website Notifications & Inquiries Bell */}
            {(userRole === "admin" || hasPermission(userRole, permissions, "notifications")) && (
              <Link
                href="/admin/notifications"
                className={`relative p-2 rounded-lg transition-colors ${
                  isDarkMain
                    ? "text-slate-400 hover:text-white hover:bg-[#18181b]"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
                title="Notifications & Inquiries Desk"
                aria-label="Notifications & Inquiries Desk"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifications > 0 && (
                  <span
                    className={`absolute top-1 right-1 min-w-[15px] h-[15px] px-1 text-[9px] font-semibold rounded-full flex items-center justify-center ring-2 ${
                      isDarkMain
                        ? "bg-sky-500 text-white ring-[#09090b]"
                        : "bg-slate-900 text-white ring-white"
                    }`}
                  >
                    {unreadNotifications > 99 ? "99+" : unreadNotifications}
                  </span>
                )}
              </Link>
            )}

            {staffSource !== "complaint_staff" && (
              <Link
                href="/"
                target="_blank"
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors ${
                  isDarkMain
                    ? "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
                title="View Website"
              >
                <span className="hidden sm:inline">Website</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
            )}

            <div className={`h-4 w-px mx-1 hidden sm:block ${isDarkMain ? "bg-[#27272a]" : "bg-slate-200"}`} />

            <div className="flex items-center gap-2.5 pl-1">
              <div
                className={`w-7 h-7 rounded-full font-semibold text-[11px] flex items-center justify-center shrink-0 ${
                  isDarkMain ? "bg-sky-500 text-slate-950" : "bg-slate-900 text-white"
                }`}
              >
                {adminName.charAt(0).toUpperCase()}
              </div>
              <span
                className={`text-xs font-medium hidden md:inline truncate max-w-[120px] ${
                  isDarkMain ? "text-slate-200" : "text-slate-700"
                }`}
              >
                {adminName}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                title="Logout"
                aria-label="Logout"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                  isDarkMain
                    ? "bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border-rose-500/30"
                    : "bg-rose-50 hover:bg-rose-100 text-rose-600 border-rose-200/80"
                }`}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{loggingOut ? "Logging out..." : "Logout"}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-4 max-w-7xl w-full mx-auto space-y-6 print:p-0 print:max-w-none print:space-y-0">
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
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0071E3] hover:bg-[#005bb8] text-white text-xs font-bold transition-colors"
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
