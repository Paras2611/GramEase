import { useEffect, useState } from 'react';
import { Clock, RefreshCw, LogOut, ShieldAlert } from 'lucide-react';
import { api, setToken } from '../utils/api';
import { useToast } from './ToastContext';

const SESSION_DURATION_MS = 10 * 60 * 1000; // 10 minutes
const WARNING_THRESHOLD_MS = 60 * 1000;   // Show extend popup in final 60 seconds

interface Props {
  isLoggedIn: boolean;
  userRole: string;
  onLogout: () => void;
}

export default function SessionTimeoutModal({ isLoggedIn, userRole, onLogout }: Props) {
  const { showToast } = useToast();
  const isLimitedRole = isLoggedIn && (userRole === 'citizen' || userRole === 'panchayat');

  const [remainingMs, setRemainingMs] = useState<number>(SESSION_DURATION_MS);
  const [extending, setExtending] = useState(false);

  useEffect(() => {
    if (!isLimitedRole) return;

    const getExpiry = () => {
      const raw = sessionStorage.getItem('sessionExpiresAt');
      const parsed = raw ? Number(raw) : NaN;
      if (!Number.isFinite(parsed) || parsed <= 0) {
        const next = Date.now() + SESSION_DURATION_MS;
        sessionStorage.setItem('sessionExpiresAt', String(next));
        return next;
      }
      return parsed;
    };

    const tick = () => {
      const expiresAt = getExpiry();
      const left = expiresAt - Date.now();
      if (left <= 0) {
        setRemainingMs(0);
        sessionStorage.removeItem('sessionExpiresAt');
        showToast('Session expired after 10 minutes. Please sign in again.', 'info');
        onLogout();
        return;
      }
      setRemainingMs(left);
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [isLimitedRole, onLogout, showToast]);

  if (!isLimitedRole) return null;

  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  const showWarningPopup = remainingMs <= WARNING_THRESHOLD_MS && remainingMs > 0;

  const handleExtend = async () => {
    try {
      setExtending(true);
      const res = await api.auth.extendSession();
      if (res?.token) {
        setToken(res.token);
      }
      const nextExpiry = Date.now() + SESSION_DURATION_MS;
      sessionStorage.setItem('sessionExpiresAt', String(nextExpiry));
      setRemainingMs(SESSION_DURATION_MS);
      showToast('Session extended by 10 minutes.', 'success');
    } catch (err: any) {
      showToast(err?.message || 'Could not extend session. Please try again.', 'error');
    } finally {
      setExtending(false);
    }
  };

  return (
    <>
      {/* Subtle Header Session Countdown Pill */}
      <button
        type="button"
        onClick={handleExtend}
        disabled={extending}
        title="Active 10-minute session timer — click to extend by 10 minutes"
        className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition-all shrink-0 ${
          showWarningPopup
            ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse'
            : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200'
        }`}
      >
        <Clock className="w-3.5 h-3.5" />
        <span>{mins}:{secs}</span>
      </button>

      {/* Extend Session Popup Modal */}
      {showWarningPopup && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-rose-200 space-y-5">
            <div className="flex items-start gap-3">
              <div className="p-3 bg-amber-100 text-amber-700 rounded-2xl shrink-0">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider bg-rose-100 text-rose-700 px-2 py-0.5 rounded">
                  Session Expiring Soon
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-1">
                  Extend Your Session?
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  For your security, citizen and Panchayat sessions are limited to 10 minutes.
                  Your session will automatically sign out in{' '}
                  <strong className="font-mono text-rose-700">{mins}:{secs}</strong>.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={handleExtend}
                disabled={extending}
                className="flex-1 py-3 px-4 bg-indigo-900 hover:bg-indigo-800 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${extending ? 'animate-spin' : ''}`} />
                {extending ? 'Extending...' : 'Extend Session (+10 Min)'}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
