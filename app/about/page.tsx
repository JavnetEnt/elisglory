import Link from "next/link";
import PublicShell from "@/components/PublicShell";
import AboutStatsBanner from "@/components/AboutStatsBanner";

const SCHOOL_BENEFITS = [
  {
    title: "Excellent Learning Environment",
    desc: "Safe, serene, and child-friendly classrooms at 7, Adeshanu Close, Agbado Station / Crossing, Ogun State.",
  },
  {
    title: "Qualified & Dedicated Teachers",
    desc: "Experienced, caring educators committed to individualized attention across Creche, Nursery, and Primary levels.",
  },
  {
    title: "Wide & Varied Curriculum",
    desc: "Balanced blend of literacy, numeracy, STEM, phonics, moral upbringing, and creative development.",
  },
  {
    title: "Holistic Education & Great Learning Tools",
    desc: "Modern instructional aids, continuous 20/20/60 assessment tracking, and strong character formation.",
  },
];

const SCHOOL_RULES = [
  "You must come to school by 7:45 AM.",
  "You must always be neat and well-groomed.",
  "You must not tell lies.",
  "You must obey the school bell promptly.",
  "You must be punctual to school and classes.",
  "No pupil should bully his or her schoolmate.",
  "You must respect and regard your teachers and seniors.",
  "You must put on white socks and black shoes.",
  "You must not go out during school hours without permission.",
];

export default function AboutPage() {
  return (
    <PublicShell>
      {/* 1. Editorial Page Banner + Breadcrumb */}
      <section className="bg-[#F5EBD6] border-b border-slate-200 py-12 px-6 text-center">
        <p className="text-xs uppercase tracking-widest text-amber-700 font-bold">
          Motto: &ldquo;Education is the Best Option&rdquo;
        </p>
        <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 mt-2">
          About Us
        </h1>
        <p className="text-xs text-[#FDF8EE]0 mt-3">
          <Link href="/" className="hover:text-[#73342F] font-medium">
            Home
          </Link>{" "}
          &rsaquo; <span className="text-slate-800 font-semibold">About Us</span>
        </p>
      </section>
<AboutStatsBanner />
   

      {/* 3. Centered Identity Header */}
      <section className="max-w-4xl mx-auto px-6 pt-14 pb-8 text-center">
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 uppercase">
          Eli&apos;s Glory Kiddies School
        </h2>
        <p className="text-sm md:text-base text-slate-600 mt-2">
          We nurture children to learn, to lead, to uphold core values, and to make a lasting difference.
        </p>
        <div className="flex items-center justify-center gap-2 mt-4">
          <span className="h-0.5 w-10 bg-amber-500 rounded-full" />
          <span className="h-3 w-3 rounded-full border-2 border-amber-500" />
          <span className="h-0.5 w-10 bg-amber-500 rounded-full" />
        </div>
      </section>

      {/* 4. Two-Column Split: Our History & School Features (Matching Reference Layout) */}
      <section className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left: Our History */}
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 uppercase tracking-wide">
              Our History
            </h3>
            <p className="text-xs uppercase tracking-widest text-amber-700 font-semibold mt-0.5">
              Quality Children Education Since 2009
            </p>
          </div>

          <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
            <p>
              <strong>Eli&apos;s Glory Kiddies School</strong> was founded in <strong>2009</strong> by
              our visionary Proprietress, <strong>Mrs. T.F. Amao</strong>, with a clear conviction
              captured in our enduring school motto:{" "}
              <em>&ldquo;Education is the Best Option.&rdquo;</em>
            </p>
            <p>
              Located at <strong>7, Adeshanu Close, Agbado Station (Agbado Crossing), Ogun State</strong>,
              the school began with a passion to provide young learners with a solid academic
              foundation paired with sound moral character, discipline, and confidence.
            </p>
            <p>
              Over the years, Eli&apos;s Glory Kiddies School has grown into a trusted educational
              home for families across Agbado and neighbouring communities—guiding children from{" "}
              <strong>Creche</strong> and <strong>Nursery / Kindergarten</strong> through{" "}
              <strong>Primary 1–6</strong> with dedicated teachers, structured continuous
              assessment, and a warm, supportive atmosphere.
            </p>
          </div>
        </div>

        {/* Right: School Features / Benefits */}
        <div className="space-y-4">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 uppercase tracking-wide">
              School Features
            </h3>
            <p className="text-xs uppercase tracking-widest text-amber-700 font-semibold mt-0.5">
              Why Parents Choose Eli&apos;s Glory
            </p>
          </div>

          <div className="divide-y divide-slate-200 bg-white rounded-2xl border border-slate-200 shadow-sm px-6">
            {SCHOOL_BENEFITS.map((item) => (
              <div key={item.title} className="py-4 space-y-1">
                <h4 className="font-bold text-[#471E1B] text-sm flex items-center gap-2">
                  <span className="inline-block w-2.5 h-0.5 bg-amber-500" />
                  {item.title}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed pl-4">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Official Mission & Vision Cards */}
      <section className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#471E1B] text-white p-8 rounded-2xl shadow-sm space-y-3">
          <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">
            Our Mission
          </span>
          <h3 className="text-xl font-extrabold">Equipping Lifelong Learners</h3>
          <p className="text-sm text-white/90 leading-relaxed">
            Our mission is to equip students with the knowledge and skills they need to
            participate in and contribute to the global community as lifelong learners, and to
            uphold the school&apos;s core values of <strong>respect</strong>,{" "}
            <strong>tolerance</strong>, and <strong>excellence</strong>.
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 p-8 rounded-2xl shadow-sm space-y-3">
          <span className="text-xs uppercase tracking-widest text-amber-800 font-bold">
            Our Vision
          </span>
          <h3 className="text-xl font-extrabold text-[#471E1B]">
            Vibrant &amp; Imaginative Growth
          </h3>
          <p className="text-sm text-slate-700 leading-relaxed">
            Our vision is to create a vibrant, imaginative learning environment where students
            can continue to grow <strong>intellectually</strong>, <strong>emotionally</strong>,
            and <strong>physically</strong>.
          </p>
        </div>
      </section>

      {/* 6. School Anthem, School Pledge & Rules & Regulations */}
      <section className="max-w-6xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* School Anthem */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="text-base font-extrabold text-[#471E1B] uppercase border-b border-[#F5EBD6] pb-2">
            School Anthem
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
            {`We are the children of Eli's School,
Faithful, honest and hardworking,
Teachers and Pupils in Eli's School
What a wonderful Eli's school!
Great! Great!! Eli's School
Great! Great!! Eli's School
What a wonderful Eli's school!`}
          </p>
        </div>

        {/* School Pledge */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="text-base font-extrabold text-[#471E1B] uppercase border-b border-[#F5EBD6] pb-2">
            School Pledge
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">
            {`I pledge to Eli's Glory Kiddies School,
To show the best in Education,
To be perfect,
To have strength and Power,
And obey laws and regulation,
And to excel the name of the school always,
So help me God.
Up School up Eli's!`}
          </p>
        </div>

        {/* Rules & Regulations */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="text-base font-extrabold text-[#471E1B] uppercase border-b border-[#F5EBD6] pb-2">
            Rules &amp; Regulations
          </h3>
          <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1.5">
            {SCHOOL_RULES.map((rule, idx) => (
              <li key={idx}>{rule}</li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7. Campus & Admissions CTA */}
      <section className="max-w-6xl mx-auto px-6 pt-4 pb-8">
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase text-amber-700">
              7, Adeshanu Close, Agbado Station / Crossing, Ogun State
            </p>
            <h3 className="text-lg font-extrabold text-slate-900 mt-1">
              Admissions in Progress — Creche, Nursery &amp; Primary
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Enquiries &amp; WhatsApp: <strong>0706-125-3082</strong>,{" "}
              <strong>0915-866-6992</strong>, <strong>0815-399-1192</strong>,{" "}
              <strong>0810-330-7591</strong>
            </p>
          </div>
          <Link
            href="/admissions"
            className="px-5 py-3 rounded-xl bg-[#5C2824] text-white text-sm font-bold hover:bg-[#73342F] transition"
          >
            Apply Online Now
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}