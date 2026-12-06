"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ClassArmItem = {
  id: string;
  name: string;
  level: string;
  term: string;
  resultsPublished: boolean;
  teacher: { id: string; name: string } | null;
  _count: { students: number };
};

type StudentItem = {
  id: string;
  totalBill: number;
  amountPaid: number;
  user: { name: string; admissionNo: string | null };
  classArm: { name: string };
};

type TeacherItem = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: "STUDENT" | "TEACHER" | "ADMIN";
  staffId: string | null;
  staffTitle: string | null;
  teacherClasses: { id: string; name: string }[];
};

type PtaItem = {
  id: string;
  title: string;
  summary: string;
  resolutions: string[];
  meetingDate: string;
};

interface Props {
  adminName: string;
  classes: ClassArmItem[];
  students: StudentItem[];
  teachers: TeacherItem[];
  ptaMinutes: PtaItem[];
}

export default function AdminDashboardClient({
  adminName,
  classes,
  students,
  teachers,
  ptaMinutes,
}: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "overview" | "enroll" | "staff" | "fees" | "pta" | "admissions"
  >("overview");
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  // Form states
  const [studentName, setStudentName] = useState("");
  const [studentClassId, setStudentClassId] = useState(classes[0]?.id || "");
  const [totalBill, setTotalBill] = useState("75000");
  const [initialPaid, setInitialPaid] = useState("0");

  const [teacherName, setTeacherName] = useState("");
  const [teacherEmail, setTeacherEmail] = useState("");
  const [teacherClassId, setTeacherClassId] = useState("");

  const [newClassName, setNewClassName] = useState("");
  const [newClassLevel, setNewClassLevel] = useState("Primary");

  const [payStudentId, setPayStudentId] = useState(students[0]?.id || "");
  const [payAmount, setPayAmount] = useState("");

  const [ptaTitle, setPtaTitle] = useState("");
  const [ptaDate, setPtaDate] = useState("Dec 05, 2026");
  const [ptaSummary, setPtaSummary] = useState("");
  const [ptaResolutions, setPtaResolutions] = useState("");

  const [staffPhone, setStaffPhone] = useState("");
  const [staffTitle, setStaffTitle] = useState("Class Teacher");
  const [staffPortalRole, setStaffPortalRole] = useState<"TEACHER" | "ADMIN">("TEACHER");

  const [assignStaffId, setAssignStaffId] = useState(teachers[0]?.id || "");
  const [assignTitle, setAssignTitle] = useState("Headmaster (HM)");
  const [assignPortalRole, setAssignPortalRole] = useState<"TEACHER" | "ADMIN">("ADMIN");
  const [assignClassId, setAssignClassId] = useState("");

  const totalBilled = students.reduce((acc, s) => acc + s.totalBill, 0);
  const totalCollected = students.reduce((acc, s) => acc + s.amountPaid, 0);
  const totalOutstanding = Math.max(0, totalBilled - totalCollected);

  async function callAdminApi(payload: Record<string, unknown>, successText: string) {
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "err", text: data.error || "Action failed." });
      } else {
        setStatusMsg({
          type: "ok",
          text: data.admissionNo
            ? `${successText} Admission No: ${data.admissionNo}`
            : data.staffId
            ? `${successText} Staff ID: ${data.staffId}`
            : successText,
        });
        router.refresh();
      }
    } catch {
      setStatusMsg({ type: "err", text: "Network error. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FDF8EE] text-slate-900">
      {/* Top Bar */}
      <header className="bg-[#471E1B] text-white px-6 py-4 shadow">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-amber-400 font-semibold">
              Eli&apos;s Glory Kiddies School • Proprietress Console
            </p>
            <h1 className="text-xl font-bold">{adminName}</h1>
          </div>
          <a
            href="/api/auth/logout"
            className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-sm font-medium transition"
          >
            Sign Out
          </a>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-[#FDF8EE]0 uppercase">Enrolled Pupils</p>
            <p className="text-3xl font-extrabold text-[#5C2824] mt-1">{students.length}</p>
            <p className="text-xs text-[#FDF8EE]0 mt-1">Across {classes.length} class arms</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-[#FDF8EE]0 uppercase">Teaching Staff</p>
            <p className="text-3xl font-extrabold text-[#5C2824] mt-1">{teachers.length}</p>
            <p className="text-xs text-[#FDF8EE]0 mt-1">Active portal accounts</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-[#FDF8EE]0 uppercase">Fees Collected</p>
            <p className="text-3xl font-extrabold text-[#8E413B] mt-1">
              ₦{totalCollected.toLocaleString()}
            </p>
            <p className="text-xs text-[#FDF8EE]0 mt-1">
              Out of ₦{totalBilled.toLocaleString()} billed
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-[#FDF8EE]0 uppercase">Outstanding Fees</p>
            <p className="text-3xl font-extrabold text-amber-600 mt-1">
              ₦{totalOutstanding.toLocaleString()}
            </p>
            <p className="text-xs text-[#FDF8EE]0 mt-1">Current term balance</p>
          </div>
        </section>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: "overview", label: "Classes & Results Control" },
            { id: "enroll", label: "Enroll Pupil" },
            { id: "staff", label: "Teachers & Classes" },
            { id: "fees", label: "Record Fee Payment" },
            { id: "pta", label: "PTA Minutes" },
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
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-[#F5EBD6]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Status Banner */}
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

        {/* TAB 1: OVERVIEW & RESULT PUBLICATION */}
        {activeTab === "overview" && (
          <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-200">
              <h2 className="font-bold text-lg text-slate-900">
                Class Arms & Terminal Report Publication
              </h2>
              <p className="text-sm text-[#FDF8EE]0">
                Control when parents and students can view 20/20/60 terminal results.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#FDF8EE] text-slate-600 uppercase text-xs">
                  <tr>
                    <th className="px-5 py-3">Class Arm</th>
                    <th className="px-5 py-3">Class Teacher</th>
                    <th className="px-5 py-3">Pupils</th>
                    <th className="px-5 py-3">Report Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {classes.map((cls) => (
                    <tr key={cls.id}>
                      <td className="px-5 py-4 font-bold text-slate-900">{cls.name}</td>
                      <td className="px-5 py-4 text-slate-600">
                        {cls.teacher?.name || "Unassigned"}
                      </td>
                      <td className="px-5 py-4">{cls._count.students}</td>
                      <td className="px-5 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            cls.resultsPublished
                              ? "bg-[#F5EBD6] text-[#73342F]"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {cls.resultsPublished ? "Published" : "Draft / Hidden"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          disabled={busy}
                          onClick={() =>
                            callAdminApi(
                              {
                                action: "TOGGLE_PUBLISH",
                                classArmId: cls.id,
                                resultsPublished: !cls.resultsPublished,
                              },
                              `Updated result visibility for ${cls.name}.`
                            )
                          }
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-700 disabled:opacity-50"
                        >
                          {cls.resultsPublished ? "Unpublish" : "Publish Results"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 2: ENROLL PUPIL */}
        {activeTab === "enroll" && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await callAdminApi(
                  {
                    action: "ENROLL_STUDENT",
                    name: studentName,
                    classArmId: studentClassId,
                    totalBill,
                    initialPaid,
                  },
                  `Enrolled ${studentName}!`
                );
                setStudentName("");
              }}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4"
            >
              <h2 className="font-bold text-lg">Register New Pupil</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Pupil Full Name
                </label>
                <input
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Toluwalase Adeyemi"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Assign Class Arm
                </label>
                <select
                  value={studentClassId}
                  onChange={(e) => setStudentClassId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Termly Bill (₦)
                  </label>
                  <input
                    type="number"
                    value={totalBill}
                    onChange={(e) => setTotalBill(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Initial Deposit (₦)
                  </label>
                  <input
                    type="number"
                    value={initialPaid}
                    onChange={(e) => setInitialPaid(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <p className="text-xs text-[#FDF8EE]0">
                Default student portal password is set to <strong>password123</strong>.
              </p>
              <button
                disabled={busy}
                className="w-full py-2.5 rounded-lg bg-[#5C2824] text-white font-semibold text-sm hover:bg-[#73342F] disabled:opacity-50"
              >
                {busy ? "Enrolling..." : "Enroll Pupil & Generate Admission No"}
              </button>
            </form>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-3">
              <h2 className="font-bold text-lg">Enrolled Pupils Directory</h2>
              <div className="divide-y divide-[#F5EBD6] max-h-96 overflow-y-auto">
                {students.map((st) => (
                  <div key={st.id} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-bold text-slate-900">{st.user.name}</p>
                      <p className="text-xs text-[#FDF8EE]0">
                        {st.user.admissionNo} • {st.classArm.name}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#73342F] bg-[#FDF8EE] px-2.5 py-1 rounded">
                      Paid ₦{st.amountPaid.toLocaleString()} / ₦{st.totalBill.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: TEACHERS & CLASSES */}
       {activeTab === "staff" && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 1. Register New Staff */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await callAdminApi(
                    {
                      action: "REGISTER_STAFF",
                      name: teacherName,
                      email: teacherEmail,
                      phone: staffPhone,
                      staffTitle,
                      portalRole: staffPortalRole,
                      classArmId: teacherClassId || undefined,
                    },
                    `Registered ${teacherName} as ${staffTitle}!`
                  );
                  setTeacherName("");
                  setTeacherEmail("");
                  setStaffPhone("");
                }}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4"
              >
                <h2 className="font-bold text-lg">Register New Staff</h2>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Full Name
                  </label>
                  <input
                    required
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    placeholder="e.g. Mr. Babajide Balogun"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Official Email
                  </label>
                  <input
                    required
                    type="email"
                    value={teacherEmail}
                    onChange={(e) => setTeacherEmail(e.target.value)}
                    placeholder="b.balogun@elisgloryschool.edu.ng"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Phone Number
                  </label>
                  <input
                    value={staffPhone}
                    onChange={(e) => setStaffPhone(e.target.value)}
                    placeholder="+234 803 000 0000"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Staff Title / Designation
                  </label>
                  <select
                    value={staffTitle}
                    onChange={(e) => {
                      const val = e.target.value;
                      setStaffTitle(val);
                      if (val.includes("HM") || val === "Bursar" || val === "Proprietress") {
                        setStaffPortalRole("ADMIN");
                      } else {
                        setStaffPortalRole("TEACHER");
                      }
                    }}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="Headmaster (HM)">Headmaster (HM)</option>
                    <option value="Headmistress (HM)">Headmistress (HM)</option>
                    <option value="Bursar">Bursar</option>
                    <option value="Class Teacher">Class Teacher</option>
                    <option value="Subject Teacher">Subject Teacher</option>
                    <option value="Administrative Officer">Administrative Officer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Portal Access Level
                  </label>
                  <select
                    value={staffPortalRole}
                    onChange={(e) => setStaffPortalRole(e.target.value as "TEACHER" | "ADMIN")}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="TEACHER">Teacher Portal (Scores & Roll Call)</option>
                    <option value="ADMIN">Admin Console (HM / Bursar / Management)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Assign Class Arm (Optional)
                  </label>
                  <select
                    value={teacherClassId}
                    onChange={(e) => setTeacherClassId(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="">-- None / Management Only --</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  disabled={busy}
                  className="w-full py-2.5 rounded-lg bg-[#5C2824] text-white font-semibold text-sm hover:bg-[#73342F] disabled:opacity-50"
                >
                  Register Staff & Generate ID
                </button>
              </form>

              {/* 2. Assign / Reassign Roles (HM, Bursar, Class Teacher) */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await callAdminApi(
                    {
                      action: "ASSIGN_STAFF_ROLE",
                      staffUserId: assignStaffId,
                      staffTitle: assignTitle,
                      portalRole: assignPortalRole,
                      classArmId: assignClassId || undefined,
                    },
                    `Updated role assignment to ${assignTitle}!`
                  );
                }}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4"
              >
                <h2 className="font-bold text-lg">Assign / Promote Role</h2>
                <p className="text-xs text-[#FDF8EE]0">
                  Appoint an existing staff member as HM, Bursar, or assign a class arm.
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Select Staff Member
                  </label>
                  <select
                    value={assignStaffId}
                    onChange={(e) => setAssignStaffId(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    {teachers.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.staffTitle || t.role})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    New Title / Office
                  </label>
                  <select
                    value={assignTitle}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAssignTitle(val);
                      if (val.includes("HM") || val === "Bursar") {
                        setAssignPortalRole("ADMIN");
                      } else {
                        setAssignPortalRole("TEACHER");
                      }
                    }}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="Headmaster (HM)">Headmaster (HM)</option>
                    <option value="Headmistress (HM)">Headmistress (HM)</option>
                    <option value="Bursar">Bursar</option>
                    <option value="Class Teacher">Class Teacher</option>
                    <option value="Subject Teacher">Subject Teacher</option>
                    <option value="Administrative Officer">Administrative Officer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Portal Access
                  </label>
                  <select
                    value={assignPortalRole}
                    onChange={(e) => setAssignPortalRole(e.target.value as "TEACHER" | "ADMIN")}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="ADMIN">Admin Console (HM / Bursar)</option>
                    <option value="TEACHER">Teacher Portal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Assign Class Arm (Optional)
                  </label>
                  <select
                    value={assignClassId}
                    onChange={(e) => setAssignClassId(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="">-- Keep Current / None --</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  disabled={busy}
                  className="w-full py-2.5 rounded-lg bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 disabled:opacity-50"
                >
                  Save Role Assignment
                </button>
              </form>

              {/* 3. Create New Class Arm */}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await callAdminApi(
                    {
                      action: "CREATE_CLASS",
                      name: newClassName,
                      level: newClassLevel,
                    },
                    `Created class ${newClassName}!`
                  );
                  setNewClassName("");
                }}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4"
              >
                <h2 className="font-bold text-lg">Add New Class Arm</h2>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Class Arm Name
                  </label>
                  <input
                    required
                    value={newClassName}
                    onChange={(e) => setNewClassName(e.target.value)}
                    placeholder="e.g. Nursery 2 Diamond"
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Section / Level
                  </label>
                  <select
                    value={newClassLevel}
                    onChange={(e) => setNewClassLevel(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="Creche / Nursery">Creche / Nursery</option>
                    <option value="Primary">Primary</option>
                  </select>
                </div>
                <button
                  disabled={busy}
                  className="w-full py-2.5 rounded-lg bg-amber-600 text-white font-semibold text-sm hover:bg-amber-500 disabled:opacity-50"
                >
                  Create Class Arm
                </button>
              </form>
            </div>

            {/* Live Staff Directory Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-200">
                <h3 className="font-bold text-base">School Staff & Leadership Directory</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#FDF8EE] text-slate-600 uppercase text-xs">
                    <tr>
                      <th className="px-5 py-3">Staff ID</th>
                      <th className="px-5 py-3">Name</th>
                      <th className="px-5 py-3">Designation</th>
                      <th className="px-5 py-3">Portal Access</th>
                      <th className="px-5 py-3">Assigned Class</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {teachers.map((staff) => (
                      <tr key={staff.id}>
                        <td className="px-5 py-3 font-mono text-xs text-slate-600">
                          {staff.staffId || "ADMIN-01"}
                        </td>
                        <td className="px-5 py-3 font-bold text-slate-900">
                          {staff.name}
                          <div className="text-xs font-normal text-[#FDF8EE]0">{staff.email}</div>
                        </td>
                        <td className="px-5 py-3">
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                            {staff.staffTitle || (staff.role === "ADMIN" ? "Proprietress / Admin" : "Class Teacher")}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-xs font-semibold text-slate-700">
                          {staff.role}
                        </td>
                        <td className="px-5 py-3 text-slate-600">
                          {staff.teacherClasses.map((c) => c.name).join(", ") || "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* TAB 4: FEE COLLECTION */}
        {activeTab === "fees" && (
          <section className="max-w-xl bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await callAdminApi(
                  {
                    action: "RECORD_PAYMENT",
                    studentId: payStudentId,
                    amount: payAmount,
                  },
                  `Recorded ₦${Number(payAmount).toLocaleString()} fee payment!`
                );
                setPayAmount("");
              }}
              className="space-y-4"
            >
              <h2 className="font-bold text-lg">Log School Fee Payment</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Select Pupil
                </label>
                <select
                  value={payStudentId}
                  onChange={(e) => setPayStudentId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.user.name} ({s.user.admissionNo}) — Bal: ₦
                      {Math.max(0, s.totalBill - s.amountPaid).toLocaleString()}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Amount Paid (₦)
                </label>
                <input
                  required
                  type="number"
                  min={100}
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="30000"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                disabled={busy}
                className="w-full py-2.5 rounded-lg bg-[#5C2824] text-white font-semibold text-sm hover:bg-[#73342F] disabled:opacity-50"
              >
                Post Payment Receipt
              </button>
            </form>
          </section>
        )}

        {/* TAB 5: PTA MINUTES */}
        {activeTab === "pta" && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                await callAdminApi(
                  {
                    action: "ADD_PTA",
                    title: ptaTitle,
                    meetingDate: ptaDate,
                    summary: ptaSummary,
                    resolutionsText: ptaResolutions,
                  },
                  "Published new PTA meeting minutes!"
                );
                setPtaTitle("");
                setPtaSummary("");
                setPtaResolutions("");
              }}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4"
            >
              <h2 className="font-bold text-lg">Publish PTA Meeting Minutes</h2>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Meeting Title
                </label>
                <input
                  required
                  value={ptaTitle}
                  onChange={(e) => setPtaTitle(e.target.value)}
                  placeholder="End of First Term PTA Briefing"
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Meeting Date
                </label>
                <input
                  required
                  value={ptaDate}
                  onChange={(e) => setPtaDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Executive Summary
                </label>
                <textarea
                  required
                  rows={3}
                  value={ptaSummary}
                  onChange={(e) => setPtaSummary(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Key Resolutions (One per line)
                </label>
                <textarea
                  rows={3}
                  value={ptaResolutions}
                  onChange={(e) => setPtaResolutions(e.target.value)}
                  placeholder={"Approved Christmas Carol date\nAdopted digital report cards"}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                disabled={busy}
                className="w-full py-2.5 rounded-lg bg-[#5C2824] text-white font-semibold text-sm hover:bg-[#73342F] disabled:opacity-50"
              >
                Publish to Parent Portal
              </button>
            </form>

            <div className="space-y-3">
              {ptaMinutes.map((m) => (
                <div
                  key={m.id}
                  className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded">
                      {m.meetingDate}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900">{m.title}</h3>
                  <p className="text-sm text-slate-600">{m.summary}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}