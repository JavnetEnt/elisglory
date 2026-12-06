"use client";

import { useEffect, useState } from "react";
import { Users, BookOpen, Award, ShieldCheck } from "lucide-react";

const BANNER_IMAGES = [
  {
    src: "/images/slide-1.gif",
    fallback:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1800&q=80",
  },
  {
    src: "/images/slide-2.gif",
    fallback:
      "https://images.unsplash.com/photo-1588072432836-e10032774350?auto=format&fit=crop&w=1800&q=80",
  },
  {
    src: "/images/slide-3.gif",
    fallback:
      "https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=1800&q=80",
  },
];

const STATS = [
  { icon: Award, value: "2009", label: "Year Established" },
  { icon: Users, value: "17+", label: "Years of Excellence" },
  { icon: BookOpen, value: "3 Stages", label: "Creche • Nursery • Primary" },
  { icon: ShieldCheck, value: "100%", label: "Holistic Moral & Academic Care" },
];

export default function AboutStatsBanner() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [failed, setFailed] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % BANNER_IMAGES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative w-full py-14 px-6 overflow-hidden bg-[#471E1B]">
      {/* Rotating / Animated Classroom Background */}
      {BANNER_IMAGES.map((img, idx) => (
        <div
          key={idx}
          className={`absolute inset-0 transition-opacity duration-1000 ${
            idx === activeIdx ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={failed[idx] ? img.fallback : img.src}
            alt="Eli's Glory Kiddies School Classroom"
            onError={() => setFailed((prev) => ({ ...prev, [idx]: true }))}
            className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${
              idx === activeIdx ? "scale-105" : "scale-100"
            }`}
          />
          <div className="absolute inset-0 bg-[#3B1714]/75" />
        </div>
      ))}

      {/* Overlaid 4-Column Icon + Stat Counters (Matching Reference Image) */}
      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-white">
        {STATS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="flex items-center justify-center gap-3.5"
            >
              <Icon className="w-10 h-10 text-[#E8B143] shrink-0 stroke-[1.75]" />
              <div>
                <p className="text-3xl md:text-4xl font-extrabold leading-none">
                  {item.value}
                </p>
                <p className="text-xs text-[#F5EBD6]/90 mt-1.5 font-medium">
                  {item.label}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}