import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminPortalClient from "@/components/portal/AdminPortalClient";

async function AdminPortalContent() {
  const session = await getCurrentUser();
  if (!session || session.role !== "ADMIN") {
    redirect("/portal?role=admin");
  }

  const adminUser = await prisma.user.findUnique({
    where: { id: session.id },
  });

  if (!adminUser) {
    redirect("/portal?role=admin");
  }

  const [applications, studentUsers, staffUsers, classArms, payments] =
    await Promise.all([
      prisma.admissionApplication.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.student.findMany({
        include: {
          user: true,
          classArm: {
            include: { teacher: true },
          },
          scores: {
            orderBy: { subject: "asc" },
          },
          termReports: true,
        },
        orderBy: { user: { name: "asc" } },
      }),
      prisma.user.findMany({
        where: { role: { in: ["TEACHER", "ADMIN"] } },
        include: { teacherClasses: true },
        orderBy: { name: "asc" },
      }),
      prisma.classArm.findMany({
        include: {
          teacher: true,
          _count: { select: { students: true } },
        },
        orderBy: { name: "asc" },
      }),
      prisma.paymentTransaction.findMany({
        orderBy: { createdAt: "desc" },
      }),
    ]);

  const studentLookup = new Map(
    studentUsers.map((st) => [
      st.id,
      {
        name: st.user.name,
        admissionNo: st.user.admissionNo || "EGKS/2026/001",
      },
    ])
  );

  return (
    <AdminPortalClient
      admin={{
        id: adminUser.id,
        name: adminUser.name,
        email: adminUser.email || "admin@elisgloryschool.edu.ng",
        staffId: adminUser.staffId || "EGKS-ADM-01",
        staffTitle: adminUser.staffTitle || "Headmaster (HM)",
        avatarUrl: adminUser.avatarUrl,
      }}
      applications={applications.map((a) => ({
        id: a.id,
        childName: a.childName,
        dateOfBirth: a.dateOfBirth,
        gender: a.gender,
        applyingClass: a.applyingClass,
        previousSchool: a.previousSchool || "First Time Schooler",
        parentName: a.parentName,
        parentPhone: a.parentPhone,
        parentEmail: a.parentEmail || "",
        passportUrl: a.passportUrl,
        status: a.status,
        generatedAdmNo: a.generatedAdmNo,
        createdAt: a.createdAt.toLocaleDateString("en-GB"),
      }))}
      students={studentUsers.map((st) => {
        const avgScore =
          st.scores.length > 0
            ? Math.round(
                st.scores.reduce((sum, sc) => sum + sc.ca1 + sc.ca2 + sc.exam, 0) /
                  st.scores.length
              )
            : 0;

        return {
          id: st.id,
          userId: st.user.id,
          name: st.user.name,
          admissionNo: st.user.admissionNo || "EGKS/2026/001",
          avatarUrl: st.user.avatarUrl,
          className: st.classArm.name,
          level: st.classArm.level,
          activeTerm: st.classArm.term,
          classTeacher: st.classArm.teacher?.name || "Class Teacher",
          totalBill: st.totalBill,
          amountPaid: st.amountPaid,
          balance: Math.max(0, st.totalBill - st.amountPaid),
          subjectsCount: st.scores.length,
          averageScore: avgScore,
          scores: st.scores.map((sc) => ({
            id: sc.id,
            subject: sc.subject,
            term: sc.term,
            ca1: sc.ca1,
            ca2: sc.ca2,
            exam: sc.exam,
            teacherRemark: sc.teacherRemark || "Good effort",
          })),
          termReports: st.termReports.map((tr) => ({
            id: tr.id,
            term: tr.term,
            teacherRemark: tr.teacherRemark || "",
            hmRemark: tr.hmRemark || "",
            promotedTo: tr.promotedTo || "",
          })),
        };
      })}
      staff={staffUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email || "",
        staffId: u.staffId || "EGKS-STF",
        staffTitle: u.staffTitle || u.role,
        role: u.role,
        avatarUrl: u.avatarUrl,
        assignedClasses: u.teacherClasses.map((c) => c.name),
      }))}
      classes={classArms.map((c) => ({
        id: c.id,
        name: c.name,
        level: c.level,
        term: c.term,
        resultsPublished: c.resultsPublished,
        teacherName: c.teacher?.name || "Unassigned",
        studentCount: c._count.students,
      }))}
      payments={payments.map((p) => {
        const info = studentLookup.get(p.studentId);
        return {
          id: p.id,
          reference: p.reference,
          studentName: info?.name || "Pupil Account",
          admissionNo: info?.admissionNo || "EGKS/2026",
          amountNaira: p.amountNaira,
          status: p.status,
          date: p.createdAt.toLocaleDateString("en-GB"),
        };
      })}
    />
  );
}

export default function AdminPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDF8EE] flex items-center justify-center text-xs font-bold text-[#471E1B]">
          Loading Headmaster &amp; Bursar Console...
        </div>
      }
    >
      <AdminPortalContent />
    </Suspense>
  );
}