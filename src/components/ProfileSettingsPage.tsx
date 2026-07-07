import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Mail, Phone, MapPin, CheckCircle, Camera, Shield, Bell, Key } from 'lucide-react';
import { useToast } from './ToastContext';
import { triggerHaptic } from '../utils/haptics';

export default function ProfileSettingsPage() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  
  const [activeTab, setActiveTab] = useState<'personal' | 'security' | 'notifications'>('personal');

  const [formData, setFormData] = useState({
    fullName: 'Rahul Gaikwad',
    email: 'rahul.g@example.com',
    mobile: '+91 98765 43210',
    address: 'Ward 04, Gram Panchayat Area',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic('success');
    showToast('Profile settings saved successfully', 'success');
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-200">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <h2 className="text-2xl font-bold text-slate-800">{t('profileSettings')}</h2>
        
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('personal')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === 'personal' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
          >
            Personal
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === 'security' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
          >
            Security
          </button>
          <button
            onClick={() => setActiveTab('notifications')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === 'notifications' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'}`}
          >
            Notifications
          </button>
        </div>
      </div>
      
      {activeTab === 'personal' && (
        <form onSubmit={handleSave} className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
          {/* Profile Header section */}
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full bg-indigo-500 flex items-center justify-center text-3xl font-bold text-white border-4 border-white shadow-lg">
                RG
              </div>
              <button 
                type="button"
                className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-md border border-slate-200 text-slate-600 hover:text-indigo-600 transition-colors group-hover:scale-110"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
            
            <div className="text-center sm:text-left flex-1">
              <h3 className="text-xl font-bold text-slate-800">{formData.fullName}</h3>
              <p className="text-slate-500 mb-2">Citizen Account</p>
              <div className="inline-flex items-center gap-2 bg-green-50 px-3 py-1 rounded-full border border-green-200">
                  <CheckCircle className="text-green-600 w-4 h-4" />
                  <span className="text-xs font-bold text-green-800 uppercase">{t('accountVerified')}</span>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">{t('fullName')}</label>
              <div className="relative">
                  <User className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
                  <input 
                    type="text" 
                    name="fullName"
                    value={formData.fullName} 
                    onChange={handleChange}
                    className="w-full p-3 pl-11 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all text-slate-800 font-medium" 
                  />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">{t('emailAddress')}</label>
              <div className="relative">
                  <Mail className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email} 
                    onChange={handleChange}
                    className="w-full p-3 pl-11 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all text-slate-800 font-medium" 
                  />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">{t('mobileNumber')}</label>
              <div className="relative">
                  <Phone className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
                  <input 
                    type="text" 
                    name="mobile"
                    value={formData.mobile} 
                    onChange={handleChange}
                    className="w-full p-3 pl-11 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all text-slate-800 font-medium bg-slate-50" 
                    readOnly
                    title="Verified mobile numbers cannot be changed directly"
                  />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">{t('address')}</label>
              <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 text-slate-400 w-5 h-5" />
                  <input 
                    type="text" 
                    name="address"
                    value={formData.address} 
                    onChange={handleChange}
                    className="w-full p-3 pl-11 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all text-slate-800 font-medium" 
                  />
              </div>
            </div>
          </div>
          
          <div className="flex justify-end pt-4">
            <button type="submit" className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200">
              {t('saveChanges')}
            </button>
          </div>
        </form>
      )}

      {activeTab === 'security' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-start gap-4">
            <div className="bg-white p-3 rounded-full shadow-sm">
              <Key className="w-6 h-6 text-slate-700" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-slate-800 mb-1">Password</h3>
              <p className="text-sm text-slate-500 mb-4">Last changed 3 months ago</p>
              <button className="text-sm font-bold text-indigo-600 hover:text-indigo-700 bg-white border border-slate-200 px-4 py-2 rounded-lg transition-colors shadow-sm">
                Change Password
              </button>
            </div>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex items-start gap-4">
            <div className="bg-white p-3 rounded-full shadow-sm">
              <Shield className="w-6 h-6 text-slate-700" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-slate-800 mb-1">Two-Factor Authentication</h3>
              <p className="text-sm text-slate-500 mb-4">Add an extra layer of security to your account.</p>
              <button className="text-sm font-bold text-indigo-600 hover:text-indigo-700 bg-white border border-slate-200 px-4 py-2 rounded-lg transition-colors shadow-sm">
                Enable 2FA
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
          <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Bell className="w-5 h-5 text-indigo-500" /> Communication Preferences
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
              <div>
                <p className="font-bold text-slate-800">SMS Alerts</p>
                <p className="text-sm text-slate-500">Receive urgent updates via SMS</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            
            <div className="flex items-center justify-between p-4 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
              <div>
                <p className="font-bold text-slate-800">Email Newsletters</p>
                <p className="text-sm text-slate-500">Weekly updates on Gram Panchayat activities</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" value="" className="sr-only peer" defaultChecked />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
