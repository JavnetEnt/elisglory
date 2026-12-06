"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import PaymentReceiptModal, { type ReceiptData } from "@/components/portal/PaymentReceiptModal";
import {
  LayoutDashboard,
  UserCheck,
  Users,
  Briefcase,
  School,
  CreditCard,
  Megaphone,
  CheckCircle2,
  XCircle,
  Search,
  PlusCircle,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import PortalShell, {
  SidebarNavItem,
  QuickActionCard,
} from "@/components/portal/PortalShell";

interface AdmissionRow {
  id: string;
  childName: string;
  dateOfBirth: string;
  gender: string;
  applyingClass: string;
  previousSchool: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  passportUrl?: string | null;
  status: string;
  generatedAdmNo: string | null;
  createdAt: string;
}

interface StudentDirectoryRow {
  id: string;
  userId: string;
  name: string;
  admissionNo: string;
  avatarUrl?: string | null;
  className: string;
  level: string;
  totalBill: number;
  amountPaid: number;
  balance: number;
  subjectsCount: number;
  averageScore: number;
}

interface StaffRow {
  id: string;
  name: string;
  email: string;
  staffId: string;
  staffTitle: string;
  role: string;
  avatarUrl?: string | null;
  assignedClasses: string[];
}

interface ClassRow {
  id: string;
  name: string;
  level: string;
  term: string;
  resultsPublished: boolean;
  teacherName: string;
  studentCount: number;
}

interface PaymentRow {
  id: string;
  reference: string;
  studentName: string;
  admissionNo: string;
  amountNaira: number;
  status: string;
  date: string;
}

interface AdminPortalClientProps {
  admin: {
    id: string;
    name: string;
    email: string;
    staffId: string;
    staffTitle: string;
    avatarUrl?: string | null;
  };
  applications: AdmissionRow[];
  students: StudentDirectoryRow[];
  staff: StaffRow[];
  classes: ClassRow[];
  payments: PaymentRow[];
}

type AdminView =
  | "dashboard"
  | "admissions"
  | "students"
  | "staff"
  | "classes"
  | "fees"
  | "pta";

function AvatarBadge({
  src,
  name,
  sizeClass = "h-8 w-8 text-[11px]",
}: {
  src?: string | null;
  name: string;
  sizeClass?: string;
}) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizeClass} rounded-full object-cover border border-[#D99B26] bg-[#F5EBD6] shrink-0`}
      />
    );
  }

  return (
    <span
      className={`${sizeClass} rounded-full bg-[#5C2824] text-[#FFFDF9] font-extrabold flex items-center justify-center shrink-0`}
    >
      {initials || "EG"}
    </span>
  );
}

export default function AdminPortalClient({
  admin,
  applications,
  students,
  staff,
  classes,
  payments,
}: AdminPortalClientProps) {
  const router = useRouter();
  const [activeView, setActiveView] = useState<AdminView>("dashboard");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [activeReceipt, setActiveReceipt] = useState<ReceiptData | null>(null);

  // Search filters
  const [studentSearch, setStudentSearch] = useState("");
  const [staffSearch, setStaffSearch] = useState("");

  // Enroll Student Form
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentClassId, setNewStudentClassId] = useState(
    classes[0]?.id || ""
  );
  const [newStudentBill, setNewStudentBill] = useState("75000");

  // Register Staff Form
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffPhone, setStaffPhone] = useState("");
  const [staffTitle, setStaffTitle] = useState("Class Teacher");
  const [staffPortalRole, setStaffPortalRole] = useState("TEACHER");
  const [staffClassId, setStaffClassId] = useState("");

  // Create Class Form
  const [className, setClassName] = useState("");
  const [classLevel, setClassLevel] = useState("Primary");
  const [classTeacherId, setClassTeacherId] = useState("");

  // Record Offline Payment Form
  const [payStudentId, setPayStudentId] = useState(students[0]?.id || "");
  const [payAmount, setPayAmount] = useState("");

  // PTA Minutes Form
  const [ptaTitle, setPtaTitle] = useState("");
  const [ptaDate, setPtaDate] = useState("");
  const [ptaSummary, setPtaSummary] = useState("");
  const [ptaResolutions, setPtaResolutions] = useState("");

  const pendingApps = applications.filter((a) => a.status === "PENDING");
  const totalCollected = students.reduce((sum, s) => sum + s.amountPaid, 0);
  const totalOutstanding = students.reduce((sum, s) => sum + s.balance, 0);

  const navItems: SidebarNavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    {
      id: "admissions",
      label: "Admissions",
      icon: UserCheck,
      badge: pendingApps.length || undefined,
    },
    {
      id: "students",
      label: "Students Directory",
      icon: Users,
      badge: students.length,
    },
    {
      id: "staff",
      label: "Staff Roster",
      icon: Briefcase,
      badge: staff.length,
    },
    { id: "classes", label: "Classes & Results", icon: School },
    { id: "fees", label: "Fee Ledger", icon: CreditCard },
    { id: "pta", label: "PTA Minutes", icon: Megaphone },
  ];

  const quickActions: QuickActionCard[] = [
    {
      id: "admissions",
      label: "Review Admissions",
      description: `${pendingApps.length} pending applications`,
      icon: UserCheck,
      onClick: () => setActiveView("admissions"),
    },
    {
      id: "students",
      label: "Students Directory",
      description: `${students.length} enrolled pupils`,
      icon: Users,
      onClick: () => setActiveView("students"),
    },
    {
      id: "staff",
      label: "Manage Staff",
      description: `${staff.length} active staff`,
      icon: Briefcase,
      onClick: () => setActiveView("staff"),
    },
    {
      id: "classes",
      label: "Classes & Publish",
      description: `${classes.length} active class arms`,
      icon: School,
      onClick: () => setActiveView("classes"),
    },
    {
      id: "fees",
      label: "Bursar Fee Ledger",
      description: "Record & verify tuition",
      icon: CreditCard,
      onClick: () => setActiveView("fees"),
    },
    {
      id: "pta",
      label: "Publish PTA Minutes",
      description: "Update public PTA portal",
      icon: Megaphone,
      onClick: () => setActiveView("pta"),
    },
  ];

  const breadcrumbMap: Record<AdminView, string[]> = {
    dashboard: [],
    admissions: ["Online Admission Applications"],
    students: ["Enrolled Pupils Directory"],
    staff: ["Teachers & Administrative Staff"],
    classes: ["Class Arms & Result Broadsheet Control"],
    fees: ["Bursar Tuition & Paystack Ledger"],
    pta: ["PTA Meeting Minutes & Resolutions"],
  };

  async function postAdminAction(
    payload: Record<string, unknown>,
    successMsg: string
  ) {
    setBusy(true);
    setFeedback("");
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Action failed.");
      } else {
        setFeedback(
          data.admissionNo
            ? `${successMsg} Assigned Admission No: ${data.admissionNo}`
            : data.staffId
            ? `${successMsg} Assigned Staff ID: ${data.staffId}`
            : successMsg
        );
        router.refresh();
      }
    } catch {
      setFeedback("Network error communicating with Admin API.");
    } finally {
      setBusy(false);
    }
  }

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.admissionNo.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.className.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const filteredStaff = staff.filter(
    (st) =>
      st.name.toLowerCase().includes(staffSearch.toLowerCase()) ||
      st.email.toLowerCase().includes(staffSearch.toLowerCase()) ||
      st.staffId.toLowerCase().includes(staffSearch.toLowerCase())
  );

  const overviewContent = (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Enrolled Pupils
        </p>
        <p className="text-2xl font-extrabold text-[#471E1B] mt-1">
          {students.length} Pupils
        </p>
        <p className="text-xs text-[#8E413B] mt-1 font-semibold">
          Across {classes.length} Class Arms
        </p>
      </div>
      <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Pending Admissions
        </p>
        <p className="text-2xl font-extrabold text-[#D99B26] mt-1">
          {pendingApps.length} Forms
        </p>
        <p className="text-xs text-stone-500 mt-1">
          {applications.length} Total Received
        </p>
      </div>
      <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Tuition Collected
        </p>
        <p className="text-2xl font-extrabold text-emerald-700 mt-1">
          ₦{totalCollected.toLocaleString()}
        </p>
        <p className="text-xs text-stone-500 mt-1">
          Outstanding: ₦{totalOutstanding.toLocaleString()}
        </p>
      </div>
      <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Active Staff
        </p>
        <p className="text-2xl font-extrabold text-[#471E1B] mt-1">
          {staff.length} Staff
        </p>
        <p className="text-xs text-stone-500 mt-1">Teachers &amp; Admin</p>
      </div>
    </div>
  );

  return (
    <PortalShell
      userName={admin.name}
      userSubtitle={`${admin.staffId} • ${admin.email}`}
      roleLabel={admin.staffTitle || "Headmaster (HM)"}
      avatarUrl={admin.avatarUrl}
      navItems={navItems}
      activeNav={activeView}
      onSelectNav={(id: string) => {
        setFeedback("");
        setActiveView(id as AdminView);
      }}
      breadcrumb={breadcrumbMap[activeView]}
      quickActions={activeView === "dashboard" ? quickActions : undefined}
      notificationCount={pendingApps.length}
      onOpenNotifications={() => setActiveView("admissions")}
      overviewContent={overviewContent}
    >
      {feedback && (
        <div className="mb-6 p-3.5 rounded-xl bg-[#F5EBD6] border border-[#D99B26] text-xs font-bold text-[#471E1B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#5C2824] shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {/* 1. ADMISSIONS QUEUE WITH CHILD PASSPORT PREVIEW */}
      {activeView === "admissions" && (
        <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl overflow-hidden shadow-2xs">
          <div className="p-5 border-b border-[#E8D7B7] bg-[#FDF8EE] flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold text-[#2B1412]">
                Online Admission Applications
              </h2>
              <p className="text-xs text-stone-500">
                Approving an application creates the pupil&apos;s account and transfers their uploaded passport photo.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#F5EBD6] text-[#471E1B] text-xs font-extrabold">
              {pendingApps.length} Pending
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E8D7B7] bg-[#FDF8EE] text-[11px] font-bold uppercase text-stone-500">
                  <th className="py-3.5 px-5">Applicant &amp; Passport</th>
                  <th className="py-3.5 px-4">Class</th>
                  <th className="py-3.5 px-4">Parent / Guardian</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-5 text-right">HM Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8D7B7]/60">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-[#FDF8EE]/70">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <AvatarBadge
                          src={app.passportUrl}
                          name={app.childName}
                          sizeClass="h-10 w-10 text-xs"
                        />
                        <div>
                          <p className="font-bold text-[#2B1412]">
                            {app.childName}
                          </p>
                          <p className="text-[11px] text-stone-500">
                            {app.gender} • DOB: {app.dateOfBirth}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#471E1B]">
                      {app.applyingClass}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#2B1412]">
                        {app.parentName}
                      </p>
                      <p className="text-[11px] text-stone-500">
                        {app.parentPhone}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          app.status === "APPROVED"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : app.status === "DECLINED"
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {app.status}
                        {app.generatedAdmNo ? ` • ${app.generatedAdmNo}` : ""}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      {app.status === "PENDING" ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              postAdminAction(
                                {
                                  action: "REVIEW_ADMISSION",
                                  applicationId: app.id,
                                  status: "APPROVED",
                                },
                                `Approved ${app.childName}.`
                              )
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() =>
                              postAdminAction(
                                {
                                  action: "REVIEW_ADMISSION",
                                  applicationId: app.id,
                                  status: "DECLINED",
                                },
                                `Declined application for ${app.childName}.`
                              )
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold transition"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Decline
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-stone-400">
                          Reviewed ({app.createdAt})
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {applications.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-10 text-center text-xs text-stone-500"
                    >
                      No online admission applications submitted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 2. STUDENTS DIRECTORY WITH PASSPORT AVATARS */}
      {activeView === "students" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl overflow-hidden shadow-2xs">
            <div className="p-4 border-b border-[#E8D7B7] bg-[#FDF8EE] flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search pupil, admission no, or class..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7B7] text-xs"
                />
              </div>
              <span className="text-xs font-bold text-stone-500">
                {filteredStudents.length} Pupils
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E8D7B7] bg-[#FDF8EE] text-[11px] font-bold uppercase text-stone-500">
                    <th className="py-3.5 px-5">Pupil</th>
                    <th className="py-3.5 px-4">Admission No.</th>
                    <th className="py-3.5 px-4">Class</th>
                    <th className="py-3.5 px-4 text-right">Fee Balance</th>
                    <th className="py-3.5 px-5 text-right">Avg</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D7B7]/60">
                  {filteredStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-[#FDF8EE]/70">
                      <td className="py-3.5 px-5 font-bold text-[#2B1412] flex items-center gap-3">
                        <AvatarBadge src={st.avatarUrl} name={st.name} />
                        <span>{st.name}</span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-stone-600">
                        {st.admissionNo}
                      </td>
                      <td className="py-3.5 px-4 text-stone-600">
                        {st.className}
                      </td>
                      <td className="py-3.5 px-4 text-right font-bold text-[#8E413B]">
                        ₦{st.balance.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-5 text-right font-extrabold text-[#471E1B]">
                        {st.averageScore > 0 ? `${st.averageScore}%` : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Direct Enroll Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              postAdminAction(
                {
                  action: "ENROLL_STUDENT",
                  name: newStudentName,
                  classArmId: newStudentClassId,
                  totalBill: Number(newStudentBill) || 75000,
                },
                `Enrolled ${newStudentName}.`
              );
              setNewStudentName("");
            }}
            className="lg:col-span-4 bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6 space-y-4 h-fit"
          >
            <h3 className="text-base font-extrabold text-[#2B1412]">
              Quick Pupil Enrollment
            </h3>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Pupil Full Name *
              </label>
              <input
                type="text"
                required
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="e.g. Oluwaseun Adeyemi"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Assign Class Arm *
              </label>
              <select
                value={newStudentClassId}
                onChange={(e) => setNewStudentClassId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.level})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Termly School Bill (₦)
              </label>
              <input
                type="number"
                value={newStudentBill}
                onChange={(e) => setNewStudentBill(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-4 h-4 text-[#E8B143]" />
              {busy ? "Enrolling..." : "Generate Admission No."}
            </button>
          </form>
        </div>
      )}

      {/* 3. STAFF ROSTER WITH PASSPORT AVATARS */}
      {activeView === "staff" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl overflow-hidden shadow-2xs">
            <div className="p-4 border-b border-[#E8D7B7] bg-[#FDF8EE] flex flex-wrap items-center justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={staffSearch}
                  onChange={(e) => setStaffSearch(e.target.value)}
                  placeholder="Search staff name, email, or ID..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FFFDF9] border border-[#E8D7B7] text-xs"
                />
              </div>
              <span className="text-xs font-bold text-stone-500">
                {filteredStaff.length} Staff Members
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E8D7B7] bg-[#FDF8EE] text-[11px] font-bold uppercase text-stone-500">
                    <th className="py-3.5 px-5">Staff Member</th>
                    <th className="py-3.5 px-4">Staff ID</th>
                    <th className="py-3.5 px-4">Designation</th>
                    <th className="py-3.5 px-5">Assigned Classes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D7B7]/60">
                  {filteredStaff.map((member) => (
                    <tr key={member.id} className="hover:bg-[#FDF8EE]/70">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <AvatarBadge
                            src={member.avatarUrl}
                            name={member.name}
                          />
                          <div>
                            <p className="font-bold text-[#2B1412]">
                              {member.name}
                            </p>
                            <p className="text-[11px] text-stone-500">
                              {member.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-stone-600">
                        {member.staffId}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#F5EBD6] text-[#5C2824]">
                          {member.staffTitle}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-stone-600">
                        {member.assignedClasses.length > 0
                          ? member.assignedClasses.join(", ")
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Register New Staff Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              postAdminAction(
                {
                  action: "REGISTER_STAFF",
                  name: staffName,
                  email: staffEmail,
                  phone: staffPhone,
                  staffTitle,
                  portalRole: staffPortalRole,
                  classArmId: staffClassId || undefined,
                },
                `Registered ${staffName}.`
              );
              setStaffName("");
              setStaffEmail("");
              setStaffPhone("");
            }}
            className="lg:col-span-4 bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6 space-y-3.5 h-fit"
          >
            <h3 className="text-base font-extrabold text-[#2B1412]">
              Onboard New Staff
            </h3>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="e.g. Mr. Tunde Bakare"
                className="w-full px-3.5 py-2 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Staff Email *
              </label>
              <input
                type="email"
                required
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                placeholder="t.bakare@elisgloryschool.edu.ng"
                className="w-full px-3.5 py-2 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Designation Title
              </label>
              <input
                type="text"
                value={staffTitle}
                onChange={(e) => setStaffTitle(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Portal Access Role
              </label>
              <select
                value={staffPortalRole}
                onChange={(e) => setStaffPortalRole(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              >
                <option value="TEACHER">Teacher Portal</option>
                <option value="ADMIN">Admin / HM Console</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Assign Class Arm (Optional)
              </label>
              <select
                value={staffClassId}
                onChange={(e) => setStaffClassId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              >
                <option value="">-- None --</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-[#E8B143]" />
              {busy ? "Saving Staff..." : "Create Staff Account"}
            </button>
          </form>
        </div>
      )}

      {/* 4. CLASSES & RESULT BROADSHEET PUBLISH TOGGLE */}
      {activeView === "classes" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl overflow-hidden shadow-2xs">
            <div className="p-5 border-b border-[#E8D7B7] bg-[#FDF8EE]">
              <h2 className="text-base font-extrabold text-[#2B1412]">
                Class Arms &amp; Terminal Broadsheet Publishing
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E8D7B7] bg-[#FDF8EE] text-[11px] font-bold uppercase text-stone-500">
                    <th className="py-3.5 px-5">Class Arm</th>
                    <th className="py-3.5 px-4">Class Teacher</th>
                    <th className="py-3.5 px-4 text-center">Pupils</th>
                    <th className="py-3.5 px-5 text-right">Results Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D7B7]/60">
                  {classes.map((cls) => (
                    <tr key={cls.id}>
                      <td className="py-3.5 px-5 font-bold text-[#2B1412]">
                        {cls.name}
                        <span className="block text-[10px] text-stone-500">
                          {cls.level}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-stone-600">
                        {cls.teacherName}
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold">
                        {cls.studentCount}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            postAdminAction(
                              {
                                action: "TOGGLE_PUBLISH",
                                classArmId: cls.id,
                                resultsPublished: !cls.resultsPublished,
                              },
                              `${
                                !cls.resultsPublished ? "Published" : "Unpublished"
                              } results for ${cls.name}.`
                            )
                          }
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition ${
                            cls.resultsPublished
                              ? "bg-emerald-600 text-white"
                              : "bg-[#F5EBD6] text-[#471E1B] border border-[#D99B26]"
                          }`}
                        >
                          {cls.resultsPublished ? (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              Published
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              Draft (Click to Publish)
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              postAdminAction(
                {
                  action: "CREATE_CLASS",
                  name: className,
                  level: classLevel,
                  teacherId: classTeacherId || undefined,
                },
                `Created class arm ${className}.`
              );
              setClassName("");
            }}
            className="lg:col-span-4 bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6 space-y-4 h-fit"
          >
            <h3 className="text-base font-extrabold text-[#2B1412]">
              Create New Class Arm
            </h3>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Class Name *
              </label>
              <input
                type="text"
                required
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="e.g. Primary 4 Gold"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Section / Level
              </label>
              <select
                value={classLevel}
                onChange={(e) => setClassLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              >
                <option value="Creche">Creche</option>
                <option value="Nursery">Nursery</option>
                <option value="Primary">Primary</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Assign Class Teacher
              </label>
              <select
                value={classTeacherId}
                onChange={(e) => setClassTeacherId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              >
                <option value="">-- Unassigned --</option>
                {staff.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2"
            >
              <PlusCircle className="w-4 h-4 text-[#E8B143]" />
              {busy ? "Creating..." : "Add Class Arm"}
            </button>
          </form>
        </div>
      )}

      {/* 5. BURSAR FEE LEDGER */}
      {activeView === "fees" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl overflow-hidden shadow-2xs">
            <div className="p-5 border-b border-[#E8D7B7] bg-[#FDF8EE]">
              <h2 className="text-base font-extrabold text-[#2B1412]">
                Paystack &amp; Bursar Tuition Transactions
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E8D7B7] bg-[#FDF8EE] text-[11px] font-bold uppercase text-stone-500">
                    <th className="py-3.5 px-5">Pupil</th>
                    <th className="py-3.5 px-4">Reference</th>
                    <th className="py-3.5 px-4">Date</th>
                    <th className="py-3.5 px-5 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8D7B7]/60">
                  {payments.map((p) => (
  <tr key={p.id}>
    <td className="py-3.5 px-5 font-bold text-[#2B1412]">
      {p.studentName}
      <span className="block text-[10px] text-stone-500">
        {p.admissionNo}
      </span>
    </td>
    <td className="py-3.5 px-4 font-mono text-[11px]">{p.reference}</td>
    <td className="py-3.5 px-4 text-stone-500">{p.date}</td>
    <td className="py-3.5 px-5 text-right">
      <div className="inline-flex items-center gap-2.5">
        <span className="font-extrabold text-emerald-700">
          ₦{p.amountNaira.toLocaleString()}
        </span>
        <button
          type="button"
          onClick={() =>
            setActiveReceipt({
              reference: p.reference,
              studentName: p.studentName,
              admissionNo: p.admissionNo,
              amountNaira: p.amountNaira,
              status: p.status,
              date: p.date,
            })
          }
          className="px-2.5 py-1 rounded-lg bg-[#F5EBD6] hover:bg-[#E8D7B7] text-[#471E1B] text-[11px] font-extrabold transition"
        >
          Receipt
        </button>
      </div>
    </td>
  </tr>
))}
                  {payments.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-10 text-center text-xs text-stone-500"
                      >
                        No Paystack receipts recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              postAdminAction(
                {
                  action: "RECORD_PAYMENT",
                  studentId: payStudentId,
                  amount: Number(payAmount),
                },
                "Recorded cash/bank transfer payment."
              );
              setPayAmount("");
            }}
            className="lg:col-span-4 bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6 space-y-4 h-fit"
          >
            <h3 className="text-base font-extrabold text-[#2B1412]">
              Record Cash / POS Payment
            </h3>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Select Pupil *
              </label>
              <select
                value={payStudentId}
                onChange={(e) => setPayStudentId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              >
                {students.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.admissionNo})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Amount Paid (₦) *
              </label>
              <input
                type="number"
                min={100}
                required
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder="e.g. 50000"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-3 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-white text-xs font-extrabold"
            >
              {busy ? "Recording..." : "Update Tuition Ledger"}
            </button>
          </form>
        </div>
      )}

      {/* 6. PTA MINUTES PUBLISHER */}
      {activeView === "pta" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            postAdminAction(
              {
                action: "ADD_PTA",
                title: ptaTitle,
                meetingDate: ptaDate,
                summary: ptaSummary,
                resolutionsText: ptaResolutions,
              },
              "Published new PTA meeting minutes."
            );
            setPtaTitle("");
            setPtaDate("");
            setPtaSummary("");
            setPtaResolutions("");
          }}
          className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6 max-w-2xl space-y-4"
        >
          <h2 className="text-base font-extrabold text-[#2B1412]">
            Publish PTA Meeting Minutes
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Meeting Title *
              </label>
              <input
                type="text"
                required
                value={ptaTitle}
                onChange={(e) => setPtaTitle(e.target.value)}
                placeholder="e.g. 1st Term 2026/2027 General PTA Forum"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Meeting Date *
              </label>
              <input
                type="date"
                required
                value={ptaDate}
                onChange={(e) => setPtaDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#471E1B] mb-1">
              Executive Summary *
            </label>
            <textarea
              rows={3}
              required
              value={ptaSummary}
              onChange={(e) => setPtaSummary(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#471E1B] mb-1">
              Key Resolutions (One per line)
            </label>
            <textarea
              rows={3}
              value={ptaResolutions}
              onChange={(e) => setPtaResolutions(e.target.value)}
              placeholder="1. Morning gate closes at 7:45 AM prompt..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="px-6 py-3 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-white text-xs font-extrabold"
          >
            {busy ? "Publishing..." : "Publish to Public PTA Page"}
          </button>
        </form>
      )}
      <PaymentReceiptModal onClose={() => setActiveReceipt(null)} receipt={activeReceipt} />
    </PortalShell>
  );
}