import { Suspense } from "react";
import { connection } from "next/server";
import PublicShell from "@/components/PublicShell";
import { prisma } from "@/lib/prisma";

interface PtaMinuteItem {
  id: string;
  title: string;
  summary: string;
  resolutions: string[];
  meetingDate: string;
}

async function PtaPublicContent() {
  await connection();

  let minutes: PtaMinuteItem[] = [];

  try {
    minutes = await prisma.ptaMinute.findMany({
      orderBy: { createdAt: "desc" },
    });
  } catch (err) {
    console.error("Error loading PTA minutes:", err);
  }

  return (
    <>
      {/* PTA HERO BANNER WITH BACKGROUND PICTURE */}
      <section className="relative bg-[#471E1B] text-[#FFFDF9] overflow-hidden border-b border-[#D99B26]/30">
        <img
          src="/images/pta-banner.jpg"
          alt="Eli's Glory Kiddies School PTA Noticeboard & Minutes"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#3B1714]/95 via-[#471E1B]/85 to-[#5C2824]/75"
        />

        <div className="relative max-w-6xl mx-auto px-6 py-16 sm:py-20">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#E8B143] mb-3">
            PARENT-TEACHER ASSOCIATION
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#FFFDF9]">
            PTA Noticeboard &amp; Minutes
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#F5EBD6]/90 max-w-2xl leading-relaxed">
            Official resolutions, termly briefings, and announcements from school management.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-12 space-y-4">
        {minutes.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-sm text-slate-600">
            No PTA meeting minutes have been published yet.
          </div>
        ) : (
          minutes.map((item) => (
            <article
              key={item.id}
              className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3"
            >
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900">
                {item.meetingDate}
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">
                {item.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {item.summary}
              </p>
              {item.resolutions.length > 0 && (
                <ul className="list-disc list-inside text-xs text-slate-700 space-y-1 pt-2 border-t border-[#F5EBD6]">
                  {item.resolutions.map((res, i) => (
                    <li key={i}>{res}</li>
                  ))}
                </ul>
              )}
            </article>
          ))
        )}
      </section>
    </>
  );
}

export default function PtaPublicPage() {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <div className="max-w-5xl mx-auto px-6 py-16 text-xs font-bold text-[#471E1B]">
            Loading PTA Noticeboard &amp; Minutes...
          </div>
        }
      >
        <PtaPublicContent />
      </Suspense>
    </PublicShell>
  );
}