import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await getCurrentUser();
    if (!session || session.role !== "STUDENT") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { amountNaira, email } = await req.json();
    const numericAmount = Number(amountNaira);

    if (!numericAmount || numericAmount < 500) {
      return NextResponse.json(
        { error: "Minimum online payment is ₦500." },
        { status: 400 }
      );
    }

    const studentUser = await prisma.user.findUnique({
      where: { id: session.id },
      include: { studentProfile: true },
    });

    if (!studentUser?.studentProfile) {
      return NextResponse.json({ error: "Student profile not found." }, { status: 404 });
    }

    const reference = `EGKS-${studentUser.studentProfile.id.slice(-6)}-${Date.now()}`;
    const payerEmail =
      String(email || "").trim() ||
      studentUser.email ||
      `${studentUser.admissionNo?.replace(/\//g, "").toLowerCase()}@elisgloryschool.edu.ng`;

    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: payerEmail,
        amount: Math.round(numericAmount * 100), // Paystack expects kobo
        reference,
        callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/paystack/verify`,
        metadata: {
          studentProfileId: studentUser.studentProfile.id,
          studentName: studentUser.name,
          admissionNo: studentUser.admissionNo,
        },
      }),
    });

    const data = await response.json();
    if (!data.status) {
      return NextResponse.json(
        { error: data.message || "Paystack initialization failed." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      authorizationUrl: data.data.authorization_url,
    });
  } catch (err) {
    console.error("Paystack init error:", err);
    return NextResponse.json(
      { error: "Unable to start payment session." },
      { status: 500 }
    );
  }
}