/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2, User, AlertTriangle, FileText, Wallet, Bell, HelpCircle, Phone, Download, Calendar, UploadCloud, Lock, Search, Shield, LogOut } from 'lucide-react';
import { motion } from 'motion/react';
import './i18n';
import LanguageSwitcher from './components/LanguageSwitcher';
import ThemeToggle from './components/ThemeToggle';
import Skeleton from './components/Skeleton';
import ProfileSettingsPage from './components/ProfileSettingsPage';
import ProfileDropdown from './components/ProfileDropdown';
import NotificationDropdown from './components/NotificationDropdown';
import GovernmentSchemesPage from './components/GovernmentSchemesPage';
import AdminDashboard from './components/AdminDashboard';
import FileComplaintModal from './components/FileComplaintModal';
import EmergencyAlertModal from './components/EmergencyAlertModal';
import PaymentHistoryPage from './components/PaymentHistoryPage';
import Breadcrumbs from './components/Breadcrumbs';
import CitizenLogin from './components/CitizenLogin';
import AdminLogin from './components/AdminLogin';
import LoginSelector from './components/LoginSelector';
import { formatDate } from './utils/date';
import { useToast } from './components/ToastContext';

export default function App() {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [userRole, setUserRole] = useState(() => localStorage.getItem('userRole') || 'citizen');
  const [isLoading, setIsLoading] = useState(true);
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (role: string = 'citizen') => {
    setIsLoggedIn(true);
    setUserRole(role);
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userRole', role);
    window.location.href = role === 'admin' ? '/admin-dashboard' : '/';
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole('citizen');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userRole');
    window.location.href = '/';
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('goodMorning', 'Good Morning');
    if (hour < 17) return t('goodAfternoon', 'Good Afternoon');
    return t('goodEvening', 'Good Evening');
  };

  return (
    <BrowserRouter>
      {!isLoggedIn ? (
        <Routes>
          <Route path="/login/citizen" element={<CitizenLogin onLogin={handleLogin} />} />
          <Route path="/login/admin" element={<AdminLogin onLogin={handleLogin} />} />
          <Route path="*" element={<LoginSelector />} />
        </Routes>
      ) : (
        <div className="bg-slate-50 min-h-screen font-sans flex flex-col text-slate-900">
          {/* Top Navigation Bar */}
          <nav className="bg-indigo-900 text-white p-4 md:h-20 md:px-8 flex flex-wrap items-center justify-between shadow-lg gap-4">
            <button onClick={() => window.location.reload()} className="flex items-center gap-3 text-left">
              <div className="bg-orange-500 p-2 rounded-lg">
                <Building2 className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-2xl font-bold leading-none tracking-tight text-orange-400">{t('appTitle')}</h1>
                <p className="text-xs uppercase tracking-widest text-indigo-200 hidden sm:block">{t('portalTitle')}</p>
              </div>
            </button>
            
            <div className="flex items-center gap-4 order-3 w-full md:w-auto md:order-2 md:flex-1 md:max-w-lg md:mx-6">
              <div className="relative w-full">
                <input 
                  type="text" 
                  placeholder={t('searchPlaceholder')}
                  className="w-full bg-indigo-800 text-white placeholder-indigo-300 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
                <Search className="absolute left-3 top-2.5 w-5 h-5 text-indigo-300" />
              </div>
            </div>
            
            <div className="flex items-center gap-3 sm:gap-6 order-2 md:order-3">
              <NotificationDropdown />
              <ThemeToggle />
              <LanguageSwitcher />
              <ProfileDropdown onLogout={handleLogout} />
            </div>
          </nav>

          <main className="flex-1 flex flex-col lg:flex-row p-6 gap-6 overflow-hidden">
            {/* Sidebar / Stats Area */}
            <aside className="w-full lg:w-72 flex flex-col gap-4">
              <Link to="/profile" className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:border-indigo-400 transition-all block">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">{getGreeting()}</p>
                    <h2 className="text-lg font-bold">Rahul Gaikwad</h2>
                  </div>
                </div>
              </Link>
              <Link to="/admin-dashboard" className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 hover:border-indigo-400 transition-all block">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-purple-600">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-lg">{t('adminDashboard')}</h3>
                </div>
              </Link>

              {/* Village Announcements Widget */}
              <div className="bg-white flex-1 p-6 rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                  {t('announcements')}
                </h3>
                {isLoading ? (
                  <div className="space-y-4">
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                    <Skeleton className="h-16 w-full" />
                  </div>
                ) : (
                  <div className="space-y-4 overflow-y-auto flex-1 pr-2">
                    <div className="p-3 bg-red-50 rounded-xl border-l-4 border-red-500">
                      <div className="flex justify-between">
                          <p className="text-sm font-bold text-red-800 uppercase">{t('emergency')}</p>
                          <p className="text-xs text-red-600">{formatDate(new Date(), i18n.language)}</p>
                      </div>
                      <p className="text-sm leading-tight text-red-700 mt-1">{t('waterSupplyAlert')}</p>
                    </div>
                    <div className="p-3 bg-indigo-50 rounded-xl border-l-4 border-indigo-500">
                      <div className="flex justify-between">
                          <p className="text-sm font-bold text-indigo-800 uppercase">{t('gramSabha')}</p>
                          <p className="text-xs text-indigo-600">{formatDate(new Date(), i18n.language)}</p>
                      </div>
                      <p className="text-sm leading-tight text-indigo-700 mt-1">{t('gramSabhaAlert')}</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded-xl border-l-4 border-green-500">
                      <div className="flex justify-between">
                          <p className="text-sm font-bold text-green-800 uppercase">{t('general')}</p>
                          <p className="text-xs text-green-600">{formatDate(new Date(), i18n.language)}</p>
                      </div>
                      <p className="text-sm leading-tight text-green-700 mt-1">{t('solarLightsAlert')}</p>
                    </div>
                  </div>
                )}
              </div>
            </aside>

            {/* Main Content Area */}
            <section className="flex-1 flex flex-col gap-6">
              <Breadcrumbs />
              <Routes>
                <Route path="/" element={
                  <div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      {isLoading ? (
                        <>
                          <Skeleton className="h-40 w-full" />
                          <Skeleton className="h-40 w-full" />
                          <Skeleton className="h-40 w-full" />
                        </>
                      ) : (
                        <>
                          <motion.button
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.1 }}
                            whileHover={{ scale: 1.05 }}
                            className="bg-white p-6 rounded-[2rem] border-4 border-transparent hover:border-orange-400 shadow-md transition-all flex flex-col items-center text-center group">
                            <div className="bg-orange-100 text-orange-600 p-6 rounded-3xl mb-4 group-hover:scale-110 transition-transform">
                              <FileText className="w-12 h-12" />
                            </div>
                            <span className="text-2xl font-black text-slate-800">{t('certificates')}</span>
                          </motion.button>

                          <motion.button
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.2 }}
                            whileHover={{ scale: 1.05 }}
                            className="bg-white p-6 rounded-[2rem] border-4 border-transparent hover:border-blue-400 shadow-md transition-all flex flex-col items-center text-center group"
                            onClick={() => showToast('Tax bill payment initiated', 'info')}
                          >
                            <div className="bg-blue-100 text-blue-600 p-6 rounded-3xl mb-4 group-hover:scale-110 transition-transform">
                              <Wallet className="w-12 h-12" />
                            </div>
                            <span className="text-2xl font-black text-slate-800">{t('payTaxes')}</span>
                          </motion.button>

                          <motion.button
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: 0.3 }}
                            whileHover={{ scale: 1.05 }}
                            className="bg-white p-6 rounded-[2rem] border-4 border-transparent hover:border-red-400 shadow-md transition-all flex flex-col items-center text-center group" onClick={() => setIsComplaintModalOpen(true)}>
                            <div className="bg-red-100 text-red-600 p-6 rounded-3xl mb-4 group-hover:scale-110 transition-transform">
                              <AlertTriangle className="w-12 h-12" />
                            </div>
                            <span className="text-2xl font-black text-slate-800">{t('complaints')}</span>
                          </motion.button>
                        </>
                      )}
                    </div>
                    
                    {/* Quick Actions */}
                    <div className="mt-10">
                      <h2 className="text-xl font-bold mb-6 text-slate-800">{t('quickActions')}</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {isLoading ? (
                          <>
                            <Skeleton className="h-20 w-full" />
                            <Skeleton className="h-20 w-full" />
                            <Skeleton className="h-20 w-full" />
                          </>
                        ) : (
                          <>
                            <button className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex items-center gap-4 hover:border-indigo-400 transition-all" onClick={() => showToast('Tax bill downloaded', 'info')}>
                              <div className="bg-indigo-100 text-indigo-600 p-3 rounded-2xl">
                                <Download className="w-8 h-8" />
                              </div>
                              <div>
                                <p className="font-bold">{t('downloadTaxBill')}</p>
                                <p className="text-xs text-slate-500 uppercase">{t('taxBillDesc')}</p>
                              </div>
                            </button>
                            <button className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex items-center gap-4 hover:border-indigo-400 transition-all">
                              <div className="bg-indigo-100 text-indigo-600 p-3 rounded-2xl">
                                <Calendar className="w-8 h-8" />
                              </div>
                              <div>
                                <p className="font-bold">{t('gramSabhaAgenda')}</p>
                                <p className="text-xs text-slate-500 uppercase">{t('gramSabhaAgendaDesc')}</p>
                              </div>
                            </button>
                            <button className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 flex items-center gap-4 hover:border-indigo-400 transition-all" onClick={() => showToast('Document uploaded successfully', 'success')}>
                              <div className="bg-indigo-100 text-indigo-600 p-3 rounded-2xl">
                                <UploadCloud className="w-8 h-8" />
                              </div>
                              <div>
                                <p className="font-bold">{t('uploadDocs')}</p>
                                <p className="text-xs text-slate-500 uppercase">{t('uploadDocsDesc')}</p>
                              </div>
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Application Tracker */}
                    <div className="mt-10 bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                      <h2 className="text-xl font-bold mb-6 text-slate-800">{t('appTracker')}</h2>
                      {isLoading ? (
                        <div className="space-y-6">
                          <Skeleton className="h-20 w-full" />
                          <Skeleton className="h-20 w-full" />
                        </div>
                      ) : (
                        <div className="space-y-6">
                          <div>
                            <div className="flex justify-between mb-2">
                              <span className="font-bold">{t('incomeCert')}</span>
                              <span className="text-orange-500 font-bold">{t('pendingReview')}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-3">
                              <div className="bg-orange-500 h-3 rounded-full" style={{ width: '60%' }}></div>
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between mb-2">
                              <span className="font-bold">{t('waterScheme')}</span>
                              <span className="text-green-600 font-bold">{t('approved')}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-3">
                              <div className="bg-green-500 h-3 rounded-full" style={{ width: '100%' }}></div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    <FileComplaintModal isOpen={isComplaintModalOpen} onClose={() => setIsComplaintModalOpen(false)} />
                    <EmergencyAlertModal isOpen={isEmergencyModalOpen} onClose={() => setIsEmergencyModalOpen(false)} />
                  </div>
                } />
                <Route path="/profile" element={<ProfileSettingsPage />} />
                <Route path="/schemes" element={<GovernmentSchemesPage />} />
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="/payment-history" element={<PaymentHistoryPage />} />
              </Routes>
            </section>
          </main>

          {/* Footer Bar */}
          <footer className="bg-white border-t border-slate-200 p-4 md:h-16 md:px-8 flex flex-col md:flex-row items-center justify-between text-slate-500 gap-4">
            <div className="flex flex-wrap justify-center gap-4 md:gap-8">
              <a href="#" className="flex items-center gap-2 hover:text-indigo-600">
                <HelpCircle className="w-5 h-5" />
                {t('helpSupport')}
              </a>
              <a href="#" className="flex items-center gap-2 hover:text-indigo-600">
                <Phone className="w-5 h-5" />
                022-2244-XXXX
              </a>
            </div>
          </footer>
        </div>
      )}
    </BrowserRouter>
  );
}

