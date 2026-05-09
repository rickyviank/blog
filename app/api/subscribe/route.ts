import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/app/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email } = body;

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    if (!name || typeof name !== "string") {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    const subscriber = await prisma.subscriber.upsert({
      where: { email: email.toLowerCase().trim() },
      create: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
      },
      update: {
        name: name.trim(),
      },
    });

    return NextResponse.json({ success: true, subscriber });
  } catch (error) {
    console.error("Subscribe error:", error);
    return NextResponse.json(
      { error: "Failed to subscribe" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const count = await prisma.subscriber.count();
    return NextResponse.json({ count });
  } catch {
    return NextResponse.json({ count: 0 });
  }
}
