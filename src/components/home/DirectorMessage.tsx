import Image from "next/image";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";

export default function DirectorMessage() {
  return (
    <section id="director-message" className="max-w-[1360px] mx-auto px-4 sm:px-6 md:px-10 py-10 sm:py-14">
      <div className="grid grid-cols-1 lg:grid-cols-2 overflow-hidden shadow-xl border border-slate-200">
        {/* Left: Leadership Portrait */}
        <div className="relative min-h-[300px] sm:min-h-[340px] lg:min-h-[420px] bg-slate-900">
          <Image
            src="/images/Rare-Education-Director.webp"
            alt="Dr. Rekib Uddin, Founder & CEO of Rare Education"
            fill
            loading="lazy"
            decoding="async"
            placeholder="blur"
            blurDataURL={IMAGE_BLUR_DATA_URL}
            className="object-cover object-top"
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>

        {/* Right: Deep Navy Blue Box */}
        <div className="bg-[#002147] text-white p-6 sm:p-10 lg:p-14 flex flex-col justify-center space-y-4">
          <span className="text-amber-400 font-bold text-xs uppercase tracking-widest font-dm-sans">
            DIRECTOR&apos;S MESSAGE
          </span>
          <h2 className="heading-tiempos-h2">
            Dr. Rekib Uddin
          </h2>
          <p className="text-xs text-amber-300 font-semibold tracking-wide uppercase font-dm-sans -mt-2">
            Founder & CEO, Rare Education
          </p>
          <p className="body-dm-sans text-sm sm:text-base text-slate-200 leading-relaxed italic">
            &ldquo;Our vision is to ensure the best medical education for aspiring students, so they can become healthcare leaders nationally and internationally and serve society. My aim as a Doctor is to train and develop a bright, energetic next generation of physicians.&rdquo;
          </p>
          <div className="pt-2">
            <a
              href="#director-message"
              className="inline-block bg-[#00c0f3] hover:bg-[#00a8d6] text-[#002147] font-bold text-xs uppercase tracking-wider px-6 py-3.5 transition-colors cursor-pointer font-dm-sans"
            >
              READ FULL MESSAGE
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
