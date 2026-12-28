import React from 'react';
import { FurnitureType } from '../game/types';

interface FurnitureSvgProps {
  type: FurnitureType;
  orientation?: 'h' | 'v';
}

export const FurnitureSvg: React.FC<FurnitureSvgProps> = ({ type, orientation = 'h' }) => {
  switch (type) {
    case 'bed':
      return (
        <svg viewBox="0 0 200 100" className="w-full h-full p-1 drop-shadow-[0_2px_2px_rgba(0,0,0,0.22)]" aria-hidden="true">
          {/* Wooden bed frame */}
          <rect x="4" y="6" width="192" height="88" rx="12" fill="#C9B08A" stroke="#5A4632" strokeWidth="4" />
          {/* White mattress base */}
          <rect x="11" y="12" width="178" height="76" rx="8" fill="#DFD8C8" stroke="#85735C" strokeWidth="2" />
          {/* Pillow */}
          <rect x="17" y="20" width="38" height="60" rx="8" fill="#F2F1EE" stroke="#9A948A" strokeWidth="2.5" />
          <rect x="22" y="26" width="28" height="48" rx="5" fill="#E5E4E0" />
          {/* Yellow duvet fold */}
          <rect x="65" y="13" width="20" height="74" rx="2" fill="#D4C25B" stroke="#8F7D2C" strokeWidth="2" />
          {/* Bright warm yellow blanket */}
          <rect x="83" y="13" width="104" height="74" rx="6" fill="#ECD14B" stroke="#8F7D2C" strokeWidth="2.5" />
          {/* Blanket subtle fold line */}
          <path d="M98 16V84" stroke="#D5B635" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'bookshelf':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full p-1.5 drop-shadow-[0_2px_2px_rgba(0,0,0,0.25)]" aria-hidden="true">
          {/* Cabinet frame */}
          <rect x="14" y="8" width="72" height="84" rx="6" fill="#6F3728" stroke="#361810" strokeWidth="4" />
          {/* Shelf 1 interior */}
          <rect x="20" y="15" width="60" height="21" fill="#462016" />
          {/* Books Row 1 */}
          <rect x="22" y="17" width="8" height="19" rx="1" fill="#D4574A" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="30" y="19" width="7" height="17" rx="1" fill="#E9C253" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="37" y="16" width="9" height="20" rx="1" fill="#4F8CC2" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="46" y="18" width="8" height="18" rx="1" fill="#65A86E" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="57" y="17" width="8" height="19" rx="1" fill="#D98B43" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="65" y="19" width="7" height="17" rx="1" fill="#9A6CB0" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="72" y="16" width="6" height="20" rx="1" fill="#E6E1D5" stroke="#2D150E" strokeWidth="1.2" />

          {/* Shelf 2 interior */}
          <rect x="20" y="40" width="60" height="21" fill="#462016" />
          {/* Books Row 2 */}
          <rect x="22" y="42" width="7" height="19" rx="1" fill="#5A9678" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="29" y="44" width="9" height="17" rx="1" fill="#C94B4B" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="40" y="41" width="8" height="20" rx="1" fill="#E5C05B" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="48" y="43" width="7" height="18" rx="1" fill="#4E7EB5" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="55" y="42" width="9" height="19" rx="1" fill="#D57747" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="67" y="43" width="11" height="18" rx="1" fill="#70A75D" stroke="#2D150E" strokeWidth="1.2" />

          {/* Shelf 3 interior */}
          <rect x="20" y="65" width="60" height="21" fill="#462016" />
          {/* Books Row 3 */}
          <rect x="22" y="67" width="9" height="19" rx="1" fill="#4B7BB0" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="31" y="68" width="8" height="18" rx="1" fill="#DFB64C" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="39" y="66" width="8" height="20" rx="1" fill="#C95249" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="50" y="68" width="7" height="18" rx="1" fill="#63A369" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="57" y="67" width="10" height="19" rx="1" fill="#8B63A6" stroke="#2D150E" strokeWidth="1.2" />
          <rect x="67" y="69" width="11" height="17" rx="1" fill="#D98348" stroke="#2D150E" strokeWidth="1.2" />
        </svg>
      );

    case 'plant':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full p-1 drop-shadow-[0_2px_2px_rgba(0,0,0,0.22)]" aria-hidden="true">
          {/* Terracotta/brown pot */}
          <path d="M29 58H71L66 84C65.5 87 63 89 60 89H40C37 89 34.5 87 34 84L29 58Z" fill="#6E5746" stroke="#2D221B" strokeWidth="3.2" strokeLinejoin="round" />
          <ellipse cx="50" cy="58" rx="22" ry="6" fill="#4A392E" stroke="#2D221B" strokeWidth="2.8" />
          {/* Lush spiky leaves */}
          <path d="M50 58C35 50 18 46 10 38C22 39 36 44 48 53Z" fill="#3B8741" stroke="#1B421E" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M50 58C65 50 82 46 90 38C78 39 64 44 52 53Z" fill="#3B8741" stroke="#1B421E" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M48 56C34 40 24 28 21 16C31 23 41 35 49 52Z" fill="#4CA450" stroke="#1B421E" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M52 56C66 40 76 28 79 16C69 23 59 35 51 52Z" fill="#4CA450" stroke="#1B421E" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M50 56C47 37 46 21 50 9C54 21 53 37 50 56Z" fill="#5FC15E" stroke="#1B421E" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M46 57C30 56 18 57 12 52C23 51 35 51 47 55Z" fill="#2F6E35" stroke="#1B421E" strokeWidth="2" strokeLinejoin="round" />
          <path d="M54 57C70 56 82 57 88 52C77 51 65 51 53 55Z" fill="#2F6E35" stroke="#1B421E" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );

    case 'chair':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full p-1.5 drop-shadow-[0_2px_2px_rgba(0,0,0,0.2)]" aria-hidden="true">
          {/* Cushioned top-down armchair matching screenshot */}
          {/* Seat base */}
          <rect x="18" y="18" width="64" height="64" rx="14" fill="#F4F1EC" stroke="#8E8173" strokeWidth="3.5" />
          {/* Inner seat cushion */}
          <rect x="27" y="26" width="46" height="46" rx="8" fill="#FAF8F4" stroke="#B7ABA0" strokeWidth="2" />
          {/* Left armrest */}
          <rect x="13" y="20" width="16" height="58" rx="8" fill="#E8E1D8" stroke="#8E8173" strokeWidth="3" />
          {/* Right armrest */}
          <rect x="71" y="20" width="16" height="58" rx="8" fill="#E8E1D8" stroke="#8E8173" strokeWidth="3" />
          {/* Backrest */}
          <rect x="22" y="13" width="56" height="17" rx="8" fill="#EAE3DA" stroke="#8E8173" strokeWidth="3" />
        </svg>
      );

    case 'table':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full p-1.5 drop-shadow-[0_3px_2px_rgba(0,0,0,0.26)]" aria-hidden="true">
          {/* Warm wood top-down square table */}
          <rect x="12" y="14" width="76" height="72" rx="7" fill="#B7753C" stroke="#5E3717" strokeWidth="4" />
          {/* Beveled tabletop inset */}
          <rect x="19" y="21" width="62" height="58" rx="3" fill="#C9874A" stroke="#8D5627" strokeWidth="2" />
          {/* Subtle wood grain lines */}
          <path d="M23 35H77M23 50H77M23 65H77" stroke="#A66A34" strokeWidth="1.5" strokeOpacity="0.45" />
        </svg>
      );

    case 'car': {
      const isVertical = orientation === 'v';
      return (
        <svg
          viewBox={isVertical ? '0 0 100 200' : '0 0 200 100'}
          className="w-full h-full p-1 drop-shadow-[0_3px_3px_rgba(0,0,0,0.3)]"
          aria-hidden="true"
        >
          <g transform={isVertical ? undefined : 'rotate(-90 100 100) translate(50, -50)'}>
            {/* Wheels */}
            <rect x="8" y="34" width="10" height="28" rx="3" fill="#2A2E35" />
            <rect x="82" y="34" width="10" height="28" rx="3" fill="#2A2E35" />
            <rect x="8" y="138" width="10" height="28" rx="3" fill="#2A2E35" />
            <rect x="82" y="138" width="10" height="28" rx="3" fill="#2A2E35" />
            {/* Car chassis */}
            <rect x="14" y="12" width="72" height="176" rx="22" fill="#D1D0CE" stroke="#4D5057" strokeWidth="4" />
            {/* Side mirrors */}
            <rect x="6" y="72" width="10" height="8" rx="3" fill="#C4C3C1" stroke="#4D5057" strokeWidth="2.5" />
            <rect x="84" y="72" width="10" height="8" rx="3" fill="#C4C3C1" stroke="#4D5057" strokeWidth="2.5" />
            {/* Front windshield (bottom facing garage door) */}
            <path d="M24 128H76L72 152C70 156 66 158 62 158H38C34 158 30 156 28 152L24 128Z" fill="#525761" stroke="#30343B" strokeWidth="2.5" />
            {/* Rear windshield */}
            <path d="M27 58H73L69 38C68 35 65 33 61 33H39C35 33 32 35 31 38L27 58Z" fill="#5B616C" stroke="#30343B" strokeWidth="2.5" />
            {/* Roof panel */}
            <rect x="24" y="61" width="52" height="64" rx="10" fill="#BFC0C4" stroke="#757982" strokeWidth="2.5" />
            {/* Headlights */}
            <rect x="22" y="177" width="14" height="6" rx="3" fill="#F8F3D0" stroke="#706B50" strokeWidth="1.5" />
            <rect x="64" y="177" width="14" height="6" rx="3" fill="#F8F3D0" stroke="#706B50" strokeWidth="1.5" />
            {/* Tail lights */}
            <rect x="23" y="16" width="14" height="5" rx="2" fill="#D4534E" />
            <rect x="63" y="16" width="14" height="5" rx="2" fill="#D4534E" />
          </g>
        </svg>
      );
    }

    case 'lounger':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full p-1.5 drop-shadow-[0_2px_2px_rgba(0,0,0,0.22)]" aria-hidden="true">
          {/* White pool deck lounger */}
          <rect x="22" y="10" width="56" height="80" rx="10" fill="#F8FAFC" stroke="#475569" strokeWidth="3.5" />
          {/* Striped teal towel */}
          <rect x="28" y="34" width="44" height="48" rx="6" fill="#22A6B3" stroke="#14636B" strokeWidth="2" />
          <path d="M28 46H72M28 58H72M28 70H72" stroke="#E0F7FA" strokeWidth="4" />
          {/* Head pillow */}
          <rect x="30" y="16" width="40" height="14" rx="6" fill="#F1F5F9" stroke="#64748B" strokeWidth="2" />
        </svg>
      );

    case 'tree':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full p-1 drop-shadow-[0_3px_2px_rgba(0,0,0,0.24)]" aria-hidden="true">
          {/* Trunk shadow */}
          <circle cx="52" cy="54" r="36" fill="#1F4D21" fillOpacity="0.22" />
          {/* Layered leafy canopy */}
          <circle cx="50" cy="48" r="33" fill="#2F7D32" stroke="#1B481D" strokeWidth="3.5" />
          <circle cx="38" cy="39" r="18" fill="#43A047" />
          <circle cx="62" cy="40" r="16" fill="#4CAF50" />
          <circle cx="48" cy="60" r="16" fill="#388E3C" />
          <circle cx="46" cy="34" r="9" fill="#81C784" fillOpacity="0.85" />
        </svg>
      );

    case 'fountain':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full p-1 drop-shadow-[0_2px_3px_rgba(0,0,0,0.26)]" aria-hidden="true">
          {/* Stone outer basin */}
          <circle cx="50" cy="50" r="41" fill="#D5D9E0" stroke="#4B5563" strokeWidth="4" />
          {/* Sparkling water ring */}
          <circle cx="50" cy="50" r="31" fill="#38BDF8" stroke="#0369A1" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="22" fill="none" stroke="#E0F2FE" strokeWidth="2" strokeDasharray="6 6" />
          {/* Inner pedestal */}
          <circle cx="50" cy="50" r="12" fill="#E5E7EB" stroke="#4B5563" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="5" fill="#7DD3FC" />
        </svg>
      );

    case 'umbrella':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full p-1 drop-shadow-[0_3px_2px_rgba(0,0,0,0.25)]" aria-hidden="true">
          {/* Beach umbrella canopy with alternating coral/cream slices */}
          <circle cx="50" cy="50" r="39" fill="#FFF7ED" stroke="#374151" strokeWidth="3.5" />
          <path d="M50 50L50 11A39 39 0 0 1 83.8 30.5Z" fill="#E85D4A" />
          <path d="M50 50L83.8 69.5A39 39 0 0 1 50 89Z" fill="#E85D4A" />
          <path d="M50 50L16.2 69.5A39 39 0 0 1 16.2 30.5Z" fill="#E85D4A" />
          <circle cx="50" cy="50" r="39" fill="none" stroke="#374151" strokeWidth="3.5" />
          <circle cx="50" cy="50" r="6" fill="#FBBF24" stroke="#374151" strokeWidth="2.5" />
        </svg>
      );

    case 'bench':
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full p-1.5 drop-shadow-[0_2px_2px_rgba(0,0,0,0.22)]" aria-hidden="true">
          {/* Iron bench legs */}
          <rect x="18" y="20" width="8" height="60" rx="3" fill="#334155" />
          <rect x="74" y="20" width="8" height="60" rx="3" fill="#334155" />
          {/* Wooden slats */}
          <rect x="10" y="26" width="80" height="12" rx="3" fill="#B87A43" stroke="#5A3619" strokeWidth="2.5" />
          <rect x="10" y="44" width="80" height="12" rx="3" fill="#C9894E" stroke="#5A3619" strokeWidth="2.5" />
          <rect x="10" y="62" width="80" height="12" rx="3" fill="#B87A43" stroke="#5A3619" strokeWidth="2.5" />
        </svg>
      );

    default:
      return null;
  }
};
