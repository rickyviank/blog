import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/app/db";

export async function GET() {
  try {
    const posts = await prisma.post.findMany({
      orderBy: { createdAt: "desc" },
    });

    const viewCounts = await prisma.uniqueView.groupBy({
      by: ["postSlug"],
      _count: { visitorHash: true },
    });
    const viewMap: Record<string, number> = {};
    for (const v of viewCounts) {
      viewMap[v.postSlug] = v._count.visitorHash;
    }

    const postsWithViews = posts.map(p => ({
      ...p,
      _count: { views: viewMap[p.slug] ?? 0 },
    }));
    return NextResponse.json({ posts: postsWithViews });
  } catch (error) {
    console.error("Fetch posts error:", error);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slug, title, content, type, published } = body;

    if (!slug || !title || !content) {
      return NextResponse.json(
        { error: "slug, title, and content are required" },
        { status: 400 }
      );
    }

    const post = await prisma.post.upsert({
      where: { slug },
      create: {
        slug,
        title,
        content,
        type: type === "THOUGHTS" ? "THOUGHTS" : "TECH",
        published: published ?? false,
      },
      update: {
        title,
        content,
        type: type === "THOUGHTS" ? "THOUGHTS" : "TECH",
        published: published ?? false,
      },
    });

    return NextResponse.json({ success: true, post });
  } catch (error) {
    console.error("Create/update post error:", error);
    return NextResponse.json(
      { error: "Failed to create/update post" },
      { status: 500 }
    );
  }
}
