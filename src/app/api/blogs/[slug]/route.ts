import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import dbConnect from "@/lib/dbConnect";
import BlogPost from "@/models/BlogPost";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    const { slug } = await params;

    const blog = await BlogPost.findOne({ slug });
    if (!blog) {
      return NextResponse.json(
        { error: "Blog article not found" },
        { status: 404 }
      );
    }

    // Increment view count asynchronously
    await BlogPost.updateOne({ _id: blog._id }, { $inc: { views: 1 } });

    // Fetch up to 3 related articles
    const relatedBlogs = await BlogPost.find({
      slug: { $ne: slug },
    })
      .sort({ publishedAt: -1 })
      .limit(3);

    return NextResponse.json({
      success: true,
      blog,
      relatedBlogs,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch blog article",
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    const { slug } = await params;
    const body = await request.json();

    const updated = await BlogPost.findOneAndUpdate({ slug }, body, {
      new: true,
    });
    if (!updated) {
      return NextResponse.json(
        { error: "Blog article not found" },
        { status: 404 }
      );
    }

    try {
      revalidateTag("blogs", "max");
      revalidatePath("/blog");
      revalidatePath(`/blog/${slug}`);
      if (updated.slug && updated.slug !== slug) {
        revalidatePath(`/blog/${updated.slug}`);
      }
      revalidatePath("/sitemap.xml");
    } catch {
      // Ignore revalidation errors
    }

    return NextResponse.json({
      success: true,
      message: "Blog article updated successfully",
      blog: updated,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to update blog article",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    const { slug } = await params;

    const deleted = await BlogPost.findOneAndDelete({ slug });
    if (!deleted) {
      return NextResponse.json(
        { error: "Blog article not found" },
        { status: 404 }
      );
    }

    try {
      revalidateTag("blogs", "max");
      revalidatePath("/blog");
      revalidatePath(`/blog/${slug}`);
      revalidatePath("/sitemap.xml");
    } catch {
      // Ignore revalidation errors
    }

    return NextResponse.json({
      success: true,
      message: "Blog article deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to delete blog article",
      },
      { status: 500 }
    );
  }
}
