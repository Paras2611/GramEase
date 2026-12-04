import { useEffect, useState } from 'react';
import { Smartphone, Download, CheckCircle2, X, MoreVertical } from 'lucide-react';
import {
  canPromptNativeInstall,
  isAndroidDevice,
  isStandaloneInstalled,
  subscribeInstallState,
  triggerAndroidInstall,
} from '../utils/androidInstall';

interface Props {
  variant?: 'header' | 'banner';
}

export default function AndroidInstallPrompt({ variant = 'header' }: Props) {
  const [canNativeInstall, setCanNativeInstall] = useState(canPromptNativeInstall);
  const [isInstalled, setIsInstalled] = useState(isStandaloneInstalled);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(
    () => sessionStorage.getItem('androidInstallDismissed') === 'true'
  );

  const isAndroid = isAndroidDevice();

  useEffect(() => {
    const sync = () => {
      setCanNativeInstall(canPromptNativeInstall());
      setIsInstalled(isStandaloneInstalled());
    };
    sync();
    return subscribeInstallState(sync);
  }, []);

  if (isInstalled) return null;

  const handleInstallClick = async () => {
    if (canNativeInstall) {
      const outcome = await triggerAndroidInstall();
      if (outcome === 'unavailable') {
        setShowGuideModal(true);
      }
    } else {
      setShowGuideModal(true);
    }
  };

  const handleDismissBanner = () => {
    sessionStorage.setItem('androidInstallDismissed', 'true');
    setBannerDismissed(true);
  };

  if (variant === 'banner') {
    if (bannerDismissed || (!isAndroid && !canNativeInstall)) return null;
    return (
      <>
        <div className="bg-gradient-to-r from-indigo-900 to-blue-800 text-white px-4 py-2.5 flex items-center justify-between gap-3 text-xs shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <Smartphone className="w-4 h-4 text-emerald-300 shrink-0" />
            <span className="font-semibold truncate">
              Install GramEase Android App for 1-tap offline &amp; home-screen access
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-lg text-[11px] flex items-center gap-1 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Install
            </button>
            <button
              type="button"
              onClick={handleDismissBanner}
              aria-label="Dismiss install banner"
              className="p-1 text-white/70 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        {showGuideModal && <AndroidInstallGuideModal onClose={() => setShowGuideModal(false)} />}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        title="Install GramEase on Android / Mobile"
        className="px-2.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold text-xs flex items-center gap-1.5 transition-all shrink-0"
      >
        <Smartphone className="w-4 h-4 text-emerald-600" />
        <span className="hidden md:inline">Install App</span>
      </button>
      {showGuideModal && <AndroidInstallGuideModal onClose={() => setShowGuideModal(false)} />}
    </>
  );
}

function AndroidInstallGuideModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl border border-slate-200 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-2xl">
              <Smartphone className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-base">Install GramEase on Android</h3>
              <p className="text-xs text-slate-500">Runs like a native Android app with offline support</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <ol className="space-y-3 text-xs text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-100">
          <li className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-indigo-900 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
            <span>Open this site in <strong>Google Chrome</strong> or <strong>Microsoft Edge</strong> on your Android phone.</span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-indigo-900 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
            <span className="flex items-center gap-1 flex-wrap">
              Tap the browser menu <MoreVertical className="w-3.5 h-3.5 inline text-slate-600" /> in the top-right corner.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-indigo-900 text-white font-bold flex items-center justify-center shrink-0 text-[11px]">3</span>
            <span>Select <strong>&ldquo;Install app&rdquo;</strong> or <strong>&ldquo;Add to Home screen&rdquo;</strong> and confirm.</span>
          </li>
        </ol>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Verified Android WebAPK Compatible
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-indigo-900 hover:bg-indigo-800 text-white font-bold text-xs rounded-xl"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
