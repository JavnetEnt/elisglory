import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import TeacherPortalClient from "@/components/portal/TeacherPortalClient";

async function TeacherPortalContent() {
  await connection();

  const session = await getCurrentUser();
  if (!session || session.role !== "TEACHER") {
    redirect("/portal?role=teacher");
  }

  const teacherUser = await prisma.user.findUnique({
    where: { id: session.id },
  });

  if (!teacherUser) {
    redirect("/portal?role=teacher");
  }

  const todayDate = new Date().toISOString().slice(0, 10);

  const assignedClasses = await prisma.classArm.findMany({
    where: { teacherId: teacherUser.id },
    include: {
      students: {
        include: {
          user: true,
          scores: {
            orderBy: { subject: "asc" },
          },
          attendances: {
            where: { date: todayDate },
          },
        },
        orderBy: { user: { name: "asc" } },
      },
      homeworks: {
        orderBy: { createdAt: "desc" },
        take: 15,
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <TeacherPortalClient
      teacher={{
        id: teacherUser.id,
        name: teacherUser.name,
        email: teacherUser.email || "teacher@elisgloryschool.edu.ng",
        staffId: teacherUser.staffId || "EGKS-STF-01",
        staffTitle: teacherUser.staffTitle || "Class Teacher",
        avatarUrl: teacherUser.avatarUrl,
      }}
      todayDate={todayDate}
      classes={assignedClasses.map((cls) => ({
        id: cls.id,
        name: cls.name,
        level: cls.level,
        term: cls.term,
        resultsPublished: cls.resultsPublished,
    students: cls.students.map((st) => {
          const todayRec = st.attendances[0];
          const avgScore =
            st.scores.length > 0
              ? Math.round(
                  st.scores.reduce(
                    (sum, sc) => sum + sc.ca1 + sc.ca2 + sc.exam,
                    0
                  ) / st.scores.length
                )
              : 0;

          return {
            id: st.id,
            userId: st.user.id,
            name: st.user.name,
            admissionNo: st.user.admissionNo || "EGKS/2026/001",
            className: cls.name,
            joinedDate: st.user.createdAt.toLocaleDateString("en-GB"),
            averageScore: avgScore,
            avatarUrl: st.user.avatarUrl,
            todayPresent: todayRec ? todayRec.present : true,
            todayRemark: todayRec?.remark || "",
            scores: st.scores.map((sc) => ({
              id: sc.id,
              subject: sc.subject,
              term: sc.term,
              ca1: sc.ca1,
              ca2: sc.ca2,
              exam: sc.exam,
              teacherRemark: sc.teacherRemark || "Good effort",
            })),
          };
        }),
        homeworks: cls.homeworks.map((hw) => ({
          id: hw.id,
          classArmId: cls.id,
          subject: hw.subject,
          title: hw.title,
          dueDate: hw.dueDate,
        })),
      }))}
    />
  );
}

export default function TeacherPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDF8EE] flex items-center justify-center text-xs font-bold text-[#471E1B]">
          Loading Teacher Classroom Console...
        </div>
      }
    >
      <TeacherPortalContent />
    </Suspense>
  );
}