"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Clock,
  MailOpen,
  MapPin,
  School,
} from "lucide-react";
import PublicShell from "@/components/PublicShell";

const INFO_ITEMS = [
  {
    title: "ADDRESS",
    icon: School,
    lines: [
      "Eli's Glory Kiddies School,",
      "7, Adeshanu Close, Agbado Station,",
      "Ogun State, Nigeria",
    ],
  },
  {
    title: "PHONE & EMAIL",
    icon: MailOpen,
    lines: [
      "+234 706 125 3082",
      "+234 810 330 7591",
      "info@elisgloryschool.edu.ng",
    ],
  },
  {
    title: "SCHOOL HOURS",
    icon: Clock,
    lines: [
      "Monday – Friday,",
      "7:30 am – 4:00 pm",
      "Weekend Closed",
    ],
  },
  {
    title: "CRECHE & AFTER-SCHOOL",
    icon: Clock,
    lines: [
      "Monday – Friday,",
      "7:15 am – 4:00 pm",
      "Weekend Closed",
    ],
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;

    setSending(true);
    await new Promise((r) => setTimeout(r, 600));
    setSending(false);
    setSent(true);
    setForm({ name: "", email: "", subject: "", message: "" });
  }

  function handleNewsletterSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  }

  return (
    <PublicShell>
      <div className="bg-[#FFFDF9] text-[#2B1412]">
        {/* 1. FULL-WIDTH TOP MAP BANNER WITH CENTERED CIRCULAR PIN */}
        <section className="relative w-full h-72 sm:h-80 md:h-96 bg-[#F5EBD6] overflow-hidden border-b border-[#E8D7B7]">
          <iframe
            title="Eli's Glory Kiddies School Location Map"
            src="https://www.openstreetmap.org/export/embed.html?bbox=3.2650%2C6.6950%2C3.3150%2C6.7250&layer=mapnik"
            className="w-full h-full border-0 opacity-85 sepia-[.18] contrast-[.98]"
            loading="lazy"
          />

          <div className="pointer-events-none absolute inset-0 bg-[#FDF8EE]/15 flex items-center justify-center">
            <div className="relative flex flex-col items-center">
              <div className="h-16 w-16 rounded-full bg-[#471E1B]/95 border-4 border-[#FFFDF9] shadow-xl flex items-center justify-center ring-4 ring-[#D99B26]/40">
                <div className="h-9 w-9 rounded-full border border-[#E8B143]/70 flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-[#E8B143]" />
                </div>
              </div>
              <span className="mt-2 px-3 py-1 rounded-full bg-[#471E1B] text-[#FFFDF9] text-[10px] font-extrabold tracking-wide shadow">
                7, Adeshanu Close, Agbado Station
              </span>
            </div>
          </div>
        </section>

        {/* 2. FOUR-COLUMN CIRCULAR ICON INFO STRIP */}
        <section className="max-w-5xl mx-auto w-full px-6 pt-16 pb-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-center">
            {INFO_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex flex-col items-center">
                  <div className="h-16 w-16 rounded-full bg-[#FDF8EE] border border-[#E8D7B7] shadow-2xs flex items-center justify-center mb-5 text-[#5C2824]">
                    <Icon className="w-7 h-7 stroke-[1.6]" />
                  </div>
                  <h2 className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#471E1B] mb-2.5">
                    {item.title}
                  </h2>
                  <div className="space-y-1 text-xs text-stone-500 leading-relaxed">
                    {item.lines.map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. CENTERED "SAY HELLO!" CONTACT FORM */}
        <section className="max-w-xl mx-auto w-full px-6 pt-6 pb-20">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wide text-[#471E1B]">
              SAY HELLO!
            </h2>
            <p className="text-xs text-stone-500 mt-1.5">
              We would love to hear from you!
            </p>

            <div className="flex items-center justify-center gap-2 mt-4">
              <span className="h-px w-8 bg-[#D99B26]/60" />
              <span className="h-2.5 w-2.5 rounded-full border-2 border-[#D99B26]" />
              <span className="h-px w-8 bg-[#D99B26]/60" />
            </div>
          </div>

          {sent && (
            <div className="mb-6 p-4 rounded-2xl bg-[#F5EBD6] border border-[#D99B26] text-xs font-bold text-[#471E1B] flex items-center justify-center gap-2 text-center">
              <CheckCircle2 className="w-4 h-4 text-[#5C2824] shrink-0" />
              <span>
                Thank you! Your message has been received by Eli&apos;s Glory Kiddies School.
              </span>
            </div>
          )}

          <form onSubmit={handleContactSubmit} className="space-y-4">
            <input
              type="text"
              required
              placeholder="Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-6 py-3.5 rounded-full bg-[#F5EBD6]/65 border border-[#E8D7B7]/80 text-xs font-semibold text-[#2B1412] placeholder:text-stone-500 focus:outline-none focus:border-[#5C2824] focus:bg-[#FDF8EE] transition"
            />

            <input
              type="email"
              required
              placeholder="Email *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-6 py-3.5 rounded-full bg-[#F5EBD6]/65 border border-[#E8D7B7]/80 text-xs font-semibold text-[#2B1412] placeholder:text-stone-500 focus:outline-none focus:border-[#5C2824] focus:bg-[#FDF8EE] transition"
            />

            <input
              type="text"
              placeholder="Subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="w-full px-6 py-3.5 rounded-full bg-[#F5EBD6]/65 border border-[#E8D7B7]/80 text-xs font-semibold text-[#2B1412] placeholder:text-stone-500 focus:outline-none focus:border-[#5C2824] focus:bg-[#FDF8EE] transition"
            />

            <textarea
              rows={7}
              required
              placeholder="Message *"
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full px-6 py-4 rounded-2xl bg-[#F5EBD6]/65 border border-[#E8D7B7]/80 text-xs font-semibold text-[#2B1412] placeholder:text-stone-500 focus:outline-none focus:border-[#5C2824] focus:bg-[#FDF8EE] transition"
            />

            <div className="pt-2">
              <button
                type="submit"
                disabled={sending}
                className="px-8 py-3.5 rounded-full bg-[#5C2824] hover:bg-[#471E1B] text-[#FFFDF9] text-xs font-extrabold uppercase tracking-wider shadow-sm transition disabled:opacity-60"
              >
                {sending ? "Sending..." : "Send Message"}
              </button>
            </div>
          </form>
        </section>

        {/* 4. BOTTOM "WANT TO HEAR FROM US?" NEWSLETTER BAND */}
        <section className="bg-[#FDF8EE] border-t border-[#E8D7B7] py-10 px-6">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-center gap-6">
            <div className="h-16 w-16 rounded-full bg-[#FFFDF9] border border-[#E8D7B7] shadow-2xs flex items-center justify-center text-[#5C2824] shrink-0">
              <MailOpen className="w-7 h-7 stroke-[1.6]" />
            </div>

            <div className="w-full max-w-md text-center md:text-left">
              <h3 className="text-lg sm:text-xl font-extrabold text-[#471E1B] mb-2.5 text-center">
                Want to Hear From Us?
              </h3>

              {subscribed ? (
                <p className="text-xs font-bold text-emerald-700 text-center py-2.5">
                  Subscribed! You&apos;ll receive termly school updates &amp; PTA notices.
                </p>
              ) : (
                <form
                  onSubmit={handleNewsletterSubmit}
                  className="flex items-center bg-[#FFFDF9] border border-[#E8D7B7] rounded-full p-1 shadow-2xs"
                >
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="Your email address"
                    className="flex-1 bg-transparent px-4 py-2 text-xs font-semibold text-[#2B1412] placeholder:text-stone-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#5C2824] hover:bg-[#471E1B] text-[#FFFDF9] text-[11px] font-extrabold uppercase tracking-wider transition shrink-0"
                  >
                    Sign Up
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}