import { useTranslation } from 'react-i18next';
import { User, Mail, Phone, MapPin, CheckCircle } from 'lucide-react';
import { useToast } from './ToastContext';

export default function ProfileSettingsPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const handleSave = () => {
    showToast('Profile settings saved successfully', 'success');
  };

  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
      <h2 className="text-2xl font-bold mb-8">{t('profileSettings')}</h2>
      
      <div className="space-y-6">
        <div className="flex items-center gap-4 bg-green-50 p-4 rounded-xl border border-green-200">
            <CheckCircle className="text-green-600 w-8 h-8" />
            <div>
                <p className="font-bold text-green-800">{t('accountVerified')}</p>
                <p className="text-sm text-green-700">{t('profileVerifiedDesc')}</p>
            </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="font-bold text-slate-700">{t('fullName')}</label>
            <div className="relative">
                <User className="absolute left-3 top-3.5 text-slate-400" />
                <input type="text" defaultValue="Rahul Gaikwad" className="w-full p-3 pl-10 rounded-xl border border-slate-200" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="font-bold text-slate-700">{t('emailAddress')}</label>
            <div className="relative">
                <Mail className="absolute left-3 top-3.5 text-slate-400" />
                <input type="email" defaultValue="rahul.g@example.com" className="w-full p-3 pl-10 rounded-xl border border-slate-200" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="font-bold text-slate-700">{t('mobileNumber')}</label>
            <div className="relative">
                <Phone className="absolute left-3 top-3.5 text-slate-400" />
                <input type="text" defaultValue="+91 98765 43210" className="w-full p-3 pl-10 rounded-xl border border-slate-200" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="font-bold text-slate-700">{t('address')}</label>
            <div className="relative">
                <MapPin className="absolute left-3 top-3.5 text-slate-400" />
                <input type="text" defaultValue="Ward 04, Gram Panchayat Area" className="w-full p-3 pl-10 rounded-xl border border-slate-200" />
            </div>
          </div>
        </div>
        
        <button onClick={handleSave} className="bg-indigo-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-800 transition-all">
          {t('saveChanges')}
        </button>
      </div>
    </div>
  );
}
