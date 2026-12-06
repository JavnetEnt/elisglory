export interface SubjectScore {
  subject: string;
  ca1: number; // max 20
  ca2: number; // max 20
  exam: number; // max 60
  teacherRemark: string;
}

export interface ComputedSubjectScore extends SubjectScore {
  total: number;
  grade: "A" | "B" | "C" | "D" | "E" | "F";
  remark: string;
}

export function calculateGrade(total: number): {
  grade: "A" | "B" | "C" | "D" | "E" | "F";
  remark: string;
} {
  if (total >= 75) return { grade: "A", remark: "Distinction" };
  if (total >= 65) return { grade: "B", remark: "Very Good" };
  if (total >= 50) return { grade: "C", remark: "Credit" };
  if (total >= 45) return { grade: "D", remark: "Pass" };
  if (total >= 40) return { grade: "E", remark: "Fair" };
  return { grade: "F", remark: "Needs Improvement" };
}

export function computeSubjectResult(item: SubjectScore): ComputedSubjectScore {
  const safeCa1 = Math.min(20, Math.max(0, Number(item.ca1) || 0));
  const safeCa2 = Math.min(20, Math.max(0, Number(item.ca2) || 0));
  const safeExam = Math.min(60, Math.max(0, Number(item.exam) || 0));
  const total = safeCa1 + safeCa2 + safeExam;
  const { grade, remark } = calculateGrade(total);

  return {
    ...item,
    ca1: safeCa1,
    ca2: safeCa2,
    exam: safeExam,
    total,
    grade,
    remark,
  };
}