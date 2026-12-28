import React from 'react';

export const PoliceBadge: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="shieldBlue" x1="48" y1="8" x2="48" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B79C9" />
          <stop offset="52%" stopColor="#1D4480" />
          <stop offset="100%" stopColor="#11274E" />
        </linearGradient>
        <linearGradient id="shieldRim" x1="16" y1="10" x2="80" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EAF2FB" />
          <stop offset="50%" stopColor="#9DB6D9" />
          <stop offset="100%" stopColor="#5E7AA3" />
        </linearGradient>
        <linearGradient id="goldRibbon" x1="20" y1="54" x2="76" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E6A92C" />
          <stop offset="50%" stopColor="#FAD568" />
          <stop offset="100%" stopColor="#D6921E" />
        </linearGradient>
      </defs>
      {/* Drop shadow */}
      <path
        d="M48 9L78 19C78 19 82 47 74 66C67 81 48 90 48 90C48 90 29 81 22 66C14 47 18 19 18 19L48 9Z"
        fill="#0F172A"
        fillOpacity="0.22"
        transform="translate(0, 3)"
      />
      {/* Outer silver rim */}
      <path
        d="M48 6L80 17C80 17 84 46 75 65C68 81 48 90 48 90C48 90 28 81 21 65C12 46 16 17 16 17L48 6Z"
        fill="url(#shieldRim)"
        stroke="#13233F"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Inner blue enamel shield */}
      <path
        d="M48 12L74 21C74 21 77 45 70 62C64 75 48 83 48 83C48 83 32 75 26 62C19 45 22 21 22 21L48 12Z"
        fill="url(#shieldBlue)"
        stroke="#0F2142"
        strokeWidth="2"
      />
      {/* Top star */}
      <path
        d="M48 18L50.3 23.2L56 23.7L51.7 27.4L53 33L48 30L43 33L44.3 27.4L40 23.7L45.7 23.2L48 18Z"
        fill="#FAD568"
        stroke="#11274E"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* POLICE text */}
      <text
        x="48"
        y="48"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="16"
        fontWeight="900"
        fontFamily="Outfit, sans-serif"
        letterSpacing="0.5"
        stroke="#0F2142"
        strokeWidth="3.2"
        paintOrder="stroke"
      >
        POLICE
      </text>
      {/* CHIEF text */}
      <text
        x="48"
        y="65"
        textAnchor="middle"
        fill="url(#goldRibbon)"
        fontSize="13.5"
        fontWeight="800"
        fontFamily="Outfit, sans-serif"
        letterSpacing="0.8"
        stroke="#0F2142"
        strokeWidth="2.8"
        paintOrder="stroke"
      >
        CHIEF
      </text>
      {/* Side mini stars */}
      <circle cx="26" cy="60.5" r="2.2" fill="#FAD568" />
      <circle cx="70" cy="60.5" r="2.2" fill="#FAD568" />
    </svg>
  );
};
