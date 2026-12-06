"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, Phone, Menu, X, GraduationCap, ShieldCheck, BookOpen } from "lucide-react";
import { SchoolCrest } from "./SchoolCrest";

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full shadow-sm">
      {/* Top Cream Utility Bar */}
      <div className="bg-brand-cream text-brand-espresso text-xs font-medium border-b border-brand-brown/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between">
          <div className="flex items-center gap-4 sm:gap-6">
            <Link
              href="/portal?role=student"
              className="inline-flex items-center gap-1.5 hover:text-brand-brown transition-colors font-semibold"
            >
              <GraduationCap className="w-3.5 h-3.5 text-brand-brown" />
              Student Portal
            </Link>
            <Link
              href="/portal?role=teacher"
              className="inline-flex items-center gap-1.5 hover:text-brand-brown transition-colors font-semibold"
            >
              <BookOpen className="w-3.5 h-3.5 text-brand-brown" />
              Teacher Portal
            </Link>
            <Link
              href="/portal?role=admin"
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-brand-brown transition-colors font-semibold"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-brand-brown" />
              School Admin
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-5 text-brand-espresso/90">
            <a
              href="mailto:info@elisgloryschool.edu.ng"
              className="inline-flex items-center gap-1.5 hover:text-brand-brown"
            >
              <Mail className="w-3.5 h-3.5 text-brand-brown" />
              info@elisgloryschool.edu.ng
            </a>
            <a
              href="tel:+2348000000000"
              className="inline-flex items-center gap-1.5 hover:text-brand-brown"
            >
              <Phone className="w-3.5 h-3.5 text-brand-brown" />
              +234 800 354 7456
            </a>
          </div>
        </div>
      </div>

      {/* Main White Navigation Bar with Angled Brown Crest Block */}
      <div className="bg-white relative">
        <div className="max-w-7xl mx-auto flex items-center justify-between h-20 pr-4 sm:pr-6 lg:pr-8">
          {/* Left Angled Brown Logo Container */}
          <Link
            href="/"
            className="relative h-full bg-brand-brown text-white flex items-center gap-3.5 pl-4 sm:pl-8 pr-12 sm:pr-16"
            style={{
              clipPath: "polygon(0 0, 100% 0, 91% 100%, 0% 100%)",
            }}
          >
            <SchoolCrest size={54} className="shrink-0 drop-shadow" />
            <div className="leading-tight">
              <span className="block font-extrabold text-base sm:text-lg tracking-tight">
                Eli&apos;s Glory
              </span>
              <span className="block text-xs sm:text-sm font-medium text-brand-cream">
                Kiddies School
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-brand-espresso">
            <Link href="/" className="text-brand-brown border-b-2 border-brand-brown pb-0.5">
              Home
            </Link>
            <Link href="#about" className="hover:text-brand-brown transition-colors">
              About Us
            </Link>
            <Link href="#academics" className="hover:text-brand-brown transition-colors">
              Academics
            </Link>
            <Link href="#pta-news" className="hover:text-brand-brown transition-colors">
              PTA &amp; News
            </Link>
            <Link href="#gallery" className="hover:text-brand-brown transition-colors">
              Gallery
            </Link>
            <Link href="#contact" className="hover:text-brand-brown transition-colors">
              Contact
            </Link>
          </nav>

          {/* Right CTA Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/portal?role=student"
              className="px-4 py-2.5 rounded-full text-sm font-semibold border border-brand-brown text-brand-brown hover:bg-brand-cream transition-colors"
            >
              Pay Fees
            </Link>
            <Link
              href="#admissions"
              className="px-5 py-2.5 rounded-full text-sm font-semibold bg-brand-brown text-white hover:bg-brand-brown-dark transition-colors shadow-sm"
            >
              Admission
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-brand-brown hover:bg-brand-cream"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-brand-cream px-6 py-5 space-y-3 shadow-lg">
            <Link href="/" onClick={() => setMobileOpen(false)} className="block font-semibold text-brand-brown">
              Home
            </Link>
            <Link href="#about" onClick={() => setMobileOpen(false)} className="block font-medium text-brand-espresso">
              About Us
            </Link>
            <Link href="#academics" onClick={() => setMobileOpen(false)} className="block font-medium text-brand-espresso">
              Academics
            </Link>
            <Link href="#pta-news" onClick={() => setMobileOpen(false)} className="block font-medium text-brand-espresso">
              PTA &amp; News
            </Link>
            <Link href="#gallery" onClick={() => setMobileOpen(false)} className="block font-medium text-brand-espresso">
              Gallery
            </Link>
            <div className="pt-3 border-t border-brand-cream flex flex-col gap-2.5">
              <Link
                href="/portal"
                className="w-full text-center py-2.5 rounded-full bg-brand-brown text-white font-semibold text-sm"
              >
                Open School Portal
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}