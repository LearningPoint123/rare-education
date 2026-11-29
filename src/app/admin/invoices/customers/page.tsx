"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Plus,
  Building,
  Mail,
  Phone,
  MapPin,
  FileText,
  Trash2,
  Edit2,
  X,
  Check,
  AlertCircle,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";

interface Customer {
  _id: string;
  name: string;
  companyName?: string;
  gstin?: string;
  email?: string;
  phone: string;
  billingAddress: string;
  city: string;
  state: string;
  stateCode: string;
  pincode?: string;
  gstType: "Regular" | "Unregistered" | "Composite" | "Overseas Student";
  isActive: boolean;
  createdAt: string;
}

const INDIAN_STATES = [
  { code: "18", name: "Assam" },
  { code: "07", name: "Delhi" },
  { code: "09", name: "Uttar Pradesh" },
  { code: "10", name: "Bihar" },
  { code: "19", name: "West Bengal" },
  { code: "27", name: "Maharashtra" },
  { code: "29", name: "Karnataka" },
  { code: "08", name: "Rajasthan" },
  { code: "03", name: "Punjab" },
  { code: "06", name: "Haryana" },
  { code: "23", name: "Madhya Pradesh" },
  { code: "24", name: "Gujarat" },
  { code: "33", name: "Tamil Nadu" },
  { code: "36", name: "Telangana" },
  { code: "01", name: "Jammu & Kashmir" },
  { code: "02", name: "Himachal Pradesh" },
  { code: "05", name: "Uttarakhand" },
  { code: "12", name: "Arunachal Pradesh" },
  { code: "13", name: "Nagaland" },
  { code: "14", name: "Manipur" },
  { code: "15", name: "Mizoram" },
  { code: "16", name: "Tripura" },
  { code: "17", name: "Meghalaya" },
];

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState<string>("All");

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    companyName: "",
    gstin: "",
    email: "",
    phone: "",
    billingAddress: "",
    city: "",
    state: "Delhi",
    stateCode: "07",
    pincode: "",
    gstType: "Overseas Student" as const,
  });

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/invoices/customers?search=${encodeURIComponent(search)}`);
      const data = await res.json();
      if (data.success) {
        setCustomers(data.customers || []);
      }
    } catch (err) {
      console.error("Error fetching customers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers();
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const handleOpenAddModal = () => {
    setEditingCustomer(null);
    setFormData({
      name: "",
      companyName: "",
      gstin: "",
      email: "",
      phone: "",
      billingAddress: "",
      city: "",
      state: "Delhi",
      stateCode: "07",
      pincode: "",
      gstType: "Overseas Student",
    });
    setFormError("");
    setShowModal(true);
  };

  const handleOpenEditModal = (c: Customer) => {
    setEditingCustomer(c);
    setFormData({
      name: c.name || "",
      companyName: c.companyName || "",
      gstin: c.gstin || "",
      email: c.email || "",
      phone: c.phone || "",
      billingAddress: c.billingAddress || "",
      city: c.city || "",
      state: c.state || "Delhi",
      stateCode: c.stateCode || "07",
      pincode: c.pincode || "",
      gstType: (c.gstType || "Overseas Student") as any,
    });
    setFormError("");
    setShowModal(true);
  };

  const handleStateChange = (stateName: string) => {
    const found = INDIAN_STATES.find((s) => s.name === stateName);
    setFormData((prev) => ({
      ...prev,
      state: stateName,
      stateCode: found ? found.code : "07",
    }));
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!formData.name.trim() || !formData.phone.trim() || !formData.billingAddress.trim() || !formData.city.trim()) {
      setFormError("Name, phone, billing address, and city are mandatory.");
      return;
    }

    try {
      setSaving(true);
      const url = editingCustomer
        ? `/api/invoices/customers/${editingCustomer._id}`
        : `/api/invoices/customers`;
      const method = editingCustomer ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save student profile.");
      }

      setShowModal(false);
      fetchCustomers();
    } catch (err: any) {
      setFormError(err.message || "An unexpected error occurred.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;

    try {
      const res = await fetch(`/api/invoices/customers/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setCustomers((prev) => prev.filter((c) => c._id !== id));
      } else {
        alert(data.error || "Failed to delete customer");
      }
    } catch (err) {
      console.error("Error deleting customer:", err);
      alert("Error deleting customer");
    }
  };

  const filteredCustomers = customers.filter((c) => {
    if (selectedType === "All") return true;
    return c.gstType === selectedType;
  });

  const overseasCount = customers.filter((c) => c.gstType === "Overseas Student").length;
  const regularCount = customers.filter((c) => c.gstType === "Regular").length;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-[#002147]/5 text-[#002147] rounded-xl">
              <Users className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Student & Client Directory
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 font-normal mt-1 leading-relaxed">
            Registered overseas MBBS candidates, corporate clients, and billing profiles for GST invoicing.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center justify-center space-x-2 px-4 py-2 bg-[#002147] text-white rounded-xl text-xs font-semibold hover:bg-[#0c396d] transition-all shadow-xs cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#ffdf00]" />
          <span>+ Add New Student / Client</span>
        </button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Directory Records</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{customers.length}</p>
          <p className="text-[11px] text-slate-400 font-normal mt-0.5">Enrolled student profiles</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Overseas MBBS Students</p>
          <p className="text-2xl font-bold text-blue-700 mt-1 tabular-nums">{overseasCount}</p>
          <p className="text-[11px] text-slate-400 font-normal mt-0.5">Direct foreign university admissions</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">GST Registered Clients</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">{regularCount}</p>
          <p className="text-[11px] text-slate-400 font-normal mt-0.5">Corporate & B2B accounts</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Active State Coverage</p>
          <p className="text-2xl font-bold text-slate-800 mt-1 tabular-nums">
            {new Set(customers.map((c) => c.state).filter(Boolean)).size} States
          </p>
          <p className="text-[11px] text-slate-400 font-normal mt-0.5">Pan-India admissions footprint</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, phone, email, city..."
            className="w-full pl-9 pr-3 py-2 text-xs font-medium border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          {["All", "Overseas Student", "Unregistered", "Regular", "Composite"].map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                selectedType === type
                  ? "bg-[#002147] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Customer Records Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">Student / Client Name</th>
                <th className="py-3 px-4">Contact Details</th>
                <th className="py-3 px-4">Location & State</th>
                <th className="py-3 px-4">GST Profile</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                    Loading student directory...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500 font-medium">
                    No customers found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-start space-x-2.5">
                        <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-800 font-bold flex items-center justify-center shrink-0 mt-0.5 border border-slate-200">
                          {c.gstType === "Overseas Student" ? (
                            <GraduationCap className="w-4 h-4 text-[#002147]" />
                          ) : (
                            <Building className="w-4 h-4 text-slate-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-extrabold text-black">{c.name}</p>
                          {c.companyName && (
                            <p className="text-[11px] text-slate-500">{c.companyName}</p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        <p className="text-black font-semibold flex items-center space-x-1">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>{c.phone}</span>
                        </p>
                        {c.email && (
                          <p className="text-slate-500 text-[11px] flex items-center space-x-1 truncate max-w-xs">
                            <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{c.email}</span>
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-bold text-black">{c.city}, {c.state}</p>
                        <p className="text-[11px] text-slate-500">
                          State Code: <span className="font-mono font-bold text-slate-700">{c.stateCode}</span>
                          {c.pincode ? ` • ${c.pincode}` : ""}
                        </p>
                        <p className="text-[10px] text-slate-400 truncate max-w-xs" title={c.billingAddress}>
                          {c.billingAddress}
                        </p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            c.gstType === "Overseas Student"
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : c.gstType === "Regular"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-slate-100 text-slate-700 border border-slate-200"
                          }`}
                        >
                          {c.gstType}
                        </span>
                        {c.gstin && (
                          <p className="font-mono text-[10px] text-slate-600 font-semibold">
                            {c.gstin}
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <Link
                          href={`/admin/invoices/create?customerName=${encodeURIComponent(
                            c.name
                          )}&phone=${encodeURIComponent(c.phone)}&city=${encodeURIComponent(
                            c.city
                          )}&state=${encodeURIComponent(c.state)}&stateCode=${encodeURIComponent(
                            c.stateCode
                          )}&address=${encodeURIComponent(c.billingAddress)}`}
                          title="Generate Invoice for this student"
                          className="px-2.5 py-1 bg-slate-100 hover:bg-[#002147] hover:text-white text-slate-800 text-[11px] font-bold rounded-lg transition-colors flex items-center space-x-1"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Bill</span>
                        </Link>
                        <button
                          onClick={() => handleOpenEditModal(c)}
                          className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Student Profile"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(c._id, c.name)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xl w-full p-6 my-8 animate-in fade-in duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-base font-extrabold text-black">
                {editingCustomer ? "Edit Student / Client Profile" : "Register New Student / Client Profile"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveCustomer} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Student / Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. MOHD SHAFAYAT"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Father Name / File Reference
                  </label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    placeholder="e.g. S/O Tariq Khan / RARE-2026-09"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Mobile Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="10-digit mobile number"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="student@example.com"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Permanent / Billing Address *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.billingAddress}
                  onChange={(e) => setFormData({ ...formData, billingAddress: e.target.value })}
                  placeholder="House/Street, Landmark, Area"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g. Guwahati / Delhi"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
                  <select
                    value={formData.state}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  >
                    {INDIAN_STATES.map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Pincode</label>
                  <input
                    type="text"
                    value={formData.pincode}
                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                    placeholder="PIN Code"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    GST Classification
                  </label>
                  <select
                    value={formData.gstType}
                    onChange={(e) => setFormData({ ...formData, gstType: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white"
                  >
                    <option value="Overseas Student">Overseas Student</option>
                    <option value="Unregistered">Unregistered Consumer (B2C)</option>
                    <option value="Regular">Regular Registered (B2B)</option>
                    <option value="Composite">Composition Dealer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    GSTIN (if applicable)
                  </label>
                  <input
                    type="text"
                    value={formData.gstin}
                    onChange={(e) => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                    placeholder="e.g. 18AAKCR9508Q1ZV"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#002147] text-black bg-white uppercase font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-[#002147] text-white text-xs font-bold rounded-xl hover:bg-[#002147]/90 transition-colors shadow-xs cursor-pointer flex items-center space-x-1.5"
                >
                  {saving ? (
                    <span>Saving...</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{editingCustomer ? "Update Profile" : "Save Record"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
