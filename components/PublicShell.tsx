"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SchoolCrest } from "@/components/brand/SchoolCrest";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/academics", label: "Academics" },
  { href: "/admissions", label: "Admissions" },
  { href: "/pta", label: "PTA & News" },
  { href: "/contact", label: "Contact" },
];

export default function PublicShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF8EE] text-[#2B1412]">
      {/* Top Info Strip */}
      <div className="bg-[#3B1714] text-[#F5EBD6] text-xs px-6 py-2">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>7, Adeshanu Close, Agbado Station (Agbado Crossing), Ogun State</span>
          <span className="font-semibold text-[#E8B143]">
            Tel / WhatsApp: 0706-125-3082 • 0915-866-6992
          </span>
        </div>
      </div>

      {/* Shared Navbar */}
      <header className="sticky top-0 z-40 bg-[#5C2824] text-white shadow-md border-b border-[#73342F]">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <SchoolCrest className="h-12 w-12 shrink-0" />
            <div className="flex flex-col">
              <span className="text-base md:text-lg font-extrabold tracking-tight text-white">
                Eli&apos;s Glory Kiddies School
              </span>
              <span className="text-[11px] uppercase tracking-widest text-[#F5EBD6] font-semibold">
                Education is the Best Option
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`transition ${
                    active ? "text-[#E8B143] underline underline-offset-8" : "text-white/90 hover:text-[#F5EBD6]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/portal"
              className="px-4 py-2 rounded-lg bg-[#FDF8EE] text-[#5C2824] font-extrabold hover:bg-[#F5EBD6] transition shadow-sm"
            >
              School Portal
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden px-3 py-1.5 rounded-lg bg-white/10 text-xs font-bold"
          >
            {mobileOpen ? "Close" : "Menu"}
          </button>
        </div>

        {/* Mobile Dropdown */}
        {mobileOpen && (
          <nav className="md:hidden bg-[#471E1B] px-6 pb-5 pt-2 space-y-2 border-t border-[#73342F] text-sm font-semibold">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block py-2 ${
                  pathname === item.href ? "text-[#E8B143]" : "text-white/90"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/portal"
              onClick={() => setMobileOpen(false)}
              className="block text-center mt-2 py-2.5 rounded-lg bg-[#FDF8EE] text-[#5C2824] font-extrabold"
            >
              School Portal Login
            </Link>
          </nav>
        )}
      </header>

      {/* Page Body */}
      <main className="flex-1">{children}</main>

      {/* Shared Footer */}
      <footer className="bg-[#471E1B] text-white py-10 px-6 mt-16 border-t-4 border-[#D99B26]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-sm border-b border-white/15 pb-8">
          <div className="flex items-start gap-3">
            <SchoolCrest className="h-12 w-12 shrink-0" />
            <div>
              <h3 className="font-extrabold text-base text-[#F5EBD6]">
                Eli&apos;s Glory Kiddies School
              </h3>
              <p className="text-white/80 text-xs mt-1.5 leading-relaxed">
                Founded in 2009 by Mrs. T.F. Amao. Motto: &ldquo;Education is the Best Option.&rdquo;
                7, Adeshanu Close, Agbado Station, Ogun State.
              </p>
            </div>
          </div>
          <div>
            <h4 className="font-bold text-[#E8B143] mb-2">Quick Links</h4>
            <ul className="space-y-1.5 text-xs text-white/85">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-[#E8B143]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-[#E8B143] mb-2">Portals &amp; Admissions</h4>
            <ul className="space-y-1.5 text-xs text-white/85">
              <li>
                <Link href="/admissions" className="hover:text-[#E8B143]">
                  Apply for 2026/2027 Session
                </Link>
              </li>
              <li>
                <Link href="/portal?role=student" className="hover:text-[#E8B143]">
                  Parent &amp; Pupil Portal
                </Link>
              </li>
              <li>
                <Link href="/portal?role=teacher" className="hover:text-[#E8B143]">
                  Staff &amp; Teacher Login
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <p className="text-center text-xs text-white/75 pt-6">
          &copy; 2026 Eli&apos;s Glory Kiddies School. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}