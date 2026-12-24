import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/dbConnect";
import BlogPost from "@/models/BlogPost";
import BlogComment from "@/models/BlogComment";
import {
  checkRateLimit,
  getClientIp,
  getStaffSession,
  requireStaff,
} from "@/lib/guards/authGuard";

/**
 * GET /api/blogs/comments?slug=...
 * Publicly lists approved comments for an article without exposing private emails.
 */
export async function GET(req: NextRequest) {
  try {
    const slug = (new URL(req.url).searchParams.get("slug") || "")
      .trim()
      .toLowerCase();

    if (!slug) {
      return NextResponse.json(
        { success: false, error: "Blog slug is required" },
        { status: 400 }
      );
    }

    await dbConnect();

    const [comments, staffSession] = await Promise.all([
      BlogComment.find({ blogSlug: slug, isApproved: true })
        .select("_id blogSlug authorName message createdAt")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      getStaffSession(req),
    ]);

    const canModerate = Boolean(
      staffSession &&
        (staffSession.isSuperAdmin ||
          staffSession.permissions.includes("cms_blogs"))
    );

    return NextResponse.json({
      success: true,
      comments: comments.map((c) => ({
        _id: String(c._id),
        blogSlug: c.blogSlug,
        authorName: c.authorName,
        message: c.message,
        createdAt: c.createdAt,
      })),
      canModerate,
    });
  } catch (err: unknown) {
    console.error("Blog comments GET error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load comments" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/blogs/comments
 * Allows readers to post a comment on a published blog post (rate-limited & sanitized).
 */
export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`blog-comment:${ip}`, 5, 10 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many comments posted. Please try again in ${limit.retryAfterSec}s.`,
        },
        { status: 429 }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;

    // Silent honeypot drop if filled by bots
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ success: true, ignored: true }, { status: 201 });
    }

    const blogSlug = String(body.blogSlug || "")
      .trim()
      .toLowerCase();
    const authorName = String(body.authorName || "")
      .replace(/\s+/g, " ")
      .trim();
    const authorEmail = String(body.authorEmail || "")
      .trim()
      .toLowerCase();
    const message = String(body.message || "").trim();

    if (!blogSlug) {
      return NextResponse.json(
        { success: false, error: "Blog article reference is missing." },
        { status: 400 }
      );
    }

    if (authorName.length < 2 || authorName.length > 80) {
      return NextResponse.json(
        { success: false, error: "Please enter your name (2–80 characters)." },
        { status: 400 }
      );
    }

    if (authorEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorEmail)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (message.length < 5 || message.length > 1500) {
      return NextResponse.json(
        {
          success: false,
          error: "Comment must be between 5 and 1500 characters.",
        },
        { status: 400 }
      );
    }

    await dbConnect();

    const post = await BlogPost.findOne({
      slug: blogSlug,
      status: { $ne: "draft" },
      isPublished: { $ne: false },
    })
      .select("slug title")
      .lean();

    if (!post) {
      return NextResponse.json(
        { success: false, error: "Published article not found." },
        { status: 404 }
      );
    }

    const created = await BlogComment.create({
      blogSlug: post.slug,
      blogTitle: post.title || "",
      authorName,
      authorEmail,
      message,
      isApproved: true,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Your comment has been posted!",
        comment: {
          _id: String(created._id),
          blogSlug: created.blogSlug,
          authorName: created.authorName,
          message: created.message,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error("Blog comments POST error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to post comment" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/blogs/comments?id=...
 * Moderates/deletes a comment (requires Super Admin or cms_blogs permission).
 */
export async function DELETE(req: NextRequest) {
  const auth = await requireStaff(req);
  if (auth.error) return auth.error;

  if (
    !auth.session.isSuperAdmin &&
    !auth.session.permissions.includes("cms_blogs")
  ) {
    return NextResponse.json(
      { success: false, error: "Forbidden: Blog moderation permission required." },
      { status: 403 }
    );
  }

  try {
    const id = (new URL(req.url).searchParams.get("id") || "").trim();
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid comment ID" },
        { status: 400 }
      );
    }

    await dbConnect();
    const deleted = await BlogComment.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Comment not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Comment removed",
    });
  } catch (err: unknown) {
    console.error("Blog comments DELETE error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to delete comment" },
      { status: 500 }
    );
  }
}
