import redis from "@/app/redis";
import postsData from "@/app/posts.json";
import commaNumber from "comma-number";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/app/db";
import { createHash } from "crypto";

function getVisitorHash(req: NextRequest): string {
  const ip = req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "unknown";
  const ua = req.headers.get("user-agent") ?? "";
  return createHash("sha256").update(`${ip}-${ua}`).digest("hex").slice(0, 16);
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id") ?? null;

  if (id === null) {
    return NextResponse.json(
      {
        error: {
          message: 'Missing "id" query',
          code: "MISSING_ID",
        },
      },
      { status: 400 }
    );
  }

  const post = postsData.posts.find(post => post.id === id);

  if (post == null) {
    return NextResponse.json(
      {
        error: {
          message: "Unknown post",
          code: "UNKNOWN_POST",
        },
      },
      { status: 400 }
    );
  }

  if (url.searchParams.get("incr") != null) {
    // Track unique view in PostgreSQL
    const visitorHash = getVisitorHash(req);
    try {
      await prisma.uniqueView.upsert({
        where: {
          postSlug_visitorHash: { postSlug: id, visitorHash },
        },
        create: { postSlug: id, visitorHash },
        update: {},
      });
    } catch {
      // Post might not exist in DB yet — that's fine, we track views anyway
    }

    // Also increment redis if available
    if (redis) {
      await redis.hincrby("views", id, 1);
    }
  }

  // Get unique view count from PostgreSQL
  let uniqueViews = 0;
  try {
    uniqueViews = await prisma.uniqueView.count({
      where: { postSlug: id },
    });
  } catch {
    // fallback
  }

  // Fallback to redis if no unique views yet
  let views = uniqueViews;
  if (redis) {
    try {
      const redisViews = Number((await redis.hget("views", id)) ?? 0);
      views = Math.max(views, redisViews);
    } catch {
      // keep uniqueViews
    }
  }

  return NextResponse.json({
    ...post,
    views,
    viewsFormatted: commaNumber(views),
  });
}
