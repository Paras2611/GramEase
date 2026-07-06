import { useTranslation } from 'react-i18next';
import { AlertTriangle, X } from 'lucide-react';

export default function EmergencyAlertModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-red-500/50 flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-300 border-4 border-red-500">
        <div className="flex flex-col items-center text-center">
          <div className="bg-red-100 p-4 rounded-full mb-4">
            <AlertTriangle className="w-12 h-12 text-red-600" />
          </div>
          <h2 className="text-2xl font-black text-red-900 mb-2">{t('emergencyAlert')}</h2>
          <p className="text-slate-600 mb-6">{t('alertDescription')}</p>
          <button 
            onClick={onClose} 
            className="w-full p-4 rounded-2xl bg-red-600 text-white font-bold hover:bg-red-700 transition-colors"
          >
            {t('acknowledge')}
          </button>
        </div>
      </div>
    </div>
  );
}
