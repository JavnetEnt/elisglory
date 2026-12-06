import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getCurrentUser();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { action } = body;

    // 1. REVIEW ONLINE ADMISSION (APPROVE OR DECLINE + PASSPORT TRANSFER)
    if (action === "REVIEW_ADMISSION") {
      const { applicationId, status } = body;
      if (!applicationId || !["APPROVED", "DECLINED"].includes(status)) {
        return NextResponse.json(
          { error: "Invalid admission review payload." },
          { status: 400 }
        );
      }

      const app = await prisma.admissionApplication.findUnique({
        where: { id: applicationId },
      });
      if (!app) {
        return NextResponse.json(
          { error: "Admission application not found." },
          { status: 404 }
        );
      }

      if (status === "DECLINED") {
        await prisma.admissionApplication.update({
          where: { id: applicationId },
          data: { status: "DECLINED" },
        });
        return NextResponse.json({ success: true, status: "DECLINED" });
      }

      // Generate next sequential Admission Number: EGKS/2026/XXX
      const studentCount = await prisma.student.count();
      const nextNum = String(studentCount + 15).padStart(3, "0");
      const admissionNo = `EGKS/2026/${nextNum}`;

      // Match or create target ClassArm
      let classArm = await prisma.classArm.findFirst({
        where: {
          name: { equals: app.applyingClass, mode: "insensitive" },
        },
      });

      if (!classArm) {
        const lower = app.applyingClass.toLowerCase();
        const level = lower.includes("creche")
          ? "Creche"
          : lower.includes("nursery") || lower.includes("kg")
          ? "Nursery"
          : "Primary";

        classArm = await prisma.classArm.create({
          data: {
            name: app.applyingClass,
            level,
            term: "First Term 2026/2027",
          },
        });
      }

      // Avoid email collision if parent already has an account
      let userEmail: string | null = app.parentEmail?.trim() || null;
      if (userEmail) {
        const existingUser = await prisma.user.findUnique({
          where: { email: userEmail },
        });
        if (existingUser) {
          userEmail = null;
        }
      }

      const passwordHash = await bcrypt.hash("password123", 10);

      // Create User + Student record, copying passportUrl onto User.avatarUrl
      await prisma.user.create({
        data: {
          name: app.childName,
          email: userEmail,
          phone: app.parentPhone,
          role: "STUDENT",
          admissionNo,
          avatarUrl: app.passportUrl || null,
          passwordHash,
          studentProfile: {
            create: {
              classArmId: classArm.id,
              totalBill: 75000,
              amountPaid: 0,
            },
          },
        },
      });

      await prisma.admissionApplication.update({
        where: { id: applicationId },
        data: {
          status: "APPROVED",
          generatedAdmNo: admissionNo,
        },
      });

      return NextResponse.json({
        success: true,
        status: "APPROVED",
        admissionNo,
      });
    }

    // 2. DIRECT PUPIL ENROLLMENT
    if (action === "ENROLL_STUDENT") {
      const { name, classArmId, totalBill } = body;
      if (!name || !classArmId) {
        return NextResponse.json(
          { error: "Pupil name and class arm are required." },
          { status: 400 }
        );
      }

      const studentCount = await prisma.student.count();
      const admissionNo = `EGKS/2026/${String(studentCount + 15).padStart(
        3,
        "0"
      )}`;
      const passwordHash = await bcrypt.hash("password123", 10);

      await prisma.user.create({
        data: {
          name: String(name).trim(),
          role: "STUDENT",
          admissionNo,
          passwordHash,
          studentProfile: {
            create: {
              classArmId,
              totalBill: Number(totalBill) || 75000,
              amountPaid: 0,
            },
          },
        },
      });

      return NextResponse.json({ success: true, admissionNo });
    }

    // 3. REGISTER STAFF MEMBER
    if (action === "REGISTER_STAFF") {
      const { name, email, phone, staffTitle, portalRole, classArmId } = body;
      if (!name || !email) {
        return NextResponse.json(
          { error: "Staff name and email are required." },
          { status: 400 }
        );
      }

      const cleanEmail = String(email).trim().toLowerCase();
      const existing = await prisma.user.findUnique({
        where: { email: cleanEmail },
      });
      if (existing) {
        return NextResponse.json(
          { error: "A user with this email already exists." },
          { status: 409 }
        );
      }

      const staffCount = await prisma.user.count({
        where: { role: { in: ["TEACHER", "ADMIN"] } },
      });
      const role = portalRole === "ADMIN" ? "ADMIN" : "TEACHER";
      const prefix = role === "ADMIN" ? "EGKS-ADM" : "EGKS-STF";
      const staffId = `${prefix}-${String(staffCount + 1).padStart(2, "0")}`;
      const passwordHash = await bcrypt.hash("password123", 10);

      const created = await prisma.user.create({
        data: {
          name: String(name).trim(),
          email: cleanEmail,
          phone: phone ? String(phone).trim() : null,
          role,
          staffId,
          staffTitle:
            staffTitle || (role === "ADMIN" ? "Headmaster (HM)" : "Class Teacher"),
          passwordHash,
        },
      });

      if (classArmId) {
        await prisma.classArm.update({
          where: { id: classArmId },
          data: { teacherId: created.id },
        });
      }

      return NextResponse.json({ success: true, staffId });
    }

    // 4. CREATE CLASS ARM
    if (action === "CREATE_CLASS") {
      const { name, level, teacherId } = body;
      if (!name || !level) {
        return NextResponse.json(
          { error: "Class name and level are required." },
          { status: 400 }
        );
      }

      await prisma.classArm.create({
        data: {
          name: String(name).trim(),
          level: String(level).trim(),
          term: "First Term 2026/2027",
          teacherId: teacherId || null,
        },
      });

      return NextResponse.json({ success: true });
    }

    // 5. TOGGLE BROADSHEET RESULT PUBLISHING
    if (action === "TOGGLE_PUBLISH") {
      const { classArmId, resultsPublished } = body;
      if (!classArmId) {
        return NextResponse.json(
          { error: "Class arm ID is required." },
          { status: 400 }
        );
      }

      await prisma.classArm.update({
        where: { id: classArmId },
        data: { resultsPublished: Boolean(resultsPublished) },
      });

      return NextResponse.json({ success: true });
    }

    // 6. RECORD CASH / POS FEE PAYMENT
    if (action === "RECORD_PAYMENT") {
      const { studentId, amount } = body;
      const amountNum = Number(amount);
      if (!studentId || !amountNum || amountNum <= 0) {
        return NextResponse.json(
          { error: "Valid pupil and payment amount are required." },
          { status: 400 }
        );
      }

      await prisma.$transaction([
        prisma.student.update({
          where: { id: studentId },
          data: { amountPaid: { increment: amountNum } },
        }),
        prisma.paymentTransaction.create({
          data: {
            studentId,
            reference: `BURSAR-${Date.now()}`,
            amountNaira: amountNum,
            status: "SUCCESS",
          },
        }),
      ]);

      return NextResponse.json({ success: true });
    }

    // 7. PUBLISH PTA MEETING MINUTES
    if (action === "ADD_PTA") {
      const { title, meetingDate, summary, resolutionsText } = body;
      if (!title || !meetingDate || !summary) {
        return NextResponse.json(
          { error: "Title, meeting date, and summary are required." },
          { status: 400 }
        );
      }

      const resolutions = String(resolutionsText || "")
        .split("\n")
        .map((r) => r.trim())
        .filter(Boolean);

      await prisma.ptaMinute.create({
        data: {
          title: String(title).trim(),
          meetingDate: String(meetingDate).trim(),
          summary: String(summary).trim(),
          resolutions,
        },
      });

      return NextResponse.json({ success: true });
    }

    // 8. SAVE HEADMASTER'S TERMLY REMARK & PROMOTION STATUS ON PUPIL REPORT CARD
    if (action === "SAVE_HM_REPORT") {
      const { studentId, term, hmRemark, promotedTo } = body;
      if (!studentId || !term) {
        return NextResponse.json(
          { error: "Student ID and term are required." },
          { status: 400 }
        );
      }

      await prisma.termReport.upsert({
        where: {
          studentId_term: {
            studentId,
            term: String(term).trim(),
          },
        },
        update: {
          hmRemark: String(hmRemark || "").trim() || null,
          promotedTo: String(promotedTo || "").trim() || null,
        },
        create: {
          studentId,
          term: String(term).trim(),
          hmRemark: String(hmRemark || "").trim() || null,
          promotedTo: String(promotedTo || "").trim() || null,
        },
      });

      return NextResponse.json({ success: true });
    }

    // 9. SWITCH ACTIVE TERM FOR A CLASS ARM (OR ALL CLASSES)
    if (action === "SET_CLASS_TERM") {
      const { classArmId, term } = body;
      if (!term) {
        return NextResponse.json(
          { error: "Target term is required." },
          { status: 400 }
        );
      }

      if (classArmId === "ALL") {
        await prisma.classArm.updateMany({
          data: { term: String(term).trim() },
        });
      } else {
        await prisma.classArm.update({
          where: { id: classArmId },
          data: { term: String(term).trim() },
        });
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err) {
    console.error("Admin API error:", err);
    return NextResponse.json(
      { error: "Server error processing admin request." },
      { status: 500 }
    );
  }
}