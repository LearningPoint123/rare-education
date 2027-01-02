"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
  Image as ImageIcon,
  Receipt,
  MessageSquareWarning,
  UserCheck,
  Mail,
  Stethoscope,
} from "lucide-react";
import { hasPermission } from "@/lib/permissions";
import {
  AdminThemeMode,
  ADMIN_THEME_EVENT,
  readStoredAdminTheme,
} from "@/lib/adminTheme";

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarTheme, setSidebarTheme] = useState<"light" | "dark">("dark");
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
    const syncFromMode = (mode: AdminThemeMode) => {
      setSidebarTheme(mode === "light" ? "light" : "dark");
    };
    const initialMode = readStoredAdminTheme();
    queueMicrotask(() => syncFromMode(initialMode));

    const handleThemeEvent = (e: Event) => {
      const custom = e as CustomEvent<{ mode?: AdminThemeMode }>;
      if (custom.detail?.mode) {
        syncFromMode(custom.detail.mode);
      }
    };
    window.addEventListener(ADMIN_THEME_EVENT, handleThemeEvent);
    return () => {
      window.removeEventListener(ADMIN_THEME_EVENT, handleThemeEvent);
    };
  }, []);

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

  const isLight = sidebarTheme === "light";

  const navBtnCls = isLight
    ? "w-full px-3 py-2 flex items-center justify-between text-left group cursor-pointer rounded-xl hover:bg-slate-100 text-slate-800 transition-colors"
    : "w-full px-3 py-2 flex items-center justify-between text-left group cursor-pointer rounded-xl hover:bg-[#18181b] text-slate-200 transition-colors";

  const directNavCls = (active: boolean) =>
    `w-full px-3 py-2 flex items-center justify-between group cursor-pointer rounded-xl transition-all ${
      active
        ? "bg-[#2563eb] text-white shadow-xs"
        : isLight
        ? "hover:bg-slate-100 text-slate-800"
        : "hover:bg-[#18181b] text-slate-200"
    }`;

  const subNavCls = (tight = false) =>
    `mt-1 pl-4 ${tight ? "space-y-0.5" : "space-y-1"} border-l-2 ml-4 ${
      isLight ? "border-slate-200" : "border-[#27272a]"
    }`;

  const subItemCls = (active: boolean, tightHover = false) =>
    `flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-all ${
      active
        ? isLight
          ? "bg-slate-100 text-slate-950 font-semibold border border-slate-200"
          : "bg-[#18181b] text-white font-medium border border-[#27272a]"
        : isLight
        ? "font-normal text-slate-600 hover:text-slate-950 hover:bg-slate-100/80"
        : `font-normal text-slate-300 hover:text-white ${tightHover ? "hover:bg-[#18181b]/70" : "hover:bg-[#18181b]"}`
    }`;

  const subItemPlainCls = `flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-normal transition-colors ${
    isLight
      ? "text-slate-600 hover:text-slate-950 hover:bg-slate-100/80"
      : "text-slate-300 hover:text-white hover:bg-[#18181b]"
  }`;

  const subItemBlueCls = (active: boolean) =>
    `flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
      active
        ? "bg-[#2563eb] text-white font-medium shadow-2xs"
        : isLight
        ? "font-normal text-slate-600 hover:text-slate-950 hover:bg-slate-100/80"
        : "font-normal text-slate-300 hover:text-white hover:bg-[#18181b]"
    }`;

  const chevronCls = (open: boolean) =>
    `w-3.5 h-3.5 transition-transform duration-200 ${
      open
        ? isLight
          ? "rotate-180 text-slate-900"
          : "rotate-180 text-white"
        : "text-slate-400"
    }`;

  const badgeStyles: Record<string, { light: string; dark: string }> = {
    emerald: {
      light: "bg-emerald-50 text-emerald-700 border-emerald-200",
      dark: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    },
    blue: {
      light: "bg-blue-50 text-blue-700 border-blue-200",
      dark: "bg-blue-500/15 text-blue-300 border-blue-500/30",
    },
    teal: {
      light: "bg-teal-50 text-teal-700 border-teal-200",
      dark: "bg-teal-500/15 text-teal-300 border-teal-500/30",
    },
    amber: {
      light: "bg-amber-50 text-amber-700 border-amber-200",
      dark: "bg-amber-500/15 text-amber-300 border-amber-500/30",
    },
    rose: {
      light: "bg-rose-50 text-rose-700 border-rose-200",
      dark: "bg-rose-500/15 text-rose-300 border-rose-500/30",
    },
    sky: {
      light: "bg-sky-50 text-sky-700 border-sky-200",
      dark: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    },
    cyan: {
      light: "bg-cyan-50 text-cyan-700 border-cyan-200",
      dark: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
    },
  };

  const tagCls = (tone: keyof typeof badgeStyles) =>
    `text-[9px] font-bold px-1.5 py-0.5 rounded border ${
      isLight ? badgeStyles[tone].light : badgeStyles[tone].dark
    }`;

  const portalStyles: Record<string, { light: string; dark: string }> = {
    blue: {
      light: "border-blue-200 bg-blue-50/70 text-slate-800 hover:bg-blue-100/70",
      dark: "border-blue-500/20 bg-blue-500/5 text-slate-200 hover:text-white hover:bg-[#18181b]/70",
    },
    amber: {
      light: "border-amber-200 bg-amber-50/70 text-slate-800 hover:bg-amber-100/70",
      dark: "border-amber-500/20 bg-amber-500/5 text-slate-200 hover:text-white hover:bg-[#18181b]/70",
    },
    indigo: {
      light: "border-indigo-200 bg-indigo-50/70 text-slate-800 hover:bg-indigo-100/70",
      dark: "border-indigo-500/20 bg-indigo-500/5 text-slate-200 hover:text-white hover:bg-[#18181b]/70",
    },
    emerald: {
      light: "border-emerald-200 bg-emerald-50/70 text-slate-800 hover:bg-emerald-100/70",
      dark: "border-emerald-500/20 bg-emerald-500/5 text-slate-200 hover:text-white hover:bg-[#18181b]/70",
    },
  };

  const portalCardCls = (tone: keyof typeof portalStyles) =>
    `flex items-center justify-between px-3 py-1.5 rounded-xl text-xs font-normal transition-all border ${
      isLight ? portalStyles[tone].light : portalStyles[tone].dark
    }`;

  return (
    <>
      {/* Mobile Top Header */}
      <header
        className={`md:hidden sticky top-0 z-40 border-b px-4 h-16 flex items-center justify-between print:hidden transition-colors ${
          isLight ? "bg-white border-slate-200" : "bg-[#09090b] border-[#27272a]"
        }`}
      >
        <Link href={homeHref} className="flex items-center space-x-2">
          <div
            className="rounded-md px-2 py-1 flex items-center justify-start bg-slate-50 border border-slate-200/80"
          >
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
          className={`p-2 rounded-lg transition-colors cursor-pointer ${
            isLight
              ? "text-slate-700 hover:text-slate-950 hover:bg-slate-100"
              : "text-slate-300 hover:text-white hover:bg-[#18181b]"
          }`}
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

      {/* Dual-Theme Sidebar (Light / Dark) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 border-r flex flex-col justify-between transition-all duration-200 ease-in-out md:translate-x-0 print:hidden ${
          isLight
            ? "bg-white border-slate-200 text-slate-900"
            : "bg-[#09090b] border-[#27272a] text-slate-100"
        } ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          {/* Brand Header */}
          <div
            className={`p-3 border-b flex items-center justify-between sticky top-0 z-10 transition-colors ${
              isLight ? "border-slate-200 bg-white" : "border-[#27272a] bg-[#09090b]"
            }`}
          >
            <Link href={homeHref} className="block w-full">
              <div
                data-keep-light="true"
                className="rounded-md p-1.5 flex items-center justify-start bg-slate-50 border border-slate-200/80 shadow-xs"
              >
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
              className={`md:hidden p-1.5 rounded-md cursor-pointer ml-2 ${
                isLight ? "text-slate-500 hover:text-slate-900" : "text-slate-400 hover:text-white"
              }`}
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
                    ? isLight
                      ? "bg-slate-100 text-slate-950 font-semibold border border-slate-200 shadow-2xs"
                      : "bg-[#18181b] text-white border border-[#27272a] shadow-xs"
                    : isLight
                    ? "hover:bg-slate-100 text-slate-800"
                    : "hover:bg-[#18181b] text-slate-200"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <LayoutDashboard className={`w-4 h-4 shrink-0 ${isLight ? "text-sky-600" : "text-sky-400"}`} />
                  <span className="text-xs font-medium tracking-tight">Dashboard</span>
                </div>
                {pathname === "/admin" ? (
                  <span className={`w-1.5 h-1.5 rounded-full ${isLight ? "bg-emerald-500" : "bg-emerald-400"}`} />
                ) : (
                  <span className={`text-[10px] font-normal ${isLight ? "text-slate-400" : "text-slate-500"}`}>Home</span>
                )}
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
                className={navBtnCls}
              >
                <div className="flex items-center gap-2.5">
                  <FileText className={`w-4 h-4 shrink-0 ${isLight ? "text-blue-600" : "text-blue-400"}`} />
                  <span className="text-xs font-medium tracking-tight">Invoicing &amp; Documents</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {pendingInvoicesCount > 0 && !invoicesOpen && (
                    <span className="w-4 h-4 rounded-full bg-amber-400 text-slate-950 font-medium text-[10px] flex items-center justify-center">
                      {pendingInvoicesCount}
                    </span>
                  )}
                  <ChevronDown className={chevronCls(invoicesOpen)} />
                </div>
              </button>

              {invoicesOpen && (
                <nav className={subNavCls()}>
                  {can("invoices") && (
                  <>
                  {/* 1. Generate Invoice - Blue Pill Button with Green Plus Icon */}
                  <Link
                    href="/admin/invoices/create"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white bg-[#2563eb] hover:bg-[#1d4ed8] shadow-xs transition-all my-1"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    <span>Generate Invoice</span>
                  </Link>

                  {/* 2. All Invoices */}
                  <Link
                    href="/admin/invoices"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/invoices")}
                  >
                    <div className="flex items-center gap-2">
                      <FileText className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-slate-500" : "text-slate-400"}`} />
                      <span>All Invoices</span>
                    </div>
                  </Link>

                  {/* 3. Pending Approval with Yellow Badge */}
                  <Link
                    href="/admin/invoices?status=pending_approval"
                    onClick={() => setMobileOpen(false)}
                    className={subItemPlainCls}
                  >
                    <div className="flex items-center gap-2">
                      <Hourglass className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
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
                    className={subItemPlainCls}
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-cyan-600" : "text-cyan-400"}`} />
                      <span>Approved Invoices</span>
                    </div>
                  </Link>
                  </>
                  )}

                  {/* 5. Student Fees & Accounts */}
                  {can("fees") && (
                  <Link
                    href="/admin/fees"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/fees")}
                  >
                    <div className="flex items-center gap-2">
                      <CreditCard className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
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
                className={directNavCls(pathname.startsWith("/admin/expenses"))}
              >
                <div className="flex items-center gap-2.5">
                  <Receipt
                    className={`w-4 h-4 shrink-0 ${
                      pathname.startsWith("/admin/expenses")
                        ? "text-white"
                        : isLight
                        ? "text-rose-600"
                        : "text-rose-400"
                    }`}
                  />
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
                className={navBtnCls}
              >
                <div className="flex items-center gap-2.5">
                  <Boxes className={`w-4 h-4 shrink-0 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
                  <span className="text-xs font-medium tracking-tight">Store &amp; Inventory</span>
                </div>
                <ChevronDown className={chevronCls(inventoryOpen)} />
              </button>

              {inventoryOpen && (
                <nav className={subNavCls(true)}>
                  {/* 1. Kitchen Dashboard */}
                  <Link
                    href="/admin/inventory"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/inventory")}
                  >
                    <div className="flex items-center gap-2">
                      <TrendingUp className={`w-3.5 h-3.5 ${pathname === "/admin/inventory" ? "text-white" : isLight ? "text-slate-500" : "text-slate-400"}`} />
                      <span>Kitchen Dashboard</span>
                    </div>
                  </Link>

                  {/* 2. Kitchen Inspection & Slips */}
                  <Link
                    href="/admin/inventory/inspections"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/inventory/inspections")}
                  >
                    <div className="flex items-center gap-2">
                      <ClipboardCheck className={`w-3.5 h-3.5 ${pathname === "/admin/inventory/inspections" ? "text-white" : isLight ? "text-cyan-600" : "text-cyan-400"}`} />
                      <span>Kitchen Inspection &amp; Slips</span>
                    </div>
                  </Link>

                  {/* 3. New Stock Inspection */}
                  <Link
                    href="/admin/inventory/inspections/create"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/inventory/inspections/create")}
                  >
                    <div className="flex items-center gap-2">
                      <Search className={`w-3.5 h-3.5 ${pathname === "/admin/inventory/inspections/create" ? "text-white" : isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                      <span>New Stock Inspection</span>
                    </div>
                  </Link>

                  {/* 4. Ration Configuration */}
                  <Link
                    href="/admin/inventory/inspections/ration-config"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/inventory/inspections/ration-config")}
                  >
                    <div className="flex items-center gap-2">
                      <Scale className={`w-3.5 h-3.5 ${pathname === "/admin/inventory/inspections/ration-config" ? "text-white" : isLight ? "text-amber-600" : "text-amber-400"}`} />
                      <span>Ration Configuration</span>
                    </div>
                  </Link>

                  {/* 5. New Inward Purchase */}
                  <Link
                    href="/admin/inventory/purchases/create"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/inventory/purchases/create")}
                  >
                    <div className="flex items-center gap-2">
                      <ShoppingCart className={`w-3.5 h-3.5 ${pathname === "/admin/inventory/purchases/create" ? "text-white" : isLight ? "text-amber-600" : "text-amber-400"}`} />
                      <span>New Inward Purchase</span>
                    </div>
                  </Link>

                  {/* 6. Inward History */}
                  <Link
                    href="/admin/inventory/purchases"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/inventory/purchases")}
                  >
                    <div className="flex items-center gap-2">
                      <History className={`w-3.5 h-3.5 ${pathname === "/admin/inventory/purchases" ? "text-white" : isLight ? "text-slate-500" : "text-slate-300"}`} />
                      <span>Inward History</span>
                    </div>
                  </Link>

                  {/* 7. Kitchen Current Stock */}
                  <Link
                    href="/admin/inventory/items"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/inventory/items")}
                  >
                    <div className="flex items-center gap-2">
                      <Package className={`w-3.5 h-3.5 ${pathname === "/admin/inventory/items" ? "text-white" : isLight ? "text-slate-500" : "text-slate-300"}`} />
                      <span>Kitchen Current Stock</span>
                    </div>
                  </Link>

                  {/* 8. Physical Stock Update */}
                  <Link
                    href="/admin/inventory/store"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/inventory/store")}
                  >
                    <div className="flex items-center gap-2">
                      <Edit3 className={`w-3.5 h-3.5 ${pathname === "/admin/inventory/store" ? "text-white" : isLight ? "text-cyan-600" : "text-cyan-400"}`} />
                      <span>Physical Stock Update</span>
                    </div>
                  </Link>

                  {/* 9. Adjustment History */}
                  <Link
                    href="/admin/inventory/adjustments"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/inventory/adjustments")}
                  >
                    <div className="flex items-center gap-2">
                      <History className={`w-3.5 h-3.5 ${pathname === "/admin/inventory/adjustments" ? "text-white" : isLight ? "text-slate-500" : "text-slate-400"}`} />
                      <span>Adjustment History</span>
                    </div>
                  </Link>

                  {/* 10. Supplier Management */}
                  <Link
                    href="/admin/inventory/suppliers"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/inventory/suppliers")}
                  >
                    <div className="flex items-center gap-2">
                      <Truck className={`w-3.5 h-3.5 ${pathname === "/admin/inventory/suppliers" ? "text-white" : isLight ? "text-slate-500" : "text-slate-300"}`} />
                      <span>Supplier Management</span>
                    </div>
                  </Link>

                  {/* 11. Purchase Payments */}
                  <Link
                    href="/admin/inventory/payments"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/inventory/payments")}
                  >
                    <div className="flex items-center gap-2">
                      <CreditCard className={`w-3.5 h-3.5 ${pathname === "/admin/inventory/payments" ? "text-white" : isLight ? "text-slate-500" : "text-slate-300"}`} />
                      <span>Purchase Payments</span>
                    </div>
                  </Link>

                  {/* 12. Monthly Reports */}
                  <Link
                    href="/admin/inventory/reports/monthly"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/inventory/reports/monthly")}
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className={`w-3.5 h-3.5 ${pathname === "/admin/inventory/reports/monthly" ? "text-white" : isLight ? "text-slate-500" : "text-slate-300"}`} />
                      <span>Monthly Reports</span>
                    </div>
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
                className={navBtnCls}
              >
                <div className="flex items-center gap-2.5">
                  <GraduationCap className={`w-4 h-4 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                  <span className="text-xs font-medium tracking-tight">Students &amp; Admissions</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ChevronDown className={chevronCls(studentsOpen)} />
                </div>
              </button>

              {studentsOpen && (
                <nav className={subNavCls()}>
                  {/* 0. Portal Countries, Universities & Courses Master (Separate from Website CMS) */}
                  {can("portal_master") && (
                  <Link
                    href="/admin/portal-master"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/portal-master")}
                  >
                    <div className="flex items-center gap-2">
                      <Building2 className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                      <span>Portal Countries &amp; Unis</span>
                    </div>
                    <span className={tagCls("emerald")}>
                      Portal
                    </span>
                  </Link>
                  )}

                  {/* 1. Students Directory */}
                  {can("students_directory") && (
                  <Link
                    href="/admin/students"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/students")}
                  >
                    <div className="flex items-center gap-2">
                      <Users className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                      <span>Students Directory</span>
                    </div>
                  </Link>
                  )}

                  {/* 1b. Register New Student */}
                  {can("students_register") && (
                  <Link
                    href="/admin/students/register"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/students/register")}
                  >
                    <div className="flex items-center gap-2">
                      <PlusCircle
                        className={`w-3.5 h-3.5 shrink-0 ${
                          pathname === "/admin/students/register"
                            ? "text-white"
                            : isLight
                            ? "text-amber-600"
                            : "text-amber-400"
                        }`}
                      />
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
                        className={subItemCls(pathname === "/admin/letters")}
                      >
                        <div className="flex items-center gap-2">
                          <Stamp className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-blue-600" : "text-blue-400"}`} />
                          <span>Letters (4 Types Hub)</span>
                        </div>
                        <span className={tagCls("blue")}>
                          Workflows
                        </span>
                      </Link>

                      <Link
                        href="/admin/letters/admission"
                        onClick={() => setMobileOpen(false)}
                        className={`${subItemCls(pathname === "/admin/letters/admission")} pl-6`}
                      >
                        <div className="flex items-center gap-2">
                          <FileText className={`w-3 h-3 shrink-0 ${isLight ? "text-sky-600" : "text-sky-400"}`} />
                          <span>Admission Letter (A4)</span>
                        </div>
                      </Link>

                      <Link
                        href="/admin/letters/agreement"
                        onClick={() => setMobileOpen(false)}
                        className={`${subItemCls(pathname === "/admin/letters/agreement")} pl-6`}
                      >
                        <div className="flex items-center gap-2">
                          <Handshake className={`w-3 h-3 shrink-0 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
                          <span>Agreement Letter (2-Page)</span>
                        </div>
                      </Link>
                    </>
                  )}

                  {can("medical_certificates") && (
                    <Link
                      href="/admin/medical-certificates"
                      onClick={() => setMobileOpen(false)}
                      className={subItemBlueCls(pathname === "/admin/medical-certificates")}
                    >
                      <div className="flex items-center gap-2">
                        <Stethoscope
                          className={`w-3.5 h-3.5 shrink-0 ${
                            pathname === "/admin/medical-certificates"
                              ? "text-white"
                              : isLight
                              ? "text-teal-600"
                              : "text-teal-400"
                          }`}
                        />
                        <span>Medical Report</span>
                      </div>
                      <span
                        className={
                          pathname === "/admin/medical-certificates"
                            ? "text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/20 text-white border border-white/30"
                            : tagCls("teal")
                        }
                      >
                        6 Forms
                      </span>
                    </Link>
                  )}

                  {/* 4. University Fee Structures & Direct Fee Approval Hub */}
                  {can("fee_structures") && (
                  <Link
                    href="/admin/fee-structures"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/fee-structures")}
                  >
                    <div className="flex items-center gap-2">
                      <BookOpen className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
                      <span>University Fee Structures</span>
                    </div>
                    <span className={tagCls("amber")}>
                      Years
                    </span>
                  </Link>
                  )}

                  {can("university_fees") && (
                  <Link
                    href="/admin/university-fees"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/university-fees")}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                      <span>University Fee Approvals</span>
                    </div>
                    <span className={tagCls("emerald")}>
                      Ledger
                    </span>
                  </Link>
                  )}

                  {can("reports") && (
                  <Link
                    href="/admin/reports"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/reports")}
                  >
                    <div className="flex items-center gap-2">
                      <History className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-cyan-600" : "text-cyan-400"}`} />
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
                className={navBtnCls}
              >
                <div className="flex items-center gap-2.5">
                  <MessageSquareWarning className={`w-4 h-4 shrink-0 ${isLight ? "text-rose-600" : "text-rose-400"}`} />
                  <span className="text-xs font-medium tracking-tight">Student Complaints</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {openComplaintsCount > 0 && !complaintsOpen && (
                    <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white font-semibold text-[10px] flex items-center justify-center">
                      {openComplaintsCount > 99 ? "99+" : openComplaintsCount}
                    </span>
                  )}
                  <ChevronDown className={chevronCls(complaintsOpen)} />
                </div>
              </button>

              {complaintsOpen && (
                <nav className={subNavCls()}>
                  {can("complaints_india") && (
                  <Link
                    href="/admin/complaints"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/complaints")}
                  >
                    <div className="flex items-center gap-2">
                      <ClipboardCheck className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-rose-600" : "text-rose-400"}`} />
                      <span>India Support Panel</span>
                    </div>
                    {openComplaintsCount > 0 && (
                      <span className={tagCls("rose")}>
                        {openComplaintsCount} Open
                      </span>
                    )}
                  </Link>
                  )}

                  {can("complaints_india") && (
                  <Link
                    href="/admin/complaints/create"
                    onClick={() => setMobileOpen(false)}
                    className={subItemBlueCls(pathname === "/admin/complaints/create")}
                  >
                    <div className="flex items-center gap-2">
                      <PlusCircle
                        className={`w-3.5 h-3.5 shrink-0 ${
                          pathname === "/admin/complaints/create"
                            ? "text-white"
                            : isLight
                            ? "text-amber-600"
                            : "text-amber-400"
                        }`}
                      />
                      <span>Register Complaint</span>
                    </div>
                  </Link>
                  )}

                  {can("complaints_mongolia") && (
                  <Link
                    href="/admin/complaints/assigned"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/complaints/assigned")}
                  >
                    <div className="flex items-center gap-2">
                      <UserCheck className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                      <span>Country / Uni Panel</span>
                    </div>
                    <span className={tagCls("emerald")}>
                      Assigned
                    </span>
                  </Link>
                  )}

                  {role === "admin" && (
                  <Link
                    href="/admin/complaints/staff"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/complaints/staff")}
                  >
                    <div className="flex items-center gap-2">
                      <Users className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-sky-600" : "text-sky-400"}`} />
                      <span>Complaint Staff (India &amp; Uni)</span>
                    </div>
                  </Link>
                  )}

                  <Link
                    href="/admin/complaints/notifications"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/complaints/notifications")}
                  >
                    <div className="flex items-center gap-2">
                      <Bell className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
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
            {(can("employees") || can("salaries") || can("activity_logs")) && (
            <div>
              <button
                type="button"
                onClick={() => setStaffOpen(!staffOpen)}
                className={navBtnCls}
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className={`w-4 h-4 shrink-0 ${isLight ? "text-cyan-600" : "text-cyan-400"}`} />
                  <span className="text-xs font-medium tracking-tight">Staff, Roles &amp; Payroll</span>
                </div>
                <ChevronDown className={chevronCls(staffOpen)} />
              </button>

              {staffOpen && (
                <nav className={subNavCls()}>
                  {/* 1. Staff Directory, Roles & Permissions */}
                  {can("employees") && (
                  <Link
                    href="/admin/employees"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/employees")}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-cyan-600" : "text-cyan-400"}`} />
                      <span>Staff &amp; Permissions</span>
                    </div>
                  </Link>
                  )}

                  {/* 2. Payroll & Salary Slips */}
                  {can("salaries") && (
                  <Link
                    href="/admin/salaries"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/salaries")}
                  >
                    <div className="flex items-center gap-2">
                      <DollarSign className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                      <span>Payroll &amp; Salary Slips</span>
                    </div>
                  </Link>
                  )}

                  {/* 3. Activity & Audit Logs */}
                  {can("activity_logs") && (
                  <Link
                    href="/admin/activity-logs"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/activity-logs")}
                  >
                    <div className="flex items-center gap-2">
                      <History className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-rose-600" : "text-rose-500"}`} />
                      <span>Activity &amp; Audit Logs</span>
                    </div>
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
                className={directNavCls(pathname.startsWith("/admin/partners"))}
              >
                <div className="flex items-center gap-2.5">
                  <Handshake
                    className={`w-4 h-4 shrink-0 ${
                      pathname.startsWith("/admin/partners")
                        ? "text-white"
                        : isLight
                        ? "text-indigo-600"
                        : "text-indigo-400"
                    }`}
                  />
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
              <p
                className={`px-3 text-[11px] font-medium uppercase tracking-wider mb-2 ${
                  isLight ? "text-slate-500" : "text-slate-400"
                }`}
              >
                Management
              </p>
              <nav className="space-y-1">
                {/* Customers */}
                {can("invoices") && (
                <Link
                  href="/admin/invoices/customers"
                  onClick={() => setMobileOpen(false)}
                  className={subItemCls(pathname === "/admin/invoices/customers", true)}
                >
                  <div className="flex items-center gap-2.5">
                    <Users className={`w-4 h-4 shrink-0 ${isLight ? "text-cyan-600" : "text-cyan-400"}`} />
                    <span>Customers</span>
                  </div>
                </Link>
                )}

                {/* Company Settings */}
                {can("invoices") && (
                <Link
                  href="/admin/invoices/settings"
                  onClick={() => setMobileOpen(false)}
                  className={subItemCls(pathname === "/admin/invoices/settings", true)}
                >
                  <div className="flex items-center gap-2.5">
                    <Sliders className={`w-4 h-4 shrink-0 ${isLight ? "text-slate-500" : "text-slate-300"}`} />
                    <span>Company Settings</span>
                  </div>
                </Link>
                )}

                {/* Super Admin SMTP & Email Testing */}
                {role === "admin" && (
                <Link
                  href="/admin/email-settings"
                  onClick={() => setMobileOpen(false)}
                  className={subItemCls(pathname === "/admin/email-settings", true)}
                >
                  <div className="flex items-center gap-2.5">
                    <Mail className={`w-4 h-4 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                    <span>SMTP &amp; Env Settings</span>
                  </div>
                </Link>
                )}

                {/* Notifications with Badge */}
                {can("notifications") && (
                <Link
                  href="/admin/notifications"
                  onClick={() => setMobileOpen(false)}
                  className={subItemCls(pathname === "/admin/notifications", true)}
                >
                  <div className="flex items-center gap-2.5">
                    <Bell className={`w-4 h-4 shrink-0 ${isLight ? "text-cyan-600" : "text-cyan-400"}`} />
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
                className={navBtnCls}
              >
                <div className="flex items-center gap-2.5">
                  <Globe className={`w-4 h-4 shrink-0 ${isLight ? "text-violet-600" : "text-violet-400"}`} />
                  <span className="text-xs font-medium tracking-tight">Website CMS</span>
                </div>
                <ChevronDown className={chevronCls(cmsOpen)} />
              </button>

              {cmsOpen && (
                <nav className={subNavCls(true)}>
                  {can("cms_universities") && (
                  <Link
                    href="/admin/universities"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/universities", true)}
                  >
                    <div className="flex items-center gap-2">
                      <Building2 className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                      <span>Website Countries &amp; Unis</span>
                    </div>
                    <span className={tagCls("amber")}>
                      CMS
                    </span>
                  </Link>
                  )}

                  {can("cms_blogs") && (
                  <Link
                    href="/admin/blogs"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname.startsWith("/admin/blogs"), true)}
                  >
                    <div className="flex items-center gap-2">
                      <Newspaper className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
                      <span>Blogs</span>
                    </div>
                  </Link>
                  )}

                  {can("cms_banners") && (
                  <Link
                    href="/admin/banners"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/banners", true)}
                  >
                    <div className="flex items-center gap-2">
                      <Sliders className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-rose-600" : "text-rose-400"}`} />
                      <span>Hero Banners &amp; Slider</span>
                    </div>
                    <span className={tagCls("rose")}>
                      Hero
                    </span>
                  </Link>
                  )}

                  {can("cms_homepage") && (
                  <Link
                    href="/admin/homepage-sections"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/homepage-sections", true)}
                  >
                    <div className="flex items-center gap-2">
                      <LayoutGrid className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-violet-600" : "text-violet-400"}`} />
                      <span>Homepage Sections</span>
                    </div>
                  </Link>
                  )}
                  {can("cms_homepage") && (
                  <Link
                    href="/admin/homepage-sections?section=news_updates"
                    onClick={() => {
                      setMobileOpen(false);
                      if (typeof window !== "undefined") {
                        window.dispatchEvent(
                          new CustomEvent("cms-select-section", {
                            detail: "news_updates",
                          })
                        );
                      }
                    }}
                    className={subItemPlainCls}
                  >
                    <div className="flex items-center gap-2">
                      <Newspaper className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-cyan-600" : "text-cyan-400"}`} />
                      <span>News &amp; Updates Page</span>
                    </div>
                  </Link>
                  )}

                  {can("cms_homepage") && (
                  <Link
                    href="/admin/popup"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/popup", true)}
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-amber-600" : "text-[#ffdf00]"}`} />
                      <span>Lead &amp; B2B Popup</span>
                    </div>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                        isLight
                          ? "bg-amber-50 text-amber-700 border-amber-200"
                          : "bg-[#ffdf00]/15 text-[#ffdf00] border-[#ffdf00]/30"
                      }`}
                    >
                      Modal
                    </span>
                  </Link>
                  )}

                  {can("cms_testimonials") && (
                  <Link
                    href="/admin/testimonials"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/testimonials", true)}
                  >
                    <div className="flex items-center gap-2">
                      <MessageSquareQuote className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-sky-600" : "text-sky-400"}`} />
                      <span>Testimonials &amp; Reviews</span>
                    </div>
                    <span className={tagCls("sky")}>
                      Videos
                    </span>
                  </Link>
                  )}

                  {can("cms_testimonials") && (
                  <Link
                    href="/admin/faqs"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/faqs", true)}
                  >
                    <div className="flex items-center gap-2">
                      <HelpCircle className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                      <span>Homepage FAQs</span>
                    </div>
                    <span className={tagCls("emerald")}>
                      Q&amp;A
                    </span>
                  </Link>
                  )}

                  {can("cms_resources") && (
                  <Link
                    href="/admin/resources"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/resources", true)}
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
                      <span>Events &amp; Gallery</span>
                    </div>
                    <span className={tagCls("amber")}>
                      CMS
                    </span>
                  </Link>
                  )}

                  {can("cms_resources") && (
                  <Link
                    href="/admin/careers"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/careers", true)}
                  >
                    <div className="flex items-center gap-2">
                      <Briefcase className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-cyan-600" : "text-cyan-400"}`} />
                      <span>Careers</span>
                    </div>
                    <span className={tagCls("cyan")}>
                      Jobs
                    </span>
                  </Link>
                  )}

                  {can("cms_media") && (
                  <Link
                    href="/admin/media"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/media", true)}
                  >
                    <div className="flex items-center gap-2">
                      <ImageIcon className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                      <span>Media Library</span>
                    </div>
                    <span className={tagCls("emerald")}>
                      WebP
                    </span>
                  </Link>
                  )}

                  {can("cms_settings") && (
                  <Link
                    href="/admin/branding"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/branding", true)}
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-pink-600" : "text-pink-400"}`} />
                      <span>Logo &amp; Social Links</span>
                    </div>
                  </Link>
                  )}

                  {can("cms_settings") && (
                  <Link
                    href="/admin/settings"
                    onClick={() => setMobileOpen(false)}
                    className={subItemCls(pathname === "/admin/settings", true)}
                  >
                    <div className="flex items-center gap-2">
                      <Sliders className={`w-3.5 h-3.5 shrink-0 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
                      <span>Footer &amp; Site Settings</span>
                    </div>
                  </Link>
                  )}
                </nav>
              )}

              {/* Portal Quick Links: Super Admin, Employee & Student */}
              <div
                className={`pt-2 mt-2 border-t space-y-1.5 ${
                  isLight ? "border-slate-200" : "border-[#27272a]"
                }`}
              >
                <p
                  className={`px-3 text-[10px] font-semibold uppercase tracking-wider ${
                    isLight ? "text-slate-500" : "text-slate-500"
                  }`}
                >
                  Role Portals
                </p>
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className={portalCardCls("blue")}
                >
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className={`w-4 h-4 shrink-0 ${isLight ? "text-blue-600" : "text-blue-400"}`} />
                    <span className={`font-bold ${isLight ? "text-blue-700" : "text-blue-300"}`}>Super Admin Panel</span>
                  </div>
                  <ExternalLink className={`w-3 h-3 ${isLight ? "text-blue-600" : "text-blue-400"}`} />
                </Link>

                <Link
                  href="/employee"
                  target="_blank"
                  className={portalCardCls("amber")}
                >
                  <div className="flex items-center gap-2.5">
                    {accountType === "partner" ? (
                      <Handshake className={`w-4 h-4 shrink-0 ${isLight ? "text-indigo-600" : "text-indigo-400"}`} />
                    ) : (
                      <Briefcase className={`w-4 h-4 shrink-0 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
                    )}
                    <span className={`font-bold ${isLight ? "text-amber-700" : "text-amber-300"}`}>
                      {accountType === "partner" ? "Partner Portal" : "Employee Dashboard"}
                    </span>
                  </div>
                  <ExternalLink className={`w-3 h-3 ${isLight ? "text-amber-600" : "text-amber-400"}`} />
                </Link>

                <Link
                  href="/admin/partners"
                  onClick={() => setMobileOpen(false)}
                  className={portalCardCls("indigo")}
                >
                  <div className="flex items-center gap-2.5">
                    <Handshake className={`w-4 h-4 shrink-0 ${isLight ? "text-indigo-600" : "text-indigo-400"}`} />
                    <span className={`font-bold ${isLight ? "text-indigo-700" : "text-indigo-300"}`}>Official Partners</span>
                  </div>
                  <ExternalLink className={`w-3 h-3 ${isLight ? "text-indigo-600" : "text-indigo-400"}`} />
                </Link>

                <Link
                  href="/student"
                  target="_blank"
                  className={portalCardCls("emerald")}
                >
                  <div className="flex items-center gap-2.5">
                    <GraduationCap className={`w-4 h-4 shrink-0 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                    <span className={`font-bold ${isLight ? "text-emerald-700" : "text-emerald-300"}`}>Student Portal</span>
                  </div>
                  <ExternalLink className={`w-3 h-3 ${isLight ? "text-emerald-600" : "text-emerald-400"}`} />
                </Link>
              </div>
            </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
