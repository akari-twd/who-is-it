import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Package, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    install,
  };
}

export const PWAInstallButton: React.FC = () => {
  const { isInstalled } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) return null;

  const liveUrl =
    typeof window !== 'undefined' ? window.location.origin : '';

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        title="Build Android APK"
        aria-label="Get Android APK"
        className="h-9 px-2.5 sm:px-3.5 rounded-[9px] bg-[#1D4480] hover:bg-[#163668] active:translate-y-[1px] text-white font-display font-bold text-xs tracking-wide border-2 border-[#11274E] tactile-card flex items-center gap-1.5 transition-all whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5 shrink-0 stroke-[2.5]" />
        <span>APK</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Get Android APK"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-[440px] max-h-[90vh] flex flex-col rounded-[14px] border-[3px] border-[#181B20] bg-white overflow-hidden tactile-board animate-pop-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-[#F7F9FC] shrink-0">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-[#1D4480]" />
                <h3 className="font-display text-base sm:text-lg font-extrabold text-[#181B20]">
                  Export as Real Android APK
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close APK guide"
                className="w-8 h-8 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4 text-xs sm:text-[13px] text-slate-700 leading-relaxed overflow-y-auto overscroll-contain">
              <p className="p-2.5 rounded-[9px] bg-[#FEF7E0] border border-[#E5B85C] text-[#6E4A06] font-semibold">
                This web builder cannot generate a binary <strong>.apk</strong> file directly inside the browser. The app is already configured as a ready-to-package Android project—use either option below to download a real installable <strong>.apk</strong> file.
              </p>

              <div>
                <p className="font-display font-extrabold text-sm text-[#181B20] mb-1.5">
                  Option 1 — Fast Online APK (No Coding)
                </p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Copy your live app URL below.</li>
                  <li>Open <strong>pwabuilder.com</strong> and paste the URL.</li>
                  <li>Click <strong>Package for Stores → Android</strong> and download the signed <strong>.apk</strong> file.</li>
                  <li>Transfer or open the <strong>.apk</strong> on your Android phone to install.</li>
                </ol>
                <div className="mt-2 flex items-center gap-1.5">
                  <input
                    type="text"
                    readOnly
                    value={liveUrl}
                    aria-label="App URL"
                    className="flex-1 min-w-0 px-2.5 py-2 rounded-[8px] border border-slate-300 bg-slate-50 font-mono-num text-[11px] text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={copyUrl}
                    className="px-3 py-2 rounded-[8px] bg-[#1D4480] hover:bg-[#163668] text-white text-xs font-bold flex items-center gap-1 shrink-0"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <p className="font-display font-extrabold text-sm text-[#181B20] mb-1.5">
                  Option 2 — Build Locally with Capacitor
                </p>
                <p className="text-slate-600 mb-1.5">
                  A ready-to-use <code className="font-mono-num font-bold text-[#181B20]">capacitor.config.json</code> is already included in the project. Export the code and run:
                </p>
                <pre className="p-2.5 rounded-[8px] bg-[#181B20] text-slate-100 font-mono-num text-[10.5px] overflow-x-auto leading-relaxed">
{`npm install
npm run build
npm i @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android`}
                </pre>
              </div>
            </div>

            <div className="px-4 py-3 border-t border-slate-200 bg-[#F7F9FC] shrink-0">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full rounded-[9px] bg-[#1D4480] hover:bg-[#163668] py-2.5 text-sm font-display font-bold text-white border-2 border-[#11274E]"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed bottom-3 left-3 z-50 px-3 py-1.5 rounded-[9px] bg-amber-500 border-2 border-[#181B20] text-[#181B20] text-xs font-bold shadow">
      Offline Mode — All 100 levels work offline
    </div>
  );
};
