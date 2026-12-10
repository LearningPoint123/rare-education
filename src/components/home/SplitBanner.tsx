import Image from "next/image";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";

export default function SplitBanner() {
  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-10 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-2 overflow-hidden shadow-xl border border-slate-200">
        {/* Left Side: Deep Navy Blue Card */}
        <div className="bg-[#002147] text-white p-6 sm:p-10 lg:p-14 flex flex-col justify-center space-y-4 sm:space-y-5">
          <h2 className="heading-tiempos-h2">
            Direct Admissions with Official Contractor: 100% Authentic Process
          </h2>
          <p className="body-dm-sans text-white/90 leading-relaxed text-sm sm:text-base">
            As the authorized contractor for Uzbekistan&apos;s top government medical colleges, Rare Education guarantees direct admission without sub-agents, 100% transparent fee structures, official university invitation letters, and dedicated visa support.
          </p>
          <div className="pt-2">
            <a
              href="/contact"
              className="inline-block bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] font-bold text-xs uppercase tracking-wider px-6 py-3.5 transition-colors cursor-pointer font-dm-sans"
            >
              APPLY FOR DIRECT ADMISSION 2026-27
            </a>
          </div>
        </div>

        {/* Right Side: Photo of Smiling Medical Students */}
        <div className="relative min-h-[300px] lg:min-h-[380px] bg-slate-900">
          <Image
            src="/images/mbbs-abroad-consultancy-in-india-best.webp"
            alt="Students studying medical degrees abroad"
            fill
            loading="lazy"
            decoding="async"
            placeholder="blur"
            blurDataURL={IMAGE_BLUR_DATA_URL}
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>
      </div>
    </section>
  );
}
