import Link from "next/link";
import { GraduationCap } from "lucide-react";
import PublicShell from "@/components/PublicShell";
import HeroSlider from "@/components/HeroSlider";
import HomeEditorialSections from "@/components/HomeEditorialSections";

export default function HomePage() {
  return (
    <PublicShell>
      {/* 1. Full-Bleed Animated Hero Slider */}
      <HeroSlider />

      {/* 2. Full-Width "ENROLL A CHILD" Callout Strip (Matching Reference Layout) */}
      <section className="bg-[#471E1B] text-white py-7 px-6 border-b-4 border-[#D99B26]">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="h-14 w-14 rounded-full bg-[#FDF8EE] text-[#5C2824] flex items-center justify-center shrink-0 shadow">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-extrabold tracking-wide uppercase text-[#FFFDF9]">
                Enroll a Child
              </h2>
              <p className="text-xs md:text-sm text-[#F5EBD6]/85 mt-0.5">
                We provide the perfect foundation for your child every day — Creche, Nursery &amp; Primary.
              </p>
            </div>
          </div>

          <Link
            href="/admissions"
            className="px-6 py-2.5 rounded-full border border-[#FDF8EE]/80 text-[#FDF8EE] text-xs font-extrabold uppercase tracking-wider hover:bg-[#FDF8EE] hover:text-[#471E1B] transition shrink-0"
          >
            Enroll Now
          </Link>
        </div>
      </section>

      {/* 3. Explore School Sections on Warm Cream Canvas */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-widest text-[#73342F] font-bold">
            Discover Eli&apos;s Glory Kiddies School
          </p>
          <h2 className="text-3xl font-extrabold text-[#2B1412] mt-1">
            Built for Academic &amp; Moral Excellence
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#FFFDF9] p-7 rounded-2xl border border-[#E8D7B7] shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#5C2824] bg-[#F5EBD6] px-2.5 py-1 rounded">
                Founded 2009
              </span>
              <h3 className="text-xl font-extrabold text-[#2B1412] pt-1">About Our School</h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Founded by Mrs. T.F. Amao at 7, Adeshanu Close, Agbado Station, Ogun State.
                Read our Mission, Vision, School Anthem, and Pledge.
              </p>
            </div>
            <Link
              href="/about"
              className="inline-block text-sm font-bold text-[#5C2824] hover:text-[#8E413B]"
            >
              Read About Us →
            </Link>
          </div>

          <div className="bg-[#FFFDF9] p-7 rounded-2xl border border-[#E8D7B7] shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#5C2824] bg-[#F5EBD6] px-2.5 py-1 rounded">
                Creche • Nursery • Primary
              </span>
              <h3 className="text-xl font-extrabold text-[#2B1412] pt-1">Academic Programs</h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Explore our early-childhood and primary curriculum, qualified teachers, and
                20/20/60 continuous assessment system.
              </p>
            </div>
            <Link
              href="/academics"
              className="inline-block text-sm font-bold text-[#5C2824] hover:text-[#8E413B]"
            >
              View Academics →
            </Link>
          </div>
          
          <div className="bg-[#FFFDF9] p-7 rounded-2xl border border-[#E8D7B7] shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-bold text-[#5C2824] bg-[#F5EBD6] px-2.5 py-1 rounded">
                Parents &amp; Community
              </span>
              <h3 className="text-xl font-extrabold text-[#2B1412] pt-1">PTA &amp; Notices</h3>
              <p className="text-sm text-stone-600 leading-relaxed">
                Stay informed with official PTA meeting minutes, resolutions, and termly
                announcements from school management.
              </p>
            </div>
            <Link
              href="/pta"
              className="inline-block text-sm font-bold text-[#5C2824] hover:text-[#8E413B]"
            >
              Open PTA Noticeboard →
            </Link>
          </div>
        </div>
      </section>.

      <HomeEditorialSections />
    </PublicShell>
  );
}