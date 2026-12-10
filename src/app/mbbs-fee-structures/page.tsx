import type { Metadata } from "next";
import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import University from "@/models/University";
import CountryDestination from "@/models/CountryDestination";
import SiteHeader from "@/components/layout/SiteHeader";
import HomeFooter from "@/components/home/HomeFooter";
import {
  Home,
  ChevronRight,
  DollarSign,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Building2,
} from "lucide-react";

export const metadata: Metadata = {
  title: "MBBS Abroad Fee Structure 2026–27",
  description:
    "Compare transparent annual tuition, hostel fees & 6-year total budget across our official partner medical universities in Uzbekistan, Mongolia & Philippines.",
  alternates: { canonical: "/mbbs-fee-structures" },
  openGraph: {
    title: "MBBS Abroad Fee Structure 2026–27 | Rare Education",
    description:
      "Compare 1st-year & 6-year total MBBS tuition, hostel & mess cost across Uzbekistan, Mongolia & Philippines.",
    url: "/mbbs-fee-structures",
    type: "website",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
  twitter: {
    card: "summary_large_image",
    title: "MBBS Abroad Fee Structure 2026–27 | Rare Education",
    description: "Complete year-wise MBBS abroad fee breakdown across partner universities.",
    images: ["/images/mbbs-abroad-consultancy-in-india-best.webp"],
  },
};

async function getFeePageData() {
  "use cache";
  cacheLife({ revalidate: 60, expire: 3600 });
  cacheTag("footer-data");
  try {
    await dbConnect();
    const [settings, destinations, universities] = await Promise.all([
      SiteSetting.findOne().lean(),
      CountryDestination.find({ isActive: true }).sort({ displayOrder: 1, country: 1 }).lean(),
      University.find({ isActive: { $ne: false } }).sort({ displayOrder: 1, country: 1, name: 1 }).lean(),
    ]);
    return {
      settings: settings ? JSON.parse(JSON.stringify(settings)) : null,
      destinations: JSON.parse(JSON.stringify(destinations || [])),
      universities: JSON.parse(JSON.stringify(universities || [])),
    };
  } catch {
    return { settings: null, destinations: [], universities: [] };
  }
}

export default async function MbbsFeeStructuresPage() {
  const { settings, destinations, universities } = await getFeePageData();
  const logoUrl = settings?.logoUrl || "/uploads/invoices/1795515166071-rare-logo.webp";
  const socialLinks = settings?.socialLinks || { whatsapp: "+917717782184" };
  const whatsappClean = socialLinks.whatsapp?.startsWith("http")
    ? socialLinks.whatsapp
    : `https://wa.me/${(socialLinks.whatsapp || "917717782184").replace(/[^0-9]/g, "")}`;

  const activeCountries = new Set(
    (destinations || []).map((d: any) => (d.country || "").toLowerCase().trim())
  );
  const partnerUnis = (universities || []).filter((u: any) =>
    activeCountries.size === 0 ? true : activeCountries.has((u.country || "").toLowerCase().trim())
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-800 font-dm-sans">
      <SiteHeader logoUrl={logoUrl} />

      <nav aria-label="Breadcrumb" className="w-full bg-[#f8fafc] border-b border-slate-200 py-3">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 flex items-center gap-2 text-xs sm:text-sm text-slate-500">
          <Link href="/" className="inline-flex items-center hover:text-[#002147]">
            <Home className="w-3.5 h-3.5 mr-1" />
            <span>Home</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
          <span className="font-semibold text-[#002147]">MBBS Fee Structures</span>
        </div>
      </nav>

      <section className="bg-gradient-to-br from-[#00152e] via-[#002147] to-[#072a57] text-white py-12 sm:py-16">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[#ffdf00] text-xs font-bold uppercase tracking-wider">
            <DollarSign className="w-3.5 h-3.5" />
            <span>100% Transparent Written Fee Schedules</span>
          </span>
          <h1 className="heading-tiempos-h2 font-tiempos">
            MBBS Abroad Fee Structures (2026–27)
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl leading-relaxed">
            Compare live annual tuition fees, hostel charges, and course durations across our 8
            official NMC &amp; WHO recognized partner universities in Uzbekistan, Mongolia, and the
            Philippines.
          </p>
        </div>
      </section>

      <main className="flex-1 max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-12 sm:py-16 space-y-12 w-full">
        {/* Live University Fee Comparison Table */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
                Direct Partner Universities
              </span>
              <h2 className="heading-tiempos-h2-dark font-tiempos mt-1">
                University-Wise Tuition &amp; Hostel Fees
              </h2>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#002147] hover:bg-[#0c396d] text-white text-xs font-bold shadow-xs shrink-0"
            >
              <span>Request Official Fee Sheet</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 shadow-xs">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#002147] text-white">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">University</th>
                  <th className="px-5 py-3.5 font-semibold">Country &amp; City</th>
                  <th className="px-5 py-3.5 font-semibold">Annual Tuition</th>
                  <th className="px-5 py-3.5 font-semibold">Hostel / Year</th>
                  <th className="px-5 py-3.5 font-semibold">Duration</th>
                  <th className="px-5 py-3.5 font-semibold text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {partnerUnis.map((u: any, idx: number) => {
                  const slug =
                    u.slug ||
                    (u.name || "")
                      .toLowerCase()
                      .replace(/\(.*?\)/g, "")
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-+|-+$/g, "");
                  return (
                    <tr key={u._id || idx} className={idx % 2 === 1 ? "bg-slate-50/70" : "bg-white"}>
                      <td className="px-5 py-4 font-bold text-[#002147]">
                        <div className="flex items-center gap-2.5">
                          <Building2 className="w-4 h-4 text-sky-700 shrink-0" />
                          <span>{u.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {u.city}, <strong className="text-slate-900">{u.country}</strong>
                      </td>
                      <td className="px-5 py-4 font-bold text-emerald-700">
                        {u.tuitionFeePerYear || "Contact Desk"}
                      </td>
                      <td className="px-5 py-4 text-slate-700">
                        {u.hostelFeePerYear || "Contact Desk"}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {u.courseDuration || "5.8 Years"}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          href={`/university/${slug}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-[#002147] text-[#1e3e8a] hover:text-white text-xs font-bold transition-colors"
                        >
                          <span>View</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Fee Transparency Guarantee */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Direct University Fee Payment",
              desc: "Tuition fees are paid transparently as per official university schedules — zero hidden agent markups.",
            },
            {
              title: "No Donation or Capitation Fee",
              desc: "Admissions are strictly merit & NEET-based with zero capitation charges across all 8 partner universities.",
            },
            {
              title: "Education Loan Documentation",
              desc: "We provide official university admission letters and itemized 6-year fee structures for Indian bank education loans.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="p-6 rounded-2xl bg-[#f8fafc] border border-slate-200 space-y-2.5"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#1e3e8a] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#002147]">{card.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{card.desc}</p>
            </div>
          ))}
        </section>

        {/* Other Expenses Checklist */}
        <section className="bg-[#002147] text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h3 className="font-tiempos text-2xl sm:text-3xl font-light text-white">
              Need a Personalized 6-Year Total Budget Sheet?
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Get a complete INR &amp; USD breakdown including tuition, hostel, Indian mess,
              apostille, embassy visa, and annual renewals for your preferred university.
            </p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-emerald-300 font-semibold">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Written Fee Sheet
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Bank Loan Support
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Zero Hidden Charges
              </span>
            </div>
          </div>
          <Link
            href="/contact"
            className="px-6 py-3.5 rounded-xl bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] font-bold text-xs sm:text-sm uppercase tracking-wider shadow-lg shrink-0 text-center"
          >
            Get Free Fee Breakdown
          </Link>
        </section>
      </main>

      <HomeFooter
        socialLinks={socialLinks}
        whatsappClean={whatsappClean}
        logoUrl={logoUrl}
        destinations={destinations}
        universities={universities}
      />
    </div>
  );
}
