"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, GraduationCap } from "lucide-react";
import PublicShell from "@/components/PublicShell";

const BANNER_BG_IMAGE = "/images/slide-3.jpg";

const PROGRAMS = [
  {
    id: "creche",
    title: "Creche & Playgroup (Ages 6 Months – 2 Years)",
    image: "/images/slide-5.jpg",
    badge: "Early Care",
    description:
      "Safe, warm, sensory-rich early care focused on motor skills, speech development, and social play.",
    highlights: [
      "Nurturing caregivers & clean sensory play spaces",
      "Guided nap routines, feeding & early speech cues",
    ],
  },
  {
    id: "nursery",
    title: "Nursery & Kindergarten (Ages 3 – 5 Years)",
    image: "/images/slide-6.jpg",
    badge: "Foundations",
    description:
      "Montessori-inspired phonics, early numeracy, handwriting readiness, creative arts, and moral instruction.",
    highlights: [
      "Letter sounds, reading readiness & number sense",
      "Rhymes, arts & crafts, and character building",
    ],
  },
  {
    id: "primary",
    title: "Primary School (Primary 1 – Primary 6)",
    image: "/images/slide-7.jpg",
    badge: "Upper & Lower Primary",
    description:
      "Comprehensive Nigerian & British-blended curriculum covering Mathematics, English, Basic Science & Tech, ICT, Quantitative & Verbal Reasoning.",
    highlights: [
      "20/20/60 continuous assessment & exam tracking",
      "Strong literacy, numeracy, ICT & Common Entrance prep",
    ],
  },
];

export default function AcademicsPage() {
  return (
    <PublicShell>
      <div className="bg-[#FDF8EE] text-[#2B1412]">
        {/* 1. ACADEMIC PROGRAMS HERO BANNER WITH BACKGROUND PICTURE */}
        <section className="relative bg-[#471E1B] text-[#FFFDF9] overflow-hidden border-b border-[#D99B26]/30">
          <img
            src={BANNER_BG_IMAGE}
            alt="Eli's Glory Kiddies School Academic Programs"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#3B1714]/95 via-[#471E1B]/85 to-[#5C2824]/75"
          />

          <div className="relative max-w-6xl mx-auto px-6 py-16 sm:py-20">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#E8B143] mb-3">
              CURRICULUM &amp; ASSESSMENT
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFFDF9]">
              Academic Programs
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#F5EBD6]/90 max-w-2xl leading-relaxed">
              Structured learning pathways with continuous 20/20/60 assessment tracking across every term.
            </p>
          </div>
        </section>

        {/* 2. THREE PROGRAM CARDS WITH DESCRIPTIVE PICTURES */}
        <section className="max-w-6xl mx-auto px-6 py-14 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PROGRAMS.map((program) => (
              <article
                key={program.id}
                className="bg-[#FFFDF9] border border-[#E8D7B7] rounded-3xl overflow-hidden shadow-xs hover:border-[#D99B26] hover:shadow-md transition flex flex-col"
              >
                {/* Descriptive Photo Frame */}
                <div className="relative h-48 w-full bg-[#F5EBD6] overflow-hidden border-b border-[#E8D7B7]">
                  <img
                    src={program.image}
                    alt={program.title}
                    className="w-full h-full object-cover object-center transition duration-500 hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#471E1B]/90 text-[#E8B143] text-[10px] font-extrabold uppercase tracking-wider border border-[#E8B143]/30">
                    {program.badge}
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#2B1412] leading-snug">
                      {program.title}
                    </h2>
                    <p className="mt-2.5 text-xs sm:text-sm text-stone-600 leading-relaxed">
                      {program.description}
                    </p>

                    <ul className="mt-4 space-y-2 text-xs text-[#471E1B] font-semibold">
                      {program.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#D99B26] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-[#E8D7B7]/70 flex items-center justify-between">
                    <Link
                      href="/admissions"
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5C2824] hover:text-[#8E413B] transition"
                    >
                      Apply for Admission
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <BookOpen className="w-4 h-4 text-[#D99B26]" />
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* 20/20/60 Assessment Strip */}
          <div className="mt-10 bg-[#FFFDF9] border border-[#E8D7B7] rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="h-11 w-11 rounded-xl bg-[#F5EBD6] border border-[#E8D7B7] flex items-center justify-center text-[#5C2824] shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-[#471E1B]">
                  20/20/60 Termly Assessment Standard
                </p>
                <p className="text-xs text-stone-600 mt-0.5">
                  1st Continuous Assessment (20%) + 2nd Continuous Assessment (20%) + Terminal Examination (60%) = 100%.
                </p>
              </div>
            </div>

            <Link
              href="/portal"
              className="px-4 py-2.5 rounded-xl bg-[#5C2824] hover:bg-[#471E1B] text-[#FFFDF9] text-xs font-extrabold transition shrink-0"
            >
              Open Student Portal
            </Link>
          </div>
        </section>
      </div>
    </PublicShell>
  );
}