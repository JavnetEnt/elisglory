"use client";

import { useState } from "react";
import Link from "next/link";
import { Camera, CheckCircle2, ArrowLeft } from "lucide-react";
import { compressPassportImage } from "@/lib/image-utils";

const CLASS_OPTIONS = [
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

export default function AdmissionsPage() {
  const [form, setForm] = useState({
    childName: "",
    dateOfBirth: "",
    gender: "Female",
    applyingClass: "Primary 1",
    previousSchool: "",
    parentName: "",
    parentPhone: "",
    parentEmail: "",
    address: "",
    passportUrl: "",
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [submittedRef, setSubmittedRef] = useState("");

  async function handlePassportSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const compressed = await compressPassportImage(file);
      setForm((prev) => ({ ...prev, passportUrl: compressed }));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Could not process passport photo.");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const res = await fetch("/api/admission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit application.");
      } else {
        setSubmittedRef(data.applicationId.slice(-8).toUpperCase());
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FDF8EE] text-[#2B1412]">
      <header className="bg-[#471E1B] text-white px-6 py-5 shadow">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#E8B143] font-semibold">
              Eli&apos;s Glory Kiddies School • 2026/2027 Session
            </p>
            <h1 className="text-2xl font-extrabold">Online Admission Application</h1>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E8B143] hover:text-amber-200"
          >
            <ArrowLeft className="w-4 h-4" />
            Home
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 md:py-10">
        {submittedRef ? (
          <div className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-3xl p-8 text-center space-y-4 shadow-sm">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
            <h2 className="text-2xl font-extrabold text-[#471E1B]">
              Application Submitted Successfully!
            </h2>
            <p className="text-sm text-stone-600 max-w-md mx-auto">
              Reference ID: <strong className="text-[#471E1B]">{submittedRef}</strong>. Once approved by the Headmaster, your child&apos;s Admission Number and passport photo will appear on the Student Portal.
            </p>
            <Link
              href="/portal?role=student"
              className="inline-block px-6 py-3 rounded-xl bg-[#5C2824] text-white text-xs font-extrabold"
            >
              Go to Student Portal
            </Link>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-3xl p-6 md:p-8 space-y-6 shadow-sm"
          >
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700">
                {error}
              </div>
            )}

            {/* Child Passport Upload */}
            <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-[#FDF8EE] border border-[#E8D7B7]">
              <div className="h-24 w-24 rounded-2xl bg-[#F5EBD6] border-2 border-dashed border-[#D99B26] overflow-hidden flex items-center justify-center shrink-0">
                {form.passportUrl ? (
                  <img
                    src={form.passportUrl}
                    alt="Pupil Passport Preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <Camera className="w-7 h-7 text-[#8E413B]" />
                )}
              </div>
              <div className="text-center sm:text-left space-y-1.5">
                <p className="text-sm font-extrabold text-[#471E1B]">
                  Pupil Passport Photograph
                </p>
                <p className="text-xs text-stone-500">
                  Upload a clear front-facing passport photo (JPG or PNG). It will display on your child&apos;s portal ID card.
                </p>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-white text-xs font-bold cursor-pointer transition">
                  <Camera className="w-3.5 h-3.5 text-[#E8B143]" />
                  {form.passportUrl ? "Change Passport Photo" : "Upload Passport Photo"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePassportSelect}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1">
                  Child&apos;s Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.childName}
                  onChange={(e) => setForm({ ...form, childName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1">
                  Date of Birth *
                </label>
                <input
                  type="date"
                  required
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1">
                  Gender *
                </label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
                >
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1">
                  Applying Class *
                </label>
                <select
                  value={form.applyingClass}
                  onChange={(e) => setForm({ ...form, applyingClass: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
                >
                  {CLASS_OPTIONS.map((cls) => (
                    <option key={cls} value={cls}>
                      {cls}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1">
                  Parent / Guardian Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.parentName}
                  onChange={(e) => setForm({ ...form, parentName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1">
                  Parent Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.parentPhone}
                  onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1">
                  Parent Email
                </label>
                <input
                  type="email"
                  value={form.parentEmail}
                  onChange={(e) => setForm({ ...form, parentEmail: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#471E1B] mb-1">
                  Previous School (Optional)
                </label>
                <input
                  type="text"
                  value={form.previousSchool}
                  onChange={(e) => setForm({ ...form, previousSchool: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#471E1B] mb-1">
                Home Residential Address *
              </label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FDF8EE] border border-[#E8D7B7] text-xs font-semibold"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3.5 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-white text-sm font-extrabold transition"
            >
              {busy ? "Submitting Application..." : "Submit Admission Form"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}