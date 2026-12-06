"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";

type ScoreRecord = {
  id: string;
  subject: string;
  term: string;
  ca1: number;
  ca2: number;
  exam: number;
  teacherRemark: string | null;
};

type AttendanceRecord = {
  id: string;
  date: string;
  present: boolean;
  remark: string | null;
};

type PupilItem = {
  id: string;
  user: { name: string; admissionNo: string | null };
  scores: ScoreRecord[];
  attendances: AttendanceRecord[];
};

type HomeworkItem = {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
  createdAt: string;
};

type ClassArmData = {
  id: string;
  name: string;
  level: string;
  term: string;
  resultsPublished: boolean;
  students: PupilItem[];
  homeworks: HomeworkItem[];
};

interface Props {
  teacherName: string;
  staffTitle: string;
  classes: ClassArmData[];
}

const SUBJECTS = [
  "Mathematics",
  "English Language",
  "Basic Science & Tech",
  "Quantitative Reasoning",
  "Verbal Reasoning",
  "Social & Civic Studies",
  "Phonics & Diction",
  "Computer / ICT",
];

function computeGrade(total: number) {
  if (total >= 75) return { grade: "A1", color: "text-[#8E413B] bg-[#FDF8EE]" };
  if (total >= 70) return { grade: "B2", color: "text-[#8E413B] bg-[#FDF8EE]" };
  if (total >= 65) return { grade: "B3", color: "text-teal-700 bg-teal-50" };
  if (total >= 60) return { grade: "C4", color: "text-sky-700 bg-sky-50" };
  if (total >= 55) return { grade: "C5", color: "text-sky-700 bg-sky-50" };
  if (total >= 50) return { grade: "C6", color: "text-amber-700 bg-amber-50" };
  if (total >= 40) return { grade: "D7", color: "text-orange-700 bg-orange-50" };
  return { grade: "F9", color: "text-rose-700 bg-rose-50" };
}

export default function TeacherDashboardClient({
  teacherName,
  staffTitle,
  classes,
}: Props) {
  const router = useRouter();
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || "");
  const [activeTab, setActiveTab] = useState<"attendance" | "scores" | "homework">(
    "attendance"
  );
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const currentClass = useMemo(
    () => classes.find((c) => c.id === selectedClassId) || classes[0],
    [classes, selectedClassId]
  );

  // --- ATTENDANCE STATE ---
  const todayStr = new Date().toISOString().split("T")[0];
  const [rollDate, setRollDate] = useState(todayStr);
  const [attendanceDraft, setAttendanceDraft] = useState<
    Record<string, { present: boolean; remark: string }>
  >({});

  function getPupilAttendanceForDate(pupil: PupilItem, date: string) {
    const key = `${pupil.id}_${date}`;
    if (attendanceDraft[key]) return attendanceDraft[key];
    const saved = pupil.attendances.find((a) => a.date === date);
    return {
      present: saved ? saved.present : true,
      remark: saved?.remark || "",
    };
  }

  // Recent distinct dates called for this class
  const recordedDates = useMemo(() => {
    if (!currentClass) return [];
    const set = new Set<string>();
    currentClass.students.forEach((st) =>
      st.attendances.forEach((a) => set.add(a.date))
    );
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [currentClass]);

  // --- SCORES STATE ---
  const [selectedSubject, setSelectedSubject] = useState(SUBJECTS[0]);
  const [scoreDraft, setScoreDraft] = useState<
    Record<string, { ca1: number; ca2: number; exam: number; teacherRemark: string }>
  >({});

  function getPupilScore(pupil: PupilItem, subject: string) {
    const key = `${pupil.id}_${subject}`;
    if (scoreDraft[key]) return scoreDraft[key];
    const saved = pupil.scores.find(
      (s) => s.subject === subject && s.term === currentClass?.term
    );
    return {
      ca1: saved?.ca1 ?? 0,
      ca2: saved?.ca2 ?? 0,
      exam: saved?.exam ?? 0,
      teacherRemark: saved?.teacherRemark ?? "",
    };
  }

  // --- HOMEWORK STATE ---
  const [hwSubject, setHwSubject] = useState(SUBJECTS[0]);
  const [hwTitle, setHwTitle] = useState("");
  const [hwDueDate, setHwDueDate] = useState("");

  async function saveAttendance(e: React.FormEvent) {
    e.preventDefault();
    if (!currentClass) return;
    setBusy(true);
    setStatusMsg(null);

    const records = currentClass.students.map((pupil) => {
      const state = getPupilAttendanceForDate(pupil, rollDate);
      return {
        studentId: pupil.id,
        present: state.present,
        remark: state.remark,
      };
    });

    try {
      const res = await fetch("/api/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_ATTENDANCE",
          date: rollDate,
          records,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "err", text: data.error || "Could not save attendance." });
      } else {
        setStatusMsg({
          type: "ok",
          text: `Saved roll call for ${currentClass.name} on ${rollDate}.`,
        });
        router.refresh();
      }
    } catch {
      setStatusMsg({ type: "err", text: "Network error saving roll call." });
    } finally {
      setBusy(false);
    }
  }

  async function saveScores(e: React.FormEvent) {
    e.preventDefault();
    if (!currentClass) return;
    setBusy(true);
    setStatusMsg(null);

    const entries = currentClass.students.map((pupil) => {
      const s = getPupilScore(pupil, selectedSubject);
      return {
        studentId: pupil.id,
        ca1: s.ca1,
        ca2: s.ca2,
        exam: s.exam,
        teacherRemark: s.teacherRemark,
      };
    });

    try {
      const res = await fetch("/api/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_SCORES",
          subject: selectedSubject,
          term: currentClass.term,
          entries,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "err", text: data.error || "Could not save scores." });
      } else {
        setStatusMsg({
          type: "ok",
          text: `Published ${selectedSubject} (20/20/60) scores for ${currentClass.name}!`,
        });
        router.refresh();
      }
    } catch {
      setStatusMsg({ type: "err", text: "Network error saving scores." });
    } finally {
      setBusy(false);
    }
  }

  async function postHomework(e: React.FormEvent) {
    e.preventDefault();
    if (!currentClass) return;
    setBusy(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "POST_HOMEWORK",
          classArmId: currentClass.id,
          subject: hwSubject,
          title: hwTitle,
          dueDate: hwDueDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "err", text: data.error || "Could not post homework." });
      } else {
        setStatusMsg({
          type: "ok",
          text: `Posted ${hwSubject} homework for ${currentClass.name}!`,
        });
        setHwTitle("");
        setHwDueDate("");
        router.refresh();
      }
    } catch {
      setStatusMsg({ type: "err", text: "Network error posting homework." });
    } finally {
      setBusy(false);
    }
  }

  if (!currentClass) {
    return (
      <div className="min-h-screen bg-[#FDF8EE] flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-xl font-bold text-slate-900">No Class Arm Assigned Yet</h1>
        <p className="text-sm text-slate-600 mt-2 max-w-md">
          Welcome, {teacherName}. Please ask the Proprietress or Headmaster (HM) to assign a
          class arm to your staff account in the Admin Console.
        </p>
        <a
          href="/api/auth/logout"
          className="mt-5 px-4 py-2 rounded-lg bg-[#5C2824] text-white text-sm font-semibold"
        >
          Sign Out
        </a>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDF8EE] text-slate-900">
      {/* Header */}
      <header className="bg-[#471E1B] text-white px-6 py-4 shadow">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
              Eli&apos;s Glory Kiddies School • {staffTitle}
            </p>
            <h1 className="text-xl font-bold">{teacherName}</h1>
          </div>
          <div className="flex items-center gap-3">
            {classes.length > 1 && (
              <select
                value={currentClass.id}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="px-3 py-2 rounded-lg bg-[#5C2824] border border-[#8E413B] text-sm text-white"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
            <a
              href="/api/auth/logout"
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium transition"
            >
              Sign Out
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* Class Summary Banner */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase text-[#73342F] bg-[#FDF8EE] px-2.5 py-1 rounded">
              {currentClass.term}
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-2">
              {currentClass.name}
            </h2>
            <p className="text-sm text-[#FDF8EE]0">
              {currentClass.students.length} Enrolled Pupils • Report Cards:{" "}
              <strong>{currentClass.resultsPublished ? "Published" : "Draft"}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { id: "attendance", label: "Daily Roll Call" },
              { id: "scores", label: "20/20/60 Score Entry" },
              { id: "homework", label: "Class Homework" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as typeof activeTab);
                  setStatusMsg(null);
                }}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-[#5C2824] text-white"
                    : "bg-[#F5EBD6] text-slate-700 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Status Message */}
        {statusMsg && (
          <div
            className={`p-4 rounded-xl text-sm font-semibold ${
              statusMsg.type === "ok"
                ? "bg-[#FDF8EE] text-[#5C2824] border border-[#E8D7B7]"
                : "bg-rose-50 text-rose-800 border border-rose-200"
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {/* TAB 1: DATE-STAMPED DAILY ROLL CALL */}
        {activeTab === "attendance" && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form
              onSubmit={saveAttendance}
              className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
            >
              <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-lg">Daily Roll Call Register</h3>
                  <p className="text-xs text-[#FDF8EE]0">
                    Select the school date and mark each pupil Present or Absent.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-slate-600">Roll Call Date:</label>
                  <input
                    type="date"
                    value={rollDate}
                    onChange={(e) => setRollDate(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-sm font-semibold"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FDF8EE] text-slate-600 uppercase text-xs">
                    <tr>
                      <th className="px-5 py-3">Pupil</th>
                      <th className="px-5 py-3">Status ({rollDate})</th>
                      <th className="px-5 py-3">Remark (Optional)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {currentClass.students.map((pupil) => {
                      const state = getPupilAttendanceForDate(pupil, rollDate);
                      const key = `${pupil.id}_${rollDate}`;
                      return (
                        <tr key={pupil.id}>
                          <td className="px-5 py-3.5">
                            <p className="font-bold text-slate-900">{pupil.user.name}</p>
                            <p className="text-xs text-[#FDF8EE]0">{pupil.user.admissionNo}</p>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden">
                              <button
                                type="button"
                                onClick={() =>
                                  setAttendanceDraft((prev) => ({
                                    ...prev,
                                    [key]: { ...state, present: true },
                                  }))
                                }
                                className={`px-3 py-1.5 text-xs font-bold transition ${
                                  state.present
                                    ? "bg-[#8E413B] text-white"
                                    : "bg-white text-slate-600 hover:bg-[#FDF8EE]"
                                }`}
                              >
                                Present
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setAttendanceDraft((prev) => ({
                                    ...prev,
                                    [key]: { ...state, present: false },
                                  }))
                                }
                                className={`px-3 py-1.5 text-xs font-bold transition ${
                                  !state.present
                                    ? "bg-rose-600 text-white"
                                    : "bg-white text-slate-600 hover:bg-[#FDF8EE]"
                                }`}
                              >
                                Absent
                              </button>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <input
                              value={state.remark}
                              onChange={(e) =>
                                setAttendanceDraft((prev) => ({
                                  ...prev,
                                  [key]: { ...state, remark: e.target.value },
                                }))
                              }
                              placeholder="e.g. Late, Excused"
                              className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="p-5 bg-[#FDF8EE] border-t border-slate-200 flex justify-end">
                <button
                  disabled={busy}
                  className="px-5 py-2.5 rounded-lg bg-[#5C2824] text-white text-sm font-semibold hover:bg-[#73342F] disabled:opacity-50"
                >
                  {busy ? "Saving Roll Call..." : `Save Roll Call for ${rollDate}`}
                </button>
              </div>
            </form>

            {/* Recorded Dates History Card */}
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3 h-fit">
              <h3 className="font-bold text-base">Dates Called This Term</h3>
              <p className="text-xs text-[#FDF8EE]0">
                Click any recorded date to review or edit that day&apos;s roll call.
              </p>
              {recordedDates.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-4">
                  No roll calls recorded yet this term.
                </p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {recordedDates.map((d) => {
                    const presentCount = currentClass.students.filter((st) =>
                      st.attendances.some((a) => a.date === d && a.present)
                    ).length;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setRollDate(d)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-left text-xs transition ${
                          rollDate === d
                            ? "border-[#8E413B] bg-[#FDF8EE] font-bold text-[#471E1B]"
                            : "border-slate-200 hover:bg-[#FDF8EE] text-slate-700"
                        }`}
                      >
                        <span>{d}</span>
                        <span className="font-semibold text-[#8E413B]">
                          {presentCount}/{currentClass.students.length} Present
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 2: 20/20/60 SCORE ENTRY */}
        {activeTab === "scores" && (
          <form
            onSubmit={saveScores}
            className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
          >
            <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-lg">20/20/60 Broadsheet Score Sheet</h3>
                <p className="text-xs text-[#FDF8EE]0">
                  1st CA (Max 20) + 2nd CA (Max 20) + Exam (Max 60) = 100%
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-bold text-slate-600">Subject:</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="px-3.5 py-2 rounded-lg border border-slate-300 text-sm font-semibold"
                >
                  {SUBJECTS.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FDF8EE] text-slate-600 uppercase text-xs">
                  <tr>
                    <th className="px-4 py-3">Pupil</th>
                    <th className="px-4 py-3 w-24">1st CA (20)</th>
                    <th className="px-4 py-3 w-24">2nd CA (20)</th>
                    <th className="px-4 py-3 w-24">Exam (60)</th>
                    <th className="px-4 py-3 w-20">Total</th>
                    <th className="px-4 py-3 w-20">Grade</th>
                    <th className="px-4 py-3">Teacher Remark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {currentClass.students.map((pupil) => {
                    const s = getPupilScore(pupil, selectedSubject);
                    const key = `${pupil.id}_${selectedSubject}`;
                    const total = (Number(s.ca1) || 0) + (Number(s.ca2) || 0) + (Number(s.exam) || 0);
                    const { grade, color } = computeGrade(total);

                    return (
                      <tr key={pupil.id}>
                        <td className="px-4 py-3">
                          <p className="font-bold text-slate-900">{pupil.user.name}</p>
                          <p className="text-xs text-[#FDF8EE]0">{pupil.user.admissionNo}</p>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min={0}
                            max={20}
                            value={s.ca1}
                            onChange={(e) =>
                              setScoreDraft((prev) => ({
                                ...prev,
                                [key]: { ...s, ca1: Number(e.target.value) },
                              }))
                            }
                            className="w-20 px-2.5 py-1.5 rounded border border-slate-300 text-sm"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min={0}
                            max={20}
                            value={s.ca2}
                            onChange={(e) =>
                              setScoreDraft((prev) => ({
                                ...prev,
                                [key]: { ...s, ca2: Number(e.target.value) },
                              }))
                            }
                            className="w-20 px-2.5 py-1.5 rounded border border-slate-300 text-sm"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            min={0}
                            max={60}
                            value={s.exam}
                            onChange={(e) =>
                              setScoreDraft((prev) => ({
                                ...prev,
                                [key]: { ...s, exam: Number(e.target.value) },
                              }))
                            }
                            className="w-20 px-2.5 py-1.5 rounded border border-slate-300 text-sm"
                          />
                        </td>
                        <td className="px-4 py-3 font-extrabold text-slate-900">{total}</td>
                        <td className="px-4 py-3">
                          <span className={`px-2.5 py-1 rounded text-xs font-bold ${color}`}>
                            {grade}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            value={s.teacherRemark}
                            onChange={(e) =>
                              setScoreDraft((prev) => ({
                                ...prev,
                                [key]: { ...s, teacherRemark: e.target.value },
                              }))
                            }
                            placeholder="e.g. Very good progress"
                            className="w-full px-3 py-1.5 rounded border border-slate-200 text-xs"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="p-5 bg-[#FDF8EE] border-t border-slate-200 flex justify-end">
              <button
                disabled={busy}
                className="px-5 py-2.5 rounded-lg bg-[#5C2824] text-white text-sm font-semibold hover:bg-[#73342F] disabled:opacity-50"
              >
                {busy ? "Saving Scores..." : `Save ${selectedSubject} Broadsheet`}
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: CLASS HOMEWORK */}
        {activeTab === "homework" && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={postHomework}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4 h-fit"
            >
              <h3 className="font-bold text-lg">Assign New Homework</h3>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Subject
                </label>
                <select
                  value={hwSubject}
                  onChange={(e) => setHwSubject(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  {SUBJECTS.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Assignment Instructions
                </label>
                <textarea
                  required
                  rows={3}
                  value={hwTitle}
                  onChange={(e) => setHwTitle(e.target.value)}
                  placeholder="e.g. New General Mathematics Book 4, Exercise 12B Nos. 1–10"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Submission Due Date
                </label>
                <input
                  required
                  type="date"
                  value={hwDueDate}
                  onChange={(e) => setHwDueDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                disabled={busy}
                className="w-full py-2.5 rounded-lg bg-[#5C2824] text-white text-sm font-semibold hover:bg-[#73342F] disabled:opacity-50"
              >
                {busy ? "Posting..." : "Post Homework to Student Portal"}
              </button>
            </form>

            <div className="space-y-3">
              <h3 className="font-bold text-base">Posted Class Assignments</h3>
              {currentClass.homeworks.length === 0 ? (
                <div className="bg-white p-6 rounded-xl border border-slate-200 text-sm text-[#FDF8EE]0">
                  No homework posted for {currentClass.name} yet.
                </div>
              ) : (
                currentClass.homeworks.map((hw) => (
                  <div
                    key={hw.id}
                    className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#73342F] bg-[#FDF8EE] px-2.5 py-0.5 rounded">
                        {hw.subject}
                      </span>
                      <span className="text-xs font-semibold text-amber-700">
                        Due: {hw.dueDate}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-900 text-sm pt-1">{hw.title}</p>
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