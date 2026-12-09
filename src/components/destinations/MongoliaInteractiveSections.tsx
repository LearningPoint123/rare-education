"use client";

import { useState } from "react";
import {
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronDown,
  Send,
  BookOpen,
  ShieldCheck,
  ExternalLink,
  Stethoscope,
  Microscope,
  GraduationCap,
  Calculator,
  UserCheck,
} from "lucide-react";

interface EnquiryFormProps {
  id?: string;
  compact?: boolean;
  whatsappClean?: string;
  heading?: string;
  subheading?: string;
}

export function MongoliaEnquiryForm({
  id,
  compact = false,
  whatsappClean = "917717782184",
  heading = "Get MBBS in Mongolia Counselling",
  subheading = "Share your details and our counselling team at RARE GLOBAL can help you understand the 2026–27 admission process.",
}: EnquiryFormProps) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [qualification, setQualification] = useState("12th Appearing");
  const [neetStatus, setNeetStatus] = useState("Qualified");
  const [intake, setIntake] = useState("2026–27");

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!fullName.trim() || !phone.trim()) {
      setError("Please enter your name and mobile number.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          state: "India",
          city: "",
          targetCountry: "Mongolia",
          targetUniversity: "Mongolian National University of Medical Sciences (MNUMS)",
          intakeYear: intake,
          stage: "New Inquiry",
          counselor: "RARE GLOBAL Mongolia Desk",
          notes: `[MBBS in Mongolia Page] Qualification: ${qualification} | NEET Status: ${neetStatus} | Preferred Intake: ${intake}`,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSubmitted(true);
      } else {
        setError(data.error || "Unable to submit right now. Please try WhatsApp below.");
      }
    } catch {
      setError("Network error while submitting enquiry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div
        id={id}
        className="bg-white rounded-2xl border border-emerald-200 p-6 sm:p-7 text-center shadow-lg space-y-3"
      >
        <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h4 className="text-lg font-bold text-[#0d2139]">Enquiry Submitted Successfully</h4>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Thank you, <strong>{fullName}</strong>. Our RARE GLOBAL counselling team has received your
          request for <strong>MBBS in Mongolia ({intake})</strong> and will reach out on{" "}
          <strong>{phone}</strong>.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
          <a
            href={`https://wa.me/${whatsappClean}?text=${encodeURIComponent(
              `Hello RARE GLOBAL, I just submitted an enquiry for MBBS in Mongolia (${intake}). Name: ${fullName}, NEET: ${neetStatus}.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
          >
            Chat on WhatsApp
          </a>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setFullName("");
              setPhone("");
              setEmail("");
            }}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      id={id}
      className={`bg-white rounded-3xl border border-slate-200/90 shadow-2xl shadow-slate-950/15 ${
        compact ? "p-6 sm:p-7" : "p-7 sm:p-9"
      }`}
    >
      <div className="pb-4 mb-5 border-b border-slate-100">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 text-[#002147] border border-sky-200/80 text-[11px] font-semibold uppercase tracking-wider">
          RARE GLOBAL Admission Desk
        </span>
        <h3 className="heading-tiempos-card text-xl sm:text-2xl text-[#0d2139] mt-2.5">{heading}</h3>
        <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">{subheading}</p>
      </div>

      {error && (
        <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className={compact ? "space-y-4" : "grid grid-cols-1 sm:grid-cols-2 gap-4"}>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              Student Name *
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter student full name"
              className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200/90 rounded-xl text-sm text-slate-800 placeholder:text-slate-400/55 placeholder:font-normal focus:outline-hidden focus:bg-white focus:border-[#002147] focus:ring-4 focus:ring-[#002147]/10 transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              Mobile Number *
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98XXXXXXXX"
              className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200/90 rounded-xl text-sm text-slate-800 placeholder:text-slate-400/55 placeholder:font-normal focus:outline-hidden focus:bg-white focus:border-[#002147] focus:ring-4 focus:ring-[#002147]/10 transition-all"
            />
          </div>
        </div>

        <div className={compact ? "space-y-4" : "grid grid-cols-1 sm:grid-cols-2 gap-4"}>
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@email.com"
              className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200/90 rounded-xl text-sm text-slate-800 placeholder:text-slate-400/55 placeholder:font-normal focus:outline-hidden focus:bg-white focus:border-[#002147] focus:ring-4 focus:ring-[#002147]/10 transition-all"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              Academic Qualification
            </label>
            <select
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200/90 rounded-xl text-sm text-slate-800 focus:outline-hidden focus:bg-white focus:border-[#002147] focus:ring-4 focus:ring-[#002147]/10 transition-all"
            >
              <option value="12th Appearing">12th Appearing</option>
              <option value="12th Passed (PCB)">12th Passed (PCB)</option>
              <option value="Dropper / NEET Repeater">Dropper / NEET Repeater</option>
              <option value="Graduate">Graduate</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              NEET Status
            </label>
            <select
              value={neetStatus}
              onChange={(e) => setNeetStatus(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200/90 rounded-xl text-sm text-slate-800 focus:outline-hidden focus:bg-white focus:border-[#002147] focus:ring-4 focus:ring-[#002147]/10 transition-all"
            >
              <option value="Qualified">Qualified</option>
              <option value="Appearing">Appearing</option>
              <option value="Not Qualified">Not Qualified</option>
              <option value="Not Applicable">Not Applicable</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              Preferred Intake
            </label>
            <select
              value={intake}
              onChange={(e) => setIntake(e.target.value)}
              className="w-full px-4 py-3 bg-slate-50/70 border border-slate-200/90 rounded-xl text-sm text-slate-800 focus:outline-hidden focus:bg-white focus:border-[#002147] focus:ring-4 focus:ring-[#002147]/10 transition-all"
            >
              <option value="2026–27">2026–27</option>
              <option value="2027–28">2027–28</option>
            </select>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#0d2139] to-[#13469c] hover:from-[#081628] hover:to-[#0f3880] text-white text-sm font-bold shadow-lg shadow-[#0d2139]/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{loading ? "Submitting Enquiry..." : "Submit Enquiry"}</span>
          </button>
        </div>

        <p className="text-[11px] text-slate-400 text-center pt-0.5">
          Verified CRM submission to RARE GLOBAL counselling desk. No spam guarantee.
        </p>
      </form>
    </div>
  );
}

const SYLLABUS_GROUPS = [
  {
    key: "foundational",
    title: "Foundational Medical Sciences",
    subtitle: "Pre-clinical core disciplines",
    subjects: ["Anatomy", "Physiology", "Biochemistry", "Histology", "Medical Biology"],
  },
  {
    key: "paraclinical",
    title: "Para-Clinical Subjects",
    subtitle: "Laboratory diagnostics & community health",
    subjects: [
      "Pathology",
      "Microbiology",
      "Pharmacology",
      "Forensic Medicine",
      "Community Medicine",
    ],
  },
  {
    key: "clinical",
    title: "Clinical Subjects",
    subtitle: "Core hospital & patient care specialities",
    subjects: [
      "General Medicine",
      "General Surgery",
      "Paediatrics",
      "Obstetrics and Gynaecology",
      "Orthopaedics",
      "Ophthalmology",
      "Otorhinolaryngology (ENT)",
      "Psychiatry",
      "Dermatology",
      "Emergency Medicine",
    ],
  },
  {
    key: "practical",
    title: "Practical and Clinical Learning",
    subtitle: "Hospital rotations & clinical hours",
    subjects: [
      "Clinical rotation schedule & bedside rounds",
      "Practical & laboratory training hours",
      "Supervised patient interaction",
      "Mandatory internship arrangements (verify per university)",
    ],
  },
];

export function MongoliaSyllabusAccordion() {
  const [openKey, setOpenKey] = useState<string>("foundational");

  return (
    <div className="space-y-3">
      {SYLLABUS_GROUPS.map((group, idx) => {
        const isOpen = openKey === group.key;
        return (
          <div
            key={group.key}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
          >
            <button
              type="button"
              onClick={() => setOpenKey(isOpen ? "" : group.key)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-xl bg-[#002147] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {idx === 0 ? (
                    <BookOpen className="w-4 h-4" />
                  ) : idx === 1 ? (
                    <Microscope className="w-4 h-4" />
                  ) : idx === 2 ? (
                    <Stethoscope className="w-4 h-4" />
                  ) : (
                    <GraduationCap className="w-4 h-4" />
                  )}
                </span>
                <div>
                  <h4 className="text-sm sm:text-base font-bold text-[#0d2139]">{group.title}</h4>
                  <p className="text-xs text-slate-500">{group.subtitle}</p>
                </div>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-slate-500 transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-[#002147]" : ""
                }`}
              />
            </button>

            {isOpen && (
              <div className="px-5 pb-5 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {group.subjects.map((subj) => (
                    <div
                      key={subj}
                      className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-800"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0284c7] shrink-0" />
                      <span>{subj}</span>
                    </div>
                  ))}
                </div>
                {group.key === "practical" && (
                  <p className="text-xs text-slate-600 mt-3 leading-relaxed">
                    Students should verify the programme&apos;s clinical rotation schedule, practical
                    training hours, patient interaction and internship arrangements directly with the
                    university.
                  </p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const NMC_ACCORDIONS = [
  {
    key: "fmgl",
    title: "NMC Foreign Medical Graduate Licentiate (FMGL) Regulations, 2021",
    points: [
      "A foreign medical course with a minimum duration of 54 months.",
      "A minimum 12-month internship at the same foreign medical institution.",
      "English as the medium of instruction.",
      "Study of the mandatory subjects specified in the regulations.",
      "Registration with the competent professional regulatory authority in the country where the qualification is awarded, as required.",
      "A supervised internship in India of at least 12 months, after applying to the Commission.",
      "Passing the National Exit Test or another examination mandated by the Commission.",
    ],
    footer:
      "These requirements are subject to the applicable regulations and amendments. Students must verify their individual eligibility before enrolling.",
  },
  {
    key: "fmge_next",
    title: "FMGE & NExT – Licensing & Screening Requirements in India",
    points: [
      "Foreign Medical Graduate Examination (FMGE): Historically served as a screening examination for eligible foreign medical graduates seeking registration in India, subject to regulations applicable to their batch.",
      "National Exit Test (NExT): Proposed/regulated national examination framework associated with medical qualification and licensing in India. Check latest official implementation status for your graduation year.",
      "Important Advice: Do not rely on a university's promotional claims about examination success rates without verified, comparable data. A student's preparation, clinical experience, curriculum and examination strategy all matter.",
    ],
    footer:
      "A foreign medical degree does not automatically grant permission to practise in India. Verify the complete programme and internship pathway before paying admission fees.",
  },
];

export function MongoliaRegulatoryAccordion() {
  const [openKey, setOpenKey] = useState<string>("fmgl");

  return (
    <div className="space-y-3">
      {NMC_ACCORDIONS.map((item) => {
        const isOpen = openKey === item.key;
        return (
          <div
            key={item.key}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
          >
            <button
              type="button"
              onClick={() => setOpenKey(isOpen ? "" : item.key)}
              className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-[#0284c7] shrink-0" />
                <span className="text-sm sm:text-base font-bold text-[#0d2139]">{item.title}</span>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-slate-500 transition-transform duration-200 shrink-0 ${
                  isOpen ? "rotate-180 text-[#002147]" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-5 pt-3 border-t border-slate-100 space-y-3">
                <ul className="space-y-2">
                  {item.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  {item.footer}
                </div>
                {item.key === "fmgl" && (
                  <a
                    href="https://www.nmc.org.in/ActivitiWebClient/open/getDocument?path=%2FDocuments%2FPublic%2FPortal%2FNmcGazette%2F231275.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#002147] hover:underline"
                  >
                    <span>Official reference: NMC Foreign Medical Graduate Licentiate Regulations, 2021</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export interface FaqEntry {
  q: string;
  a: string;
}

export function MongoliaFaqAccordion({ faqs }: { faqs: FaqEntry[] }) {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <div className="space-y-3">
      {faqs.map((faq, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={faq.q}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? -1 : idx)}
              className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <span className="text-sm sm:text-base font-bold text-[#0d2139]">{faq.q}</span>
              <ChevronDown
                className={`w-5 h-5 text-slate-500 transition-transform duration-200 shrink-0 ${
                  isOpen ? "rotate-180 text-[#002147]" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-4 pt-2 border-t border-slate-100 text-xs sm:text-sm text-slate-700 leading-relaxed">
                {faq.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

const BUDGET_PRESETS = [
  {
    name: "Mongolian National University (Est. 1942)",
    tuitionPerYearUSD: 3500,
    hostelPerYearUSD: 1000,
    oneTimeUSD: 1200,
  },
  {
    name: "Ikh Zasag International University (Est. 1994)",
    tuitionPerYearUSD: 3200,
    hostelPerYearUSD: 950,
    oneTimeUSD: 1100,
  },
];

export function MongoliaBudgetCalculator() {
  const [uniIdx, setUniIdx] = useState(0);
  const [includeHostel, setIncludeHostel] = useState(true);
  const [includeMess, setIncludeMess] = useState(true);
  const [inrRate, setInrRate] = useState(84);

  const uni = BUDGET_PRESETS[uniIdx] || BUDGET_PRESETS[0];
  const years = 6;
  const totalTuitionUSD = uni.tuitionPerYearUSD * years;
  const totalHostelUSD = includeHostel ? uni.hostelPerYearUSD * years : 0;
  const totalMessUSD = includeMess ? 1200 * years : 0;
  const miscInsuranceVisaUSD = uni.oneTimeUSD + 300 * years;
  const grandTotalUSD = totalTuitionUSD + totalHostelUSD + totalMessUSD + miscInsuranceVisaUSD;
  const grandTotalLakhs = ((grandTotalUSD * inrRate) / 100000).toFixed(2);

  return (
    <div className="bg-[#f4f8ff] border border-blue-200 rounded-2xl p-6 sm:p-7 space-y-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#002147] text-white flex items-center justify-center shrink-0">
            <Calculator className="w-4 h-4" />
          </span>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#0d2139]">
              Interactive 6-Year Mongolia MBBS Budget Estimator
            </h3>
            <p className="text-xs text-slate-600">
              Indicative planning estimate — confirm official written fee schedule before payment
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-white border border-blue-200 text-[11px] font-semibold text-[#002147]">
          6 Years (5+1)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
            Select University
          </label>
          <select
            value={uniIdx}
            onChange={(e) => setUniIdx(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
          >
            {BUDGET_PRESETS.map((b, idx) => (
              <option key={b.name} value={idx}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end gap-2">
          <label className="flex-1 flex items-center gap-2 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={includeHostel}
              onChange={(e) => setIncludeHostel(e.target.checked)}
              className="accent-[#002147]"
            />
            <span>Hostel (${uni.hostelPerYearUSD}/yr)</span>
          </label>
          <label className="flex-1 flex items-center gap-2 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={includeMess}
              onChange={(e) => setIncludeMess(e.target.checked)}
              className="accent-[#002147]"
            />
            <span>Food / Mess ($1,200/yr)</span>
          </label>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
            USD to INR Exchange Rate: ₹{inrRate}
          </label>
          <input
            type="range"
            min={82}
            max={88}
            step={1}
            value={inrRate}
            onChange={(e) => setInrRate(Number(e.target.value))}
            className="w-full accent-[#002147]"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
        <div className="bg-white rounded-xl border border-slate-200 p-3.5">
          <p className="text-[11px] text-slate-500">6-Year Tuition</p>
          <p className="text-base font-bold text-[#0d2139]">${totalTuitionUSD.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3.5">
          <p className="text-[11px] text-slate-500">Hostel + Food (6 Yrs)</p>
          <p className="text-base font-bold text-[#0d2139]">
            ${(totalHostelUSD + totalMessUSD).toLocaleString()}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3.5">
          <p className="text-[11px] text-slate-500">Registration, Visa &amp; Insurance</p>
          <p className="text-base font-bold text-[#0d2139]">${miscInsuranceVisaUSD.toLocaleString()}</p>
        </div>
        <div className="bg-[#002147] text-white rounded-xl p-3.5">
          <p className="text-[11px] text-amber-300">Estimated Total Package</p>
          <p className="text-base sm:text-lg font-bold text-white">
            ~₹{grandTotalLakhs} Lakhs
          </p>
          <p className="text-[10px] text-slate-300">${grandTotalUSD.toLocaleString()} USD</p>
        </div>
      </div>
    </div>
  );
}

export function MongoliaEligibilityChecker() {
  const [pcb, setPcb] = useState<"50_plus" | "40_49" | "below_40">("50_plus");
  const [neet, setNeet] = useState<"qualified" | "appearing" | "not_qualified">("qualified");
  const [age17, setAge17] = useState<"yes" | "turning">("yes");

  let badge = "Eligible for Direct Admission Guidance";
  let tone = "bg-emerald-50 border-emerald-200 text-emerald-900";
  let advice =
    "Your general academic and NEET profile aligns with common university and NMC FMGL admission guidelines. Proceed with official university verification and document review.";

  if (pcb === "below_40") {
    badge = "PCB Percentage Verification Required";
    tone = "bg-rose-50 border-rose-200 text-rose-900";
    advice =
      "Class 12 Physics, Chemistry & Biology marks must satisfy minimum NMC and university criteria. Speak with a RARE GLOBAL counsellor to check eligibility rules.";
  } else if (neet === "not_qualified") {
    badge = "NEET Required to Practise in India";
    tone = "bg-amber-50 border-amber-200 text-amber-900";
    advice =
      "Indian students planning to practise medicine in India after studying abroad must satisfy applicable NEET rules. Consider qualifying NEET or review rules carefully with a counsellor.";
  } else if (neet === "appearing") {
    badge = "Provisionally Eligible (Pending NEET Result)";
    tone = "bg-sky-50 border-sky-200 text-sky-900";
    advice =
      "You can begin university shortlisting and document preparation now while completing your upcoming NEET exam requirements.";
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
      <div className="flex items-center gap-2.5">
        <span className="w-9 h-9 rounded-xl bg-sky-50 text-[#0284c7] border border-sky-200 flex items-center justify-center shrink-0">
          <UserCheck className="w-4 h-4" />
        </span>
        <div>
          <h3 className="text-base sm:text-lg font-bold text-[#0d2139]">
            Instant Mongolia MBBS Eligibility Quick-Check
          </h3>
          <p className="text-xs text-slate-600">
            Check general regulatory readiness in 10 seconds
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
            12th PCB Aggregate %
          </label>
          <select
            value={pcb}
            onChange={(e) => setPcb(e.target.value as any)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
          >
            <option value="50_plus">50% or above (General / Unreserved)</option>
            <option value="40_49">40% – 49% (Reserved Category per NMC)</option>
            <option value="below_40">Below 40%</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
            NEET Status
          </label>
          <select
            value={neet}
            onChange={(e) => setNeet(e.target.value as any)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
          >
            <option value="qualified">NEET Qualified</option>
            <option value="appearing">Appearing in 2026</option>
            <option value="not_qualified">Not Qualified</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
            Minimum Age (17 Years)
          </label>
          <select
            value={age17}
            onChange={(e) => setAge17(e.target.value as any)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900"
          >
            <option value="yes">17+ Years Completed</option>
            <option value="turning">Turning 17 by Dec 31 of Admission Year</option>
          </select>
        </div>
      </div>

      <div className={`p-4 rounded-xl border text-xs sm:text-sm space-y-1 ${tone}`}>
        <p className="font-bold">{badge}</p>
        <p className="leading-relaxed opacity-90">{advice}</p>
      </div>
    </div>
  );
}
