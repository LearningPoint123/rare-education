import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import SiteSetting from "@/models/SiteSetting";
import { verifyToken, AUTH_COOKIE_NAME } from "@/lib/auth";

import {
  DEFAULT_SITE_NAME,
  DEFAULT_OFFICE_ADDRESS,
  DEFAULT_CONTACT_PHONE,
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_WHATSAPP_RAW,
} from "@/lib/siteConfig";

export async function GET() {
  try {
    await dbConnect();
    let settings = await SiteSetting.findOne();

    if (!settings) {
      settings = await SiteSetting.create({
        siteName: DEFAULT_SITE_NAME,
        siteDescription: "Premier Overseas Education & MBBS Abroad Admissions",
        logoUrl: "/images/logo/main-logo.webp",
        faviconUrl: "/images/logo/fav.webp",
        loginBannerUrl: "/images/login-banner.webp",
        loginBannerHeading: "Shaping Medical Careers Through Global Admissions",
        loginBannerSubheading: "Direct admissions in premier NMC & WHO approved medical universities across Uzbekistan, Russia, and Europe.",
        contactEmail: DEFAULT_CONTACT_EMAIL,
        contactPhone: DEFAULT_CONTACT_PHONE,
        address: DEFAULT_OFFICE_ADDRESS,
        socialLinks: {
          whatsapp: DEFAULT_WHATSAPP_RAW,
          facebook: "https://facebook.com/rareeducation",
          instagram: "https://instagram.com/rareeducation",
          youtube: "https://youtube.com/@rareeducation",
          linkedin: "https://linkedin.com/company/rareeducation",
          twitter: "https://x.com/rareeducation",
        },
      });
    } else {
      let needsSave = false;
      if (!settings.loginBannerUrl) {
        settings.loginBannerUrl = "/images/login-banner.webp";
        settings.loginBannerHeading = "Shaping Medical Careers Through Global Admissions";
        settings.loginBannerSubheading = "Direct admissions in premier NMC & WHO approved medical universities across Uzbekistan, Russia, and Europe.";
        needsSave = true;
      }
      if (!settings.socialLinks) {
        settings.socialLinks = {};
        needsSave = true;
      }
      if (!settings.socialLinks.whatsapp || settings.socialLinks.whatsapp === "+919876543210") {
        settings.socialLinks.whatsapp = DEFAULT_WHATSAPP_RAW;
        needsSave = true;
      }
      if (!settings.socialLinks.facebook) {
        settings.socialLinks.facebook = "https://facebook.com/rareeducation";
        needsSave = true;
      }
      if (!settings.socialLinks.instagram) {
        settings.socialLinks.instagram = "https://instagram.com/rareeducation";
        needsSave = true;
      }
      if (!settings.socialLinks.youtube) {
        settings.socialLinks.youtube = "https://youtube.com/@rareeducation";
        needsSave = true;
      }
      if (!settings.socialLinks.linkedin) {
        settings.socialLinks.linkedin = "https://linkedin.com/company/rareeducation";
        needsSave = true;
      }
      if (!settings.socialLinks.twitter) {
        settings.socialLinks.twitter = "https://x.com/rareeducation";
        needsSave = true;
      }
      if (!settings.heroBannerHeight) {
        settings.heroBannerHeight = "720px";
        needsSave = true;
      }
      if (needsSave) {
        await settings.save();
      }
    }

    return NextResponse.json({
      success: true,
      settings,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to load settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    // 1. Verify admin authentication (allow local development fallback)
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
    const isDev = process.env.NODE_ENV !== "production";

    if (!token && !isDev) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in at /admin/login to save settings." },
        { status: 401 }
      );
    }

    if (token) {
      const payload = await verifyToken(token);
      if ((!payload || payload.role !== "admin") && !isDev) {
        return NextResponse.json(
          { error: "Unauthorized. Admin privileges required. Please sign in again." },
          { status: 401 }
        );
      }
    }

    // 2. Parse update data
    const body = await request.json();
    await dbConnect();

    let settings = await SiteSetting.findOne();
    if (!settings) {
      settings = new SiteSetting(body);
    } else {
      Object.assign(settings, body);
      if (body.heroSlides) {
        settings.markModified("heroSlides");
      }
      if (body.socialLinks) {
        settings.markModified("socialLinks");
      }
    }

    await settings.save();

    // 3. Purge cache on homepage, public pages, and admin routes immediately
    try {
      try {
        revalidateTag("site-settings", { expire: 0 });
      } catch {
        revalidateTag("site-settings", "max");
      }
      revalidatePath("/", "page");
      revalidatePath("/contact", "page");
      revalidatePath("/about", "page");
      revalidatePath("/blog", "page");
      revalidatePath("/privacy-policy", "page");
      revalidatePath("/cookie-statement", "page");
      revalidatePath("/terms-of-service", "page");
      revalidatePath("/our-partners-university", "page");
      revalidatePath("/nmc-guidelines", "page");
      revalidatePath("/why-choose-us", "page");
      revalidatePath("/admin", "page");
      revalidatePath("/admin/settings", "page");
      revalidatePath("/admin/banners", "page");
    } catch {
      // Ignore in dev if cache revalidation handler is skipped
    }

    return NextResponse.json({
      success: true,
      message: "Settings updated successfully",
      settings,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update settings" },
      { status: 500 }
    );
  }
}
