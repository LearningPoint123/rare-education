import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import BlogPost, { IBlogPost, IBlogSeo } from "@/models/BlogPost";
import { analyzeBlogSeo, slugifyText } from "@/lib/seo/blogSeoEngine";

const SEED_BLOGS = [
  {
    title:
      "Complete Guide to Studying MBBS in Uzbekistan (2026-27 Intake): Fees, Top Universities & NMC Norms",
    slug: "complete-guide-mbbs-in-uzbekistan-2026",
    excerpt:
      "A comprehensive walkthrough of studying medicine in Uzbekistan for Indian students — covering Samarkand State Medical University, Tashkent Medical Academy, full 5.8-year English medium curriculum, and NMC compliance.",
    content: `
## Why Uzbekistan Has Emerged as the #1 Choice for Indian Medical Students

Over the past four years, Uzbekistan has rapidly grown into the most sought-after destination for Indian NEET aspirants looking for world-class, affordable medical education. With the implementation of the National Medical Commission (NMC) Foreign Medical Graduate Licentiate (FMGL) Regulations 2021, Uzbekistan was among the first nations to restructure its medical curriculum to 100% match Indian standards.

### Key Highlights at a Glance
- **Course Duration**: 5 Years of Academic Classroom & Hospital Training + 1 Year Mandatory Clinical Internship (Total 5.8 Years, fully compliant with NMC Gazette).
- **Medium of Instruction**: 100% English medium from Day 1 to graduation.
- **Affordable Fee Structure**: Annual tuition fees range between **$3,200 to $3,800 (approx. ₹2.7L to ₹3.2L per year)**.
- **Direct Government Universities**: Samarkand State Medical University, Tashkent Medical Academy, Bukhara State Medical Institute.
- **Indian Mess & Facilities**: Dedicated North and South Indian cooks serving fresh vegetarian and non-vegetarian food in on-campus hostels.

---

## Top Government Medical Universities in Uzbekistan

### 1. Samarkand State Medical University (Est. 1930)
One of the oldest and most prestigious medical universities in Central Asia. It houses 6 affiliated multidisciplinary teaching hospitals with over 3,000 beds, giving Indian students direct bedside clinical exposure to diverse pathologies.
- **Tuition Fee**: Approx. $3,400 per year.
- **Hostel & Indian Mess**: Approx. $1,200 per year.

### 2. Tashkent Medical Academy (TMA)
Located in the historic capital city of Tashkent, TMA is the apex medical institution of Uzbekistan with advanced simulation centers, robotic surgery units, and international faculty exchanges.
- **Tuition Fee**: Approx. $3,800 per year.
- **Hostel & Indian Mess**: Approx. $1,400 per year.

### 3. Bukhara State Medical Institute
Named after the legendary polymath Abu Ali Ibn Sina (Avicenna), Bukhara State Medical Institute has a modern smart campus equipped with state-of-the-art anatomy dissection labs and clinical training centers.

---

## Eligibility Criteria for Indian Students (2026 Intake)

1. **NEET Qualification**: Must have qualified NEET-UG in 2024, 2025, or 2026 (score valid for 3 years for abroad studies).
2. **12th Board Marks**: Minimum 50% aggregate in Physics, Chemistry, and Biology (PCB) for General category (40% for SC/ST/OBC).
3. **Minimum Age**: Must complete 17 years of age on or before 31st December of the admission year.
4. **Valid Passport**: Passport with minimum 18 months validity from the date of visa application.

---

## Step-by-Step Admission Process with Rare Education

Rare Education is the authorized official partner for government universities in Uzbekistan. We ensure a 100% transparent admission journey without middle agents:

1. **Free Counseling & Document Review**: Submission of 10th & 12th marksheets and NEET scorecard.
2. **Official Admission Letter**: Issued within 48 to 72 working hours from the University Rectorate.
3. **MEA Apostille & Translation**: Verification of educational documents from the Ministry of External Affairs, New Delhi.
4. **Ministry Invitation Letter (Telex Code)**: Issued by the Ministry of Higher Education & Foreign Affairs, Uzbekistan.
5. **Student Visa Stamping**: Official single-window visa stamping at the Uzbekistan Embassy in New Delhi.
6. **Pre-Departure Briefing & Group Travel**: Students travel in supervised groups with Rare Education representatives who assist with airport reception, SIM card setup, hostel check-in, and police registration.
    `,
    coverImage:
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1200&auto=format&fit=crop",
    category: "Country Guide",
    author: {
      name: "Dr. Rekib Uddin",
      role: "Managing Director & Chief Admissions Advisor",
      avatar:
        "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=200&auto=format&fit=crop",
    },
    readTime: "6 min read",
    publishedAt: new Date("2026-11-20"),
    featured: true,
    tags: ["Uzbekistan MBBS", "Samarkand State", "NMC Guidelines", "Fee Structure"],
    views: 1420,
  },
  {
    title:
      "NMC 2021 Gazette Explained: 5 Compulsory Rules Every Indian Medical Student Must Know",
    slug: "nmc-gazette-rules-mbbs-abroad",
    excerpt:
      "Don't risk your medical career! Understand the National Medical Commission's mandatory criteria for foreign medical graduates, including course duration, medium of instruction, and licensing in the host country.",
    content: `
## What is the NMC FMGL Regulations 2021?

On November 18, 2021, the National Medical Commission (NMC) issued a landmark gazette notification titled *Foreign Medical Graduate Licentiate (FMGL) Regulations 2021*. These regulations establish strict, binding criteria that any Indian citizen studying medicine abroad must fulfill in order to register and practice medicine in India.

Before paying admission fees to any overseas university or consultant, every parent and student must verify compliance with these **5 non-negotiable rules**.

---

### Rule 1: Minimum Course Duration of 54 Months
The medical curriculum must span a minimum of **54 months (4.5 academic years)** of theoretical and clinical study, followed by a **12-month mandatory clinical internship** in the same medical institution.
- **What to avoid**: Any 3-year or 4-year accelerated courses, or universities dividing the course across two different countries.

### Rule 2: 100% English Medium of Instruction
The entire syllabus, lectures, examinations, and clinical rotations must be conducted exclusively in English. Bilingual or dual-medium courses (e.g., first 3 years in English and last 3 years in local language) are strictly **DISQUALIFIED** by the NMC.

### Rule 3: Clinical Training in Same Institution
Students must complete their 12-month clinical rotatory internship within the attached hospitals of the parent medical university. Independent external internships are not accepted.

### Rule 4: Mandatory License to Practice in the Host Country
The student must be legally granted a license to practice medicine in the country of graduation on par with citizens of that country.
- In Uzbekistan, Russia, Kazakhstan, and Kyrgyzstan, graduating students are eligible for physician registration and state licensing examinations.

### Rule 5: 10-Year Completion Window
The entire journey — from initial enrollment abroad to clearing the National Exit Test (NExT) in India — must be completed within **10 years** from the date of admission.

---

## How Rare Education Guarantees 100% NMC Compliance

At Rare Education, we only partner with universities that explicitly satisfy every clause of the NMC 2021 Gazette in their official academic charter. We provide written legal guarantees and documentation to ensure our students face zero licensing hurdles when returning to India.
    `,
    coverImage:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1200&auto=format&fit=crop",
    category: "NMC Guidelines",
    author: {
      name: "Dr. Rajesh Sharma",
      role: "Head of Medical Compliance & Regulatory Affairs",
      avatar:
        "https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=200&auto=format&fit=crop",
    },
    readTime: "5 min read",
    publishedAt: new Date("2026-11-18"),
    featured: false,
    tags: ["NMC Gazette", "FMGL 2021", "NExT Exam", "Medical Regulations"],
    views: 2150,
  },
  {
    title:
      "Life of Indian Students in Tashkent & Samarkand: Hostels, Indian Mess & Campus Safety",
    slug: "indian-students-life-uzbekistan-hostel-mess",
    excerpt:
      "A real inside look at student life in Uzbekistan: North and South Indian food, separate girls & boys hostels, 24/7 security, Indian cultural festivals, and daily expenses.",
    content: `
## Experiencing Home Away from Home

For parents sending their 18-year-old child abroad for the first time, safety, food, and living conditions are paramount concerns. Uzbekistan offers an exceptionally warm, hospitable environment with deep cultural ties to India, making the transition seamless for young doctors.

---

## 1. Separate Boys & Girls Hostels
All government medical universities in Uzbekistan provide dedicated on-campus hostel buildings exclusively for international students.
- **Room Configuration**: 2-seater and 3-seater fully furnished rooms with study tables, orthopedic mattresses, wardrobes, and high-speed Wi-Fi.
- **Heating & Climate Control**: Centralized central heating systems keep rooms warm and comfortable (22°C to 25°C) even during winter months.
- **Round-the-Clock Security**: Biometric access entry gates, 24/7 CCTV surveillance, and resident Indian wardens.

## 2. Authentic Indian Mess (North & South Indian Cuisine)
Food is the heart of a student's well-being. Rare Education manages dedicated Indian dining facilities within the hostel campuses:
- **Breakfast**: Poha, Parathas, Idli-Sambar, Chai, Eggs, and seasonal fruits.
- **Lunch & Dinner**: Roti, Dal Makhani, Rajma, Paneer dishes, Chicken curry, Biryani on weekends, fresh salads, and curd.
- **Pure Vegetarian Options**: Separate cooking utensils and vegetarian counters for students with strict dietary preferences.

## 3. Vibrant Indian Festivals & Community
Indian festivals are celebrated with grand enthusiasm on campus:
- **Diwali & Holi Celebrations**: University auditoriums are decorated, followed by traditional sweets, cultural performances, and visits by Indian embassy officials.
- **Sports & Cricket Tournaments**: Inter-batch cricket, football, and badminton leagues are organized throughout the semester.

## 4. Cost of Living
Living expenses in Uzbekistan are lower than most tier-1 cities in India:
- Average monthly pocket money required: **$80 to $120 (approx. ₹6,500 to ₹10,000)** for personal shopping, mobile data, and local transport.
- Modern high-speed trains (Afrosiyob Express) connect Tashkent, Samarkand, and Bukhara in under 2 hours.
    `,
    coverImage:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop",
    category: "Campus Life",
    author: {
      name: "Meenakshi Verma",
      role: "Student Welfare & International Student Coordinator",
      avatar:
        "https://images.unsplash.com/photo-1594824813575-f938f36c84c1?q=80&w=200&auto=format&fit=crop",
    },
    readTime: "4 min read",
    publishedAt: new Date("2026-11-15"),
    featured: false,
    tags: ["Campus Life", "Indian Mess", "Hostel Facilities", "Student Safety"],
    views: 980,
  },
  {
    title:
      "FMGE / NExT Exam Preparation Strategy: How to Clear on 1st Attempt While Studying Abroad",
    slug: "fmge-next-exam-preparation-strategy",
    excerpt:
      "Master the roadmap to clearing the National Exit Test (NExT) with clinical case-based study routines, Indian faculty coaching modules, and early question bank practice starting from Year 1.",
    content: `
## Cracking NExT / FMGE: The Real Secret is Starting Early

With the transition towards the National Exit Test (NExT), the era of rote memorization for foreign medical graduates has ended. NExT is an objective, case-based clinical examination modeled after the USMLE Step 2 CK, designed to assess practical clinical acumen and diagnostic problem-solving.

Here is the exact high-yield strategy recommended by senior doctors at Rare Education to clear the exam on your very first attempt.

---

### Step 1: Align Basic Sciences with Clinical Applications (Years 1 & 2)
In your first two years, focus on building rock-solid foundations in **Anatomy, Physiology, Biochemistry, and Pharmacology**.
- Always connect theoretical pathways with clinical vignettes (e.g., when studying autonomic nervous system pharmacology, review emergency management of organophosphate poisoning).
- Solve 20-30 clinical MCQs daily using standard Indian q-banks.

### Step 2: Utilize University Hospital Rotations (Years 3 & 4)
Uzbekistan and Russian medical universities excel in bedside patient exposure:
- Take history, auscultate heart and lung sounds, examine peripheral reflexes, and interpret real patient ECGs and X-rays under your clinical preceptor's guidance.
- Practical bedside exposure solidifies diagnostic intuition far better than textbook reading alone.

### Step 3: Integrated Live Online Coaching Modules
Rare Education collaborates with top Indian medical faculties to deliver weekend hybrid live sessions covering:
- Medicine, Surgery, OBG, Pediatrics, and Preventive Medicine.
- High-yield Grand Tests (GTs) with all-India percentile ranking.

### Step 4: Final Year Revision & Simulated Mock Drills
During your final 12-month clinical internship, reserve 3 hours daily for timed mock tests, image-based diagnostic questions, and clinical consensus guidelines.
    `,
    coverImage:
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1200&auto=format&fit=crop",
    category: "Medical Licensing",
    author: {
      name: "Dr. Rajesh Sharma",
      role: "Head of Medical Compliance & Regulatory Affairs",
      avatar:
        "https://images.unsplash.com/photo-1537368910025-700350fe46c7?q=80&w=200&auto=format&fit=crop",
    },
    readTime: "7 min read",
    publishedAt: new Date("2026-11-12"),
    featured: false,
    tags: ["FMGE Exam", "NExT Preparation", "Medical Strategy", "Clinical Tips"],
    views: 1850,
  },
  {
    title:
      "MBBS in Russia vs Uzbekistan vs Kazakhstan: Detailed Comparison of Costs & Climate",
    slug: "mbbs-russia-vs-uzbekistan-vs-kazakhstan-comparison",
    excerpt:
      "Comparing the top 3 MBBS abroad giants: Bashkir State vs Samarkand State vs Kazakh National. Analyze tuition budgets, winter climate, flight travel times, and university infrastructure.",
    content: `
## Finding the Perfect Destination for Your Medical Ambition

When Indian students consider MBBS abroad, three countries consistently stand at the top of the list: **Russia, Uzbekistan, and Kazakhstan**. While all three offer NMC-compliant government medical universities, each has distinct advantages regarding budget, travel distance, and weather.

---

## 1. Budget & Tuition Comparison

| Country | Average Annual Tuition | Hostel & Food / Year | Total 6-Year Estimate |
| :--- | :--- | :--- | :--- |
| **Uzbekistan** | $3,200 - $3,800 | $1,200 - $1,500 | ₹20 Lakhs - ₹25 Lakhs |
| **Kazakhstan** | $3,600 - $4,200 | $1,300 - $1,600 | ₹22 Lakhs - ₹27 Lakhs |
| **Russia** | $4,000 - $6,500 | $1,500 - $2,000 | ₹28 Lakhs - ₹38 Lakhs |

- **Budget Winner**: **Uzbekistan** delivers the highest cost-to-quality ratio with total expenses under ₹24 Lakhs.

---

## 2. Flight Duration & Connectivity from Delhi

- **Uzbekistan (Tashkent)**: Direct non-stop flight from New Delhi takes only **2 hours 45 minutes** (faster than traveling from Delhi to Kerala by train!).
- **Kazakhstan (Almaty)**: Direct non-stop flight from New Delhi takes approx **3 hours 30 minutes**.
- **Russia (Moscow / Ufa)**: 6 to 9 hours with connecting flights.

---

## 3. Climate & Winter Severity

- **Uzbekistan**: Moderate continental climate. Winter temperatures in Samarkand and Tashkent hover around **-2°C to +8°C**, with pleasant autumns and sunny springs.
- **Kazakhstan**: Central/Northern Kazakhstan experiences severe winters (-15°C to -25°C), while Southern Almaty is more moderate (-5°C).
- **Russia**: Sub-zero temperatures for 4-5 months (-10°C to -25°C in European Russia, colder in Siberia). All university campuses have 24/7 central heating.
    `,
    coverImage:
      "https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=1200&auto=format&fit=crop",
    category: "Country Guide",
    author: {
      name: "Dr. Rekib Uddin",
      role: "Managing Director & Chief Admissions Advisor",
      avatar:
        "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=200&auto=format&fit=crop",
    },
    readTime: "5 min read",
    publishedAt: new Date("2026-11-08"),
    featured: false,
    tags: ["Russia vs Uzbekistan", "Kazakhstan MBBS", "Fee Comparison", "Climate"],
    views: 3100,
  },
  {
    title:
      "MBBS in Georgia & Philippines: European Standards & USMLE Curriculum Advantage",
    slug: "mbbs-in-georgia-philippines-usmle-advantage",
    excerpt:
      "Explore medical education in Georgia (Tbilisi, Batumi) and Philippines (DMSF, UV Gullas) with US-oriented medical training, high USMLE pass rates, and English-speaking environments.",
    content: `
## Exploring Western Curriculum Paradigms

For students who aspire to practice in the United States, United Kingdom, or European Union, Georgia and the Philippines offer unique curriculum advantages modeled on American and Western European healthcare frameworks.

---

## 1. MBBS in Georgia: The European Gateway
Georgia boasts universities like **Batumi Shota Rustaveli State University** and **Alte University** situated at the crossroads of Eastern Europe and Western Asia:
- **European ECTS Credit System**: Seamless credit transfer possibilities within European universities.
- **Modern Western Infrastructure**: Clinical laboratories equipped with cutting-edge simulation mannequins, 3D virtual dissection tables, and advanced pathology units.
- **Safety**: Consistently ranked among the top 10 safest countries globally for international students.
- **Tuition**: Approx. $5,000 to $6,000 per year.

---

## 2. MBBS (MD) in Philippines: The USMLE Stronghold
The medical degree awarded in the Philippines is the **Doctor of Medicine (MD)**, identical to the United States and Canada:
- **American Syllabus & Problem-Based Learning (PBL)**: 100% modeled on the US medical school format.
- **Top Universities**: Davao Medical School Foundation (DMSF), UV Gullas College of Medicine, University of Perpetual Help.
- **English as National Language**: Over 90% of local hospital patients speak fluent English, allowing Indian students to communicate with patients directly during clinical ward rotations without needing a translator.
- **USMLE Success Rate**: Highest percentage of foreign medical graduates clearing USMLE Step 1 and Step 2 on their first attempt.
    `,
    coverImage:
      "https://images.unsplash.com/photo-1579684385127-1ef15d508118?q=80&w=1200&auto=format&fit=crop",
    category: "Country Guide",
    author: {
      name: "Sanjay Singhania",
      role: "Documentation & International Visa Specialist",
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
    },
    readTime: "5 min read",
    publishedAt: new Date("2026-11-04"),
    featured: false,
    tags: ["Georgia MBBS", "Philippines MD", "USMLE Preparation", "European Medical"],
    views: 1250,
  },
];

export async function GET(request: NextRequest) {
  try {
    await dbConnect();

    // Check count and auto-seed if empty
    const count = await BlogPost.countDocuments();
    if (count === 0) {
      await BlogPost.insertMany(SEED_BLOGS);
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const featured = searchParams.get("featured");
    const includeDrafts = searchParams.get("includeDrafts") === "1";

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: Record<string, any> = {};
    if (!includeDrafts) {
      filter.status = { $ne: "draft" };
      filter.isPublished = { $ne: false };
    }

    if (category && category !== "All") {
      filter.category = category;
    }
    if (featured === "true") {
      filter.featured = true;
    }
    if (search && search.trim() !== "") {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [
        { title: regex },
        { excerpt: regex },
        { tags: regex },
        { category: regex },
      ];
    }

    const blogs: IBlogPost[] = await BlogPost.find(filter).sort({
      publishedAt: -1,
    });

    const categories = [
      "All",
      "Country Guide",
      "NMC Guidelines",
      "Medical Licensing",
      "Campus Life",
      "Admissions",
      "University Review",
    ];

    return NextResponse.json({
      success: true,
      blogs,
      total: blogs.length,
      categories,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch blogs",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    const body = await request.json();

    if (!body.title || !body.excerpt || !body.content) {
      return NextResponse.json(
        { error: "Title, excerpt, and content are required." },
        { status: 400 }
      );
    }

    // Auto-generate and guarantee unique slug
    const rawSlug = String(body.seo?.seoSlug || body.slug || body.title || "");
    const baseSlug = slugifyText(rawSlug);
    let slug = baseSlug;
    let suffix = 2;
    while (await BlogPost.findOne({ slug }).select("_id").lean()) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const status: "published" | "draft" = body.status === "draft" ? "draft" : "published";
    const isPublished = status === "published";
    const showFaq = body.showFaq !== undefined ? Boolean(body.showFaq) : true;
    const coverImage =
      body.coverImage ||
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?q=80&w=1200&auto=format&fit=crop";
    const bannerImage = body.bannerImage || "";

    const seoInput: Partial<IBlogSeo> = {
      ...(body.seo || {}),
      seoSlug: slug,
    };

    const existingForAnalysis = await BlogPost.find()
      .select("_id title slug seo.seoTitle seo.metaDescription seo.seoSlug")
      .lean();

    const analysis = analyzeBlogSeo(
      {
        title: body.title,
        excerpt: body.excerpt,
        content: body.content,
        category: body.category || "Country Guide",
        coverImage,
        bannerImage,
        slug,
        seo: seoInput,
      },
      existingForAnalysis.map((b) => ({
        _id: String(b._id),
        title: b.title,
        slug: b.slug,
        seo: b.seo,
      }))
    );

    seoInput.seoScore = analysis.score;

    const newPost = await BlogPost.create({
      title: body.title,
      slug,
      excerpt: body.excerpt,
      content: body.content,
      coverImage,
      bannerImage,
      category: body.category || "Country Guide",
      author: body.author || {
        name: "Dr. Rajesh Sharma",
        role: "Senior Overseas Medical Advisor",
        avatar:
          "https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=200&auto=format&fit=crop",
      },
      readTime: body.readTime || "5 min read",
      publishedAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
      status,
      isPublished,
      showFaq,
      featured: Boolean(body.featured),
      tags: body.tags || ["MBBS Abroad"],
      seo: seoInput,
    });

    try {
      revalidateTag("blogs", "max");
      revalidatePath("/blog");
      revalidatePath(`/blog/${slug}`);
      revalidatePath("/sitemap.xml");
    } catch {
      // Non-blocking revalidation
    }

    return NextResponse.json(
      {
        success: true,
        message: "Blog post published successfully",
        post: newPost,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to create blog post",
      },
      { status: 500 }
    );
  }
}
