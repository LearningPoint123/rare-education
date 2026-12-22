"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import {
  FilePlus,
  FileText,
  Hourglass,
  CheckCircle2,
  Boxes,
  TrendingUp,
  ClipboardCheck,
  Search,
  Scale,
  ShoppingCart,
  History,
  Package,
  Edit3,
  Truck,
  CreditCard,
  Calendar,
  Briefcase,
  Users,
  ShieldCheck,
  Sliders,
  Bell,
  LayoutDashboard,
  Building2,
  Newspaper,
  ExternalLink,
  LogOut,
  ChevronDown,
  Menu,
  X,
  PlusCircle,
  Globe,
  LayoutGrid,
  DollarSign,
  GraduationCap,
  BookOpen,
  Stamp,
  Handshake,
  MessageSquareQuote,
  HelpCircle,
  Sparkles,
  Clock,
  CalendarCheck,
  Image as ImageIcon,
  Receipt,
  MessageSquareWarning,
  UserCheck,
  Mail,
  Stethoscope,
} from "lucide-react";
import { hasPermission } from "@/lib/permissions";

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminName, setAdminName] = useState("Rare Admin");
  const [role, setRole] = useState("admin");
  const [staffSource, setStaffSource] = useState<"user" | "complaint_staff">("user");
  const [accountType, setAccountType] = useState<"staff" | "partner">("staff");
  const [teamType, setTeamType] = useState<"india" | "overseas" | "">("");
  const [permissions, setPermissions] = useState<string[]>([]);

  // Collapse states - default closed as requested by user
  const [invoicesOpen, setInvoicesOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [cmsOpen, setCmsOpen] = useState(false);
  const [studentsOpen, setStudentsOpen] = useState(false);
  const [complaintsOpen, setComplaintsOpen] = useState(() =>
    pathname.startsWith("/admin/complaints")
  );
  const [staffOpen, setStaffOpen] = useState(false);

  // Dynamic counts
  const [pendingInvoicesCount, setPendingInvoicesCount] = useState<number>(0);
  const [unreadNotifications, setUnreadNotifications] = useState<number>(0);
  const [unreadComplaintNotifications, setUnreadComplaintNotifications] = useState<number>(0);
  const [openComplaintsCount, setOpenComplaintsCount] = useState<number>(0);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    async function loadData() {
      try {
        const [meRes, invRes, notifRes, compRes, compNotifRes] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/invoices?status=pending_approval"),
          fetch("/api/notifications", { cache: "no-store" }),
          fetch("/api/complaints", { cache: "no-store" }),
          fetch("/api/complaints/notifications", { cache: "no-store" }),
        ]);

        if (meRes.ok) {
          const meData = await meRes.json();
          if (meData.user?.name) setAdminName(meData.user.name);
          if (meData.user?.role) setRole(meData.user.role);
          if (meData.user?.staffSource) setStaffSource(meData.user.staffSource);
          if (meData.user?.accountType) setAccountType(meData.user.accountType);
          if (meData.user?.teamType) setTeamType(meData.user.teamType);
          if (Array.isArray(meData.user?.permissions)) {
            setPermissions(meData.user.permissions);
          }
        }

        if (invRes.ok) {
          const invData = await invRes.json();
          if (invData.metrics?.pendingApprovalCount !== undefined) {
            setPendingInvoicesCount(invData.metrics.pendingApprovalCount);
          } else if (Array.isArray(invData.invoices)) {
            setPendingInvoicesCount(invData.invoices.length);
          }
        }

        if (notifRes.ok) {
          const notifData = await notifRes.json();
          if (notifData.unreadCount !== undefined) {
            setUnreadNotifications(notifData.unreadCount);
          }
        }

        if (compRes.ok) {
          const compData = await compRes.json();
          if (compData.metrics) {
            const openCount =
              Number(compData.metrics.total || 0) - Number(compData.metrics.resolvedCount || 0);
            setOpenComplaintsCount(Math.max(0, openCount));
          }
        }

        if (compNotifRes.ok) {
          const compNotifData = await compNotifRes.json();
          if (typeof compNotifData.unreadCount === "number") {
            setUnreadComplaintNotifications(compNotifData.unreadCount);
          }
        }
      } catch {
        // Ignored
      }
    }
    if (!isLoginPage) {
      loadData();
    }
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
    const handleComplaintsUpdate = async () => {
      try {
        const [res, notifRes] = await Promise.all([
          fetch("/api/complaints", { cache: "no-store" }),
          fetch("/api/complaints/notifications", { cache: "no-store" }),
        ]);
        if (res.ok) {
          const data = await res.json();
          if (data.metrics) {
            const openCount =
              Number(data.metrics.total || 0) - Number(data.metrics.resolvedCount || 0);
            setOpenComplaintsCount(Math.max(0, openCount));
          }
        }
        if (notifRes.ok) {
          const nData = await notifRes.json();
          if (typeof nData.unreadCount === "number") {
            setUnreadComplaintNotifications(nData.unreadCount);
          }
        }
      } catch {
        // Ignored
      }
    };
    window.addEventListener("rare:notifications-updated", handleNotifUpdate);
    window.addEventListener("rare:complaint-notifications-updated", handleComplaintNotifUpdate);
    window.addEventListener("rare:complaints-updated", handleComplaintsUpdate);
    return () => {
      window.removeEventListener("rare:notifications-updated", handleNotifUpdate);
      window.removeEventListener("rare:complaint-notifications-updated", handleComplaintNotifUpdate);
      window.removeEventListener("rare:complaints-updated", handleComplaintsUpdate);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  if (isLoginPage) return null;

  const destinations = [
    { name: "Uzbekistan", flag: "🇺🇿", href: "/mbbs-in-uzbekistan" },
    { name: "Mongolia", flag: "🇲🇳", href: "/mbbs-in-mongolia" },
    { name: "Philippines", flag: "🇵🇭", href: "/mbbs-in-philippines" },
  ];

  const isInventoryActive =
    pathname.startsWith("/admin/inventory");

  const can = (key: string) => hasPermission(role, permissions, key);
  const homeHref =
    staffSource === "complaint_staff"
      ? teamType === "overseas"
        ? "/admin/complaints/assigned"
        : "/admin/complaints"
      : "/admin";

  return (
    <>
      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-40 bg-[#09090b] border-b border-[#27272a] px-4 h-16 flex items-center justify-between print:hidden">
        <Link href={homeHref} className="flex items-center space-x-2">
          <div className="bg-white rounded-md px-2 py-1 flex items-center justify-center">
            <Image
              src="/images/logo/main-logo.webp"
              alt="Rare Education Logo"
              width={100}
              height={26}
              className="h-6 w-auto object-contain"
              priority
            />
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors cursor-pointer"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Backdrop for mobile drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Dark Sidebar matching exact Laravel images */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#09090b] border-r border-[#27272a] flex flex-col justify-between transition-transform duration-200 ease-in-out md:translate-x-0 print:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          {/* Brand Header */}
          <div className="p-3 border-b border-[#27272a] bg-[#09090b] flex items-center justify-between sticky top-0 z-10">
            <Link href={homeHref} className="block w-full">
              <div className="bg-white rounded-md p-1.5 flex items-center justify-center shadow-xs">
                <Image
                  src="/images/logo/main-logo.webp"
                  alt="Rare Education Logo"
                  width={140}
                  height={38}
                  className="h-8 w-auto object-contain"
                  priority
                />
              </div>
            </Link>
            <button
              onClick={() => setMobileOpen(false)}
              className="md:hidden p-1.5 text-slate-400 hover:text-white rounded-md cursor-pointer ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-2 space-y-3">
            {/* ========================================== */}
            {/* DASHBOARD (MAIN ADMIN HOME) */}
            {/* ========================================== */}
            {can("dashboard") && (
            <div>
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className={`w-full px-3 py-2 flex items-center justify-between group cursor-pointer rounded-xl transition-all ${
                  pathname === "/admin"
                    ? " text-white shadow-xs"
                    : "hover:bg-[#18181b] text-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <LayoutDashboard className="w-4 h-4 text-sky-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">Dashboard</span>
                </div>
                {pathname === "/admin" ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                ) : (
                  <span className="text-[10px] text-slate-500 font-normal">Home</span>
                )}
              </Link>
            </div>
            )}

            {/* ========================================== */}
            {/* MY ATTENDANCE (HR / CORE STAFF & ADMIN)    */}
            {/* ========================================== */}
            {staffSource !== "complaint_staff" && (
            <div>
              <Link
                href="/admin/attendance"
                onClick={() => setMobileOpen(false)}
                className={`w-full px-3 py-2 flex items-center justify-between group cursor-pointer rounded-xl transition-all ${
                  pathname === "/admin/attendance"
                    ? "bg-[#2563eb] text-white shadow-xs"
                    : "hover:bg-[#18181b] text-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">My Attendance</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
                  Punch
                </span>
              </Link>
            </div>
            )}

            {/* ========================================== */}
            {/* SECTION 1: INVOICING & DOCUMENTS */}
            {/* ========================================== */}
            {(can("invoices") || can("fees_salaries")) && (
            <div>
              <button
                type="button"
                onClick={() => setInvoicesOpen(!invoicesOpen)}
                className="w-full px-3 py-2 flex items-center justify-between text-left group cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">Invoicing &amp; Documents</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {pendingInvoicesCount > 0 && !invoicesOpen && (
                    <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 font-medium text-[10px] flex items-center justify-center">
                      {pendingInvoicesCount}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                      invoicesOpen ? "rotate-180 text-white" : ""
                    }`}
                  />
                </div>
              </button>

              {invoicesOpen && (
                <nav className="mt-1 pl-4 space-y-1 border-l-2 border-[#27272a] ml-4">
                  {can("invoices") && (
                  <>
                  {/* 1. Generate Invoice - Blue Pill Button with Green Plus Icon */}
                  <Link
                    href="/admin/invoices/create"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white bg-[#2563eb] hover:bg-[#1d4ed8] shadow-xs transition-all my-1"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Generate Invoice</span>
                  </Link>

                  {/* 2. All Invoices */}
                  <Link
                    href="/admin/invoices"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/invoices"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>All Invoices</span>
                    </div>
                  </Link>

                  {/* 3. Pending Approval with Yellow Badge */}
                  <Link
                    href="/admin/invoices?status=pending_approval"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Hourglass className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Pending Approval</span>
                    </div>
                    {pendingInvoicesCount > 0 && (
                      <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 font-medium text-[10px] flex items-center justify-center">
                        {pendingInvoicesCount}
                      </span>
                    )}
                  </Link>

                  {/* 4. Approved Invoices */}
                  <Link
                    href="/admin/invoices?status=approved"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal text-slate-300 hover:text-white hover:bg-[#18181b] transition-colors"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>Approved Invoices</span>
                  </Link>
                  </>
                  )}

                  {/* 5. Student Fees & Accounts */}
                  {can("fees") && (
                  <Link
                    href="/admin/fees"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/fees"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Student Fees &amp; Accounts</span>
                    </div>
                  </Link>
                  )}
                </nav>
              )}
            </div>
            )}

            {/* ========================================== */}
            {/* SECTION 1B: OFFICE EXPENSES (DIRECT LINK)  */}
            {/* ========================================== */}
            {can("office_expenses") && (
            <div>
              <Link
                href="/admin/expenses"
                onClick={() => setMobileOpen(false)}
                className={`w-full px-3 py-2 flex items-center justify-between group cursor-pointer rounded-xl transition-all ${
                  pathname.startsWith("/admin/expenses")
                    ? "bg-[#2563eb] text-white shadow-xs"
                    : "hover:bg-[#18181b] text-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Receipt className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">Office Expenses</span>
                </div>
              </Link>
            </div>
            )}

            {/* ========================================== */}
            {/* SECTION 2: STORE & INVENTORY */}
            {/* ========================================== */}
            {can("inventory") && (
            <div>
              {/* Collapsible Dropdown Toggle */}
              <button
                type="button"
                onClick={() => setInventoryOpen(!inventoryOpen)}
                className="w-full px-3 py-2 flex items-center justify-between text-left group cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Boxes className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">Store &amp; Inventory</span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    inventoryOpen ? "rotate-180 text-white" : ""
                  }`}
                />
              </button>

              {inventoryOpen && (
                <nav className="mt-1 pl-4 space-y-0.5 border-l-2 border-[#27272a] ml-4">
                  {/* 1. Kitchen Dashboard */}
                  <Link
                    href="/admin/inventory"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/inventory"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
                    <span>Kitchen Dashboard</span>
                  </Link>

                  {/* 2. Kitchen Inspection & Slips */}
                  <Link
                    href="/admin/inventory/inspections"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/inventory/inspections"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <ClipboardCheck className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Kitchen Inspection &amp; Slips</span>
                  </Link>

                  {/* 3. New Stock Inspection */}
                  <Link
                    href="/admin/inventory/inspections/create"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/inventory/inspections/create"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <Search className="w-3.5 h-3.5 text-emerald-400" />
                    <span>New Stock Inspection</span>
                  </Link>

                  {/* 4. Ration Configuration */}
                  <Link
                    href="/admin/inventory/inspections/ration-config"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/inventory/inspections/ration-config"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <Scale className="w-3.5 h-3.5 text-amber-400" />
                    <span>Ration Configuration</span>
                  </Link>

                  {/* 5. New Inward Purchase */}
                  <Link
                    href="/admin/inventory/purchases/create"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/inventory/purchases/create"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <ShoppingCart className="w-3.5 h-3.5 text-amber-400" />
                    <span>New Inward Purchase</span>
                  </Link>

                  {/* 6. Inward History */}
                  <Link
                    href="/admin/inventory/purchases"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/inventory/purchases"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <History className="w-3.5 h-3.5 text-slate-300" />
                    <span>Inward History</span>
                  </Link>

                  {/* 7. Kitchen Current Stock */}
                  <Link
                    href="/admin/inventory/items"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/inventory/items"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <Package className="w-3.5 h-3.5 text-slate-300" />
                    <span>Kitchen Current Stock</span>
                  </Link>

                  {/* 8. Physical Stock Update */}
                  <Link
                    href="/admin/inventory/store"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/inventory/store"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Physical Stock Update</span>
                  </Link>

                  {/* 9. Adjustment History */}
                  <Link
                    href="/admin/inventory/adjustments"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/inventory/adjustments"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <History className="w-3.5 h-3.5 text-slate-500" />
                    <span>Adjustment History</span>
                  </Link>

                  {/* 10. Supplier Management */}
                  <Link
                    href="/admin/inventory/suppliers"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/inventory/suppliers"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5 text-slate-300" />
                    <span>Supplier Management</span>
                  </Link>

                  {/* 11. Purchase Payments */}
                  <Link
                    href="/admin/inventory/payments"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/inventory/payments"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5 text-slate-300" />
                    <span>Purchase Payments</span>
                  </Link>

                  {/* 12. Monthly Reports */}
                  <Link
                    href="/admin/inventory/reports/monthly"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/inventory/reports/monthly"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 text-slate-300" />
                    <span>Monthly Reports</span>
                  </Link>
                </nav>
              )}
            </div>
            )}

            {/* ========================================== */}
            {/* SECTION 4: STUDENTS & ADMISSIONS DROPDOWN */}
            {/* ========================================== */}
            {can("students") && (
            <div>
              <button
                type="button"
                onClick={() => setStudentsOpen(!studentsOpen)}
                className="w-full px-3 py-2 flex items-center justify-between text-left group cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">Students &amp; Admissions</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {/* <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    4 Sections
                  </span> */}
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                      studentsOpen ? "rotate-180 text-white" : ""
                    }`}
                  />
                </div>
              </button>

              {studentsOpen && (
                <nav className="mt-1 pl-4 space-y-1 border-l-2 border-[#27272a] ml-4">
                  {/* 0. Portal Countries, Universities & Courses Master (Separate from Website CMS) */}
                  {can("portal_master") && (
                  <Link
                    href="/admin/portal-master"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/portal-master"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Portal Countries &amp; Unis</span>
                    </div>
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      Portal
                    </span>
                  </Link>
                  )}

                  {/* 1. Students Directory */}
                  {can("students_directory") && (
                  <Link
                    href="/admin/students"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/students"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Students Directory</span>
                    </div>
                  </Link>
                  )}

                  {/* 1b. Register New Student */}
                  {can("students_register") && (
                  <Link
                    href="/admin/students/register"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/students/register"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <PlusCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Register New Student</span>
                    </div>
                  </Link>
                  )}

                  {/* 2. Letters Hub & Workflows (Hidden for now — set to true when needed) */}
                  {false && (
                    <>
                      <Link
                        href="/admin/letters"
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                          pathname === "/admin/letters"
                            ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                            : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Stamp className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                          <span>Letters (4 Types Hub)</span>
                        </div>
                        <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30">
                          Workflows
                        </span>
                      </Link>

                      <Link
                        href="/admin/letters/admission"
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors pl-6 ${
                          pathname === "/admin/letters/admission"
                            ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                            : "text-slate-400 hover:text-white hover:bg-[#18181b]"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="w-3 h-3 text-sky-400 shrink-0" />
                          <span>Admission Letter (A4)</span>
                        </div>
                      </Link>

                      <Link
                        href="/admin/letters/agreement"
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors pl-6 ${
                          pathname === "/admin/letters/agreement"
                            ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                            : "text-slate-400 hover:text-white hover:bg-[#18181b]"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Handshake className="w-3 h-3 text-amber-400 shrink-0" />
                          <span>Agreement Letter (2-Page)</span>
                        </div>
                      </Link>
                    </>
                  )}

                  {can("medical_certificates") && (
                    <Link
                      href="/admin/medical-certificates"
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                        pathname === "/admin/medical-certificates"
                          ? "bg-[#2563eb] text-white font-medium"
                          : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <Stethoscope className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                        <span>Medical Certificates</span>
                      </div>
                      <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-teal-500/15 text-teal-300 border border-teal-500/30">
                        6 Forms
                      </span>
                    </Link>
                  )}

                  {/* 4. University Fee Structures & Direct Fee Approval Hub */}
                  {can("fee_structures") && (
                  <Link
                    href="/admin/fee-structures"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/fee-structures"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>University Fee Structures</span>
                    </div>
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      Years
                    </span>
                  </Link>
                  )}

                  {can("university_fees") && (
                  <Link
                    href="/admin/university-fees"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/university-fees"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>University Fee Approvals</span>
                    </div>
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      Ledger
                    </span>
                  </Link>
                  )}

                  {can("reports") && (
                  <Link
                    href="/admin/reports"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/reports"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <History className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>Reports &amp; History</span>
                    </div>
                  </Link>
                  )}
                </nav>
              )}
            </div>
            )}

            {/* ========================================== */}
            {/* SECTION 4B: STUDENT COMPLAINTS DROPDOWN    */}
            {/* ========================================== */}
            {can("complaints") && (
            <div>
              <button
                type="button"
                onClick={() => setComplaintsOpen(!complaintsOpen)}
                className="w-full px-3 py-2 flex items-center justify-between text-left group cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <MessageSquareWarning className="w-4 h-4 text-rose-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">Student Complaints</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {openComplaintsCount > 0 && !complaintsOpen && (
                    <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white font-semibold text-[10px] flex items-center justify-center">
                      {openComplaintsCount > 99 ? "99+" : openComplaintsCount}
                    </span>
                  )}
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                      complaintsOpen ? "rotate-180 text-white" : ""
                    }`}
                  />
                </div>
              </button>

              {complaintsOpen && (
                <nav className="mt-1 pl-4 space-y-1 border-l-2 border-[#27272a] ml-4">
                  {can("complaints_india") && (
                  <Link
                    href="/admin/complaints"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/complaints"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ClipboardCheck className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>India Support Panel</span>
                    </div>
                    {openComplaintsCount > 0 && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                        {openComplaintsCount} Open
                      </span>
                    )}
                  </Link>
                  )}

                  {can("complaints_india") && (
                  <Link
                    href="/admin/complaints/create"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/complaints/create"
                        ? "bg-[#2563eb] text-white font-medium"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <PlusCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Register Complaint</span>
                    </div>
                  </Link>
                  )}

                  {can("complaints_mongolia") && (
                  <Link
                    href="/admin/complaints/assigned"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/complaints/assigned"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Country / Uni Panel</span>
                    </div>
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      Assigned
                    </span>
                  </Link>
                  )}

                  {role === "admin" && (
                  <Link
                    href="/admin/complaints/staff"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/complaints/staff"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span>Complaint Staff (India &amp; Uni)</span>
                    </div>
                  </Link>
                  )}

                  <Link
                    href="/admin/complaints/notifications"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/complaints/notifications"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Bell className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Complaint Notifications</span>
                    </div>
                    {unreadComplaintNotifications > 0 && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-rose-500 text-white">
                        {unreadComplaintNotifications}
                      </span>
                    )}
                  </Link>
                </nav>
              )}
            </div>
            )}

            {/* ========================================== */}
            {/* SECTION 5: STAFF, ROLES & PAYROLL DROPDOWN */}
            {/* ========================================== */}
            {(can("employees") || can("attendance") || can("salaries") || can("activity_logs")) && (
            <div>
              <button
                type="button"
                onClick={() => setStaffOpen(!staffOpen)}
                className="w-full px-3 py-2 flex items-center justify-between text-left group cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">Staff, Roles &amp; Payroll</span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    staffOpen ? "rotate-180 text-white" : ""
                  }`}
                />
              </button>

              {staffOpen && (
                <nav className="mt-1 pl-4 space-y-1 border-l-2 border-[#27272a] ml-4">
                  {/* 1. Staff Directory, Roles & Permissions (Creates both Staff & Super Admin) */}
                  {can("employees") && (
                  <Link
                    href="/admin/employees"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/employees"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>Staff &amp; Permissions</span>
                  </Link>
                  )}

                  {/* 1b. Team Attendance & Leaves Manager */}
                  {(can("attendance") || can("employees")) && (
                  <Link
                    href="/admin/attendance?tab=team"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/attendance"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <CalendarCheck className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                    <span>Team Attendance &amp; Leaves</span>
                  </Link>
                  )}

                  {/* 2. Payroll & Salary Slips */}
                  {can("salaries") && (
                  <Link
                    href="/admin/salaries"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/salaries"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Payroll &amp; Salary Slips</span>
                  </Link>
                  )}

                  {/* 3. Activity & Audit Logs */}
                  {can("activity_logs") && (
                  <Link
                    href="/admin/activity-logs"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
                      pathname === "/admin/activity-logs"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]"
                    }`}
                  >
                    <History className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>Activity &amp; Audit Logs</span>
                  </Link>
                  )}
                </nav>
              )}
            </div>
            )}

            {/* ========================================== */}
            {/* SECTION 5B: OFFICIAL PARTNERS / AGENTS (DIRECT LINK) */}
            {/* ========================================== */}
            {can("employees") && (
            <div>
              <Link
                href="/admin/partners"
                onClick={() => setMobileOpen(false)}
                className={`w-full px-3 py-2 flex items-center justify-between group cursor-pointer rounded-xl transition-all ${
                  pathname.startsWith("/admin/partners")
                    ? "bg-[#2563eb] text-white shadow-xs"
                    : "hover:bg-[#18181b] text-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Handshake className="w-4 h-4 text-indigo-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">
                    Official Partners / Agents
                  </span>
                </div>
              </Link>
            </div>
            )}

            {/* ========================================== */}
            {/* SECTION 3: MANAGEMENT */}
            {/* ========================================== */}
            {(can("invoices") || can("notifications")) && (
            <div>
              <p className="px-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-2">
                Management
              </p>
              <nav className="space-y-1">
                {/* Customers */}
                {can("invoices") && (
                <Link
                  href="/admin/invoices/customers"
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-normal transition-all ${
                    pathname === "/admin/invoices/customers"
                      ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                      : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                  }`}
                >
                  <Users className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Customers</span>
                </Link>
                )}

                {/* Company Settings */}
                {can("invoices") && (
                <Link
                  href="/admin/invoices/settings"
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-normal transition-all ${
                    pathname === "/admin/invoices/settings"
                      ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                      : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                  }`}
                >
                  <Sliders className="w-4 h-4 text-slate-300 shrink-0" />
                  <span>Company Settings</span>
                </Link>
                )}

                {/* Super Admin SMTP & Email Testing */}
                {role === "admin" && (
                <Link
                  href="/admin/email-settings"
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-normal transition-all ${
                    pathname === "/admin/email-settings"
                      ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                      : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                  }`}
                >
                  <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>SMTP &amp; Env Settings</span>
                </Link>
                )}

                {/* Notifications with Badge */}
                {can("notifications") && (
                <Link
                  href="/admin/notifications"
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-normal transition-all ${
                    pathname === "/admin/notifications"
                      ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                      : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Bell className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>Notifications</span>
                  </div>
                  {unreadNotifications > 0 && (
                    <span className="w-5 h-5 rounded-full bg-rose-500 text-white font-medium text-[11px] flex items-center justify-center">
                      {unreadNotifications}
                    </span>
                  )}
                </Link>
                )}
              </nav>
            </div>
            )}

          
            {/* ========================================== */}
            {/* SECTION 5: WEBSITE CMS (SEPARATE DROPDOWN) */}
            {/* ========================================== */}
            {can("cms") && (
            <div>
              <button
                type="button"
                onClick={() => setCmsOpen(!cmsOpen)}
                className="w-full px-3 py-2 flex items-center justify-between text-left group cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-violet-400 shrink-0" />
                  <span className="text-xs font-medium tracking-tight">Website CMS</span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                    cmsOpen ? "rotate-180 text-white" : ""
                  }`}
                />
              </button>

              {cmsOpen && (
                <nav className="mt-1 pl-4 space-y-0.5 border-l-2 border-[#27272a] ml-4">
                  {can("cms_universities") && (
                  <Link
                    href="/admin/universities"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-all ${
                      pathname === "/admin/universities"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Website Countries &amp; Unis</span>
                    </div>
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-amber-400/15 text-amber-400 border border-amber-400/30">
                      CMS
                    </span>
                  </Link>
                  )}

                  {can("cms_blogs") && (
                  <Link
                    href="/admin/blogs"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-all ${
                      pathname.startsWith("/admin/blogs")
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                    }`}
                  >
                    <Newspaper className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>Blogs</span>
                  </Link>
                  )}

                  {can("cms_banners") && (
                  <Link
                    href="/admin/banners"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-all ${
                      pathname === "/admin/banners"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Sliders className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      <span>Hero Banners &amp; Slider</span>
                    </div>
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                      Hero
                    </span>
                  </Link>
                  )}

                  {can("cms_homepage") && (
                  <Link
                    href="/admin/homepage-sections"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-normal transition-all ${
                      pathname === "/admin/homepage-sections"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                    <span>Homepage Sections</span>
                  </Link>
                  )}

                  {can("cms_homepage") && (
                  <Link
                    href="/admin/popup"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-all ${
                      pathname === "/admin/popup"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-[#ffdf00] shrink-0" />
                      <span>Lead &amp; B2B Popup</span>
                    </div>
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-[#ffdf00]/15 text-[#ffdf00] border border-[#ffdf00]/30">
                      Modal
                    </span>
                  </Link>
                  )}

                  {can("cms_testimonials") && (
                  <Link
                    href="/admin/testimonials"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-all ${
                      pathname === "/admin/testimonials"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <MessageSquareQuote className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                      <span>Testimonials &amp; Reviews</span>
                    </div>
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                      Videos
                    </span>
                  </Link>
                  )}

                  {can("cms_testimonials") && (
                  <Link
                    href="/admin/faqs"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-all ${
                      pathname === "/admin/faqs"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Homepage FAQs</span>
                    </div>
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      Q&amp;A
                    </span>
                  </Link>
                  )}

                  {can("cms_resources") && (
                  <Link
                    href="/admin/resources"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-all ${
                      pathname === "/admin/resources"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Events &amp; Gallery</span>
                    </div>
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      CMS
                    </span>
                  </Link>
                  )}

                  {can("cms_resources") && (
                  <Link
                    href="/admin/careers"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-all ${
                      pathname === "/admin/careers"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Briefcase className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>Careers</span>
                    </div>
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      Jobs
                    </span>
                  </Link>
                  )}

                  {can("cms_media") && (
                  <Link
                    href="/admin/media"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-all ${
                      pathname === "/admin/media"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ImageIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Media Library</span>
                    </div>
                    <span className="text-[9px] font-bold px-1 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      WebP
                    </span>
                  </Link>
                  )}

                  {can("cms_settings") && (
                  <Link
                    href="/admin/branding"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-all ${
                      pathname === "/admin/branding"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                      <span>Logo &amp; Social Links</span>
                    </div>
                  </Link>
                  )}

                  {can("cms_settings") && (
                  <Link
                    href="/admin/settings"
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-all ${
                      pathname === "/admin/settings"
                        ? "bg-[#18181b] text-white font-medium border border-[#27272a]"
                        : "text-slate-300 hover:text-white hover:bg-[#18181b]/70"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Sliders className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>Footer &amp; Site Settings</span>
                    </div>
                  </Link>
                  )}
                </nav>
              )}

              {/* Portal Quick Links: Super Admin, Employee & Student */}
              <div className="pt-2 mt-2 border-t border-[#27272a] space-y-1.5">
                <p className="px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                  Role Portals
                </p>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-normal text-slate-200 hover:text-white hover:bg-[#18181b]/70 transition-all border border-blue-500/20 bg-blue-500/5"
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
                    <span className="text-blue-300 font-bold">Super Admin Panel</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-blue-400" />
                </Link>

                <Link
                  href="/employee"
                  target="_blank"
                  className="flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-normal text-slate-200 hover:text-white hover:bg-[#18181b]/70 transition-all border border-amber-500/20 bg-amber-500/5"
                >
                  <div className="flex items-center gap-2.5">
                    {accountType === "partner" ? (
                      <Handshake className="w-4 h-4 text-indigo-400 shrink-0" />
                    ) : (
                      <Briefcase className="w-4 h-4 text-amber-400 shrink-0" />
                    )}
                    <span className="text-amber-300 font-bold">
                      {accountType === "partner" ? "Partner Portal" : "Employee Dashboard"}
                    </span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-amber-400" />
                </Link>

                <Link
                  href="/admin/partners"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-normal text-slate-200 hover:text-white hover:bg-[#18181b]/70 transition-all border border-indigo-500/20 bg-indigo-500/5"
                >
                  <div className="flex items-center gap-2.5">
                    <Handshake className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span className="text-indigo-300 font-bold">Official Partners</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-indigo-400" />
                </Link>

                <Link
                  href="/student"
                  target="_blank"
                  className="flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-normal text-slate-200 hover:text-white hover:bg-[#18181b]/70 transition-all border border-emerald-500/20 bg-emerald-500/5"
                >
                  <div className="flex items-center gap-2.5">
                    <GraduationCap className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="text-emerald-300 font-bold">Student Portal</span>
                  </div>
                  <ExternalLink className="w-3 h-3 text-emerald-400" />
                </Link>
              </div>
            </div>
            )}
          </div>
        </div>

        {/* Bottom User Card */}
        <div className="p-3 border-t border-[#27272a] bg-[#09090b]">
          <div className="flex items-center justify-between p-2 rounded-xl bg-[#18181b] border border-[#27272a]">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-blue-600 text-white font-medium text-sm flex items-center justify-center shrink-0">
                {adminName.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden leading-tight">
                <p className="text-xs font-medium text-white truncate max-w-[110px]" title={adminName}>
                  {adminName}
                </p>
                <span className="inline-block px-1.5 py-0.2 rounded text-[10px] font-medium bg-amber-400 text-slate-950 mt-0.5 uppercase tracking-wider">
                  {role === "admin"
                    ? "Super Admin"
                    : staffSource === "complaint_staff"
                    ? teamType === "india"
                      ? "India Support"
                      : "University Support"
                    : accountType === "partner"
                    ? "Official Partner"
                    : "Employee"}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Logout"
              className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
