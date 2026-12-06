"use client";

import { useState } from "react";

type ScoreItem = {
  id: string;
  subject: string;
  term: string;
  ca1: number;
  ca2: number;
  exam: number;
  teacherRemark: string | null;
};

type AttendanceItem = {
  id: string;
  date: string;
  present: boolean;
  remark: string | null;
};

type HomeworkItem = {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
};

type PtaItem = {
  id: string;
  title: string;
  summary: string;
  resolutions: string[];
  meetingDate: string;
};

interface Props {
  studentName: string;
  admissionNo: string;
  className: string;
  classLevel: string;
  term: string;
  teacherName: string;
  resultsPublished: boolean;
  totalBill: number;
  amountPaid: number;
  scores: ScoreItem[];
  attendances: AttendanceItem[];
  homeworks: HomeworkItem[];
  ptaMinutes: PtaItem[];
}

function getGradeInfo(total: number) {
  if (total >= 75) return { grade: "A1", remark: "Distinction", badge: "bg-[#F5EBD6] text-[#73342F]" };
  if (total >= 70) return { grade: "B2", remark: "Very Good", badge: "bg-[#F5EBD6] text-[#73342F]" };
  if (total >= 65) return { grade: "B3", remark: "Good", badge: "bg-teal-100 text-teal-800" };
  if (total >= 60) return { grade: "C4", remark: "Credit", badge: "bg-sky-100 text-sky-800" };
  if (total >= 55) return { grade: "C5", remark: "Credit", badge: "bg-sky-100 text-sky-800" };
  if (total >= 50) return { grade: "C6", remark: "Credit", badge: "bg-amber-100 text-amber-800" };
  if (total >= 40) return { grade: "D7", remark: "Pass", badge: "bg-orange-100 text-orange-800" };
  return { grade: "F9", remark: "Needs Support", badge: "bg-rose-100 text-rose-800" };
}

export default function StudentDashboardClient({
  studentName,
  admissionNo,
  className,
  classLevel,
  term,
  teacherName,
  resultsPublished,
  totalBill,
  amountPaid,
  scores,
  attendances,
  homeworks,
  ptaMinutes,
}: Props) {
  const [activeTab, setActiveTab] = useState<
    "results" | "attendance" | "homework" | "fees_pta"
  >("results");

  const balanceDue = Math.max(0, totalBill - amountPaid);
  const totalDays = attendances.length;
  const presentDays = attendances.filter((a) => a.present).length;
  const attendancePct = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100;

  const termScores = scores.filter((s) => s.term === term);
  const overallTotal = termScores.reduce((acc, s) => acc + s.ca1 + s.ca2 + s.exam, 0);
  const overallAverage =
    termScores.length > 0 ? (overallTotal / termScores.length).toFixed(1) : "0.0";

    const [payAmount, setPayAmount] = useState(String(balanceDue || 0));
const [payerEmail, setPayerEmail] = useState("");
const [paying, setPaying] = useState(false);

async function handlePaystackCheckout(e: React.FormEvent) {
  e.preventDefault();
  setPaying(true);
  try {
    const res = await fetch("/api/paystack/initialize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amountNaira: Number(payAmount),
        email: payerEmail,
      }),
    });
    const data = await res.json();
    if (data.authorizationUrl) {
      window.location.href = data.authorizationUrl;
    } else {
      alert(data.error || "Unable to launch Paystack checkout.");
      setPaying(false);
    }
  } catch {
    alert("Network error launching Paystack.");
    setPaying(false);
  }
}

  return (
    <div className="min-h-screen bg-[#FDF8EE] text-slate-900">
      {/* Header (Hidden when printing report card) */}
      <header className="bg-[#471E1B] text-white px-6 py-4 shadow print:hidden">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
              Eli&apos;s Glory Kiddies School • Parent &amp; Pupil Portal
            </p>
            <h1 className="text-xl font-bold">{studentName}</h1>
          </div>
          <a
            href="/api/auth/logout"
            className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium transition"
          >
            Sign Out
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
        {/* Pupil Profile & Quick Metrics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-[#FDF8EE]0 uppercase">Admission No &amp; Class</p>
            <p className="text-lg font-extrabold text-[#471E1B] mt-1">{admissionNo}</p>
            <p className="text-xs text-slate-600 mt-0.5">
              {className} • Teacher: {teacherName}
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-[#FDF8EE]0 uppercase">Termly Average</p>
            <p className="text-2xl font-extrabold text-[#73342F] mt-1">
              {resultsPublished ? `${overallAverage}%` : "Pending"}
            </p>
            <p className="text-xs text-[#FDF8EE]0 mt-0.5">{term}</p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-[#FDF8EE]0 uppercase">Attendance Rate</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{attendancePct}%</p>
            <p className="text-xs text-[#FDF8EE]0 mt-0.5">
              {presentDays} of {totalDays} school days present
            </p>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-[#FDF8EE]0 uppercase">Fee Balance</p>
            <p
              className={`text-2xl font-extrabold mt-1 ${
                balanceDue === 0 ? "text-[#8E413B]" : "text-amber-600"
              }`}
            >
              ₦{balanceDue.toLocaleString()}
            </p>
            <p className="text-xs text-[#FDF8EE]0 mt-0.5">
              Paid ₦{amountPaid.toLocaleString()} of ₦{totalBill.toLocaleString()}
            </p>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 print:hidden">
          {[
            { id: "results", label: "Terminal Report Card (20/20/60)" },
            { id: "attendance", label: `Attendance Register (${totalDays})` },
            { id: "homework", label: `Homework (${homeworks.length})` },
            { id: "fees_pta", label: "School Fees & PTA Minutes" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "bg-[#5C2824] text-white"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-[#F5EBD6]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: TERMINAL REPORT CARD */}
        {activeTab === "results" && (
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {!resultsPublished ? (
              <div className="p-10 text-center space-y-2">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                  Awaiting Administrative Approval
                </span>
                <h2 className="text-lg font-bold text-slate-900 pt-2">
                  {term} Results Not Yet Published
                </h2>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Scores for <strong>{className}</strong> are currently being compiled by{" "}
                  {teacherName}. Once approved by the Proprietress / Headmaster, the full
                  20/20/60 report sheet will appear here automatically.
                </p>
              </div>
            ) : (
              <div>
                {/* Report Header */}
                <div className="p-6 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-[#471E1B]/5">
                  <div>
                    <h2 className="text-xl font-extrabold text-[#471E1B]">
                      ELI&apos;S GLORY KIDDIES SCHOOL — TERMINAL REPORT SHEET
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Pupil: <strong>{studentName}</strong> ({admissionNo}) • Class:{" "}
                      <strong>{className}</strong> ({classLevel}) • Term:{" "}
                      <strong>{term}</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => window.print()}
                    className="px-4 py-2 rounded-lg bg-[#5C2824] text-white text-xs font-bold hover:bg-[#73342F] print:hidden"
                  >
                    Print / Save PDF Report
                  </button>
                </div>

                {termScores.length === 0 ? (
                  <p className="p-6 text-sm text-[#FDF8EE]0">
                    No subject scores have been entered for this term yet.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[#FDF8EE] text-slate-600 uppercase text-xs">
                        <tr>
                          <th className="px-5 py-3">Subject</th>
                          <th className="px-4 py-3 text-center">1st CA (20)</th>
                          <th className="px-4 py-3 text-center">2nd CA (20)</th>
                          <th className="px-4 py-3 text-center">Exam (60)</th>
                          <th className="px-4 py-3 text-center">Total (100)</th>
                          <th className="px-4 py-3 text-center">Grade</th>
                          <th className="px-5 py-3">Teacher&apos;s Remark</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {termScores.map((sc) => {
                          const total = sc.ca1 + sc.ca2 + sc.exam;
                          const info = getGradeInfo(total);
                          return (
                            <tr key={sc.id}>
                              <td className="px-5 py-3.5 font-bold text-slate-900">
                                {sc.subject}
                              </td>
                              <td className="px-4 py-3.5 text-center">{sc.ca1}</td>
                              <td className="px-4 py-3.5 text-center">{sc.ca2}</td>
                              <td className="px-4 py-3.5 text-center">{sc.exam}</td>
                              <td className="px-4 py-3.5 text-center font-extrabold text-slate-900">
                                {total}
                              </td>
                              <td className="px-4 py-3.5 text-center">
                                <span
                                  className={`px-2.5 py-0.5 rounded text-xs font-bold ${info.badge}`}
                                >
                                  {info.grade}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-slate-600 text-xs">
                                {sc.teacherRemark || info.remark}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot className="bg-[#FDF8EE] font-bold text-slate-900 border-t border-slate-200">
                        <tr>
                          <td className="px-5 py-3" colSpan={4}>
                            Cumulative Term Summary ({termScores.length} Subjects)
                          </td>
                          <td className="px-4 py-3 text-center">{overallTotal}</td>
                          <td className="px-4 py-3 text-center text-[#73342F]" colSpan={2}>
                            Term Average: {overallAverage}%
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: DATE-BY-DATE ATTENDANCE REGISTER */}
        {activeTab === "attendance" && (
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-lg">Daily Roll Call History</h2>
                <p className="text-xs text-[#FDF8EE]0">
                  Exact dates marked by {teacherName} for {className}.
                </p>
              </div>
              <span className="text-xs font-bold bg-[#FDF8EE] text-[#5C2824] px-3 py-1.5 rounded-lg">
                Present: {presentDays} / {totalDays} Days ({attendancePct}%)
              </span>
            </div>

            {attendances.length === 0 ? (
              <p className="p-6 text-sm text-[#FDF8EE]0">
                No attendance dates recorded yet this term.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FDF8EE] text-slate-600 uppercase text-xs">
                    <tr>
                      <th className="px-5 py-3">Date</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Teacher Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {attendances.map((att) => (
                      <tr key={att.id}>
                        <td className="px-5 py-3.5 font-mono font-semibold text-slate-800">
                          {att.date}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                              att.present
                                ? "bg-[#F5EBD6] text-[#73342F]"
                                : "bg-rose-100 text-rose-800"
                            }`}
                          >
                            {att.present ? "Present" : "Absent"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {att.remark || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB 3: HOMEWORK */}
        {activeTab === "homework" && (
          <section className="space-y-3">
            {homeworks.length === 0 ? (
              <div className="bg-white p-6 rounded-xl border border-slate-200 text-sm text-[#FDF8EE]0">
                No active homework assignments for {className}.
              </div>
            ) : (
              homeworks.map((hw) => (
                <div
                  key={hw.id}
                  className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-[#73342F] bg-[#FDF8EE] px-2.5 py-0.5 rounded">
                      {hw.subject}
                    </span>
                    <p className="font-bold text-slate-900 text-sm pt-1">{hw.title}</p>
                  </div>
                  <span className="text-xs font-bold text-amber-800 bg-amber-50 px-3 py-1.5 rounded-lg">
                    Due Date: {hw.dueDate}
                  </span>
                </div>
              ))
            )}
          </section>
        )}

        {/* TAB 4: SCHOOL FEES & PTA MINUTES */}
        {activeTab === "fees_pta" && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Fee Statement Card */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 h-fit">
              <h2 className="font-bold text-lg">School Fees Statement</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between py-2 border-b border-[#F5EBD6]">
                  <span className="text-slate-600">Termly Tuition &amp; Levy</span>
                  <span className="font-bold">₦{totalBill.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-[#F5EBD6]">
                  <span className="text-slate-600">Total Amount Paid</span>
                  <span className="font-bold text-[#8E413B]">
                    ₦{amountPaid.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between py-2 text-base">
                  <span className="font-bold text-slate-900">Outstanding Balance</span>
                  <span
                    className={`font-extrabold ${
                      balanceDue === 0 ? "text-[#8E413B]" : "text-amber-600"
                    }`}
                  >
                    ₦{balanceDue.toLocaleString()}
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#FDF8EE]0">
                Payments made to the School Bursar reflect here immediately upon receipt
                posting.
              </p>
            </div>

            {/* PTA Minutes Feed */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="font-bold text-lg">Official PTA Meeting Minutes &amp; Resolutions</h2>
              {ptaMinutes.length === 0 ? (
                <div className="bg-white p-6 rounded-xl border border-slate-200 text-sm text-[#FDF8EE]0">
                  No PTA minutes published yet.
                </div>
              ) : (
                ptaMinutes.map((m) => (
                  <div
                    key={m.id}
                    className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded">
                        {m.meetingDate}
                      </span>
                    </div>
                    <h3 className="font-bold text-slate-900">{m.title}</h3>
                    <p className="text-sm text-slate-600">{m.summary}</p>
                    {m.resolutions.length > 0 && (
                      <ul className="list-disc list-inside text-xs text-slate-700 space-y-1 pt-1">
                        {m.resolutions.map((res, idx) => (
                          <li key={idx}>{res}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}