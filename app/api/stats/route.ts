import { NextResponse } from "next/server";
import { prisma } from "@/app/db";

export async function GET() {
  try {
    const [subscriberCount, totalViews, postCount] = await Promise.all([
      prisma.subscriber.count(),
      prisma.uniqueView.count(),
      prisma.post.count(),
    ]);

    return NextResponse.json({
      subscriberCount,
      totalViews,
      postCount,
    });
  } catch {
    return NextResponse.json({
      subscriberCount: 0,
      totalViews: 0,
      postCount: 0,
    });
  }
}
