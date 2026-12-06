import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateGrade } from "@/lib/terms";
import StudentPortalClient from "@/components/portal/StudentPortalClient";

async function StudentPortalContent() {
  const session = await getCurrentUser();
  if (!session || session.role !== "STUDENT") {
    redirect("/portal?role=student");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    include: {
      studentProfile: {
        include: {
          classArm: {
            include: {
              teacher: true,
              homeworks: {
                orderBy: { createdAt: "desc" },
                take: 15,
              },
            },
          },
          scores: {
            orderBy: { subject: "asc" },
          },
          attendances: {
            orderBy: { date: "desc" },
            take: 30,
          },
          termReports: true,
        },
      },
    },
  });

  if (!user || !user.studentProfile) {
    redirect("/portal?role=student");
  }

  const profile = user.studentProfile;
  const payments = await prisma.paymentTransaction.findMany({
    where: { studentId: profile.id },
    orderBy: { createdAt: "desc" },
  });

  const scores = profile.scores.map((sc) => {
    const total = sc.ca1 + sc.ca2 + sc.exam;
    return {
      id: sc.id,
      subject: sc.subject,
      term: sc.term,
      ca1: sc.ca1,
      ca2: sc.ca2,
      exam: sc.exam,
      total,
      grade: calculateGrade(total),
      teacherRemark: sc.teacherRemark || "Good effort",
    };
  });

  return (
    <StudentPortalClient
      student={{
        id: profile.id,
        userId: user.id,
        name: user.name,
        admissionNo: user.admissionNo || "EGKS/2026/014",
        email: user.email || "parent@elisgloryschool.edu.ng",
        phone: user.phone || "",
        avatarUrl: user.avatarUrl,
        className: profile.classArm.name,
        level: profile.classArm.level,
        term: profile.classArm.term,
        resultsPublished: profile.classArm.resultsPublished,
        classTeacher: profile.classArm.teacher?.name || "Class Teacher",
        totalBill: profile.totalBill,
        amountPaid: profile.amountPaid,
      }}
      scores={scores}
      termReports={profile.termReports.map((tr) => ({
        id: tr.id,
        term: tr.term,
        teacherRemark: tr.teacherRemark || "",
        hmRemark: tr.hmRemark || "",
        promotedTo: tr.promotedTo || "",
      }))}
      attendances={profile.attendances.map((a) => ({
        id: a.id,
        date: a.date,
        present: a.present,
        remark: a.remark || (a.present ? "On Time" : "Absent"),
      }))}
      homeworks={profile.classArm.homeworks.map((hw) => ({
        id: hw.id,
        subject: hw.subject,
        title: hw.title,
        dueDate: hw.dueDate,
      }))}
      payments={payments.map((p) => ({
        id: p.id,
        reference: p.reference,
        amountNaira: p.amountNaira,
        status: p.status,
        date: p.createdAt.toLocaleDateString("en-GB"),
      }))}
    />
  );
}

export default function StudentPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDF8EE] flex items-center justify-center text-xs font-bold text-[#471E1B]">
          Loading Student &amp; Parent Portal...
        </div>
      }
    >
      <StudentPortalContent />
    </Suspense>
  );
}