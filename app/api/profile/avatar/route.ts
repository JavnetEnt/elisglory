import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { avatarUrl } = await req.json();
    const cleanUrl = String(avatarUrl || "").trim();

    if (!cleanUrl || !cleanUrl.startsWith("data:image/")) {
      return NextResponse.json(
        { error: "Please upload a valid image file." },
        { status: 400 }
      );
    }

    // Prevent oversized payloads (240x240 JPEG is typically ~25-45 KB)
    if (cleanUrl.length > 350_000) {
      return NextResponse.json(
        { error: "Image is too large after compression. Try a smaller photo." },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: session.id },
      data: { avatarUrl: cleanUrl },
      select: { id: true, avatarUrl: true },
    });

    return NextResponse.json({
      success: true,
      avatarUrl: updated.avatarUrl,
    });
  } catch (err) {
    console.error("Avatar update error:", err);
    return NextResponse.json(
      { error: "Unable to update passport photo right now." },
      { status: 500 }
    );
  }
}