/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2, User, Landmark, Shield, HelpCircle, Phone, Search, LogOut, FileText } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import PageTransition from './components/PageTransition';
import './i18n';
import LanguageSwitcher from './components/LanguageSwitcher';
import ThemeToggle from './components/ThemeToggle';
import Skeleton from './components/Skeleton';
import CitizenDashboard from './components/CitizenDashboard';
import PanchayatDashboard from './components/PanchayatDashboard';
import AdminDashboard from './components/AdminDashboard';
import ProfileSettingsPage from './components/ProfileSettingsPage';
import ProfileDropdown from './components/ProfileDropdown';
import NetworkStatus from './components/NetworkStatus';
import OfflineBanner from './components/OfflineBanner';
import NotificationDropdown from './components/NotificationDropdown';
import GovernmentSchemesPage from './components/GovernmentSchemesPage';
import PaymentHistoryPage from './components/PaymentHistoryPage';
import Breadcrumbs from './components/Breadcrumbs';
import CitizenLogin from './components/CitizenLogin';
import PanchayatLogin from './components/PanchayatLogin';
import AdminLogin from './components/AdminLogin';
import LoginSelector from './components/LoginSelector';
import DocxGeneratorPage from './components/docx/DocxGeneratorPage';
import { formatDate } from './utils/date';
import { useToast } from './components/ToastContext';
import { useOfflineSync } from './hooks/useOfflineSync';
import { getStoredUser, removeToken } from './utils/api';

export default function App() {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const location = useLocation();
  const isOnline = useOfflineSync();
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('isLoggedIn') === 'true');
  const [userRole, setUserRole] = useState(() => localStorage.getItem('userRole') || 'citizen');
  const [isLoading, setIsLoading] = useState(true);
  const currentUser = getStoredUser();

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = (role: string = 'citizen') => {
    setIsLoggedIn(true);
    setUserRole(role);
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userRole', role);
    if (role === 'admin') window.location.href = '/admin-dashboard';
    else if (role === 'panchayat') window.location.href = '/panchayat-dashboard';
    else window.location.href = '/';
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserRole('citizen');
    removeToken();
    window.location.href = '/';
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('goodMorning', 'Good Morning');
    if (hour < 17) return t('goodAfternoon', 'Good Afternoon');
    return t('goodEvening', 'Good Evening');
  };

  return (
    <>
      {!isLoggedIn ? (
        <AnimatePresence mode="wait">
          {/* @ts-expect-error React Router types don't include key but AnimatePresence needs it */}
          <Routes location={location} key={location.pathname}>
            <Route path="/login/citizen" element={<PageTransition><CitizenLogin onLogin={handleLogin} /></PageTransition>} />
            <Route path="/login/panchayat" element={<PageTransition><PanchayatLogin onLogin={handleLogin} /></PageTransition>} />
            <Route path="/login/admin" element={<PageTransition><AdminLogin onLogin={handleLogin} /></PageTransition>} />
            <Route path="*" element={<PageTransition><LoginSelector /></PageTransition>} />
          </Routes>
        </AnimatePresence>
      ) : (
        <div className="bg-slate-50 min-h-screen font-sans flex flex-col text-slate-900">
          {/* Top Navigation Bar */}
          <nav aria-label="Main Navigation" className="bg-white text-slate-900 border-b border-slate-200 p-4 md:h-20 md:px-8 flex flex-wrap items-center justify-between shadow-sm gap-4">
            <Link to="/" aria-label="Home" className="flex items-center gap-3 text-left focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg px-2 py-1 -ml-2">
              <div className="bg-orange-500 text-white p-2 rounded-xl" aria-hidden="true">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-2xl font-black leading-none tracking-tight text-slate-900 flex items-center gap-2">
                  {t('appTitle', 'GramEase')}
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    userRole === 'admin' ? 'bg-purple-100 text-purple-800' :
                    userRole === 'panchayat' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {userRole === 'admin' ? t('roleAdmin') : userRole === 'panchayat' ? t('rolePanchayat') : t('roleCitizen')}
                  </span>
                </h1>
                <p className="text-[11px] tracking-wider text-slate-500 hidden sm:block">
                  {currentUser?.panchayatName || t('ruralGovSubtitle')}
                </p>
              </div>
            </Link>
            
            <div className="flex items-center gap-4 order-3 w-full md:w-auto md:order-2 md:flex-1 md:max-w-md md:mx-6">
              <div className="relative w-full" role="search">
                <input 
                  type="search" 
                  aria-label={t('searchPlaceholder', 'Search services, certificates...')}
                  placeholder={t('searchPlaceholder', 'Search services, certificates...')}
                  className="w-full bg-slate-100 text-slate-900 placeholder-slate-400 rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm border border-slate-200"
                />
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" aria-hidden="true" />
              </div>
            </div>
            
            <div className="flex items-center gap-2.5 sm:gap-4 order-2 md:order-3">
              <NetworkStatus />
              <NotificationDropdown />
              <ThemeToggle variant="light" />
              <LanguageSwitcher />
              <button
                onClick={handleLogout}
                className="px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                title={t('logout')}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t('logout')}</span>
              </button>
            </div>
          </nav>

          <OfflineBanner />

          <main className="flex-1 flex flex-col lg:flex-row p-4 sm:p-6 gap-6 overflow-hidden">
            {/* Sidebar / Stats Area */}
            <aside className="w-full lg:w-72 flex flex-col gap-4">
              <Link to="/profile" className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 hover:border-indigo-400 transition-all block">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold shadow-sm ${
                    userRole === 'admin' ? 'bg-purple-100 text-purple-700' :
                    userRole === 'panchayat' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                  }`}>
                    {userRole === 'admin' ? <Shield className="w-6 h-6" /> :
                     userRole === 'panchayat' ? <Landmark className="w-6 h-6" /> : <User className="w-6 h-6" />}
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-semibold">{getGreeting()}</p>
                    <h2 className="text-base font-bold text-slate-900 leading-tight">
                      {currentUser?.name || (userRole === 'admin' ? 'Chief Administrator' : userRole === 'panchayat' ? 'Gram Panchayat' : 'Citizen')}
                    </h2>
                    <span className="text-[11px] font-bold text-indigo-600 capitalize">
                      {userRole === 'admin' ? t('adminPortal') : userRole === 'panchayat' ? t('panchayatPortal') : t('citizenPortal')}
                    </span>
                  </div>
                </div>
              </Link>

              {/* Navigation Quick Links */}
              <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200 space-y-2">
                {userRole === 'admin' && (
                  <Link 
                    to="/admin-dashboard" 
                    className="p-3 rounded-2xl bg-purple-50 text-purple-900 font-bold text-xs flex items-center gap-2.5 hover:bg-purple-100 transition-all"
                  >
                    <Shield className="w-4 h-4 text-purple-700" />
                    {t('adminControlPanel')}
                  </Link>
                )}

                {userRole === 'panchayat' && (
                  <Link 
                    to="/panchayat-dashboard" 
                    className="p-3 rounded-2xl bg-orange-50 text-orange-900 font-bold text-xs flex items-center gap-2.5 hover:bg-orange-100 transition-all"
                  >
                    <Landmark className="w-4 h-4 text-orange-700" />
                    {t('panchayatAllocationDesk')}
                  </Link>
                )}

                {userRole === 'citizen' && (
                  <Link 
                    to="/citizen-dashboard" 
                    className="p-3 rounded-2xl bg-blue-50 text-blue-900 font-bold text-xs flex items-center gap-2.5 hover:bg-blue-100 transition-all"
                  >
                    <User className="w-4 h-4 text-blue-700" />
                    {t('citizenCertificateCenter')}
                  </Link>
                )}

                {(userRole === 'admin' || userRole === 'panchayat') && (
                  <Link 
                    to="/docx-generator" 
                    className="p-3 rounded-2xl bg-indigo-50 text-indigo-900 font-bold text-xs flex items-center gap-2.5 hover:bg-indigo-100 transition-all"
                  >
                    <FileText className="w-4 h-4 text-indigo-700" />
                    {t('docxGeneratorLink')}
                  </Link>
                )}

                <Link 
                  to="/schemes" 
                  className="p-3 rounded-2xl text-slate-700 font-semibold text-xs flex items-center gap-2.5 hover:bg-slate-50 transition-all"
                >
                  <Building2 className="w-4 h-4 text-slate-500" />
                  {t('schemes')}
                </Link>

                <Link 
                  to="/payment-history" 
                  className="p-3 rounded-2xl text-slate-700 font-semibold text-xs flex items-center gap-2.5 hover:bg-slate-50 transition-all"
                >
                  <FileText className="w-4 h-4 text-slate-500" />
                  {t('paymentHistory')}
                </Link>
              </div>

              {/* Village Announcements Widget */}
              <div className="bg-white flex-1 p-5 rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
                <h3 className="font-bold text-sm mb-3 flex items-center gap-2 text-slate-900">
                  <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></span>
                  {t('announcements')}
                </h3>
                <div className="space-y-3 overflow-y-auto flex-1 pr-1 text-xs">
                  <div className="p-3 bg-red-50 rounded-xl border-l-4 border-red-500">
                    <p className="font-bold text-red-900 uppercase text-[10px]">{t('panchayatNotice')}</p>
                    <p className="text-red-800 mt-1 leading-snug">{t('panchayatNoticeDesc')}</p>
                  </div>
                  <div className="p-3 bg-indigo-50 rounded-xl border-l-4 border-indigo-500">
                    <p className="font-bold text-indigo-900 uppercase text-[10px]">{t('gramSabha')}</p>
                    <p className="text-indigo-800 mt-1 leading-snug">{t('gramSabhaAlert')}</p>
                  </div>
                  <div className="p-3 bg-emerald-50 rounded-xl border-l-4 border-emerald-500">
                    <p className="font-bold text-emerald-900 uppercase text-[10px]">{t('waterNotice')}</p>
                    <p className="text-emerald-800 mt-1 leading-snug">{t('waterSupplyAlert')}</p>
                  </div>
                </div>
              </div>
            </aside>

            {/* Main Content Area */}
            <section className="flex-1 min-w-0 flex flex-col gap-5 sm:gap-6">
              <Breadcrumbs />
              <AnimatePresence mode="wait">
                {/* @ts-expect-error React Router types don't include key but AnimatePresence needs it */}
                <Routes location={location} key={location.pathname}>
                  <Route path="/" element={
                    <PageTransition>
                      {userRole === 'admin' ? <AdminDashboard /> :
                       userRole === 'panchayat' ? <PanchayatDashboard /> :
                       <CitizenDashboard isLoading={isLoading} />}
                    </PageTransition>
                  } />
                  <Route path="/admin-dashboard" element={<PageTransition><AdminDashboard /></PageTransition>} />
                  <Route path="/panchayat-dashboard" element={<PageTransition><PanchayatDashboard /></PageTransition>} />
                  <Route path="/citizen-dashboard" element={<PageTransition><CitizenDashboard isLoading={isLoading} /></PageTransition>} />
                  <Route path="/docx-generator" element={
                    <PageTransition>
                      {(userRole === 'admin' || userRole === 'panchayat') ? (
                        <DocxGeneratorPage />
                      ) : (
                        <div className="bg-white p-8 rounded-3xl border border-rose-200 text-center space-y-3 shadow-sm">
                          <Shield className="w-10 h-10 text-rose-600 mx-auto" />
                          <h3 className="text-lg font-black text-slate-900">Access Restricted</h3>
                          <p className="text-sm text-slate-600 max-w-md mx-auto">
                            Certificate template editing and the .docx Generator are restricted to Gram Panchayat officials and Administrators only.
                          </p>
                          <Link to="/" className="inline-block px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold">
                            Return to Citizen Dashboard
                          </Link>
                        </div>
                      )}
                    </PageTransition>
                  } />
                  <Route path="/profile" element={<PageTransition><ProfileSettingsPage /></PageTransition>} />
                  <Route path="/schemes" element={<PageTransition><GovernmentSchemesPage /></PageTransition>} />
                  <Route path="/payment-history" element={<PageTransition><PaymentHistoryPage /></PageTransition>} />
                </Routes>
              </AnimatePresence>
            </section>
          </main>

          {/* Footer Bar */}
          <footer className="bg-white border-t border-slate-200 p-4 md:px-8 flex flex-col md:flex-row items-center justify-between text-slate-500 text-xs gap-4">
            <p>&copy; {new Date().getFullYear()} GramEase &bull; Digital Gram Panchayat E-Governance System &bull; Render Cloud Compatible</p>
            <div className="flex flex-wrap justify-center gap-6">
              <a href="#" className="flex items-center gap-1.5 hover:text-indigo-600">
                <HelpCircle className="w-4 h-4" />
                Help & Support
              </a>
              <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                <Phone className="w-4 h-4 text-emerald-600" />
                Toll Free: 1800-233-4567
              </span>
            </div>
          </footer>
        </div>
      )}
    </>
  );
}
