import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, CheckCircle2, Tag } from "lucide-react";
import type { NewsUpdateDetail } from "@/data/newsUpdatesData";
import { IMAGE_BLUR_DATA_URL } from "@/lib/imagePlaceholder";

interface NewsUpdatesClientProps {
  items: NewsUpdateDetail[];
}

export default function NewsUpdatesClient({ items }: NewsUpdatesClientProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-14 px-6 bg-[#f8fafc] rounded-2xl border border-dashed border-slate-300 space-y-2">
        <p className="font-tiempos text-xl text-[#002147]">
          No Updates Published Yet
        </p>
        <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
          Updates published from the Admin Panel will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map((item) => (
        <Link
          key={item.slug}
          href={`/news-updates/${item.slug}`}
          className="group bg-white rounded-2xl border border-slate-200/90 hover:border-[#002147]/40 hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col justify-between"
        >
          <div>
            <div className="relative h-52 w-full bg-slate-100 overflow-hidden">
              <Image
                src={item.coverImage}
                alt={item.title}
                fill
                loading="lazy"
                decoding="async"
                placeholder="blur"
                blurDataURL={IMAGE_BLUR_DATA_URL}
                unoptimized={Boolean(
                  item.coverImage.startsWith("http") ||
                    item.coverImage.startsWith("/uploads")
                )}
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-950/60 to-transparent" />
              <span className="absolute top-3.5 left-3.5 bg-[#ffdf00] text-slate-950 font-bold text-[10px] tracking-wider uppercase px-2.5 py-1 rounded-md shadow-xs">
                {item.badge}
              </span>
            </div>

            <div className="p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-slate-500">
                <span className="inline-flex items-center gap-1 text-[#002147] bg-sky-50 border border-sky-200/80 px-2.5 py-0.5 rounded-full">
                  <Tag className="w-3 h-3 text-[#0077b6]" />
                  <span>{item.category}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  <span>{item.date}</span>
                </span>
              </div>

              <h2 className="font-tiempos text-xl text-[#002147] group-hover:text-[#1e3e8a] leading-snug transition-colors line-clamp-2">
                {item.title}
              </h2>

              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                {item.description || item.detailSummary}
              </p>

              {item.detailHighlights.length > 0 && (
                <ul className="pt-2 space-y-1.5 border-t border-slate-100">
                  {item.detailHighlights.slice(0, 2).map((point, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-[11px] sm:text-xs text-slate-700"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="px-5 sm:px-6 py-3.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between text-xs font-bold text-[#002147] group-hover:text-[#1e3e8a]">
            <span>View Full Update Details</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>
      ))}
    </div>
  );
}
