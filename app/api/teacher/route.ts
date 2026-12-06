import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getCurrentUser();
    if (!session || session.role !== "TEACHER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { action } = body;

    // 1. Date-Stamped Daily Roll Call
    if (action === "SAVE_ATTENDANCE") {
      const { date, records } = body as {
        date: string;
        records: { studentId: string; present: boolean; remark?: string }[];
      };

      if (!date || !Array.isArray(records) || records.length === 0) {
        return NextResponse.json(
          { error: "Valid date and student roll call records are required." },
          { status: 400 }
        );
      }

      await prisma.$transaction(
        records.map((rec) =>
          prisma.attendance.upsert({
            where: {
              studentId_date: {
                studentId: rec.studentId,
                date,
              },
            },
            update: {
              present: Boolean(rec.present),
              remark: rec.remark?.trim() || null,
            },
            create: {
              studentId: rec.studentId,
              date,
              present: Boolean(rec.present),
              remark: rec.remark?.trim() || null,
            },
          })
        )
      );

      return NextResponse.json({ success: true });
    }

    // 2. 20/20/60 Score Entry
    if (action === "SAVE_SCORES") {
      const { subject, term = "First Term 2026/2027", entries } = body as {
        subject: string;
        term?: string;
        entries: {
          studentId: string;
          ca1: number;
          ca2: number;
          exam: number;
          teacherRemark?: string;
        }[];
      };

      if (!subject || !Array.isArray(entries) || entries.length === 0) {
        return NextResponse.json(
          { error: "Subject and student scores are required." },
          { status: 400 }
        );
      }

      const clamp = (val: unknown, max: number) =>
        Math.min(max, Math.max(0, Number(val) || 0));

      await prisma.$transaction(
        entries.map((entry) => {
          const ca1 = clamp(entry.ca1, 20);
          const ca2 = clamp(entry.ca2, 20);
          const exam = clamp(entry.exam, 60);

          return prisma.score.upsert({
            where: {
              studentId_subject_term: {
                studentId: entry.studentId,
                subject: subject.trim(),
                term,
              },
            },
            update: {
              ca1,
              ca2,
              exam,
              teacherRemark: entry.teacherRemark?.trim() || null,
            },
            create: {
              studentId: entry.studentId,
              subject: subject.trim(),
              term,
              ca1,
              ca2,
              exam,
              teacherRemark: entry.teacherRemark?.trim() || null,
            },
          });
        })
      );

      return NextResponse.json({ success: true });
    }

    // 3. Post Homework
    if (action === "POST_HOMEWORK") {
      const { classArmId, subject, title, dueDate } = body;
      if (!classArmId || !subject || !title || !dueDate) {
        return NextResponse.json(
          { error: "Class, subject, assignment title, and due date are required." },
          { status: 400 }
        );
      }

      const hw = await prisma.homework.create({
        data: {
          classArmId,
          subject: String(subject).trim(),
          title: String(title).trim(),
          dueDate: String(dueDate).trim(),
        },
      });

      return NextResponse.json({ success: true, homework: hw });
    }


    // 4. Save Class Teacher's General Term Remark
    if (action === "SAVE_TERM_REMARK") {
      const { studentId, term, teacherRemark } = body;
      if (!studentId || !term) {
        return NextResponse.json(
          { error: "Student and term are required." },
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
          teacherRemark: String(teacherRemark || "").trim() || null,
        },
        create: {
          studentId,
          term: String(term).trim(),
          teacherRemark: String(teacherRemark || "").trim() || null,
        },
      });

      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ error: "Unsupported action." }, { status: 400 });
  } catch (err: unknown) {
    console.error("Teacher API error:", err);
    const message = err instanceof Error ? err.message : "Operation failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}