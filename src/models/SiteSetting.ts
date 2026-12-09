import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISiteSetting extends Document {
  siteName: string;
  siteDescription: string;
  logoUrl: string;
  faviconUrl: string;
  loginBannerUrl: string;
  loginBannerHeading: string;
  loginBannerSubheading: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  socialLinks: {
    whatsapp?: string;
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
    youtube?: string;
  };
  heroSlides?: Array<{
    badge?: string;
    title: string;
    subtitle: string;
    imageUrl: string;
    buttonText?: string;
    buttonLink?: string;
  }>;
  heroBannerHeight?: string;
  updatedAt: Date;
}

const SiteSettingSchema = new Schema<ISiteSetting>(
  {
    siteName: {
      type: String,
      default: "Rare Education",
      trim: true,
    },
    siteDescription: {
      type: String,
      default: "Premier Overseas Education & MBBS Abroad Admissions",
      trim: true,
    },
    logoUrl: {
      type: String,
      default: "/images/logo/main-logo.webp",
    },
    faviconUrl: {
      type: String,
      default: "/images/logo/fav.webp",
    },
    loginBannerUrl: {
      type: String,
      default: "/images/login-banner.webp",
    },
    loginBannerHeading: {
      type: String,
      default: "Shaping Medical Careers Through Global Admissions",
      trim: true,
    },
    loginBannerSubheading: {
      type: String,
      default: "Direct admissions in premier NMC & WHO approved medical universities across Uzbekistan, Russia, and Europe.",
      trim: true,
    },
    contactEmail: {
      type: String,
      default: "hello@rareeducation.in",
      trim: true,
    },
    contactPhone: {
      type: String,
      default: "+91 77177 82184",
      trim: true,
    },
    address: {
      type: String,
      default:
        "Vatika Business Centre, 1st Floor, Suite No - S 11, Tower-A, Bhutani Cyber Park, C Block, Phase 2, Industrial Area, Sector 62, Noida, Uttar Pradesh 201309",
      trim: true,
    },
    socialLinks: {
      whatsapp: { type: String, default: "" },
      facebook: { type: String, default: "" },
      instagram: { type: String, default: "" },
      twitter: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      youtube: { type: String, default: "" },
    },
    heroSlides: [
      {
        badge: { type: String, default: "" },
        title: { type: String, default: "" },
        subtitle: { type: String, default: "" },
        imageUrl: { type: String, default: "" },
        buttonText: { type: String, default: "" },
        buttonLink: { type: String, default: "" },
      },
    ],
    heroBannerHeight: {
      type: String,
      default: "720px",
    },
  },
  {
    timestamps: true,
  }
);

const SiteSetting: Model<ISiteSetting> =
  mongoose.models.SiteSetting ||
  mongoose.model<ISiteSetting>("SiteSetting", SiteSettingSchema);

export default SiteSetting;
