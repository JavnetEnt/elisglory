"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  CalendarCheck2,
  BookOpen,
  CreditCard,
  IdCard,
  Printer,
  CheckCircle2,
  Clock,
  Lock,
  ShieldCheck,
} from "lucide-react";
import PortalShell, {
  SidebarNavItem,
  QuickActionCard,
} from "@/components/portal/PortalShell";
import { ACADEMIC_TERMS, calculateGrade } from "@/lib/terms";
import PaymentReceiptModal, { type ReceiptData } from "@/components/portal/PaymentReceiptModal";


interface ScoreRow {
  id: string;
  subject: string;
  term: string;
  ca1: number;
  ca2: number;
  exam: number;
  total: number;
  grade: string;
  teacherRemark: string;
}

interface TermReportRow {
  id: string;
  term: string;
  teacherRemark: string;
  hmRemark: string;
  promotedTo: string;
}

interface AttendanceRow {
  id: string;
  date: string;
  present: boolean;
  remark: string;
}

interface HomeworkRow {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
}

interface PaymentRow {
  id: string;
  reference: string;
  amountNaira: number;
  status: string;
  date: string;
}

interface StudentPortalClientProps {
  student: {
    id: string;
    userId: string;
    name: string;
    admissionNo: string;
    email: string;
    phone: string;
    avatarUrl?: string | null;
    className: string;
    level: string;
    term: string;
    resultsPublished: boolean;
    classTeacher: string;
    totalBill: number;
    amountPaid: number;
  };
  scores: ScoreRow[];
  termReports?: TermReportRow[];
  attendances: AttendanceRow[];
  homeworks: HomeworkRow[];
  payments: PaymentRow[];
}

type StudentView =
  | "dashboard"
  | "report-card"
  | "attendance"
  | "homework"
  | "fees"
  | "id-card";

export default function StudentPortalClient({
  student,
  scores,
  termReports = [],
  attendances,
  homeworks,
  payments,
}: StudentPortalClientProps) {
  const router = useRouter();
  const [activeView, setActiveView] = useState<StudentView>("dashboard");
  const [selectedTerm, setSelectedTerm] = useState<string>(
    student.term || ACADEMIC_TERMS[0]
  );

  // Paystack checkout state
  const [payAmount, setPayAmount] = useState<string>(() => {
    const bal = Math.max(0, student.totalBill - student.amountPaid);
    return bal > 0 ? String(bal) : "25000";
  });
  const [paying, setPaying] = useState(false);
  const [payFeedback, setPayFeedback] = useState("");
const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);
  const balance = Math.max(0, student.totalBill - student.amountPaid);

  const termScores = useMemo(
    () => scores.filter((sc) => sc.term === selectedTerm),
    [scores, selectedTerm]
  );

  const termAverage = useMemo(() => {
    if (termScores.length === 0) return 0;
    const sum = termScores.reduce((acc, sc) => acc + sc.total, 0);
    return Math.round(sum / termScores.length);
  }, [termScores]);

  const currentTermReport = useMemo(
    () => termReports.find((tr) => tr.term === selectedTerm),
    [termReports, selectedTerm]
  );

  const annualSummary = useMemo(() => {
    if (selectedTerm !== ACADEMIC_TERMS[2]) return [];
    const subjects = Array.from(new Set(scores.map((s) => s.subject)));
    return subjects.map((subject) => {
      const getScore = (t: string) => {
        const found = scores.find((s) => s.subject === subject && s.term === t);
        return found ? found.total : null;
      };
      const t1 = getScore(ACADEMIC_TERMS[0]);
      const t2 = getScore(ACADEMIC_TERMS[1]);
      const t3 = getScore(ACADEMIC_TERMS[2]);
      const valid = [t1, t2, t3].filter((v): v is number => v !== null);
      const annualAvg =
        valid.length > 0
          ? Math.round(valid.reduce((a, b) => a + b, 0) / valid.length)
          : 0;
      return { subject, t1, t2, t3, annualAvg };
    });
  }, [scores, selectedTerm]);

  const presentCount = attendances.filter((a) => a.present).length;
  const attendancePct =
    attendances.length > 0
      ? Math.round((presentCount / attendances.length) * 100)
      : 100;

  const initials = student.name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const navItems: SidebarNavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "report-card", label: "Report Card", icon: FileText },
    {
      id: "attendance",
      label: "Attendance",
      icon: CalendarCheck2,
      badge: `${attendancePct}%`,
    },
    {
      id: "homework",
      label: "Homework",
      icon: BookOpen,
      badge: homeworks.length || undefined,
    },
    { id: "fees", label: "School Fees", icon: CreditCard },
    { id: "id-card", label: "Pupil ID Card", icon: IdCard },
  ];

  const quickActions: QuickActionCard[] = [
    {
      id: "report-card",
      label: "Termly Report Card",
      description: "View 1st, 2nd & 3rd term grades",
      icon: FileText,
      onClick: () => setActiveView("report-card"),
    },
    {
      id: "fees",
      label: "Pay Tuition Online",
      description:
        balance > 0 ? `Balance: ₦${balance.toLocaleString()}` : "Fees Cleared",
      icon: CreditCard,
      onClick: () => setActiveView("fees"),
    },
    {
      id: "homework",
      label: "Class Homework",
      description: `${homeworks.length} active assignments`,
      icon: BookOpen,
      onClick: () => setActiveView("homework"),
    },
    {
      id: "id-card",
      label: "Digital ID Card",
      description: student.admissionNo,
      icon: IdCard,
      onClick: () => setActiveView("id-card"),
    },
  ];

  const breadcrumbMap: Record<StudentView, string[]> = {
    dashboard: [],
    "report-card": ["Official Termly Report Card"],
    attendance: ["Daily Roll Call & Attendance"],
    homework: ["Class Assignments & Homework"],
    fees: ["Tuition Ledger & Paystack Checkout"],
    "id-card": ["Digital Student Identity Card"],
  };

  async function handlePaystackPayment(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(payAmount);
    if (!amount || amount < 100) {
      setPayFeedback("Please enter an amount of at least ₦100.");
      return;
    }

    setPaying(true);
    setPayFeedback("");
    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          amountNaira: amount,
          email: student.email,
        }),
      });
      const data = await res.json();
      if (res.ok && data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
      } else {
        setPayFeedback(
          data.error || "Unable to initialize Paystack checkout right now."
        );
      }
    } catch {
      setPayFeedback("Network error connecting to payment service.");
    } finally {
      setPaying(false);
    }
  }

  const overviewContent = (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Assigned Class
        </p>
        <p className="text-xl font-extrabold text-[#471E1B] mt-1">
          {student.className}
        </p>
        <p className="text-xs text-[#8E413B] mt-1 font-semibold">
          {student.term}
        </p>
      </div>

      <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Term Average
        </p>
        <p className="text-2xl font-extrabold text-[#471E1B] mt-1">
          {student.resultsPublished && termAverage > 0
            ? `${termAverage}%`
            : "Pending"}
        </p>
        <p className="text-xs text-stone-500 mt-1">
          {termScores.length} Subjects Recorded
        </p>
      </div>

      <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Attendance Rate
        </p>
        <p className="text-2xl font-extrabold text-emerald-700 mt-1">
          {attendancePct}%
        </p>
        <p className="text-xs text-stone-500 mt-1">
          {presentCount} of {attendances.length} days present
        </p>
      </div>

      <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Fee Balance
        </p>
        <p className="text-2xl font-extrabold text-[#8E413B] mt-1">
          ₦{balance.toLocaleString()}
        </p>
        <p className="text-xs text-stone-500 mt-1">
          Paid: ₦{student.amountPaid.toLocaleString()}
        </p>
      </div>
    </div>
  );

  return (
    <PortalShell
      userName={student.name}
      userSubtitle={`${student.admissionNo} • ${student.className}`}
      roleLabel="Pupil / Parent"
      avatarUrl={student.avatarUrl}
      navItems={navItems}
      activeNav={activeView}
      onSelectNav={(id) => setActiveView(id as StudentView)}
      breadcrumb={breadcrumbMap[activeView]}
      quickActions={activeView === "dashboard" ? quickActions : undefined}
      overviewContent={overviewContent}
    >
      {/* 1. TERMLY REPORT CARD VIEW (1ST, 2ND & 3RD TERM) */}
      {activeView === "report-card" && (
        <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-3xl overflow-hidden shadow-2xs">
          {/* Header & Term Tabs */}
          <div className="p-6 bg-[#FDF8EE] border-b border-[#E8D7B7] flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-[#471E1B]">
                Official Terminal Report Sheet
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                {student.name} ({student.admissionNo}) • {student.className} • Teacher: {student.classTeacher}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {ACADEMIC_TERMS.map((termLabel) => {
                const count = scores.filter((s) => s.term === termLabel).length;
                const active = selectedTerm === termLabel;
                return (
                  <button
                    key={termLabel}
                    type="button"
                    onClick={() => setSelectedTerm(termLabel)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                      active
                        ? "bg-[#5C2824] text-[#FFFDF9]"
                        : "bg-[#FFFDF9] border border-[#E8D7B7] text-[#471E1B] hover:bg-[#F5EBD6]"
                    }`}
                  >
                    {termLabel.replace(" 2026/2027", "")} ({count})
                  </button>
                );
              })}

              {student.resultsPublished && (
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D99B26] text-[#471E1B] text-xs font-extrabold hover:bg-amber-400 transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
              )}
            </div>
          </div>

          {!student.resultsPublished ? (
            <div className="p-12 text-center space-y-3">
              <div className="h-12 w-12 rounded-2xl bg-[#F5EBD6] text-[#5C2824] mx-auto flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold text-[#2B1412]">
                Results Awaiting Headmaster Publication
              </h3>
              <p className="text-xs text-stone-500 max-w-md mx-auto leading-relaxed">
                Continuous assessment and examination scores for{" "}
                <strong>{student.className}</strong> are currently being finalized by school management. Please check back shortly.
              </p>
            </div>
          ) : (
            <div className="p-6 space-y-6">
              <div className="overflow-x-auto border border-[#E8D7B7] rounded-2xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#FDF8EE] border-b border-[#E8D7B7] text-[11px] font-bold uppercase text-stone-500">
                      <th className="py-3.5 px-5">Subject</th>
                      <th className="py-3.5 px-3 text-center">1st CA (20)</th>
                      <th className="py-3.5 px-3 text-center">2nd CA (20)</th>
                      <th className="py-3.5 px-3 text-center">Exam (60)</th>
                      <th className="py-3.5 px-3 text-center">Total (100)</th>
                      <th className="py-3.5 px-3 text-center">Grade</th>
                      <th className="py-3.5 px-5">Subject Remark</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8D7B7]/60">
                    {termScores.map((sc) => (
                      <tr key={sc.id}>
                        <td className="py-3.5 px-5 font-bold text-[#2B1412]">
                          {sc.subject}
                        </td>
                        <td className="py-3.5 px-3 text-center">{sc.ca1}</td>
                        <td className="py-3.5 px-3 text-center">{sc.ca2}</td>
                        <td className="py-3.5 px-3 text-center">{sc.exam}</td>
                        <td className="py-3.5 px-3 text-center font-extrabold text-[#471E1B]">
                          {sc.total}
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#F5EBD6] text-[#5C2824]">
                            {sc.grade}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-stone-600">
                          {sc.teacherRemark}
                        </td>
                      </tr>
                    ))}
                    {termScores.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          className="py-10 text-center text-xs text-stone-500"
                        >
                          No scores recorded for {selectedTerm} yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* 3rd Term Annual Cumulative Broadsheet */}
              {selectedTerm === ACADEMIC_TERMS[2] &&
                annualSummary.length > 0 && (
                  <div className="border border-[#D99B26]/70 rounded-2xl overflow-hidden bg-[#FDF8EE]/60">
                    <div className="px-5 py-3 bg-[#F5EBD6] border-b border-[#E8D7B7] text-xs font-extrabold uppercase tracking-wider text-[#471E1B]">
                      3rd Term Annual Cumulative Performance
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-[#E8D7B7] text-[11px] font-bold text-stone-500">
                            <th className="py-3 px-5">Subject</th>
                            <th className="py-3 px-3 text-center">1st Term</th>
                            <th className="py-3 px-3 text-center">2nd Term</th>
                            <th className="py-3 px-3 text-center">3rd Term</th>
                            <th className="py-3 px-3 text-center">Annual Avg</th>
                            <th className="py-3 px-3 text-center">Grade</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E8D7B7]/60">
                          {annualSummary.map((row) => (
                            <tr key={row.subject}>
                              <td className="py-3 px-5 font-bold">
                                {row.subject}
                              </td>
                              <td className="py-3 px-3 text-center">
                                {row.t1 ?? "—"}
                              </td>
                              <td className="py-3 px-3 text-center">
                                {row.t2 ?? "—"}
                              </td>
                              <td className="py-3 px-3 text-center">
                                {row.t3 ?? "—"}
                              </td>
                              <td className="py-3 px-3 text-center font-extrabold text-[#471E1B]">
                                {row.annualAvg}%
                              </td>
                              <td className="py-3 px-3 text-center font-extrabold text-[#5C2824]">
                                {calculateGrade(row.annualAvg)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              {/* Official Remarks Footer */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#FDF8EE] border border-[#E8D7B7]">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-stone-500">
                    Class Teacher&apos;s Remark ({selectedTerm.replace(" 2026/2027", "")})
                  </p>
                  <p className="text-xs font-semibold text-[#2B1412] mt-1.5">
                    {currentTermReport?.teacherRemark ||
                      "Keep up your steady effort in class."}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FDF8EE] border border-[#D99B26]/70">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#471E1B]">
                    Headmaster&apos;s Official Remark
                  </p>
                  <p className="text-xs font-semibold text-[#2B1412] mt-1.5">
                    {currentTermReport?.hmRemark ||
                      "Approved for terminal release."}
                  </p>
                  {currentTermReport?.promotedTo && (
                    <p className="mt-2 inline-block px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-[11px] font-extrabold text-emerald-800">
                      Status: {currentTermReport.promotedTo}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. ATTENDANCE VIEW */}
      {activeView === "attendance" && (
        <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl overflow-hidden shadow-2xs">
          <div className="p-5 border-b border-[#E8D7B7] bg-[#FDF8EE] flex items-center justify-between">
            <h2 className="text-base font-extrabold text-[#2B1412]">
              Recent Daily Attendance Log
            </h2>
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-extrabold">
              {attendancePct}% Attendance
            </span>
          </div>
          <div className="divide-y divide-[#E8D7B7]/60">
            {attendances.map((a) => (
              <div
                key={a.id}
                className="px-6 py-3.5 flex items-center justify-between text-xs"
              >
                <span className="font-bold text-[#2B1412]">{a.date}</span>
                <span className="text-stone-500">{a.remark}</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                    a.present
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                      : "bg-red-50 text-red-700 border border-red-200"
                  }`}
                >
                  {a.present ? "PRESENT" : "ABSENT"}
                </span>
              </div>
            ))}
            {attendances.length === 0 && (
              <p className="p-8 text-center text-xs text-stone-500">
                No attendance logs recorded yet.
              </p>
            )}
          </div>
        </div>
      )}

      {/* 3. HOMEWORK VIEW */}
      {activeView === "homework" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {homeworks.map((hw) => (
            <div
              key={hw.id}
              className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-5 flex items-start justify-between gap-4"
            >
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F5EBD6] text-[#5C2824] text-[10px] font-extrabold uppercase">
                  {hw.subject}
                </span>
                <h3 className="text-sm font-extrabold text-[#2B1412] mt-2">
                  {hw.title}
                </h3>
                <p className="text-xs text-stone-500 mt-1 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#D99B26]" />
                  Due: {hw.dueDate}
                </p>
              </div>
            </div>
          ))}
          {homeworks.length === 0 && (
            <div className="col-span-full bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-8 text-center text-xs text-stone-500">
              No homework posted for {student.className} yet.
            </div>
          )}
        </div>
      )}

      {/* 4. FEES & PAYSTACK CHECKOUT */}
      {activeView === "fees" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-[#E8D7B7] bg-[#FDF8EE]">
              <h2 className="text-base font-extrabold text-[#2B1412]">
                Tuition Receipts &amp; Payment History
              </h2>
            </div>
            <div className="divide-y divide-[#E8D7B7]/60 text-xs">
            {payments.map((p) => (
  <div
    key={p.id}
    className="px-5 py-3.5 flex items-center justify-between gap-3"
  >
    <div>
      <p className="font-mono font-bold text-[#2B1412]">{p.reference}</p>
      <p className="text-[11px] text-stone-500">{p.date}</p>
    </div>
    <div className="flex items-center gap-3">
      <span className="font-extrabold text-emerald-700">
        ₦{p.amountNaira.toLocaleString()}
      </span>
      <button
        type="button"
        onClick={() =>
          setActiveReceipt({
            reference: p.reference,
            studentName: student.name,
            admissionNo: student.admissionNo,
            className: student.className,
            term: student.term,
            amountNaira: p.amountNaira,
            status: p.status,
            date: p.date,
            balance,
          })
        }
        className="px-3 py-1.5 rounded-lg bg-[#F5EBD6] hover:bg-[#E8D7B7] text-[#471E1B] text-[11px] font-extrabold transition"
      >
        Receipt
      </button>
    </div>
  </div>
))}
              {payments.length === 0 && (
                <p className="p-8 text-center text-xs text-stone-500">
                  No online receipts recorded yet.
                </p>
              )}
            </div>
          </div>

          <form
            onSubmit={handlePaystackPayment}
            className="lg:col-span-5 bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6 space-y-4 h-fit"
          >
            <h3 className="text-base font-extrabold text-[#2B1412]">
              Pay School Fees via Paystack
            </h3>
            <p className="text-xs text-stone-500">
              Total Bill: <strong>₦{student.totalBill.toLocaleString()}</strong> • Outstanding:{" "}
              <strong className="text-[#8E413B]">
                ₦{balance.toLocaleString()}
              </strong>
            </p>

            {payFeedback && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800">
                {payFeedback}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Amount to Pay (₦) *
              </label>
              <input
                type="number"
                min={100}
                required
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-bold"
              />
            </div>

            <button
              type="submit"
              disabled={paying}
              className="w-full py-3 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-[#FFFDF9] text-xs font-extrabold inline-flex items-center justify-center gap-2 transition"
            >
              <ShieldCheck className="w-4 h-4 text-[#E8B143]" />
              {paying ? "Connecting to Paystack..." : "Proceed to Paystack"}
            </button>
          </form>
        </div>
      )}

      {/* 5. DIGITAL PUPIL ID CARD */}
      {activeView === "id-card" && (
        <div className="max-w-md mx-auto bg-gradient-to-br from-[#471E1B] via-[#5C2824] to-[#3B1714] text-[#FFFDF9] rounded-3xl p-6 border-2 border-[#D99B26] shadow-xl space-y-5">
          <div className="flex items-center justify-between border-b border-white/15 pb-4">
            <div>
              <p className="text-xs font-extrabold tracking-wide text-[#E8B143] uppercase">
                Eli&apos;s Glory Kiddies School
              </p>
              <p className="text-[11px] text-[#F5EBD6]/80">
                7, Adeshanu Close, Agbado Station
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#E8B143] text-[#471E1B] text-[10px] font-extrabold">
              2026/2027
            </span>
          </div>

          <div className="flex items-center gap-4">
            {student.avatarUrl ? (
              <img
                src={student.avatarUrl}
                alt={student.name}
                className="h-20 w-20 rounded-2xl object-cover border-2 border-[#E8B143] bg-[#F5EBD6] shrink-0"
              />
            ) : (
              <div className="h-20 w-20 rounded-2xl bg-[#F5EBD6] text-[#471E1B] font-extrabold text-xl flex items-center justify-center border-2 border-[#E8B143] shrink-0">
                {initials || "EG"}
              </div>
            )}

            <div className="space-y-1">
              <p className="text-base font-extrabold">{student.name}</p>
              <p className="text-xs font-bold text-[#E8B143]">
                {student.admissionNo}
              </p>
              <p className="text-xs text-[#F5EBD6]/85">
                Class: {student.className}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-white/15 flex items-center justify-between text-[11px] text-[#F5EBD6]/80">
            <span className="inline-flex items-center gap-1 text-emerald-300 font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verified Active Pupil
            </span>
            <button
              type="button"
              onClick={() => router.refresh()}
              className="text-[#E8B143] font-bold hover:underline"
            >
              Refresh Card
            </button>
          </div>
        </div>
      )}

      <PaymentReceiptModal onClose={() => setActiveReceipt(null)} receipt={activeReceipt} />
    </PortalShell>
  );
}