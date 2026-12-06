"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  User,
  UserPlus,
} from "lucide-react";
import SchoolCrest from "@/components/SchoolCrest";
import { compressPassportImage } from "@/lib/image-utils";

type PortalRole = "student" | "teacher" | "admin";
type AuthMode = "login" | "register";

const ROLE_CONFIG: Record<
  PortalRole,
  {
    title: string;
    subtitle: string;
    idLabel: string;
    placeholder: string;
    demoId: string;
    demoPass: string;
  }
> = {
  student: {
    title: "Student / Parent Portal",
    subtitle:
      "Check 20/20/60 terminal results, daily roll call attendance, homework assignments, and online Paystack school fees.",
    idLabel: "Admission Number or Parent Email",
    placeholder: "e.g. EGKS/2026/014",
    demoId: "EGKS/2026/014",
    demoPass: "password123",
  },
  teacher: {
    title: "Class & Subject Teacher Portal",
    subtitle:
      "Record 1st CA, 2nd CA, and Exam scores, mark morning roll call attendance, and publish class homework.",
    idLabel: "Staff Email Address",
    placeholder: "e.g. t.adebayo@elisgloryschool.edu.ng",
    demoId: "t.adebayo@elisgloryschool.edu.ng",
    demoPass: "password123",
  },
  admin: {
    title: "Headmaster & Bursar Console",
    subtitle:
      "Review online admissions, approve terminal broadsheets, manage class arms, and track Paystack tuition settlements.",
    idLabel: "Admin / HM Email Address",
    placeholder: "e.g. admin@elisgloryschool.edu.ng",
    demoId: "admin@elisgloryschool.edu.ng",
    demoPass: "password123",
  },
};

const CLASS_ARMS = [
  "Creche / Playgroup",
  "Nursery 1",
  "Nursery 2",
  "Kindergarten (KG)",
  "Primary 1",
  "Primary 2",
  "Primary 3",
  "Primary 4",
  "Primary 5",
  "Primary 6",
];

function PortalLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = useState<AuthMode>("login");
  const [role, setRole] = useState<PortalRole>("student");

  // Login states
  const [identifier, setIdentifier] = useState(ROLE_CONFIG.student.demoId);
  const [password, setPassword] = useState(ROLE_CONFIG.student.demoPass);
  const [showPass, setShowPass] = useState(false);

  // Registration states
  const [fullName, setFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [staffTitle, setStaffTitle] = useState("Class Teacher");
  const [classArmName, setClassArmName] = useState("Primary 1");
  const [regPassword, setRegPassword] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const paramRole = searchParams.get("role")?.toLowerCase();
    if (
      paramRole === "student" ||
      paramRole === "teacher" ||
      paramRole === "admin"
    ) {
      setRole(paramRole);
      setIdentifier(ROLE_CONFIG[paramRole].demoId);
      setPassword(ROLE_CONFIG[paramRole].demoPass);
    }
    const paramMode = searchParams.get("mode")?.toLowerCase();
    if (paramMode === "register") {
      setMode("register");
    }
  }, [searchParams]);

  function handleRoleChange(nextRole: PortalRole) {
    setRole(nextRole);
    setIdentifier(ROLE_CONFIG[nextRole].demoId);
    setPassword(ROLE_CONFIG[nextRole].demoPass);
    setStaffTitle(
      nextRole === "admin" ? "Headmaster (HM)" : "Class Teacher"
    );
    setError("");
  }

  async function handlePassportSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const compressed = await compressPassportImage(file);
      setAvatarUrl(compressed);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Could not process passport photo."
      );
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, identifier, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(
          data.error || "Invalid credentials. Please check and try again."
        );
        setLoading(false);
        return;
      }

      window.location.href = data.redirectTo || `/portal/${role}`;
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          name: fullName,
          email: regEmail,
          phone: regPhone,
          staffTitle,
          classArmName,
          password: regPassword,
          avatarUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to complete registration.");
        setLoading(false);
        return;
      }

      window.location.href = data.redirectTo || `/portal/${role}`;
      router.refresh();
    } catch {
      setError("Network error during registration. Please try again.");
      setLoading(false);
    }
  }

  const activeConfig = ROLE_CONFIG[role];

  return (
    <div className="min-h-screen bg-[#FDF8EE] flex flex-col items-center justify-center p-4 md:p-8 text-[#2B1412]">
      {/* Back to School Website */}
      <div className="w-full max-w-4xl mb-4 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#5C2824] hover:text-[#8E413B] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Eli&apos;s Glory Homepage
        </Link>
        <span className="text-[11px] font-semibold text-stone-500 hidden sm:inline">
          7, Adeshanu Close, Agbado Station, Ogun State
        </span>
      </div>

      {/* Main Split Card */}
      <div className="w-full max-w-4xl bg-[#FFFDF9] rounded-3xl border border-[#E8D7B7] shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Branding Panel — Deep Maroon + Gold + Cream */}
        <div className="md:col-span-5 bg-gradient-to-br from-[#471E1B] via-[#5C2824] to-[#3B1714] text-white p-8 md:p-10 flex flex-col items-center justify-between text-center relative">
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-[#E8B143]/20 text-[#E8B143] border border-[#E8B143]/40">
              Est. 2009 • Ogun State
            </span>
          </div>

          <div className="my-8 flex flex-col items-center space-y-4">
            <SchoolCrest size={112} />
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#FFFDF9]">
                Eli&apos;s Glory Kiddies School
              </h1>
              <p className="text-xs italic text-[#E8B143] mt-1">
                &ldquo;Education is the Best Option&rdquo;
              </p>
            </div>
            <p className="text-xs text-[#F5EBD6]/85 leading-relaxed max-w-xs pt-2">
              {activeConfig.subtitle}
            </p>
          </div>

          <div className="w-full pt-4 border-t border-white/15 text-[11px] text-[#F5EBD6]/75">
            Creche • Nursery • Primary 1–6
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-center bg-[#FFFDF9]">
          <div className="flex flex-col items-center text-center mb-5">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#5C2824]">
              ELI&apos;S GLORY PORTAL
            </p>
            <div className="mt-2">
              <SchoolCrest size={56} />
            </div>
          </div>

          {/* Auth Mode Tabs: Sign In vs Register */}
          <div className="flex items-center justify-center gap-6 border-b border-[#E8D7B7] mb-5">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`pb-2.5 text-xs font-extrabold transition border-b-2 ${
                mode === "login"
                  ? "border-[#5C2824] text-[#471E1B]"
                  : "border-transparent text-stone-400 hover:text-[#5C2824]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`pb-2.5 text-xs font-extrabold transition border-b-2 ${
                mode === "register"
                  ? "border-[#5C2824] text-[#471E1B]"
                  : "border-transparent text-stone-400 hover:text-[#5C2824]"
              }`}
            >
              Register Account (with Passport)
            </button>
          </div>

          {/* Role Switcher Pills */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F5EBD6] border border-[#E8D7B7] mb-5">
            {(["student", "teacher", "admin"] as PortalRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleRoleChange(r)}
                className={`py-2 rounded-lg text-xs font-extrabold capitalize transition ${
                  role === r
                    ? "bg-[#5C2824] text-[#FFFDF9] shadow-sm"
                    : "text-[#5C2824] hover:bg-[#FDF8EE]"
                }`}
              >
                {r === "student"
                  ? "Student"
                  : r === "teacher"
                  ? "Teacher"
                  : "Admin / HM"}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm sm:text-base font-extrabold text-[#2B1412]">
              {mode === "login"
                ? activeConfig.title
                : `Register ${
                    role === "student"
                      ? "Pupil"
                      : role === "teacher"
                      ? "Teacher"
                      : "Admin / HM"
                  } Profile`}
            </h2>
            <span className="text-[11px] font-semibold text-[#8E413B]">
              2026/2027 Session
            </span>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          {mode === "login" ? (
            /* ================= LOGIN FORM ================= */
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1.5">
                  {activeConfig.idLabel}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={activeConfig.placeholder}
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-sm font-semibold text-[#2B1412] focus:outline-none focus:border-[#5C2824]"
                  />
                  <User className="w-4 h-4 text-[#8E413B] absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-sm font-semibold text-[#2B1412] focus:outline-none focus:border-[#5C2824]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    aria-label="Toggle password visibility"
                    className="text-[#8E413B] hover:text-[#471E1B] absolute right-3.5 top-1/2 -translate-y-1/2"
                  >
                    {showPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-[#FFFDF9] font-extrabold text-sm tracking-wide shadow-md transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-[#E8B143]" />
                {loading ? "Signing In..." : `Login to ${activeConfig.title}`}
              </button>

              <p className="text-center text-[11px] text-stone-500 pt-1 flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#8E413B]" />
                Demo credentials pre-filled — or switch to Register above
              </p>
            </form>
          ) : (
            /* ================= REGISTRATION FORM WITH PASSPORT ================= */
            <form onSubmit={handleRegister} className="space-y-3.5">
              {/* Passport Photo Upload Box */}
              <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#FDF8EE] border border-[#E8D7B7]">
                <div className="h-16 w-16 rounded-full bg-[#F5EBD6] border-2 border-[#D99B26] overflow-hidden flex items-center justify-center shrink-0">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Passport Preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Camera className="w-6 h-6 text-[#8E413B]" />
                  )}
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-extrabold text-[#471E1B]">
                    Passport Photograph
                  </p>
                  <p className="text-[11px] text-stone-500 leading-tight">
                    Appears on your portal sidebar &amp; ID badge.
                  </p>
                  <label className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#5C2824] hover:bg-[#471E1B] text-white text-[11px] font-bold cursor-pointer transition">
                    <Camera className="w-3 h-3 text-[#E8B143]" />
                    {avatarUrl ? "Change Photo" : "Upload Passport"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePassportSelect}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#471E1B] mb-1">
                    {role === "student" ? "Pupil Full Name *" : "Staff Full Name *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={
                      role === "student"
                        ? "e.g. Chidinma Okafor"
                        : "e.g. Mrs. Funke Adebayo"
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold text-[#2B1412] focus:outline-none focus:border-[#5C2824]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#471E1B] mb-1">
                    {role === "student" ? "Parent / Pupil Email *" : "Staff Email *"}
                  </label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="name@elisgloryschool.edu.ng"
                    className="w-full px-3 py-2 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold text-[#2B1412] focus:outline-none focus:border-[#5C2824]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#471E1B] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="0803 000 0000"
                    className="w-full px-3 py-2 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold text-[#2B1412] focus:outline-none focus:border-[#5C2824]"
                  />
                </div>

                {role === "student" ? (
                  <div>
                    <label className="block text-[11px] font-bold text-[#471E1B] mb-1">
                      Class Arm *
                    </label>
                    <select
                      value={classArmName}
                      onChange={(e) => setClassArmName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold text-[#2B1412] focus:outline-none focus:border-[#5C2824]"
                    >
                      {CLASS_ARMS.map((cls) => (
                        <option key={cls} value={cls}>
                          {cls}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block text-[11px] font-bold text-[#471E1B] mb-1">
                      Staff Designation *
                    </label>
                    <select
                      value={staffTitle}
                      onChange={(e) => setStaffTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold text-[#2B1412] focus:outline-none focus:border-[#5C2824]"
                    >
                      {role === "admin" ? (
                        <>
                          <option value="Headmaster (HM)">Headmaster (HM)</option>
                          <option value="School Bursar">School Bursar</option>
                          <option value="Proprietor / Director">
                            Proprietor / Director
                          </option>
                        </>
                      ) : (
                        <>
                          <option value="Class Teacher">Class Teacher</option>
                          <option value="Subject Teacher">Subject Teacher</option>
                          <option value="Assistant Teacher">
                            Assistant Teacher
                          </option>
                        </>
                      )}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#471E1B] mb-1">
                  Create Password (min. 6 characters) *
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Choose a secure password"
                    className="w-full pl-3 pr-10 py-2 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold text-[#2B1412] focus:outline-none focus:border-[#5C2824]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    aria-label="Toggle password visibility"
                    className="text-[#8E413B] hover:text-[#471E1B] absolute right-3 top-1/2 -translate-y-1/2"
                  >
                    {showPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-[#FFFDF9] font-extrabold text-xs sm:text-sm tracking-wide shadow-md transition disabled:opacity-60 flex items-center justify-center gap-2"
              >
                <UserPlus className="w-4 h-4 text-[#E8B143]" />
                {loading
                  ? "Creating Portal Account..."
                  : "Create Account & Enter Portal"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PortalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDF8EE] flex items-center justify-center text-sm font-bold text-[#5C2824]">
          Loading Eli&apos;s Glory Portal...
        </div>
      }
    >
      <PortalLoginContent />
    </Suspense>
  );
}