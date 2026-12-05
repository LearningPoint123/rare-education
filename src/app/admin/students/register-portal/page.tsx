"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  UserPlus,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Copy,
  Check,
  Building2,
  GraduationCap,
  Layers,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

interface CountryOpt {
  _id: string;
  country: string;
  flag?: string;
}

interface UniOpt {
  _id: string;
  name: string;
  country: string;
}

interface SessionOpt {
  _id: string;
  sessionName: string;
  intake: string;
}

interface FeeStructurePreview {
  _id: string;
  packageCode: string;
  title: string;
  currency: string;
  durationYears: number;
  currentVersion: number;
  grandTotalAmount: number;
  years: Array<{
    yearNumber: number;
    yearLabel: string;
    yearTotal: number;
    components: Array<{
      componentName: string;
      amount: number;
      currency: string;
      isCompulsory: boolean;
      paymentFrequency: string;
    }>;
  }>;
}

export default function PortalStudentRegisterPage() {
  const [countries, setCountries] = useState<CountryOpt[]>([]);
  const [universities, setUniversities] = useState<UniOpt[]>([]);
  const [sessions, setSessions] = useState<SessionOpt[]>([]);
  const [matchedStructure, setMatchedStructure] = useState<FeeStructurePreview | null>(null);
  const [resolvingFee, setResolvingFee] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [createdResult, setCreatedResult] = useState<{
    credentials: {
      studentId: string;
      username: string;
      temporaryPassword: string;
      mustChangePassword: boolean;
    };
    student: { fullName: string; university: string; country: string; course: string };
    feeAccount: { currency: string; totalPayable: number; sourcePackageCode: string };
  } | null>(null);

  const [form, setForm] = useState({
    // Personal
    fullName: "",
    fatherName: "",
    motherName: "",
    dateOfBirth: "",
    gender: "Male",
    nationality: "Indian",
    phone: "",
    whatsapp: "",
    email: "",
    address: "",
    city: "",
    state: "",
    emergencyContact: "",
    // Admission
    country: "",
    university: "",
    course: "MBBS (General Medicine - MD Physician)",
    academicSession: "2027-2028",
    // Passport
    passportNumber: "",
    passportIssueDate: "",
    passportExpiryDate: "",
    passportPlaceOfIssue: "",
    // Education
    tenthBoard: "",
    tenthYear: "",
    tenthMarks: "",
    twelfthBoard: "",
    twelfthYear: "",
    twelfthMarks: "",
    physicsMarks: "",
    chemistryMarks: "",
    biologyMarks: "",
    neetYear: "",
    neetScore: "",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/portal/master", { cache: "no-store" }).then((r) => r.json()),
      fetch("/api/portal/sessions", { cache: "no-store" }).then((r) => r.json()),
    ])
      .then(([m, s]) => {
        if (m.success) {
          const mappedCountries = (m.countries || []).map(
            (c: { _id: string; name: string; flag?: string }) => ({
              _id: c._id,
              country: c.name,
              flag: c.flag,
            })
          );
          const mappedUnis = (m.universities || []).map(
            (u: { _id: string; name: string; countryName: string }) => ({
              _id: u._id,
              name: u.name,
              country: u.countryName,
            })
          );
          setCountries(mappedCountries);
          setUniversities(mappedUnis);
          if (mappedCountries[0]?.country) {
            const firstC = mappedCountries[0].country;
            const firstU = mappedUnis.find((u: UniOpt) => u.country === firstC)?.name || "";
            setForm((p) => ({ ...p, country: firstC, university: firstU }));
          }
        }
        if (s.sessions) {
          setSessions(s.sessions);
          if (s.sessions[0]?.sessionName) {
            setForm((p) => ({ ...p, academicSession: s.sessions[0].sessionName }));
          }
        }
      })
      .catch(() => {});
  }, []);

  const filteredUniversities = useMemo(() => {
    if (!form.country) return universities;
    return universities.filter(
      (u) => u.country?.toLowerCase() === form.country.toLowerCase()
    );
  }, [universities, form.country]);

  // Auto-resolve applicable year-wise university fee structure whenever selection changes
  useEffect(() => {
    if (!form.country || !form.university || !form.academicSession) {
      setMatchedStructure(null);
      return;
    }
    let cancelled = false;
    setResolvingFee(true);
    const qs = new URLSearchParams({
      resolve: "true",
      country: form.country,
      university: form.university,
      session: form.academicSession,
    });
    fetch(`/api/portal/fee-structures?${qs.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setMatchedStructure(data.success ? data.structure || null : null);
        }
      })
      .catch(() => {
        if (!cancelled) setMatchedStructure(null);
      })
      .finally(() => {
        if (!cancelled) setResolvingFee(false);
      });
    return () => {
      cancelled = true;
    };
  }, [form.country, form.university, form.academicSession]);

  const copyText = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {}
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.fullName || !form.passportNumber || !form.dateOfBirth || !form.phone || !form.country || !form.university) {
      setError("Please fill all required Personal, Passport & Admission fields.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/portal/students/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          feeStructureId: matchedStructure?._id || undefined,
          education: {
            tenthBoard: form.tenthBoard,
            tenthYear: form.tenthYear,
            tenthMarks: form.tenthMarks,
            twelfthBoard: form.twelfthBoard,
            twelfthYear: form.twelfthYear,
            twelfthMarks: form.twelfthMarks,
            physicsMarks: form.physicsMarks,
            chemistryMarks: form.chemistryMarks,
            biologyMarks: form.biologyMarks,
            neetYear: form.neetYear,
            neetScore: form.neetScore,
          },
        }),
      });
      const data = await res.json();
      if (!data.success) {
        setError(data.error || "Registration failed.");
        return;
      }

      setCreatedResult(data);
    } catch {
      setError("Network error while registering student.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/80 p-3 sm:p-6 lg:p-8 overflow-x-hidden">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-bold uppercase mb-2">
              <UserPlus className="w-3.5 h-3.5" />
              <span>Employee Student Registration</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Register Student &amp; Attach Fee Snapshot
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Auto-generates unique Student ID (RARE-YYYY-XXXX), hashed temporary password, and permanent year-wise fee structure snapshot.
            </p>
          </div>
          <Link
            href="/admin/university-fees"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <span>University Fee Hub</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Success Credentials Card */}
        {createdResult ? (
          <div className="bg-white rounded-2xl border-2 border-emerald-500 p-6 sm:p-8 shadow-lg space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">
                  Student Registered &amp; Account Provisioned!
                </h2>
                <p className="text-xs text-slate-500">
                  Share these temporary credentials with the student. Password change is enforced on first login.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
              {[
                { key: "sid", label: "Unique Student ID", val: createdResult.credentials.studentId },
                { key: "usr", label: "Login Username", val: createdResult.credentials.username },
                { key: "pwd", label: "Temporary Password", val: createdResult.credentials.temporaryPassword },
              ].map((c) => (
                <div key={c.key} className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-slate-400">{c.label}</p>
                    <p className="font-mono text-sm font-extrabold text-[#002147] mt-0.5">{c.val}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(c.key, c.val)}
                    className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                  >
                    {copiedKey === c.key ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-blue-50 border border-blue-200 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-[#002147]">
                  Immutable Fee Snapshot Attached: {createdResult.feeAccount.sourcePackageCode}
                </p>
                <p className="mt-0.5">
                  Total University Fee Payable:{" "}
                  <strong>
                    {createdResult.feeAccount.currency}{" "}
                    {createdResult.feeAccount.totalPayable.toLocaleString()}
                  </strong>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCreatedResult(null)}
                  className="px-4 py-2 rounded-xl bg-[#002147] text-white font-bold cursor-pointer"
                >
                  Register Another Student
                </button>
                <Link
                  href="/admin/university-fees"
                  className="px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 font-bold"
                >
                  Go to University Fees
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Section 1: Personal Info */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#002147] text-white text-xs flex items-center justify-center">1</span>
                <span>Personal Information</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Father&apos;s Name</label>
                  <input value={form.fatherName} onChange={(e) => setForm({ ...form, fatherName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mother&apos;s Name</label>
                  <input value={form.motherName} onChange={(e) => setForm({ ...form, motherName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Date of Birth *</label>
                  <input type="date" required value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Gender</label>
                  <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mobile Number *</label>
                  <input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">WhatsApp Number</label>
                  <input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Emergency Contact</label>
                  <input value={form.emergencyContact} onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
            </div>

            {/* Section 2: Admission + Dependent Dropdowns + Auto Fee Snapshot Preview */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#002147] text-white text-xs flex items-center justify-center">2</span>
                <span>Admission Information &amp; Automatic Fee Structure Attachment</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Country *</label>
                  <select
                    required
                    value={form.country}
                    onChange={(e) => {
                      const nextC = e.target.value;
                      const firstU = universities.find(
                        (u) => u.country?.toLowerCase() === nextC.toLowerCase()
                      );
                      setForm({ ...form, country: nextC, university: firstU?.name || "" });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="">Select Country</option>
                    {countries.map((c) => (
                      <option key={c._id} value={c.country}>
                        {c.flag ? `${c.flag} ` : ""}{c.country}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">University *</label>
                  <select
                    required
                    value={form.university}
                    onChange={(e) => setForm({ ...form, university: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="">Select University</option>
                    {filteredUniversities.map((u) => (
                      <option key={u._id} value={u.name}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Course *</label>
                  <input
                    required
                    value={form.course}
                    onChange={(e) => setForm({ ...form, course: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Academic Session *</label>
                  <select
                    required
                    value={form.academicSession}
                    onChange={(e) => setForm({ ...form, academicSession: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                  >
                    {sessions.map((s) => (
                      <option key={s._id} value={s.sessionName}>
                        {s.sessionName} ({s.intake})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Auto-fetched Fee Structure Snapshot Box */}
              <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
                {resolvingFee ? (
                  <p className="text-xs text-blue-700 flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Resolving active university fee structure...
                  </p>
                ) : matchedStructure ? (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-blue-700" />
                        <span className="text-xs font-bold text-[#002147]">
                          Matched Fee Structure: {matchedStructure.packageCode} (v{matchedStructure.currentVersion})
                        </span>
                      </div>
                      <span className="text-sm font-extrabold text-emerald-700">
                        Total: {matchedStructure.currency}{" "}
                        {matchedStructure.grandTotalAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                      {matchedStructure.years.map((y) => (
                        <div key={y.yearNumber} className="bg-white rounded-lg p-2 border border-blue-100 text-center">
                          <p className="text-[10px] font-bold text-slate-500">{y.yearLabel}</p>
                          <p className="text-xs font-extrabold text-slate-900">
                            {matchedStructure.currency} {y.yearTotal.toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-amber-800">
                    No active master fee structure found for this exact Country + University + Session yet. You can create one in{" "}
                    <Link href="/admin/fee-structures" className="underline font-bold">
                      University Fee Structures
                    </Link>{" "}
                    first so it attaches automatically!
                  </p>
                )}
              </div>
            </div>

            {/* Section 3: Passport & Education */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-[#002147] text-white text-xs flex items-center justify-center">3</span>
                <span>Passport &amp; Academic Details (10th, 12th, PCB &amp; NEET)</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Passport Number *</label>
                  <input required value={form.passportNumber} onChange={(e) => setForm({ ...form, passportNumber: e.target.value })} placeholder="Z5829104" className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono uppercase" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Issue Date</label>
                  <input type="date" value={form.passportIssueDate} onChange={(e) => setForm({ ...form, passportIssueDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Expiry Date</label>
                  <input type="date" value={form.passportExpiryDate} onChange={(e) => setForm({ ...form, passportExpiryDate: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Place of Issue</label>
                  <input value={form.passportPlaceOfIssue} onChange={(e) => setForm({ ...form, passportPlaceOfIssue: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">10th Board / Marks</label>
                  <input value={form.tenthMarks} onChange={(e) => setForm({ ...form, tenthMarks: e.target.value })} placeholder="CBSE - 88%" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">12th Board / Marks</label>
                  <input value={form.twelfthMarks} onChange={(e) => setForm({ ...form, twelfthMarks: e.target.value })} placeholder="CBSE - 82%" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">NEET Year</label>
                  <input value={form.neetYear} onChange={(e) => setForm({ ...form, neetYear: e.target.value })} placeholder="2026" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">NEET Score</label>
                  <input value={form.neetScore} onChange={(e) => setForm({ ...form, neetScore: e.target.value })} placeholder="420 / 720" className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#002147] hover:bg-[#00316b] disabled:opacity-50 text-white text-sm font-bold shadow-md cursor-pointer"
              >
                {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                <span>Complete Registration &amp; Generate Student Account</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
