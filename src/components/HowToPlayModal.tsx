import React from 'react';
import { Check, X } from 'lucide-react';
import { FurnitureSvg } from './FurnitureSvg';

interface HowToPlayModalProps {
  open: boolean;
  victimName?: string;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  open,
  victimName = 'the victim',
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="How to Play"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[520px] max-h-[90vh] flex flex-col bg-white rounded-[14px] border-[3px] border-[#181B20] tactile-board overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-slate-200 bg-[#F7F9FC] shrink-0">
          <h2 className="font-display text-lg sm:text-xl font-extrabold text-[#181B20]">
            How to Solve the Mystery
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close guide"
            className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 text-sm text-[#222630] overflow-y-auto overscroll-contain touch-pan-y">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <span className="shrink-0 w-6 h-6 rounded-full bg-[#1D4480] text-white font-display font-bold text-xs flex items-center justify-center mt-0.5">
                1
              </span>
              <div>
                <p className="font-bold text-[#181B20]">Start with the easiest clue</p>
                <p className="text-slate-600 text-[13px] mt-0.5">
                  With <strong>Assist</strong> on, each card shows how many open spots fit its clue and checks your placement live.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="shrink-0 w-6 h-6 rounded-full bg-[#1D4480] text-white font-display font-bold text-xs flex items-center justify-center mt-0.5">
                2
              </span>
              <div>
                <p className="font-bold text-[#181B20]">One person per row &amp; column</p>
                <p className="text-slate-600 text-[13px] mt-0.5">
                  Placing someone eliminates their row and column, narrowing everyone else until only 1 spot remains.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="shrink-0 w-6 h-6 rounded-full bg-[#9E2424] text-white font-display font-bold text-xs flex items-center justify-center mt-0.5">
                3
              </span>
              <div>
                <p className="font-bold text-[#181B20]">Find who was alone with {victimName}</p>
                <p className="text-slate-600 text-[13px] mt-0.5">
                  When everyone is placed, check <strong>{victimName}&apos;s area</strong>. The only other person sharing that space is the killer!
                </p>
              </div>
            </div>
          </div>

          {/* Visual Furniture Key */}
          <div className="pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3 rounded-[10px] bg-[#EEF9F0] border border-[#248A3D]/30">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#1B6B2F] mb-2">
                <Check className="w-4 h-4 stroke-[2.8]" />
                <span>Can stand on</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-9 h-9 bg-white rounded border border-slate-200 p-0.5">
                  <FurnitureSvg type="chair" />
                </div>
                <div className="w-9 h-9 bg-white rounded border border-slate-200 p-0.5">
                  <FurnitureSvg type="lounger" />
                </div>
                <div className="w-9 h-9 bg-white rounded border border-slate-200 p-0.5">
                  <FurnitureSvg type="bench" />
                </div>
                <div className="w-10 h-8 bg-white rounded border border-slate-200 p-0.5">
                  <FurnitureSvg type="bed" orientation="h" />
                </div>
              </div>
              <p className="text-[11px] text-slate-600 mt-2">
                Chair, lounger, bench, bed, car, rug, or open floor
              </p>
            </div>

            <div className="p-3 rounded-[10px] bg-[#FDEFEF] border border-[#C62828]/30">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#9E2424] mb-2">
                <X className="w-4 h-4 stroke-[2.8]" />
                <span>Blocked (no standing)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-9 h-9 bg-white rounded border border-slate-200 p-0.5">
                  <FurnitureSvg type="table" />
                </div>
                <div className="w-9 h-9 bg-white rounded border border-slate-200 p-0.5">
                  <FurnitureSvg type="tree" />
                </div>
                <div className="w-9 h-9 bg-white rounded border border-slate-200 p-0.5">
                  <FurnitureSvg type="fountain" />
                </div>
                <div className="w-9 h-9 bg-white rounded border border-slate-200 p-0.5">
                  <FurnitureSvg type="umbrella" />
                </div>
              </div>
              <p className="text-[11px] text-slate-600 mt-2">
                Table, bookshelf, plant, tree, fountain, umbrella
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-500 text-center">
            Tip: &ldquo;Next to&rdquo; means up, down, left, or right (not diagonal). Every Level 10, 20, 30…100 is a Hard Boss Case!
          </p>
        </div>

        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 bg-[#F7F9FC] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-[9px] bg-[#1D4480] hover:bg-[#163668] text-white font-display font-bold text-sm border-2 border-[#11274E] transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
