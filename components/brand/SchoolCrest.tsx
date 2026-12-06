"use client";

import { useEffect, useState } from "react";

interface SchoolCrestProps {
  size?: number;
  className?: string;
}

export function SchoolCrest({ size, className = "h-12 w-12" }: SchoolCrestProps) {
  const [hasCustomLogo, setHasCustomLogo] = useState(false);

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => setHasCustomLogo(true);
    img.onerror = () => setHasCustomLogo(false);
    img.src = "/logo.png";
  }, []);

  const dimensionStyle = size ? { width: size, height: size } : undefined;
  const appliedClass = size ? "" : className;

  if (hasCustomLogo) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/logo.png"
        alt="Eli's Glory Kiddies School Crest"
        style={dimensionStyle}
        className={`object-contain rounded-full bg-white p-0.5 shadow-sm shrink-0 ${appliedClass}`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 240 240"
      style={dimensionStyle}
      aria-label="Eli's Glory Kiddies School Crest"
      className={`rounded-full bg-white p-1 shadow-sm shrink-0 ${appliedClass}`}
    >
      <defs>
        <path id="egksTopArc" d="M 32,124 A 88,88 0 1,1 208,124" />
        <path id="egksBottomArc" d="M 28,136 A 94,94 0 0,0 212,136" />
      </defs>

      <circle cx="120" cy="116" r="110" fill="#5C2824" />

      <circle
        cx="120"
        cy="116"
        r="74"
        fill="none"
        stroke="#FDF8EE"
        strokeWidth="3.5"
        strokeDasharray="4 6"
      />

      <text
        fill="#FDF8EE"
        fontSize="16.5"
        fontWeight="800"
        letterSpacing="1.5"
        fontFamily="system-ui, sans-serif"
      >
        <textPath href="#egksTopArc" startOffset="50%" textAnchor="middle">
          ELI&apos;S GLORY KIDDIES SCHOOL
        </textPath>
      </text>

      <g stroke="#FDF8EE" strokeWidth="2.5" strokeLinecap="round">
        <line x1="120" y1="54" x2="120" y2="82" />
        <line x1="104" y1="57" x2="111" y2="83" />
        <line x1="136" y1="57" x2="129" y2="83" />
        <line x1="89" y1="64" x2="103" y2="86" />
        <line x1="151" y1="64" x2="137" y2="86" />
        <line x1="76" y1="75" x2="96" y2="91" />
        <line x1="164" y1="75" x2="144" y2="91" />
        <line x1="68" y1="89" x2="91" y2="98" />
        <line x1="172" y1="89" x2="149" y2="98" />
      </g>

      <polygon points="120,86 154,101 120,115 86,101" fill="#FDF8EE" />
      <path d="M 101,108 L 101,119 Q 120,127 139,119 L 139,108" fill="#FDF8EE" />
      <path d="M 120,101 Q 146,104 148,124" fill="none" stroke="#FDF8EE" strokeWidth="2.5" />

      <path
        d="M 68,132 Q 95,127 120,138 Q 145,127 172,132 L 166,158 Q 142,152 120,163 Q 98,152 74,158 Z"
        fill="#FDF8EE"
      />
      <path
        d="M 74,158 Q 98,152 120,163 Q 142,152 166,158 L 164,164 Q 142,158 120,169 Q 98,158 76,164 Z"
        fill="#E8D7B7"
      />

      <path
        d="M 12,144 A 110,110 0 0,0 228,144 L 194,144 A 76,76 0 0,1 46,144 Z"
        fill="#FDF8EE"
        stroke="#5C2824"
        strokeWidth="4"
      />

      <polygon
        points="31,150 33,156 39,156 34,160 36,166 31,162 26,166 28,160 23,156 29,156"
        fill="#5C2824"
      />
      <polygon
        points="209,150 211,156 217,156 212,160 214,166 209,162 204,166 206,160 201,156 207,156"
        fill="#5C2824"
      />

      <text
        fill="#5C2824"
        fontSize="13.5"
        fontWeight="700"
        letterSpacing="0.5"
        fontFamily="system-ui, sans-serif"
      >
        <textPath href="#egksBottomArc" startOffset="50%" textAnchor="middle">
          Education is the Best Option
        </textPath>
      </text>
    </svg>
  );
}

export default SchoolCrest;