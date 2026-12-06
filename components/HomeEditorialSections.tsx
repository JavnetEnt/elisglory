"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";

interface NewsPost {
  id: string;
  day: string;
  month: string;
  category: string;
  title: string;
  excerpt: string;
  image: string;
  href: string;
}

const DEFAULT_NEWS_POSTS: NewsPost[] = [
  {
    id: "news-1",
    day: "12",
    month: "JANUARY",
    category: "School Newsletter",
    title: "Play Is Our Brain's Favorite Way Of Learning",
    excerpt:
      "Inside our Creche, Nursery, and Primary classrooms: how guided play, phonics, and hands-on discovery spark curiosity every morning.",
    image: "/images/slide-3.jpg",
    href: "/pta",
  },
  {
    id: "news-2",
    day: "11",
    month: "JANUARY",
    category: "Academics & 20/20/60",
    title: "Where Well Rounded Starts With Well Educated",
    excerpt:
      "Termly continuous assessment highlights, numeracy milestones, and how parents can track 20/20/60 progress on the student portal.",
    image: "/images/slide-1.jpg",
    href: "/academics",
  },
  {
    id: "news-3",
    day: "10",
    month: "JANUARY",
    category: "Admissions & PTA",
    title: "An Inspired Approach To Early Education",
    excerpt:
      "Welcoming new families to 7, Adeshanu Close, Agbado Station with safe learning spaces, moral values, and dedicated teachers.",
    image: "/images/slide-2.jpg",
    href: "/admissions",
  },
];

interface HomeEditorialSectionsProps {
  proprietressImage?: string;
  posts?: NewsPost[];
}

export default function HomeEditorialSections({
  proprietressImage = "/images/proprietress-amao.jpg",
  posts = DEFAULT_NEWS_POSTS,
}: HomeEditorialSectionsProps) {
  return (
    <div className="bg-[#FFFDF9] text-[#2B1412]">
      {/* 1. PROPRIETRESS QUOTE SECTION (MRS. T.F. AMAO) */}
      <section className="border-y border-[#E8D7B7] bg-[#FDF8EE] py-16 sm:py-20 px-6">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
          {/* Left Quote & Bio */}
          <div className="md:col-span-7 space-y-4">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#8E413B]">
              Eli&apos;s Glory Kiddies School • Agbado Station
            </p>

            <h2 className="text-xl sm:text-2xl font-extrabold uppercase tracking-wide text-[#5C2824]">
              MRS. T.F. AMAO
            </h2>

            <blockquote className="text-sm sm:text-base text-stone-700 leading-relaxed border-l-4 border-[#D99B26] pl-4 py-1">
              &ldquo;Every child arrives with a unique spark waiting to be nurtured. When home, school, and moral discipline walk together, we don&apos;t just teach lessons for today, we build confident, principled minds ready for every tomorrow.&rdquo;
            </blockquote>

            <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold text-[#471E1B]">
                  Proprietress
                </p>
                <p className="text-[11px] text-stone-500">
                  &ldquo;Education is the Best Option&rdquo;
                </p>
              </div>

              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#5C2824] hover:text-[#8E413B] transition"
              >
                About Our School
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Portrait with Soft Gold/Cream Frame */}
          <div className="md:col-span-5 flex justify-center">
            <div className="relative h-64 w-64 sm:h-72 sm:w-72 rounded-full bg-[#F5EBD6] border-4 border-[#FFFDF9] ring-2 ring-[#D99B26]/60 shadow-lg overflow-hidden flex items-center justify-center">
              <img
                src={proprietressImage}
                alt="Mrs. T.F. Amao — Proprietress, Eli's Glory Kiddies School"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. "WHAT'S NEW" SCHOOL NEWSLETTER & BLOG SECTION */}
      <section className="py-16 sm:py-20 px-6 bg-[#FFFDF9]">
        <div className="max-w-6xl mx-auto">
          {/* Centered Heading + Gold Divider */}
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-wide text-[#471E1B] uppercase">
              WHAT&apos;S NEW
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 mt-1.5">
              Keep up to date with the latest newsletters, events &amp; school blog
            </p>

            <div className="flex items-center justify-center gap-2 mt-4">
              <span className="h-px w-8 bg-[#D99B26]/60" />
              <span className="h-2.5 w-2.5 rounded-full border-2 border-[#D99B26]" />
              <span className="h-px w-8 bg-[#D99B26]/60" />
            </div>
          </div>

          {/* 3-Column Newsletter / Blog Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {posts.slice(0, 3).map((post) => (
              <article
                key={post.id}
                className="group bg-[#FFFDF9] rounded-2xl border border-[#E8D7B7]/80 hover:border-[#D99B26] transition overflow-hidden flex flex-col"
              >
                <Link
                  href={post.href}
                  className="relative h-48 w-full bg-[#F5EBD6] overflow-hidden block border-b border-[#E8D7B7]/60"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover object-center transition duration-500 group-hover:scale-105"
                  />
                </Link>

                <div className="pt-5 pb-6 px-5 flex-1 flex flex-col">
                  {/* Date Badge: Bold Gold Day + Muted Uppercase Month */}
                  <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-2xl font-extrabold text-[#D99B26] leading-none">
                      {post.day}
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-widest text-stone-400">
                      / {post.month}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-extrabold text-[#2B1412] group-hover:text-[#5C2824] transition leading-snug">
                    <Link href={post.href}>{post.title}</Link>
                  </h3>

                  <p className="mt-2.5 text-xs text-stone-500 leading-relaxed flex-1">
                    {post.excerpt}
                  </p>

                  <div className="mt-4 pt-3 border-t border-[#E8D7B7]/60 flex items-center justify-between text-[11px] font-bold text-[#8E413B]">
                    <span>{post.category}</span>
                    <Link
                      href={post.href}
                      className="inline-flex items-center gap-1 text-[#5C2824] hover:underline"
                    >
                      Read More
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Centered Pill CTA Button */}
          <div className="mt-12 text-center">
            <Link
              href="/pta"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full border border-[#5C2824] text-[#5C2824] hover:bg-[#5C2824] hover:text-[#FFFDF9] text-[11px] font-extrabold uppercase tracking-wider transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Go To School Blog &amp; Notices
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}