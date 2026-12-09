"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, Lock, ExternalLink, ShieldCheck, ShieldAlert, Bell } from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import { canAccessPath, ADMIN_PERMISSIONS } from "@/lib/permissions";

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
  const [permissions, setPermissions] = useState<string[]>([]);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    if (isLoginPage) return;
    fetch("/api/auth/me")
      .then((res) => {
        if (res.ok) {
          setIsAuthenticated(true);
          res.json().then((data) => {
            if (data.user?.name) setAdminName(data.user.name);
            if (data.user?.role) setUserRole(data.user.role);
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

    // Fetch unread notifications count
    fetch("/api/notifications", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && typeof data.unreadCount === "number") {
          setUnreadNotifications(data.unreadCount);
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
    window.addEventListener("rare:notifications-updated", handleNotifUpdate);
    return () => window.removeEventListener("rare:notifications-updated", handleNotifUpdate);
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
    if (pathname === "/admin/reports") return "Reports & Document History";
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
    if (pathname === "/admin/notifications") return "In-App Notifications Center";

    // CMS & Overseas
    if (pathname === "/admin/testimonials") return "Testimonials & Partner Reviews Hub";
    if (pathname === "/admin/universities") return "Countries, Universities & Courses";
    if (pathname === "/admin/banners") return "Hero Banner Slider Manager";
    if (pathname === "/admin/homepage-sections") return "Homepage Dynamic Sections CMS";
    if (pathname === "/admin/popup") return "Homepage Lead & B2B Popup Manager";
    if (pathname === "/admin/branding") return "Branding & Logos";
    if (pathname === "/admin/blogs") return "Blog & News Articles";
    if (pathname === "/admin/settings") return "Global Site Settings";
    return "Rare Admin Portal";
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-black admin-font-clear antialiased flex flex-col">
      <AdminSidebar />
      <div className="md:pl-64 flex flex-col flex-1 min-h-screen bg-[#f8fafc]">
        {/* Warning banner if not authenticated in dev */}
        {isAuthenticated === false && (
          <div className="bg-amber-400 text-slate-950 px-4 py-2 text-xs font-semibold flex items-center justify-between border-b border-amber-500 shadow-xs sticky top-0 z-30">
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

        {/* Global Executive Top Navbar */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-3">
            <span className="hidden sm:inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-50 text-blue-700 border border-blue-200">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Rare Overseas ERP</span>
            </span>
            <span className="text-slate-300 hidden sm:inline">•</span>
            <h2 className="text-sm sm:text-base font-semibold text-slate-900 tracking-tight">
              {getPageTitle()}
            </h2>
          </div>

          <div className="flex items-center space-x-3 sm:space-x-4">
            <span className="hidden lg:inline-flex items-center space-x-1.5 text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Fall 2026-27 Intake Active</span>
            </span>

            {/* Notifications & Inquiries Bell with Live Unread Badge */}
            <Link
              href="/admin/notifications"
              className="relative p-2 text-slate-600 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200"
              title="Notifications & Inquiries Desk"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifications > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse shadow-xs">
                  {unreadNotifications > 99 ? "99+" : unreadNotifications}
                </span>
              )}
            </Link>

            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center space-x-1.5 text-xs font-medium text-slate-700 hover:text-blue-600 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition-colors border border-slate-200"
            >
              <span className="hidden sm:inline">View Website</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            </Link>

            <div className="flex items-center space-x-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-medium text-xs flex items-center justify-center shadow-xs">
                {adminName.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs font-medium text-slate-800 hidden md:inline truncate max-w-[120px]">
                {adminName}
              </span>
            </div>
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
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
