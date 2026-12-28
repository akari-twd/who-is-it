import React from 'react';
import { AvatarAppearance, Gender } from '../game/types';

interface SuspectAvatarProps {
  appearance: AvatarAppearance;
  className?: string;
}

export const SuspectAvatar: React.FC<SuspectAvatarProps> = ({
  appearance,
  className = 'w-full h-full',
}) => {
  const {
    skin,
    hair,
    hairStyle,
    shirt,
    accent,
    bg,
    beard,
    mustache,
    glasses,
    shades,
    earrings,
    blush,
  } = appearance;

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {/* Backdrop */}
      <rect width="100" height="100" fill={bg} />
      {/* Subtle diagonal light stripe for fresh studio look */}
      <path d="M0 78L100 18V0H0Z" fill="#FFFFFF" fillOpacity="0.16" />

      {/* Back Hair / Accessories */}
      {hairStyle === 'afro' && (
        <circle cx="50" cy="40" r="31" fill={hair} stroke="#1B1D24" strokeWidth="3.2" />
      )}
      {hairStyle === 'braids' && (
        <g stroke="#1B1D24" strokeWidth="2.6" strokeLinejoin="round">
          <rect x="20" y="42" width="11" height="44" rx="5.5" fill={hair} />
          <rect x="69" y="42" width="11" height="44" rx="5.5" fill={hair} />
          <circle cx="25.5" cy="79" r="3.2" fill={accent} />
          <circle cx="74.5" cy="79" r="3.2" fill={accent} />
        </g>
      )}
      {hairStyle === 'twin-buns' && (
        <g stroke="#1B1D24" strokeWidth="2.8">
          <circle cx="24" cy="24" r="11" fill={hair} />
          <circle cx="76" cy="24" r="11" fill={hair} />
        </g>
      )}
      {hairStyle === 'topknot' && (
        <circle cx="50" cy="14" r="11.5" fill={hair} stroke="#1B1D24" strokeWidth="2.8" />
      )}
      {hairStyle === 'hijab' && (
        <path
          d="M17 56C17 24 31 12 50 12C69 12 83 24 83 56L86 96H14L17 56Z"
          fill={accent}
          stroke="#1B1D24"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'bob-bangs' && (
        <path
          d="M21 50C21 24 34 15 50 15C66 15 79 24 79 50C79 65 75 76 69 79H31C25 76 21 65 21 50Z"
          fill={hair}
          stroke="#1B1D24"
          strokeWidth="3"
        />
      )}

      {/* Shoulders & Outfit */}
      <path
        d="M12 100C14 78 29 70 50 70C71 70 86 78 88 100H12Z"
        fill={shirt}
        stroke="#1B1D24"
        strokeWidth="3"
      />
      {/* Jacket / Scarf Accent */}
      <path
        d="M34 72L50 92L66 72"
        fill={accent}
        stroke="#1B1D24"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Neck */}
      <rect x="42" y="61" width="16" height="16" rx="6" fill={skin} stroke="#1B1D24" strokeWidth="2.8" />

      {/* Ears */}
      {hairStyle !== 'hijab' && (
        <g>
          <circle cx="28" cy="49" r="5.6" fill={skin} stroke="#1B1D24" strokeWidth="2.6" />
          <circle cx="72" cy="49" r="5.6" fill={skin} stroke="#1B1D24" strokeWidth="2.6" />
          {earrings && (
            <>
              <circle cx="26.5" cy="56" r="2.8" fill={accent} stroke="#1B1D24" strokeWidth="1.5" />
              <circle cx="73.5" cy="56" r="2.8" fill={accent} stroke="#1B1D24" strokeWidth="1.5" />
            </>
          )}
        </g>
      )}

      {/* Rounded Expressive Face */}
      <rect x="29" y="23" width="42" height="46" rx="20" fill={skin} stroke="#1B1D24" strokeWidth="3" />

      {/* Blush */}
      {blush && (
        <g fill="#E9828A" fillOpacity="0.45">
          <ellipse cx="36" cy="52" rx="4.5" ry="2.6" />
          <ellipse cx="64" cy="52" rx="4.5" ry="2.6" />
        </g>
      )}

      {/* Beard */}
      {beard && (
        <path
          d="M30 48C30 62 39 70 50 70C61 70 70 62 70 48C66 55 59 58 50 58C41 58 34 55 30 48Z"
          fill={hair}
          stroke="#1B1D24"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}

      {/* Front Hair / Hats */}
      {hairStyle === 'pixie' && (
        <path
          d="M27 44C26 24 38 16 54 18C67 20 74 30 72 44C66 34 57 29 45 31L37 36L31 32Z"
          fill={hair}
          stroke="#1B1D24"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'slick' && (
        <path
          d="M28 42C28 22 40 15 53 16C65 17 72 26 72 42C66 31 58 26 48 26C38 26 32 32 28 42Z"
          fill={hair}
          stroke="#1B1D24"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'undercut' && (
        <path
          d="M28 40L30 22C38 14 58 14 68 24L72 40C65 30 56 26 46 27C37 28 32 33 28 40Z"
          fill={hair}
          stroke="#1B1D24"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'messy' && (
        <path
          d="M27 42L24 30L33 25L37 16L48 22L56 14L63 23L74 26L72 42C64 33 56 30 48 31C39 32 33 35 27 42Z"
          fill={hair}
          stroke="#1B1D24"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'bob-bangs' && (
        <path
          d="M28 42C28 24 38 18 50 18C62 18 72 24 72 42C66 36 58 34 50 34C42 34 34 36 28 42Z"
          fill={hair}
          stroke="#1B1D24"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
      {(hairStyle === 'braids' || hairStyle === 'twin-buns' || hairStyle === 'topknot') && (
        <path
          d="M29 44C29 26 39 19 50 19C61 19 71 26 71 44C64 34 57 30 50 30C43 30 36 34 29 44Z"
          fill={hair}
          stroke="#1B1D24"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'afro' && (
        <path
          d="M28 40C30 27 39 20 50 20C61 20 70 27 72 40C66 33 58 29 50 29C42 29 34 33 28 40Z"
          fill={hair}
          stroke="#1B1D24"
          strokeWidth="2.4"
        />
      )}
      {hairStyle === 'curly-fade' && (
        <path
          d="M28 38C28 26 34 18 42 19C46 14 54 14 58 19C66 18 72 26 72 38C65 31 58 28 50 28C42 28 35 31 28 38Z"
          fill={hair}
          stroke="#1B1D24"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'cap' && (
        <g>
          <path
            d="M26 36C26 20 37 13 50 13C63 13 74 20 74 36H26Z"
            fill={accent}
            stroke="#1B1D24"
            strokeWidth="3"
          />
          <rect x="22" y="31" width="56" height="8" rx="4" fill={shirt} stroke="#1B1D24" strokeWidth="2.8" />
        </g>
      )}
      {hairStyle === 'beanie' && (
        <g>
          <path
            d="M27 37C27 19 37 12 50 12C63 12 73 19 73 37H27Z"
            fill={accent}
            stroke="#1B1D24"
            strokeWidth="3"
          />
          <rect x="25" y="30" width="50" height="10" rx="5" fill={hair} stroke="#1B1D24" strokeWidth="2.6" />
        </g>
      )}
      {hairStyle === 'silver-fox' && (
        <path
          d="M29 41C29 23 39 16 50 16C61 16 71 23 71 41C65 31 58 27 50 27C42 27 35 31 29 41Z"
          fill={hair}
          stroke="#1B1D24"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      )}
      {hairStyle === 'hijab' && (
        <path
          d="M29 42C29 26 38 20 50 20C62 20 71 26 71 42C65 31 58 26 50 26C42 26 35 31 29 42Z"
          fill={accent}
          stroke="#1B1D24"
          strokeWidth="2.8"
        />
      )}

      {/* Eyebrows */}
      <path d="M36 41Q41 38.5 46 41" fill="none" stroke="#1B1D24" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M54 41Q59 38.5 64 41" fill="none" stroke="#1B1D24" strokeWidth="2.2" strokeLinecap="round" />

      {/* Eyes / Shades / Glasses */}
      {shades ? (
        <g>
          <rect x="32.5" y="43" width="15.5" height="9.5" rx="3.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2.4" />
          <rect x="52" y="43" width="15.5" height="9.5" rx="3.5" fill="#1E293B" stroke="#0F172A" strokeWidth="2.4" />
          <path d="M48 46.5H52" stroke="#0F172A" strokeWidth="2.6" />
          <path d="M35 45.5L40 45.5" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M54.5 45.5L59.5 45.5" stroke="#94A3B8" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx="41" cy="47.5" r="2.7" fill="#1B1D24" />
          <circle cx="59" cy="47.5" r="2.7" fill="#1B1D24" />
          <circle cx="41.9" cy="46.6" r="0.9" fill="#FFFFFF" />
          <circle cx="59.9" cy="46.6" r="0.9" fill="#FFFFFF" />
          {glasses && (
            <g fill="none" stroke="#1E293B" strokeWidth="2.3">
              <rect x="33" y="42" width="15" height="11" rx="4" />
              <rect x="52" y="42" width="15" height="11" rx="4" />
              <path d="M48 47.5H52" />
            </g>
          )}
        </g>
      )}

      {/* Mustache */}
      {mustache && (
        <path
          d="M40 57Q45 53 50 56Q55 53 60 57Q55 60 50 58.5Q45 60 40 57Z"
          fill={hair}
          stroke="#1B1D24"
          strokeWidth="1.6"
        />
      )}

      {/* Mouth */}
      {!beard ? (
        <path
          d={shades ? 'M45 61H55' : 'M44.5 59.5Q50 63.5 55.5 59.5'}
          fill="none"
          stroke="#1B1D24"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ) : (
        <path d="M45.5 62H54.5" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" />
      )}
    </svg>
  );
};

interface PolaroidTokenProps {
  name: string;
  gender: Gender;
  avatar: AvatarAppearance;
  size?: 'sm' | 'md' | 'board' | 'board-compact' | 'board-tiny';
  dimmed?: boolean;
  isVictim?: boolean;
  className?: string;
}

export const PolaroidToken: React.FC<PolaroidTokenProps> = ({
  name,
  gender,
  avatar,
  size = 'md',
  dimmed = false,
  isVictim = false,
  className = '',
}) => {
  const sizeClasses =
    size === 'board-tiny'
      ? 'w-[94%] max-w-[44px] p-[1.5px] pb-[1px]'
      : size === 'board-compact'
        ? 'w-[90%] max-w-[54px] p-[2px] pb-[1px]'
        : size === 'board'
          ? 'w-[86%] max-w-[66px] p-[3px] pb-[2px]'
          : size === 'sm'
            ? 'w-14 p-[3px] pb-[2px]'
            : 'w-[68px] sm:w-[74px] p-[4px] pb-[3px]';

  const nameClasses =
    size === 'board-tiny'
      ? 'text-[7px] leading-none mt-[1px]'
      : size === 'board-compact'
        ? 'text-[8.5px] leading-none mt-[1px]'
        : size === 'board'
          ? 'text-[10px] leading-tight mt-[2px]'
          : size === 'sm'
            ? 'text-[10px] leading-tight mt-[2px]'
            : 'text-[11px] leading-tight mt-[3px]';

  return (
    <div
      className={`relative bg-white border-[2px] border-[#252A34] rounded-[3px] polaroid-shadow select-none flex flex-col items-center transition-opacity duration-150 ${sizeClasses} ${
        dimmed ? 'opacity-45' : 'opacity-100'
      } ${className}`}
    >
      <div className="relative w-full aspect-square overflow-hidden border border-[#252A34]/75 bg-slate-100">
        <SuspectAvatar appearance={avatar} />
        <div
          className={`absolute top-0 right-0 w-[16px] h-[16px] flex items-start justify-end pr-[1px] text-[9px] font-bold leading-none ${
            gender === 'F' ? 'text-[#B3395B]' : 'text-[#25639B]'
          }`}
          style={{
            background:
              gender === 'F'
                ? 'linear-gradient(225deg, #FCD5DF 55%, transparent 56%)'
                : 'linear-gradient(225deg, #CFE7FA 55%, transparent 56%)',
          }}
          aria-hidden="true"
        >
          {gender === 'F' ? '♀' : '♂'}
        </div>
      </div>
      <span
        className={`font-semibold italic tracking-tight truncate w-full text-center ${nameClasses} ${
          isVictim ? 'text-[#9F2326]' : 'text-[#1E222B]'
        }`}
      >
        {name}
      </span>
    </div>
  );
};
