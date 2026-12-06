import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {

    const hashedPassword = await bcrypt.hash("password123", 10);
  // 1. Create Admin & Teacher
  await prisma.user.upsert({
    where: { email: "admin@elisgloryschool.edu.ng" },
    update: {},
    create: {
      role: UserRole.ADMIN,
      name: "Office of the Proprietress",
      email: "admin@elisgloryschool.edu.ng",
      passwordHash: "password123", // Will hash with bcrypt in Step 2 (Auth)
    },
  });

  const teacher = await prisma.user.upsert({
    where: { email: "t.adebayo@elisgloryschool.edu.ng" },
    update: {},
    create: {
      role: UserRole.TEACHER,
      name: "Mrs. Funmilayo Adebayo",
      email: "t.adebayo@elisgloryschool.edu.ng",
      staffId: "EGKS-TCH-04",
      passwordHash: "password123",
    },
  });

  // 2. Create Class Arm
  const primary4 = await prisma.classArm.upsert({
    where: { name: "Primary 4 Gold" },
    update: {},
    create: {
      name: "Primary 4 Gold",
      level: "Primary 4",
      teacherId: teacher.id,
      resultsPublished: true,
    },
  });

  // 3. Create Sample Student (Chisom Okafor)
  const studentUser = await prisma.user.upsert({
    where: { admissionNo: "EGKS/2026/014" },
    update: {},
    create: {
      role: UserRole.STUDENT,
      name: "Chisom Okafor",
      admissionNo: "EGKS/2026/014",
      passwordHash: "password123",
    },
  });

  const student = await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      classArmId: primary4.id,
      totalBill: 75000,
      amountPaid: 45000,
    },
  });

  // 4. Seed 20/20/60 Scores
  await prisma.score.upsert({
    where: {
      studentId_subject_term: {
        studentId: student.id,
        subject: "Mathematics",
        term: "First Term 2026/2027",
      },
    },
    update: {},
    create: {
      studentId: student.id,
      subject: "Mathematics",
      ca1: 18,
      ca2: 19,
      exam: 54,
      teacherRemark: "Excellent quantitative reasoning",
    },
  });

  // 5. Seed Initial PTA Meeting Minutes
  await prisma.ptaMinute.create({
    data: {
      title: "First Term General PTA Meeting Minutes & Resolutions",
      summary:
        "Key deliberations on mid-term 20/20/60 assessment readiness, digital fee receipts, and school bus route upgrades.",
      resolutions: [
        "Adopted digital fee receipts for all classes.",
        "Approved Friday coding & phonics clinic for Primary 1–6.",
      ],
      meetingDate: "Nov 18, 2026",
    },
  });

  console.log("Eli's Glory Kiddies School database seeded successfully!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());