import { useEffect, useState, type FormEvent } from 'react';
import { ShieldCheck, RefreshCw, X, Mail, Phone, AlertCircle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  channel: 'email' | 'phone';
  target: string;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onVerify: (code: string) => Promise<void>;
  onResend: () => Promise<void>;
}

export default function OtpModal({
  isOpen,
  channel,
  target,
  loading,
  error,
  onClose,
  onVerify,
  onResend,
}: Props) {
  const [code, setCode] = useState('');
  const [cooldown, setCooldown] = useState(30);

  useEffect(() => {
    if (!isOpen) {
      setCode('');
      return;
    }
    setCooldown(30);
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, target]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (code.trim().length < 6) return;
    await onVerify(code.trim());
  };

  const handleResendClick = async () => {
    if (cooldown > 0 || loading) return;
    await onResend();
    setCooldown(30);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-7 max-w-sm w-full shadow-2xl border border-slate-200 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-2xl shrink-0">
              {channel === 'email' ? <Mail className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">
                Real-Time Verification
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-1">
                Verify {channel === 'email' ? 'Email' : 'Mobile'} OTP
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close OTP dialog"
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Enter the 6-digit verification code sent to{' '}
          <strong className="text-slate-900 break-all">{target}</strong>.
        </p>

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="px-1">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="● ● ● ● ● ●"
              className="w-full py-3 px-4 rounded-xl border border-slate-300 text-center text-lg font-mono font-black tracking-[0.45em] text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading || code.length < 6}
            className="w-full py-3 px-4 bg-indigo-900 hover:bg-indigo-800 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-500">Didn&apos;t receive the code?</span>
          <button
            type="button"
            disabled={cooldown > 0 || loading}
            onClick={handleResendClick}
            className="font-bold text-indigo-700 hover:underline disabled:text-slate-400 disabled:no-underline flex items-center gap-1"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
          </button>
        </div>
      </div>
    </div>
  );
}
