import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      childName,
      dateOfBirth,
      gender,
      applyingClass,
      previousSchool,
      parentName,
      parentPhone,
      parentEmail,
      address,
      passportUrl,
    } = body;

    if (!childName || !dateOfBirth || !gender || !applyingClass || !parentName || !parentPhone || !address) {
      return NextResponse.json(
        { error: "Please complete all required child and parent fields." },
        { status: 400 }
      );
    }

    const application = await prisma.admissionApplication.create({
      data: {
        childName: String(childName).trim(),
        dateOfBirth: String(dateOfBirth).trim(),
        gender: String(gender).trim(),
        applyingClass: String(applyingClass).trim(),
        previousSchool: previousSchool ? String(previousSchool).trim() : null,
        parentName: String(parentName).trim(),
        parentPhone: String(parentPhone).trim(),
        parentEmail: parentEmail ? String(parentEmail).trim().toLowerCase() : null,
        address: String(address).trim(),
        passportUrl: passportUrl ? String(passportUrl) : null,
      },
    });

    return NextResponse.json({
      success: true,
      applicationId: application.id,
    });
  } catch (err: unknown) {
    console.error("Admission form error:", err);
    return NextResponse.json(
      { error: "Unable to submit admission form right now." },
      { status: 500 }
    );
  }
}