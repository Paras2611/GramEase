import { UserCheck, ArrowRight, X } from 'lucide-react';

export interface ExistingAccountInfo {
  conflictField: 'email' | 'phone';
  existingRole: 'citizen' | 'panchayat' | 'admin';
  identifier: string;
  message: string;
}

interface Props {
  info: ExistingAccountInfo | null;
  onClose: () => void;
  onGoToLogin: (info: ExistingAccountInfo) => void;
}

export default function ExistingAccountModal({ info, onClose, onGoToLogin }: Props) {
  if (!info) return null;

  const portalLabel =
    info.existingRole === 'panchayat'
      ? 'Gram Panchayat Portal'
      : info.existingRole === 'admin'
        ? 'Administrator Portal'
        : 'Citizen Portal';

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-amber-200 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-3 bg-amber-100 text-amber-700 rounded-2xl shrink-0">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                Account Already Registered
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-1">
                Sign In Instead of Registering
              </h3>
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

        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
          {info.message}
        </p>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => onGoToLogin(info)}
            className="flex-1 py-3 px-4 bg-indigo-900 hover:bg-indigo-800 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <span>Go to {portalLabel} Login</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all"
          >
            Use Different Details
          </button>
        </div>
      </div>
    </div>
  );
}
