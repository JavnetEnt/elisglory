"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SLIDES = [
  {
    image: "/images/slide-1.jpg",
    subtitle: "ELI'S GLORY KIDDIES SCHOOL • EST. 2009",
    title: "WE'RE MAKING EVERY CHILD'S WORLD BETTER",
    ctaLabel: "APPLY FOR ADMISSION",
    ctaHref: "/admissions",
  },
  {
    image: "/images/slide-2.jpg",
    subtitle: "MOTTO: EDUCATION IS THE BEST OPTION",
    title: "NURTURING BRIGHT MINDS & GODLY CHARACTER",
    ctaLabel: "EXPLORE ACADEMICS",
    ctaHref: "/academics",
  },
  {
    image: "/images/slide-3.jpg",
    subtitle: "CRECHE • NURSERY • PRIMARY 1–6",
    title: "QUALITY FOUNDATION AT AGBADO STATION",
    ctaLabel: "CONTACT US",
    ctaHref: "/contact",
  },
];

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () =>
    setCurrent((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  const nextSlide = () => setCurrent((prev) => (prev + 1) % SLIDES.length);

  return (
    <section className="relative w-full h-[460px] md:h-[560px] overflow-hidden bg-[#3B1714] select-none">
      {/* Slides */}
      {SLIDES.map((slide, idx) => {
        const isActive = idx === current;
        const src = failedImages[idx] ? slide.image : slide.image;
        return (
          <div
            key={idx}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={slide.title}
              onError={() =>
                setFailedImages((prev) => ({ ...prev, [idx]: true }))
              }
              className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${
                isActive ? "scale-105" : "scale-100"
              }`}
            />
            {/* Warm Maroon Overlay for crisp white text contrast */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#3B1714]/85 via-[#471E1B]/65 to-[#3B1714]/45" />
          </div>
        );
      })}

      {/* Center-Left Editorial Overlay (Matching Reference Layout) */}
      <div className="relative z-20 max-w-6xl mx-auto h-full px-10 md:px-16 flex flex-col justify-center">
        <p className="text-xs md:text-sm uppercase tracking-[0.22em] text-[#F5EBD6] font-semibold">
          {SLIDES[current].subtitle}
        </p>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white max-w-2xl leading-tight mt-3 drop-shadow">
          {SLIDES[current].title}
        </h1>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={SLIDES[current].ctaHref}
            className="px-6 py-3 rounded-full bg-[#5C2824] border border-[#E8B143] text-[#FDF8EE] text-xs font-extrabold tracking-wider uppercase hover:bg-[#73342F] transition shadow-lg"
          >
            {SLIDES[current].ctaLabel}
          </Link>
          <Link
            href="/portal"
            className="px-6 py-3 rounded-full bg-[#FDF8EE] text-[#471E1B] text-xs font-extrabold tracking-wider uppercase hover:bg-[#F5EBD6] transition shadow-lg"
          >
            SCHOOL PORTAL
          </Link>
        </div>
      </div>

      {/* Left & Right Slider Arrows */}
      <button
        type="button"
        onClick={prevSlide}
        aria-label="Previous slide"
        className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-black/25 hover:bg-[#5C2824] text-white/90 transition"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        type="button"
        onClick={nextSlide}
        aria-label="Next slide"
        className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 z-30 p-2 rounded-full bg-black/25 hover:bg-[#5C2824] text-white/90 transition"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      {/* Slide Indicator Dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
        {SLIDES.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setCurrent(idx)}
            aria-label={`Slide ${idx + 1}`}
            className={`h-2 rounded-full transition-all ${
              idx === current ? "w-7 bg-[#E8B143]" : "w-2 bg-white/60"
            }`}
          />
        ))}
      </div>
    </section>
  );
}