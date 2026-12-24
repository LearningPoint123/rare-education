"use client";

import { useState } from "react";
import { Share2, Link2, Check, MessageSquare } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/SocialIcons";

interface ArticleShareBarProps {
  title: string;
  slug: string;
}

export default function ArticleShareBar({ title, slug }: ArticleShareBarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const currentUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://rareeducation.com/blog/${slug}`;

  const waShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(
    `${title}\n\nRead more at: ${currentUrl}`
  )}`;

  return (
    <div className="flex items-center gap-2 flex-nowrap">
      <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider mr-1 shrink-0 whitespace-nowrap">
        <Share2 className="w-3.5 h-3.5 shrink-0" />
        <span>Share:</span>
      </span>

      <a
        href={waShareUrl}
        target="_blank"
        rel="noopener noreferrer"
        title="Share on WhatsApp"
        className="inline-flex items-center justify-center p-2 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors shrink-0"
      >
        <WhatsAppIcon className="w-4 h-4 text-emerald-600" />
      </a>

      <button
        onClick={handleCopyLink}
        title="Copy article link"
        className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-emerald-700 font-bold">Link Copied!</span>
          </>
        ) : (
          <>
            <Link2 className="w-3.5 h-3.5 text-slate-500" />
            <span>Copy Link</span>
          </>
        )}
      </button>
    </div>
  );
}
