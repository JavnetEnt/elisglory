import React from "react";
import { GraduationCap } from "lucide-react";

export default function SchoolCrest({ size = 64 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="rounded-full bg-gradient-to-br from-[#F5EBD6] via-[#FFFDF9] to-[#E8D7B7] border-2 border-[#D99B26] shadow-md flex flex-col items-center justify-center text-[#471E1B] shrink-0 select-none"
    >
      <GraduationCap
        style={{ width: size * 0.42, height: size * 0.42 }}
        className="text-[#5C2824]"
      />
      <span
        style={{ fontSize: Math.max(8, Math.round(size * 0.13)) }}
        className="font-black tracking-tighter text-[#471E1B] leading-none mt-0.5"
      >
        EGKS
      </span>
    </div>
  );
}