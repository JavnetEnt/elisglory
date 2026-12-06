"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileSpreadsheet,
  ClipboardCheck,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Save,
  PlusCircle,
  Search,
} from "lucide-react";
import PortalShell, {
  SidebarNavItem,
  QuickActionCard,
} from "@/components/portal/PortalShell";

interface ScoreItem {
  id: string;
  subject: string;
  term: string;
  ca1: number;
  ca2: number;
  exam: number;
  teacherRemark: string;
}

interface StudentRow {
  id: string;
  userId: string;
  name: string;
  admissionNo: string;
  avatarUrl?: string | null;
  className: string;
  joinedDate: string;
  averageScore: number;
  scores: ScoreItem[];
}

interface HomeworkItem {
  id: string;
  classArmId: string;
  subject: string;
  title: string;
  dueDate: string;
}

interface ClassArmData {
  id: string;
  name: string;
  level: string;
  term: string;
  resultsPublished: boolean;
  students: StudentRow[];
  homeworks: HomeworkItem[];
}

interface TeacherPortalClientProps {
  teacher: {
    id: string;
    name: string;
    email: string;
    staffId: string;
    staffTitle: string;
    avatarUrl?: string | null;
  };
  classes: ClassArmData[];
  todayDate?: string;
}

type TeacherView =
  | "dashboard"
  | "students"
  | "scores"
  | "attendance"
  | "homework";

const DEFAULT_SUBJECTS = [
  "Mathematics",
  "English Language",
  "Basic Science & Tech",
  "Quantitative Reasoning",
  "Verbal Reasoning",
  "National Values",
  "Computer Studies",
  "Creative Arts",
];

export default function TeacherPortalClient({
  teacher,
  classes = [],
  todayDate = new Date().toISOString().slice(0, 10),
}: TeacherPortalClientProps) {
  const safeClasses = Array.isArray(classes) ? classes : [];
  const router = useRouter();
  const [activeView, setActiveView] = useState<TeacherView>("dashboard");
  const [selectedClassId, setSelectedClassId] = useState<string>(
    safeClasses[0]?.id || ""
  );
  const activeClass =
    safeClasses.find((c) => c.id === selectedClassId) || safeClasses[0];

  // Students Directory Search & Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // 20/20/60 Score Entry State
  const [selectedSubject, setSelectedSubject] = useState(DEFAULT_SUBJECTS[0]);
  const [scoreDrafts, setScoreDrafts] = useState<
    Record<
      string,
      { ca1: number; ca2: number; exam: number; teacherRemark: string }
    >
  >({});

  // Daily Attendance Roll Call State
  const [attendanceDate, setAttendanceDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [attendanceDrafts, setAttendanceDrafts] = useState<
    Record<string, { present: boolean; remark: string }>
  >({});

  // Homework State
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>(
    activeClass?.homeworks || []
  );
  const [hwSubject, setHwSubject] = useState(DEFAULT_SUBJECTS[0]);
  const [hwTitle, setHwTitle] = useState("");
  const [hwDueDate, setHwDueDate] = useState("");

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");

  const totalPupils = classes.reduce((sum, c) => sum + c.students.length, 0);
  const currentStudents = activeClass?.students || [];

  const navItems: SidebarNavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      id: "students",
      label: "Pupils Directory",
      icon: Users,
      badge: totalPupils,
    },
    { id: "scores", label: "20/20/60 Scores", icon: FileSpreadsheet },
    { id: "attendance", label: "Daily Roll Call", icon: ClipboardCheck },
    {
      id: "homework",
      label: "Homework",
      icon: BookOpen,
      badge: homeworks.length || undefined,
    },
  ];

  const quickActions: QuickActionCard[] = [
    {
      id: "scores",
      label: "Enter 20/20/60 Scores",
      description: "1st CA, 2nd CA & Exam",
      icon: FileSpreadsheet,
      onClick: () => setActiveView("scores"),
    },
    {
      id: "attendance",
      label: "Mark Daily Roll Call",
      description: "Morning attendance register",
      icon: ClipboardCheck,
      onClick: () => setActiveView("attendance"),
    },
    {
      id: "students",
      label: "Pupils List & Passports",
      description: `${totalPupils} assigned pupils`,
      icon: Users,
      onClick: () => {
        setPage(1);
        setActiveView("students");
      },
    },
    {
      id: "homework",
      label: "Assign Class Homework",
      description: "Post homework to parent portal",
      icon: BookOpen,
      onClick: () => setActiveView("homework"),
    },
  ];

  const breadcrumbMap: Record<TeacherView, string[]> = {
    dashboard: [],
    students: ["Assigned Pupils Directory"],
    scores: ["20/20/60 Terminal Score Sheet"],
    attendance: ["Daily Morning Roll Call"],
    homework: ["Class Homework & Assignments"],
  };

  function getStudentScoreDraft(st: StudentRow) {
    const key = `${st.id}::${selectedSubject}`;
    if (scoreDrafts[key]) return scoreDrafts[key];
    const existing = st.scores.find(
      (sc) => sc.subject.toLowerCase() === selectedSubject.toLowerCase()
    );
    return {
      ca1: existing?.ca1 ?? 0,
      ca2: existing?.ca2 ?? 0,
      exam: existing?.exam ?? 0,
      teacherRemark: existing?.teacherRemark ?? "",
    };
  }

  function updateScoreField(
    studentId: string,
    field: "ca1" | "ca2" | "exam" | "teacherRemark",
    value: string | number,
    base: { ca1: number; ca2: number; exam: number; teacherRemark: string }
  ) {
    const key = `${studentId}::${selectedSubject}`;
    setScoreDrafts((prev) => ({
      ...prev,
      [key]: {
        ...base,
        ...(prev[key] || {}),
        [field]: value,
      },
    }));
  }

  async function handleSaveScores(e: React.FormEvent) {
    e.preventDefault();
    if (!activeClass || currentStudents.length === 0) {
      setFeedback("No pupils found in the selected class arm.");
      return;
    }

    setSaving(true);
    setFeedback("");
    try {
      const entries = currentStudents.map((st) => {
        const draft = getStudentScoreDraft(st);
        return {
          studentId: st.id,
          ca1: Math.min(20, Math.max(0, Number(draft.ca1) || 0)),
          ca2: Math.min(20, Math.max(0, Number(draft.ca2) || 0)),
          exam: Math.min(60, Math.max(0, Number(draft.exam) || 0)),
          teacherRemark: draft.teacherRemark,
        };
      });

      const res = await fetch("/api/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_SCORES",
          classArmId: activeClass.id,
          subject: selectedSubject,
          term: activeClass.term || "First Term 2026/2027",
          entries,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not save scores.");
      } else {
        setFeedback(
          `Saved ${selectedSubject} scores for ${entries.length} pupils in ${activeClass.name}.`
        );
      }
    } catch {
      setFeedback("Network error while saving terminal scores.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveAttendance(e: React.FormEvent) {
    e.preventDefault();
    if (!activeClass || currentStudents.length === 0) {
      setFeedback("No pupils found to mark attendance.");
      return;
    }

    setSaving(true);
    setFeedback("");
    try {
      const records = currentStudents.map((st) => {
        const entry = attendanceDrafts[st.id] || {
          present: true,
          remark: "On Time",
        };
        return {
          studentId: st.id,
          present: entry.present,
          remark: entry.remark,
        };
      });

      const res = await fetch("/api/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "SAVE_ATTENDANCE",
          classArmId: activeClass.id,
          date: attendanceDate,
          records,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not save attendance roll call.");
      } else {
        setFeedback(
          `Roll call saved for ${activeClass.name} (${attendanceDate}).`
        );
      }
    } catch {
      setFeedback("Network error saving attendance.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePostHomework(e: React.FormEvent) {
    e.preventDefault();
    if (!activeClass || !hwTitle.trim() || !hwDueDate.trim()) {
      setFeedback("Please enter both a homework title and due date.");
      return;
    }

    setSaving(true);
    setFeedback("");
    try {
      const res = await fetch("/api/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "POST_HOMEWORK",
          classArmId: activeClass.id,
          subject: hwSubject,
          title: hwTitle.trim(),
          dueDate: hwDueDate.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Could not publish homework.");
      } else {
        setHomeworks((prev) => [
          {
            id: data.homework?.id || String(Date.now()),
            classArmId: activeClass.id,
            subject: hwSubject,
            title: hwTitle.trim(),
            dueDate: hwDueDate.trim(),
          },
          ...prev,
        ]);
        setHwTitle("");
        setHwDueDate("");
        setFeedback(`Homework published to ${activeClass.name} parent portals.`);
      }
    } catch {
      setFeedback("Network error publishing homework.");
    } finally {
      setSaving(false);
    }
  }

  const filteredStudents = currentStudents.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.admissionNo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const paginatedStudents = filteredStudents.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const overviewContent = (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Assigned Class
        </p>
        <p className="text-2xl font-extrabold text-[#471E1B] mt-1">
          {activeClass?.name || "Unassigned"}
        </p>
        <p className="text-xs text-[#8E413B] mt-1 font-semibold">
          {activeClass?.level || "Primary"}
        </p>
      </div>
      <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Total Class Pupils
        </p>
        <p className="text-2xl font-extrabold text-[#471E1B] mt-1">
          {currentStudents.length} Pupils
        </p>
        <p className="text-xs text-stone-500 mt-1">
          Across {classes.length} Class Arm(s)
        </p>
      </div>
      <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Active Homework
        </p>
        <p className="text-2xl font-extrabold text-[#D99B26] mt-1">
          {homeworks.length} Tasks
        </p>
        <p className="text-xs text-stone-500 mt-1">Visible to parents</p>
      </div>
      <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Broadsheet Status
        </p>
        <p className="text-2xl font-extrabold text-emerald-700 mt-1">
          {activeClass?.resultsPublished ? "Published" : "Draft Mode"}
        </p>
        <p className="text-xs text-stone-500 mt-1">
          {activeClass?.term || "First Term 2026/2027"}
        </p>
      </div>
    </div>
  );

  return (
    <PortalShell
      userName={teacher.name}
      userSubtitle={teacher.email}
      roleLabel={teacher.staffTitle || "Class Teacher"}
      avatarUrl={teacher.avatarUrl}
      navItems={navItems}
      activeNav={activeView}
      onSelectNav={(id: string) => {
        setFeedback("");
        setActiveView(id as TeacherView);
      }}
      breadcrumb={breadcrumbMap[activeView]}
      quickActions={activeView === "dashboard" ? quickActions : undefined}
      notificationCount={homeworks.length}
      onOpenNotifications={() => setActiveView("homework")}
      overviewContent={overviewContent}
    >
      {/* Class Switcher Bar (when teacher handles multiple arms) */}
      {classes.length > 1 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-[#471E1B]">Active Class:</span>
          {classes.map((cls) => (
            <button
              key={cls.id}
              type="button"
              onClick={() => {
                setSelectedClassId(cls.id);
                setHomeworks(cls.homeworks);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                cls.id === activeClass?.id
                  ? "bg-[#5C2824] text-white"
                  : "bg-[#FFFDF9] border border-[#E8D7B7] text-[#471E1B]"
              }`}
            >
              {cls.name}
            </button>
          ))}
        </div>
      )}

      {feedback && (
        <div className="mb-6 p-3.5 rounded-xl bg-[#F5EBD6] border border-[#D99B26] text-xs font-bold text-[#471E1B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#5C2824] shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* 1. STUDENTS LIST WITH PASSPORT AVATARS */}
      {activeView === "students" && (
        <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl overflow-hidden shadow-2xs">
          <div className="p-4 border-b border-[#E8D7B7] bg-[#FDF8EE] flex flex-wrap items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                placeholder="Search pupil name or admission no..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7B7] text-xs"
              />
            </div>
            <span className="text-xs font-bold text-stone-500">
              {filteredStudents.length} Pupils in {activeClass?.name}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E8D7B7] bg-[#FDF8EE] text-[11px] font-bold uppercase text-stone-500">
                  <th className="py-4 px-5">Pupil</th>
                  <th className="py-4 px-4">Admission No.</th>
                  <th className="py-4 px-4">Class Arm</th>
                  <th className="py-4 px-4">Enrolled</th>
                  <th className="py-4 px-5 text-right">Term Avg</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D7B7]/60">
                {paginatedStudents.map((student) => {
                  const initials = student.name
                    .split(" ")
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join("");
                  return (
                    <tr key={student.id} className="hover:bg-[#FDF8EE]/70">
                      <td className="py-3.5 px-5 font-bold text-[#2B1412] flex items-center gap-3">
                        {student.avatarUrl ? (
                          <img
                            src={student.avatarUrl}
                            alt={student.name}
                            className="h-8 w-8 rounded-full object-cover border border-[#D99B26] shrink-0"
                          />
                        ) : (
                          <span className="h-8 w-8 rounded-full bg-[#5C2824] text-[#FFFDF9] font-extrabold text-[11px] flex items-center justify-center shrink-0">
                            {initials}
                          </span>
                        )}
                        <span>{student.name}</span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-stone-600">
                        {student.admissionNo}
                      </td>
                      <td className="py-3.5 px-4 text-stone-600">
                        {student.className}
                      </td>
                      <td className="py-3.5 px-4 text-stone-500">
                        {student.joinedDate}
                      </td>
                      <td className="py-3.5 px-5 text-right font-extrabold text-[#471E1B]">
                        {student.averageScore > 0
                          ? `${student.averageScore}%`
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
                {paginatedStudents.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center text-xs text-stone-500"
                    >
                      No pupils assigned to this class arm yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 border-t border-[#E8D7B7] bg-[#FDF8EE] flex items-center justify-between text-xs">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7B7] font-bold text-[#471E1B] disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            <span className="font-bold text-stone-600">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7B7] font-bold text-[#471E1B] disabled:opacity-40"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. 20/20/60 SCORE SHEET */}
      {activeView === "scores" && (
        <form
          onSubmit={handleSaveScores}
          className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl overflow-hidden shadow-2xs"
        >
          <div className="p-5 border-b border-[#E8D7B7] bg-[#FDF8EE] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label className="text-xs font-extrabold text-[#471E1B]">
                Subject:
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7B7] text-xs font-bold text-[#2B1412]"
              >
                {DEFAULT_SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-white text-xs font-extrabold transition"
            >
              <Save className="w-4 h-4 text-[#E8B143]" />
              {saving ? "Saving Broadsheet..." : "Save 20/20/60 Scores"}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E8D7B7] bg-[#FDF8EE] text-[11px] font-bold uppercase text-stone-500">
                  <th className="py-3.5 px-5">Pupil Name</th>
                  <th className="py-3.5 px-3 text-center">1st CA (20)</th>
                  <th className="py-3.5 px-3 text-center">2nd CA (20)</th>
                  <th className="py-3.5 px-3 text-center">Exam (60)</th>
                  <th className="py-3.5 px-3 text-center">Total (100)</th>
                  <th className="py-3.5 px-5">Teacher Remark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D7B7]/60">
                {currentStudents.map((st) => {
                  const draft = getStudentScoreDraft(st);
                  const total =
                    (Number(draft.ca1) || 0) +
                    (Number(draft.ca2) || 0) +
                    (Number(draft.exam) || 0);
                  return (
                    <tr key={st.id}>
                      <td className="py-3 px-5 font-bold text-[#2B1412]">
                        {st.name}
                        <span className="block text-[10px] font-normal text-stone-500">
                          {st.admissionNo}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={draft.ca1}
                          onChange={(e) =>
                            updateScoreField(
                              st.id,
                              "ca1",
                              Number(e.target.value),
                              draft
                            )
                          }
                          className="w-16 text-center py-1.5 rounded-lg bg-[#FDF8EE] border border-[#E8D7B7] font-bold"
                        />
                      </td>
                      <td className="py-3 px-3 text-center">
                        <input
                          type="number"
                          min={0}
                          max={20}
                          value={draft.ca2}
                          onChange={(e) =>
                            updateScoreField(
                              st.id,
                              "ca2",
                              Number(e.target.value),
                              draft
                            )
                          }
                          className="w-16 text-center py-1.5 rounded-lg bg-[#FDF8EE] border border-[#E8D7B7] font-bold"
                        />
                      </td>
                      <td className="py-3 px-3 text-center">
                        <input
                          type="number"
                          min={0}
                          max={60}
                          value={draft.exam}
                          onChange={(e) =>
                            updateScoreField(
                              st.id,
                              "exam",
                              Number(e.target.value),
                              draft
                            )
                          }
                          className="w-16 text-center py-1.5 rounded-lg bg-[#FDF8EE] border border-[#E8D7B7] font-bold"
                        />
                      </td>
                      <td className="py-3 px-3 text-center font-extrabold text-[#471E1B]">
                        {total}
                      </td>
                      <td className="py-3 px-5">
                        <input
                          type="text"
                          placeholder="e.g. Very good performance"
                          value={draft.teacherRemark}
                          onChange={(e) =>
                            updateScoreField(
                              st.id,
                              "teacherRemark",
                              e.target.value,
                              draft
                            )
                          }
                          className="w-full px-3 py-1.5 rounded-lg bg-[#FDF8EE] border border-[#E8D7B7]"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </form>
      )}

      {/* 3. DAILY ROLL CALL ATTENDANCE */}
      {activeView === "attendance" && (
        <form
          onSubmit={handleSaveAttendance}
          className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl overflow-hidden max-w-3xl shadow-2xs"
        >
          <div className="p-5 border-b border-[#E8D7B7] bg-[#FDF8EE] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <label className="text-xs font-extrabold text-[#471E1B]">
                Roll Call Date:
              </label>
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#FFFDF9] border border-[#E8D7B7] text-xs font-bold"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-white text-xs font-extrabold transition"
            >
              <Save className="w-4 h-4 text-[#E8B143]" />
              {saving ? "Saving..." : "Submit Roll Call"}
            </button>
          </div>

          <div className="divide-y divide-[#E8D7B7]/60 text-xs">
            {currentStudents.map((st) => {
              const entry = attendanceDrafts[st.id] || {
                present: true,
                remark: "On Time",
              };
              return (
                <div
                  key={st.id}
                  className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-[#2B1412]">{st.name}</p>
                    <p className="text-[11px] text-stone-500">
                      {st.admissionNo}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setAttendanceDrafts((prev) => ({
                          ...prev,
                          [st.id]: { present: true, remark: "On Time" },
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg font-bold transition ${
                        entry.present && entry.remark !== "Late"
                          ? "bg-emerald-600 text-white"
                          : "bg-[#FDF8EE] border border-[#E8D7B7] text-stone-600"
                      }`}
                    >
                      Present
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAttendanceDrafts((prev) => ({
                          ...prev,
                          [st.id]: { present: true, remark: "Late" },
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg font-bold transition ${
                        entry.present && entry.remark === "Late"
                          ? "bg-amber-500 text-white"
                          : "bg-[#FDF8EE] border border-[#E8D7B7] text-stone-600"
                      }`}
                    >
                      Late
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAttendanceDrafts((prev) => ({
                          ...prev,
                          [st.id]: { present: false, remark: "Absent" },
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg font-bold transition ${
                        !entry.present
                          ? "bg-red-600 text-white"
                          : "bg-[#FDF8EE] border border-[#E8D7B7] text-stone-600"
                      }`}
                    >
                      Absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </form>
      )}

      {/* 4. HOMEWORK ASSIGNMENT */}
      {activeView === "homework" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handlePostHomework}
            className="lg:col-span-5 bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6 space-y-4 h-fit"
          >
            <h2 className="text-base font-extrabold text-[#2B1412]">
              Post New Class Homework
            </h2>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Subject
              </label>
              <select
                value={hwSubject}
                onChange={(e) => setHwSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-bold"
              >
                {DEFAULT_SUBJECTS.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Homework Title / Instructions *
              </label>
              <input
                type="text"
                required
                value={hwTitle}
                onChange={(e) => setHwTitle(e.target.value)}
                placeholder="e.g. Complete Exercise 4B on Fractions (Pages 32–33)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Submission Due Date *
              </label>
              <input
                type="date"
                required
                value={hwDueDate}
                onChange={(e) => setHwDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition"
            >
              <PlusCircle className="w-4 h-4 text-[#E8B143]" />
              {saving ? "Publishing..." : "Publish Homework"}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {homeworks.map((hw) => (
              <div
                key={hw.id}
                className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#F5EBD6] text-[#5C2824]">
                    {hw.subject}
                  </span>
                  <span className="text-[11px] font-semibold text-stone-500">
                    Due: {hw.dueDate}
                  </span>
                </div>
                <p className="text-sm font-extrabold text-[#2B1412] mt-2">
                  {hw.title}
                </p>
              </div>
            ))}
            {homeworks.length === 0 && (
              <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-8 text-center text-xs text-stone-500">
                No homework assignments published for {activeClass?.name} yet.
              </div>
            )}
          </div>
        </div>
      )}
    </PortalShell>
  );
}