import type { BlogSchemaType, IBlogSeo } from "@/models/BlogPost";

export interface SeoCheckItem {
  category: string;
  message: string;
  points: number;
}

export interface ReadabilityCheckItem {
  label: string;
  status: "green" | "orange" | "red";
  message: string;
  tip?: string;
}

export interface SeoAnalysisResult {
  score: number;
  passed: SeoCheckItem[];
  warnings: SeoCheckItem[];
  errors: SeoCheckItem[];
  readability: {
    status: "green" | "orange" | "red";
    checks: ReadabilityCheckItem[];
  };
  keywordStats: {
    focusKeyword: string;
    wordCount: number;
    keywordCount: number;
    keywordDensity: number;
    internalLinks: number;
    externalLinks: number;
    h1Count: number;
    h2H3Count: number;
  };
}

export interface InternalLinkSuggestion {
  title: string;
  anchor: string;
  url: string;
  type: "Portal Page" | "Blog Post";
  relevance: number;
}

export interface ExistingLinkAudit {
  href: string;
  anchor: string;
  type: "Internal" | "External";
  broken: boolean;
}

export interface SeoAnalyzeInput {
  blogId?: string;
  title?: string;
  excerpt?: string;
  content?: string;
  category?: string;
  authorName?: string;
  publishedAt?: string;
  coverImage?: string;
  bannerImage?: string;
  slug?: string;
  seo?: Partial<IBlogSeo>;
}

export interface ExistingBlogSummary {
  _id: string;
  title: string;
  slug: string;
  seo?: {
    seoTitle?: string;
    metaDescription?: string;
    seoSlug?: string;
  };
}

const KNOWN_INTERNAL_PATHS = new Set([
  "/",
  "/about",
  "/admission-process",
  "/blog",
  "/career",
  "/contact",
  "/cookie-statement",
  "/events",
  "/faq",
  "/gallery",
  "/indian-hostels-mess",
  "/mbbs-fee-structures",
  "/mbbs-in-mongolia",
  "/mbbs-in-philippines",
  "/mbbs-in-uzbekistan",
  "/nmc-guidelines",
  "/our-partners-university",
  "/privacy-policy",
  "/services",
  "/student-portal",
  "/terms-of-service",
  "/testimonials",
  "/why-choose-us",
]);

const STATIC_INTERNAL_PAGES = [
  {
    title: "MBBS in Uzbekistan (2026-27 Guide & Fees)",
    url: "/mbbs-in-uzbekistan",
    keywords: "uzbekistan samarkand tashkent bukhara andijan karshi mbbs",
  },
  {
    title: "MBBS in Mongolia (MNU & Ikh Zasag)",
    url: "/mbbs-in-mongolia",
    keywords: "mongolia ulaanbaatar mongolian national ikh zasag mbbs",
  },
  {
    title: "MBBS in Philippines (BS-MD & NMAT)",
    url: "/mbbs-in-philippines",
    keywords: "philippines manila ama nmat bs-md usmle",
  },
  {
    title: "NMC Gazette Guidelines & FMGL Compliance",
    url: "/nmc-guidelines",
    keywords: "nmc fmgl fmge next gazette rules regulations medical licensing",
  },
  {
    title: "MBBS Fee Structures & Total Cost Breakdown",
    url: "/mbbs-fee-structures",
    keywords: "fee structure tuition hostel mess budget cost scholarship",
  },
  {
    title: "Step-by-Step Overseas MBBS Admission Process",
    url: "/admission-process",
    keywords: "admission apply eligibility neet passport apostille visa process",
  },
  {
    title: "Official Partner Medical Universities",
    url: "/our-partners-university",
    keywords: "partner universities colleges medical campuses who recognized",
  },
  {
    title: "Indian Hostels & Hygienic Mess Facilities",
    url: "/indian-hostels-mess",
    keywords: "hostel mess food campus life accommodation indian students",
  },
  {
    title: "Contact Rare Education Admissions Team",
    url: "/contact",
    keywords: "contact counseling helpline apply enquiry phone whatsapp",
  },
];

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "your", "you", "are",
  "was", "were", "will", "have", "has", "had", "can", "could", "would", "should",
  "about", "complete", "guide", "overview", "how", "what", "when", "where", "why",
  "which", "their", "there", "these", "those", "been", "being", "also", "more",
  "most", "such", "than", "then", "very", "some", "many", "all", "any", "each",
  "other", "over", "under", "between", "through", "during", "before", "after",
  "above", "below", "rare", "education", "global", "2024", "2025", "2026", "2027", "2028",
]);

export function slugifyText(text: string): string {
  const cleaned = text
    .replace(/<[^>]*>/g, " ")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
  return cleaned || `article-${Date.now()}`;
}

export function stripMarkupToPlainText(raw: string): string {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getSiteBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "https://rareeducation.com").replace(/\/+$/, "");
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractHeadings(raw: string): Array<{ level: number; text: string }> {
  const headings: Array<{ level: number; text: string }> = [];
  // HTML headings
  const htmlRegex = /<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi;
  let m: RegExpExecArray | null;
  while ((m = htmlRegex.exec(raw)) !== null) {
    headings.push({
      level: Number(m[1]),
      text: m[2].replace(/<[^>]+>/g, "").trim(),
    });
  }
  // Markdown headings
  for (const line of raw.split(/\r?\n/)) {
    const md = line.trim().match(/^(#{1,6})\s+(.+)$/);
    if (md) {
      headings.push({
        level: md[1].length,
        text: md[2].replace(/[*_`]/g, "").trim(),
      });
    }
  }
  return headings;
}

function extractLinks(raw: string): Array<{ href: string; anchor: string }> {
  const links: Array<{ href: string; anchor: string }> = [];
  // HTML links
  const htmlRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  let m: RegExpExecArray | null;
  while ((m = htmlRegex.exec(raw)) !== null) {
    links.push({
      href: m[1].trim(),
      anchor: m[2].replace(/<[^>]+>/g, "").trim() || m[1].trim(),
    });
  }
  // Markdown links [anchor](url)
  const mdRegex = /(?<!!)\[([^\]]+)\]\(([^)\s]+)\)/g;
  while ((m = mdRegex.exec(raw)) !== null) {
    links.push({
      anchor: m[1].trim(),
      href: m[2].trim(),
    });
  }
  return links;
}

function extractParagraphs(raw: string): string[] {
  const paras: string[] = [];
  const htmlRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  let m: RegExpExecArray | null;
  while ((m = htmlRegex.exec(raw)) !== null) {
    const clean = stripMarkupToPlainText(m[1]);
    if (clean) paras.push(clean);
  }
  if (paras.length > 0) return paras;

  // Markdown paragraphs split by blank lines
  return raw
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(
      (block) =>
        block &&
        !/^#{1,6}\s/.test(block) &&
        !/^[-*]\s/.test(block) &&
        !/^\d+\.\s/.test(block) &&
        !/^(-{3,}|\*{3,})$/.test(block)
    )
    .map(stripMarkupToPlainText)
    .filter(Boolean);
}

export function generateBlogSeoSuggestions(input: {
  title?: string;
  excerpt?: string;
  content?: string;
  category?: string;
}): Partial<IBlogSeo> {
  const title = (input.title || "").trim();
  const excerpt = (input.excerpt || "").trim();
  const category = (input.category || "Country Guide").trim();
  const plainContent = stripMarkupToPlainText(input.content || "");

  // Focus keyword from core title before dash/colon/pipe
  const titleCore = (title.split(/\s*[–—\-|:]\s*/)[0] || title).trim();
  const coreWords = titleCore.split(/\s+/).filter(Boolean);
  const focusKeyword =
    (coreWords.length > 5 ? coreWords.slice(0, 5).join(" ") : titleCore) ||
    `${category} MBBS Abroad`;

  // Extract top keywords from title + content
  const wordsPool = `${title} ${plainContent}`.toLowerCase().match(/\b[a-z][a-z0-9]{2,}\b/g) || [];
  const freq: Record<string, number> = {};
  for (const w of wordsPool) {
    if (!STOP_WORDS.has(w)) {
      freq[w] = (freq[w] || 0) + 1;
    }
  }
  const topTerms = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([term]) => term);

  const related: string[] = [];
  if (category && !focusKeyword.toLowerCase().includes(category.toLowerCase())) {
    related.push(category);
  }
  for (const t of topTerms) {
    if (!focusKeyword.toLowerCase().includes(t) && related.length < 5) {
      related.push(t.charAt(0).toUpperCase() + t.slice(1));
    }
  }
  if (!related.includes("Rare Education")) related.push("Rare Education");
  const additionalKeywords = Array.from(new Set(related)).slice(0, 5).join(", ");

  // SEO Title <= 60 chars
  const brand = " | Rare Education";
  const shortBrand = " | Rare Edu";
  let seoTitle = "";
  if (!title) {
    seoTitle = `MBBS Abroad Guide & Updates${brand}`;
  } else if (`${title}${brand}`.length <= 60) {
    seoTitle = `${title}${brand}`;
  } else if (`${title}${shortBrand}`.length <= 60) {
    seoTitle = `${title}${shortBrand}`;
  } else if (title.length <= 60) {
    seoTitle = title;
  } else {
    seoTitle = `${title.slice(0, 47).trim()}...${shortBrand}`;
  }

  // Meta Description (120-160 chars)
  let descSource = excerpt || plainContent;
  let metaDescription = "";
  if (!descSource) {
    metaDescription = `Read ${title || "this MBBS abroad guide"} by Rare Education. Explore verified university fees, NMC compliance, eligibility, and 2026-27 admission guidance.`;
  } else {
    if (focusKeyword && !descSource.toLowerCase().includes(focusKeyword.toLowerCase())) {
      descSource = `${focusKeyword}: ${descSource}`;
    }
    if (descSource.length > 156) {
      const cut = descSource.slice(0, 152);
      const lastSpace = cut.lastIndexOf(" ");
      const trimmed = lastSpace > 100 ? cut.slice(0, lastSpace) : cut;
      metaDescription = `${trimmed.replace(/[.,;:\-\s]+$/, "")}.`;
    } else {
      metaDescription = descSource;
    }
  }

  const seoSlug = slugifyText(title || focusKeyword);

  // Schema type inference
  const lowerAll = `${title} ${category} ${plainContent}`.toLowerCase();
  let schemaType: BlogSchemaType = "BlogPosting";
  if (/\b(mbbs|course|curriculum|program|fee|tuition|university|degree)\b/.test(lowerAll)) {
    schemaType = "Course";
  } else if (/\b(news|announcement|update|circular|notification|nmc|fmge|next)\b/.test(lowerAll)) {
    schemaType = "NewsArticle";
  }

  const ogImageAlt = `${focusKeyword} - Rare Education MBBS Guide`.slice(0, 125);

  return {
    focusKeyword,
    additionalKeywords,
    seoTitle,
    metaDescription,
    seoSlug,
    ogTitle: seoTitle,
    ogDescription: metaDescription,
    twitterTitle: seoTitle,
    twitterDescription: metaDescription,
    schemaType,
    ogImageAlt,
  };
}

export function analyzeReadability(raw: string, plainText: string): SeoAnalysisResult["readability"] {
  const checks: ReadabilityCheckItem[] = [];
  if (!plainText) {
    return {
      status: "red",
      checks: [
        {
          label: "Content",
          status: "red",
          message: "No article content to analyze yet.",
        },
      ],
    };
  }

  const sentences = plainText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const sentenceCount = Math.max(1, sentences.length);
  let longSentences = 0;
  const longExamples: string[] = [];
  let consecutiveSame = 0;
  const consecExamples: string[] = [];
  let prevStart = "";
  let passiveCount = 0;

  for (const s of sentences) {
    const words = s.split(/\s+/).filter(Boolean);
    if (words.length > 20) {
      longSentences++;
      if (longExamples.length < 2) {
        longExamples.push(`"${s.slice(0, 70)}..."`);
      }
    }
    const first = (words[0] || "").replace(/[^a-z]/gi, "").toLowerCase();
    if (first && first === prevStart) {
      consecutiveSame++;
      if (consecExamples.length < 2) {
        consecExamples.push(`"${s.slice(0, 60)}..."`);
      }
    }
    prevStart = first;

    if (/\b(is|are|was|were|been|being)\s+[a-z]+(ed|en)\b/i.test(s)) {
      passiveCount++;
    }
  }

  const longRatio = Math.round((longSentences / sentenceCount) * 100);
  checks.push({
    label: "Sentence Length",
    status: longRatio <= 25 ? "green" : longRatio <= 40 ? "orange" : "red",
    message: `${longRatio}% of sentences exceed 20 words (recommended <= 25%).`,
    tip:
      longRatio <= 25
        ? undefined
        : `Split long sentences into shorter sentences. Example: ${longExamples.join(" | ")}`,
  });

  const paras = extractParagraphs(raw);
  const longParas = paras.filter((p) => p.split(/\s+/).filter(Boolean).length > 150).length;
  checks.push({
    label: "Paragraph Length",
    status: longParas === 0 ? "green" : longParas <= 2 ? "orange" : "red",
    message:
      longParas === 0
        ? "All paragraphs are concise (<= 150 words)."
        : `${longParas} paragraph(s) exceed 150 words. Break them up.`,
    tip: longParas === 0 ? undefined : "Split long paragraphs into 3–4 line blocks.",
  });

  const headings = extractHeadings(raw);
  const subhCount = headings.filter((h) => h.level === 2 || h.level === 3).length;
  checks.push({
    label: "Subheading Distribution",
    status: subhCount >= 2 ? "green" : subhCount === 1 ? "orange" : "red",
    message:
      subhCount >= 2
        ? `${subhCount} H2/H3 subheadings improve scannability.`
        : "Add at least 2 H2/H3 subheadings (use ## or ###) to organize sections.",
    tip:
      subhCount >= 2
        ? undefined
        : "Use ## Subheading or ### Subheading before major topic sections.",
  });

  checks.push({
    label: "Consecutive Sentences",
    status: consecutiveSame === 0 ? "green" : consecutiveSame <= 2 ? "orange" : "red",
    message:
      consecutiveSame === 0
        ? "No repetitive sentence starters detected."
        : `${consecutiveSame} pair(s) of consecutive sentences start with the same word.`,
    tip:
      consecutiveSame === 0
        ? undefined
        : `Vary opening words (e.g. Moreover, Additionally). Found: ${consecExamples.join(" | ")}`,
  });

  const transitions = [
    "however", "moreover", "furthermore", "therefore", "additionally", "consequently",
    "meanwhile", "similarly", "in addition", "for example", "for instance",
    "as a result", "finally", "firstly", "secondly",
  ];
  let transHits = 0;
  for (const s of sentences) {
    const low = s.toLowerCase();
    if (transitions.some((tr) => low.includes(tr))) {
      transHits++;
    }
  }
  const transRatio = Math.round((transHits / sentenceCount) * 100);
  checks.push({
    label: "Transition Words",
    status: transRatio >= 20 ? "green" : transRatio >= 10 ? "orange" : "red",
    message: `${transRatio}% of sentences use transition words (aim for >= 20%).`,
    tip:
      transRatio >= 20
        ? undefined
        : "Use transition words like However, Moreover, Furthermore, Therefore, Additionally, For example.",
  });

  const passiveRatio = Math.round((passiveCount / sentenceCount) * 100);
  checks.push({
    label: "Passive Voice",
    status: passiveRatio <= 15 ? "green" : passiveRatio <= 25 ? "orange" : "red",
    message: `${passiveRatio}% passive voice indicators (recommended <= 15%).`,
    tip:
      passiveRatio <= 15
        ? undefined
        : 'Rewrite passive phrases ("is provided by") into active voice ("the university provides").',
  });

  const hasLists =
    /<(ul|ol)\b/i.test(raw) ||
    raw.split(/\r?\n/).some((line) => /^([-*]|\d+\.)\s+/.test(line.trim()));
  checks.push({
    label: "Bullet Points & Lists",
    status: hasLists ? "green" : "orange",
    message: hasLists
      ? "Uses bulleted/numbered lists for readability."
      : "Consider adding bullet points (- item) for key takeaways.",
    tip: hasLists ? undefined : "Add '- Key point' bullet lists so students can scan quickly.",
  });

  const reds = checks.filter((c) => c.status === "red").length;
  const oranges = checks.filter((c) => c.status === "orange").length;
  const overall: "green" | "orange" | "red" =
    reds > 1 ? "red" : reds === 1 || oranges >= 3 ? "orange" : "green";

  return { status: overall, checks };
}

export function analyzeBlogSeo(
  input: SeoAnalyzeInput,
  otherBlogs: ExistingBlogSummary[] = []
): SeoAnalysisResult {
  const blogId = String(input.blogId || "");
  const title = (input.title || "").trim();
  const seo = input.seo || {};
  const seoTitle = (seo.seoTitle || "").trim() || title;
  const metaDesc = (seo.metaDescription || "").trim();
  const focusKw = (seo.focusKeyword || "").trim();
  const slug = (seo.seoSlug || input.slug || "").trim();
  const canonical = (seo.canonicalUrl || "").trim();
  const rawContent = input.content || "";
  const coverImage = (input.bannerImage || input.coverImage || "").trim();
  const imgAlt = (seo.ogImageAlt || "").trim();

  const plainText = stripMarkupToPlainText(rawContent);
  const words = plainText ? plainText.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  const passed: SeoCheckItem[] = [];
  const warnings: SeoCheckItem[] = [];
  const errors: SeoCheckItem[] = [];
  let score = 0;

  const addResult = (
    bucket: "pass" | "warn" | "error",
    category: string,
    message: string,
    points = 0
  ) => {
    const item = { category, message, points };
    if (bucket === "pass") {
      passed.push(item);
      score += points;
    } else if (bucket === "warn") {
      warnings.push(item);
      score += points;
    } else {
      errors.push(item);
    }
  };

  // 1. TITLE CHECKS (Max 20 pts)
  const titleLen = seoTitle.length;
  if (titleLen >= 35 && titleLen <= 60) {
    addResult("pass", "Title", `SEO Title length is optimal (${titleLen} characters).`, 6);
  } else if (titleLen > 0 && titleLen < 70) {
    addResult("warn", "Title", `SEO Title is ${titleLen} characters (ideal is 40–60 characters).`, 3);
  } else if (titleLen >= 70) {
    addResult(
      "warn",
      "Title",
      `SEO Title is too long (${titleLen} chars) and may be truncated in Google.`,
      2
    );
  } else {
    addResult("error", "Title", "SEO Title is missing.");
  }

  if (focusKw) {
    const kwPos = seoTitle.toLowerCase().indexOf(focusKw.toLowerCase());
    if (kwPos >= 0) {
      if (kwPos <= 15) {
        addResult("pass", "Title", "Focus keyword appears near the beginning of the SEO Title.", 8);
      } else {
        addResult("pass", "Title", "Focus keyword is included in the SEO Title.", 6);
      }
    } else {
      addResult("error", "Title", "Focus keyword is missing from the SEO Title.");
    }
  } else {
    addResult("error", "Title", "No Focus Keyword set to evaluate title optimization.");
  }

  if (seoTitle) {
    const dupTitle = otherBlogs.some(
      (b) =>
        String(b._id) !== blogId &&
        ((b.seo?.seoTitle || "").trim().toLowerCase() === seoTitle.toLowerCase() ||
          b.title.trim().toLowerCase() === seoTitle.toLowerCase())
    );
    if (dupTitle) {
      addResult("error", "Title", "Duplicate SEO Title detected on another blog post.");
    } else {
      addResult("pass", "Title", "SEO Title is unique across all blog posts.", 6);
    }
  }

  // 2. META DESCRIPTION CHECKS (Max 15 pts)
  const descLen = metaDesc.length;
  if (descLen >= 120 && descLen <= 160) {
    addResult(
      "pass",
      "Meta Description",
      `Meta Description length is ideal (${descLen} characters).`,
      6
    );
  } else if (descLen > 0) {
    addResult(
      "warn",
      "Meta Description",
      `Meta Description is ${descLen} characters (recommended 120–160 characters).`,
      3
    );
  } else {
    addResult("error", "Meta Description", "Meta Description is missing.");
  }

  if (metaDesc && focusKw) {
    if (metaDesc.toLowerCase().includes(focusKw.toLowerCase())) {
      addResult("pass", "Meta Description", "Focus keyword appears in the Meta Description.", 5);
    } else {
      addResult(
        "warn",
        "Meta Description",
        "Include your Focus Keyword in the Meta Description."
      );
    }
  }

  if (metaDesc) {
    const dupDesc = otherBlogs.some(
      (b) =>
        String(b._id) !== blogId &&
        (b.seo?.metaDescription || "").trim().toLowerCase() === metaDesc.toLowerCase()
    );
    if (dupDesc) {
      addResult(
        "error",
        "Meta Description",
        "Duplicate Meta Description detected on another blog post."
      );
    } else {
      addResult("pass", "Meta Description", "Meta Description is unique.", 4);
    }
  }

  // 3. CONTENT & KEYWORD CHECKS (Max 30 pts)
  if (wordCount >= 600) {
    addResult("pass", "Content", `Great content depth (${wordCount} words).`, 8);
  } else if (wordCount >= 300) {
    addResult(
      "warn",
      "Content",
      `Content has ${wordCount} words. Aim for 600+ words for stronger ranking.`,
      5
    );
  } else {
    addResult(
      "error",
      "Content",
      `Content is too short (${wordCount} words). Minimum 300 words recommended.`
    );
  }

  const paragraphs = extractParagraphs(rawContent);
  const firstPara = paragraphs[0] || plainText.slice(0, 250);
  let kwCount = 0;
  let kwDensity = 0;

  if (focusKw && wordCount > 0) {
    const matches = plainText.match(new RegExp(escapeRegExp(focusKw), "gi"));
    kwCount = matches ? matches.length : 0;
    const kwWords = Math.max(1, focusKw.split(/\s+/).filter(Boolean).length);
    kwDensity = Number(((kwCount * kwWords * 100) / wordCount).toFixed(2));

    if (firstPara && firstPara.toLowerCase().includes(focusKw.toLowerCase())) {
      addResult("pass", "Content", "Focus keyword appears in the opening paragraph.", 5);
    } else {
      addResult(
        "warn",
        "Content",
        "Add the Focus Keyword to the first paragraph of your article."
      );
    }

    if (kwDensity >= 0.5 && kwDensity <= 2.5) {
      addResult(
        "pass",
        "Content",
        `Keyword density is healthy (${kwDensity}%, ${kwCount} occurrences).`,
        5
      );
    } else if (kwCount > 0 && kwDensity < 0.5) {
      addResult(
        "warn",
        "Content",
        `Keyword density is low (${kwDensity}%). Mention the focus keyword a bit more.`,
        2
      );
    } else if (kwDensity > 2.5) {
      addResult(
        "warn",
        "Content",
        `Keyword density is high (${kwDensity}%). Avoid keyword stuffing.`,
        2
      );
    } else {
      addResult("error", "Content", "Focus keyword does not appear in the article body.");
    }
  }

  // Headings check
  const headings = extractHeadings(rawContent);
  const h1Count = headings.filter((h) => h.level === 1).length;
  const h2h3 = headings.filter((h) => h.level === 2 || h.level === 3);
  const h2H3Count = h2h3.length;
  const kwInHeading =
    Boolean(focusKw) &&
    h2h3.some((h) => h.text.toLowerCase().includes(focusKw.toLowerCase()));

  if (h2H3Count > 0) {
    addResult("pass", "Content", `Article uses ${h2H3Count} subheadings (H2/H3) for structure.`, 4);
  } else {
    addResult("warn", "Content", "Add H2/H3 subheadings (## Heading) to structure your content.");
  }

  if (focusKw) {
    if (kwInHeading) {
      addResult("pass", "Content", "Focus keyword is used in an H2/H3 subheading.", 4);
    } else {
      addResult(
        "warn",
        "Content",
        "Include the Focus Keyword in at least one H2 or H3 subheading."
      );
    }
  }

  // Internal & External Links
  const links = extractLinks(rawContent);
  let internalLinks = 0;
  let externalLinks = 0;
  for (const l of links) {
    if (
      /^https?:\/\//i.test(l.href) &&
      !l.href.toLowerCase().includes("rareeducation.com") &&
      !l.href.toLowerCase().includes("localhost")
    ) {
      externalLinks++;
    } else if (!/^(mailto:|tel:|#)/i.test(l.href)) {
      internalLinks++;
    }
  }
  if (internalLinks > 0) {
    addResult("pass", "Links", `Found ${internalLinks} internal link(s) in content.`, 4);
  } else {
    addResult(
      "warn",
      "Links",
      "No internal links found. Add links to Rare Education admission or country pages."
    );
  }

  // 4. IMAGE CHECKS (Max 15 pts)
  if (coverImage) {
    addResult("pass", "Images", "Cover / Banner image is configured.", 10);
  } else {
    addResult("error", "Images", "No cover or banner image configured.");
  }

  if (imgAlt) {
    if (focusKw && imgAlt.toLowerCase().includes(focusKw.toLowerCase())) {
      addResult("pass", "Images", "Image ALT text is set and includes the Focus Keyword.", 5);
    } else {
      addResult("pass", "Images", "Image ALT text is configured.", 3);
    }
  } else {
    addResult("warn", "Images", "Add descriptive Image ALT text in Social Preview settings.");
  }

  // 5. URL & CANONICAL CHECKS (Max 20 pts)
  if (slug) {
    if (slug.length <= 75) {
      addResult("pass", "URL", `URL slug is clean and concise (${slug}).`, 6);
    } else {
      addResult("warn", "URL", "URL slug is long (> 75 chars). Consider shortening it.", 3);
    }

    if (
      focusKw &&
      slug.replace(/-/g, " ").toLowerCase().includes(focusKw.replace(/-/g, " ").toLowerCase())
    ) {
      addResult("pass", "URL", "Focus keyword appears in the URL slug.", 7);
    } else {
      addResult("warn", "URL", "Include the Focus Keyword in the URL slug.");
    }

    const dupSlug = otherBlogs.some(
      (b) =>
        String(b._id) !== blogId &&
        (b.slug.toLowerCase() === slug.toLowerCase() ||
          (b.seo?.seoSlug || "").toLowerCase() === slug.toLowerCase())
    );
    if (dupSlug) {
      addResult("error", "URL", "Duplicate URL slug detected.");
    } else {
      addResult("pass", "URL", "URL slug is unique.", 7);
    }
  } else {
    addResult("warn", "URL", "URL slug is empty (will be auto-generated on save).");
  }

  if (canonical && !/^https?:\/\/.+/i.test(canonical)) {
    addResult("error", "URL", "Canonical URL must start with http:// or https://");
  }

  const readability = analyzeReadability(rawContent, plainText);

  return {
    score: Math.max(0, Math.min(100, score)),
    passed,
    warnings,
    errors,
    readability,
    keywordStats: {
      focusKeyword: focusKw,
      wordCount,
      keywordCount: kwCount,
      keywordDensity: kwDensity,
      internalLinks,
      externalLinks,
      h1Count,
      h2H3Count,
    },
  };
}

export function getInternalLinkAnalysis(
  rawContent: string,
  title: string,
  otherBlogs: ExistingBlogSummary[],
  currentBlogId?: string
): {
  suggestions: InternalLinkSuggestion[];
  existingLinks: ExistingLinkAudit[];
} {
  const text = `${title} ${stripMarkupToPlainText(rawContent)}`.toLowerCase();
  const suggestions: InternalLinkSuggestion[] = [];

  for (const page of STATIC_INTERNAL_PAGES) {
    let relevance = 0;
    for (const kw of page.keywords.split(" ")) {
      if (text.includes(kw)) relevance++;
    }
    if (relevance > 0 || suggestions.length < 3) {
      suggestions.push({
        title: page.title,
        anchor: page.title,
        url: page.url,
        type: "Portal Page",
        relevance,
      });
    }
  }

  for (const b of otherBlogs.slice(0, 20)) {
    if (String(b._id) === String(currentBlogId || "")) continue;
    const words = b.title
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 3);
    let relevance = 0;
    for (const w of words) {
      if (text.includes(w)) relevance++;
    }
    suggestions.push({
      title: b.title,
      anchor: b.title,
      url: `/blog/${b.slug}`,
      type: "Blog Post",
      relevance,
    });
  }

  suggestions.sort((a, b) => b.relevance - a.relevance);

  const validBlogPaths = new Set(otherBlogs.map((b) => `/blog/${b.slug.toLowerCase()}`));
  const links = extractLinks(rawContent);
  const existingLinks: ExistingLinkAudit[] = links.map((l) => {
    const isExternal =
      /^https?:\/\//i.test(l.href) &&
      !l.href.toLowerCase().includes("rareeducation.com") &&
      !l.href.toLowerCase().includes("localhost");

    let broken = false;
    if (!isExternal && !/^(mailto:|tel:|#)/i.test(l.href)) {
      const cleanPath = l.href.split(/[?#]/)[0].toLowerCase().replace(/\/+$/, "") || "/";
      const isKnownStatic = KNOWN_INTERNAL_PATHS.has(cleanPath);
      const isKnownBlog = validBlogPaths.has(cleanPath);
      const isUniversityPath = cleanPath.startsWith("/university/");
      if (!isKnownStatic && !isKnownBlog && !isUniversityPath && !l.href.startsWith("http")) {
        broken = true;
      }
    }

    return {
      href: l.href,
      anchor: l.anchor,
      type: isExternal ? "External" : "Internal",
      broken,
    };
  });

  return {
    suggestions: suggestions.slice(0, 8),
    existingLinks,
  };
}

export function buildBlogSchemaJson(params: {
  title: string;
  excerpt: string;
  content: string;
  authorName: string;
  publishedAt?: string | Date;
  updatedAt?: string | Date;
  coverImage?: string;
  seo?: Partial<IBlogSeo>;
  canonicalUrl: string;
  baseUrl: string;
}): string {
  const schemaType = params.seo?.schemaType || "Article";
  const headline = params.seo?.seoTitle || params.title || "Rare Education Article";
  const description =
    params.seo?.metaDescription ||
    params.excerpt ||
    stripMarkupToPlainText(params.content).slice(0, 160);

  let imageUrl =
    params.seo?.ogImage ||
    params.coverImage ||
    `${params.baseUrl}/images/mbbs-abroad-consultancy-in-india-best.webp`;
  if (imageUrl && !/^https?:\/\//i.test(imageUrl)) {
    imageUrl = `${params.baseUrl}/${imageUrl.replace(/^\/+/, "")}`;
  }

  if (schemaType === "Course") {
    return JSON.stringify(
      {
        "@context": "https://schema.org",
        "@type": "Course",
        name: headline,
        description,
        url: params.canonicalUrl,
        provider: {
          "@type": "EducationalOrganization",
          name: "Rare Education",
          sameAs: params.baseUrl,
        },
      },
      null,
      2
    );
  }

  const pubIso = params.publishedAt ? new Date(params.publishedAt).toISOString() : new Date().toISOString();
  const modIso = params.updatedAt ? new Date(params.updatedAt).toISOString() : pubIso;

  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": schemaType,
      mainEntityOfPage: {
        "@type": "WebPage",
        "@id": params.canonicalUrl,
      },
      headline,
      description,
      image: [imageUrl],
      datePublished: pubIso,
      dateModified: modIso,
      author: {
        "@type": "Person",
        name: params.authorName || "Rare Education Admissions Team",
      },
      publisher: {
        "@type": "Organization",
        name: "Rare Education",
        logo: {
          "@type": "ImageObject",
          url: `${params.baseUrl}/images/logo/main-logo.webp`,
        },
      },
    },
    null,
    2
  );
}

export function buildBreadcrumbSchemaJson(params: {
  baseUrl: string;
  articleTitle: string;
  articleUrl: string;
}): string {
  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: params.baseUrl,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Blog",
          item: `${params.baseUrl}/blog`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: params.articleTitle,
          item: params.articleUrl,
        },
      ],
    },
    null,
    2
  );
}

export function buildFaqSchemaJson(faqs: Array<{ question: string; answer: string }>): string | null {
  const entities = faqs
    .map((f) => ({
      q: stripMarkupToPlainText(f.question || ""),
      a: stripMarkupToPlainText(f.answer || ""),
    }))
    .filter((f) => f.q && f.a)
    .map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.a,
      },
    }));

  if (entities.length === 0) return null;

  return JSON.stringify(
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: entities,
    },
    null,
    2
  );
}
