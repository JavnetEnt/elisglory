import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const reference = req.nextUrl.searchParams.get("reference");
  if (!reference) {
    return NextResponse.redirect(new URL("/portal/student?payment=missing_ref", req.url));
  }

  if (!process.env.PAYSTACK_SECRET_KEY) {
    return NextResponse.redirect(new URL("/portal/student?payment=not_configured", req.url));
  }

  try {
    const verifyRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      }
    );

    const verifyData = await verifyRes.json();

    if (verifyData.status && verifyData.data?.status === "success") {
      const amountPaidNaira = Math.round(Number(verifyData.data.amount) / 100);
      const studentProfileId = String(verifyData.data.metadata?.studentProfileId || "");

      const alreadyProcessed = await prisma.paymentTransaction.findUnique({
        where: { reference },
      });

      if (!alreadyProcessed && studentProfileId && amountPaidNaira > 0) {
        await prisma.$transaction([
          prisma.paymentTransaction.create({
            data: {
              reference,
              studentId: studentProfileId,
              amountNaira: amountPaidNaira,
            },
          }),
          prisma.student.update({
            where: { id: studentProfileId },
            data: {
              amountPaid: { increment: amountPaidNaira },
            },
          }),
        ]);
      }

      return NextResponse.redirect(
        new URL(`/portal/student?payment=success&amount=${amountPaidNaira}`, req.url)
      );
    }

    return NextResponse.redirect(new URL("/portal/student?payment=failed", req.url));
  } catch (err) {
    console.error("Paystack verify error:", err);
    return NextResponse.redirect(new URL("/portal/student?payment=error", req.url));
  }
}