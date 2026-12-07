/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2, User, Landmark, Shield, HelpCircle, Phone, Search, LogOut, FileText, Settings, X } from 'lucide-react';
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
import AndroidInstallPrompt from './components/AndroidInstallPrompt';
import SessionTimeoutModal from './components/SessionTimeoutModal';
import Breadcrumbs from './components/Breadcrumbs';
import CitizenLogin from './components/CitizenLogin';
import PanchayatLogin from './components/PanchayatLogin';
import AdminLogin from './components/AdminLogin';
import LoginSelector from './components/LoginSelector';
import LandingPage from './components/LandingPage';
import VerifyDocumentPage from './components/VerifyDocumentPage';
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
  const [isLoggedIn, setIsLoggedIn] = useState(() => sessionStorage.getItem('isLoggedIn') === 'true');
  const [userRole, setUserRole] = useState(() => sessionStorage.getItem('userRole') || 'citizen');
  const [isLoading, setIsLoading] = useState(true);
  const [mobileProfileOpen, setMobileProfileOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const mobileProfileRef = useRef<HTMLDivElement>(null);
  const currentUser = getStoredUser();

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    setMobileProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (mobileProfileRef.current && !mobileProfileRef.current.contains(e.target as Node)) {
        setMobileProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLogin = (role: string = 'citizen') => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userRole');
    setIsLoggedIn(true);
    setUserRole(role);
    sessionStorage.setItem('isLoggedIn', 'true');
    sessionStorage.setItem('userRole', role);
    if (role === 'citizen' || role === 'panchayat') {
      sessionStorage.setItem('sessionExpiresAt', String(Date.now() + 10 * 60 * 1000));
    } else {
      sessionStorage.removeItem('sessionExpiresAt');
    }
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
      <AndroidInstallPrompt variant="banner" />
      {!isLoggedIn ? (
        <AnimatePresence mode="wait">
          {/* @ts-expect-error React Router types don't include key but AnimatePresence needs it */}
          <Routes location={location} key={location.pathname}>
            <Route path="/login/citizen" element={<PageTransition><CitizenLogin onLogin={handleLogin} /></PageTransition>} />
            <Route path="/login/panchayat" element={<PageTransition><PanchayatLogin onLogin={handleLogin} /></PageTransition>} />
            <Route path="/login/admin" element={<PageTransition><AdminLogin onLogin={handleLogin} /></PageTransition>} />
            <Route path="/verify" element={<PageTransition><VerifyDocumentPage /></PageTransition>} />
            <Route path="/portals" element={<PageTransition><LoginSelector /></PageTransition>} />
            <Route path="*" element={<PageTransition><LandingPage /></PageTransition>} />
          </Routes>
        </AnimatePresence>
      ) : (
        <div className="bg-slate-50 min-h-screen font-sans flex flex-col text-slate-900">
          {/* Top Navigation Bar */}
          <nav aria-label="Main Navigation" className="bg-white text-slate-900 border-b border-slate-200 p-4 md:h-20 md:px-8 flex flex-wrap items-center justify-around md:justify-between shadow-sm gap-4">
            <Link to="/" aria-label="Home" className="flex items-center gap-2.5 text-left focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg px-2 py-1 -ml-2">
              <img
                src="/icons/gramease-logo.webp"
                alt="GramEase Logo"
                style={{ backgroundColor: '#ffffff' }}
                className="w-10 h-10 logo-white-bg rounded-xl p-0.5 object-contain shrink-0"
              />
              <div>
                <h1 className="text-2xl font-black leading-none tracking-tight text-[#0f2544] flex items-center gap-2">
                  <span>
                    {i18n.language === 'mr' ? 'ग्राम' : 'Gram'}
                    <span className="text-orange-600">{i18n.language === 'mr' ? 'ईझ' : 'Ease'}</span>
                  </span>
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
            
            <div className="flex items-center justify-around md:justify-end w-full md:w-auto gap-2.5 sm:gap-4 order-2 md:order-3">
              <SessionTimeoutModal isLoggedIn={isLoggedIn} userRole={userRole} onLogout={handleLogout} />
              <AndroidInstallPrompt variant="header" />
              <NetworkStatus />
              <NotificationDropdown />
              <ThemeToggle variant="light" />
              <LanguageSwitcher />

              {/* Desktop Logout Button (opens confirmation modal) */}
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(true)}
                className="hidden md:flex px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all items-center gap-1.5"
                title={t('logout')}
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t('logout')}</span>
              </button>

              {/* Mobile Profile Hamburger Menu (Settings & Logout) */}
              <div className="relative md:hidden" ref={mobileProfileRef}>
                <button
                  type="button"
                  onClick={() => setMobileProfileOpen((prev) => !prev)}
                  aria-expanded={mobileProfileOpen}
                  aria-label="Profile menu"
                  className="p-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 rounded-xl transition-all flex items-center justify-center"
                >
                  <User className="w-4 h-4" />
                </button>

                {mobileProfileOpen && (
                  <div className="absolute right-0 mt-2 w-44 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-50">
                    <Link
                      to="/profile"
                      onClick={() => setMobileProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                    >
                      <Settings className="w-4 h-4 text-indigo-600" />
                      <span>{t('profileSettings', 'Settings')}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileProfileOpen(false);
                        setShowLogoutConfirm(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-50 text-left"
                    >
                      <LogOut className="w-4 h-4 text-rose-600" />
                      <span>{t('logout')}</span>
                    </button>
                  </div>
                )}
              </div>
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
                  <Route path="/admin-dashboard" element={
                    <PageTransition>
                      {userRole === 'admin' ? <AdminDashboard /> :
                       userRole === 'panchayat' ? <PanchayatDashboard /> :
                       <CitizenDashboard isLoading={isLoading} />}
                    </PageTransition>
                  } />
                  <Route path="/panchayat-dashboard" element={
                    <PageTransition>
                      {userRole === 'panchayat' ? <PanchayatDashboard /> :
                       userRole === 'admin' ? <AdminDashboard /> :
                       <CitizenDashboard isLoading={isLoading} />}
                    </PageTransition>
                  } />
                  <Route path="/citizen-dashboard" element={
                    <PageTransition>
                      {userRole === 'citizen' ? <CitizenDashboard isLoading={isLoading} /> :
                       userRole === 'panchayat' ? <PanchayatDashboard /> :
                       <AdminDashboard />}
                    </PageTransition>
                  } />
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
                  <Route path="/verify" element={<PageTransition><VerifyDocumentPage /></PageTransition>} />
                </Routes>
              </AnimatePresence>
            </section>
          </main>

          {/* Footer Bar */}
          <footer className="bg-white border-t border-slate-200 p-4 md:px-8 flex flex-col md:flex-row items-center justify-between text-slate-500 text-xs gap-4">
            <p>&copy; {new Date().getFullYear()} {t('appTitle')} &bull; {t('poweredByFooter')}</p>
            <div className="flex flex-wrap justify-center gap-6">
              <a
                href="mailto:support@gramease.site?subject=GramEase%20Support%20Query"
                className="flex items-center gap-1.5 hover:text-indigo-600 font-medium"
              >
                <HelpCircle className="w-4 h-4 text-indigo-600" />
                {t('helpSupport')}
              </a>
              <a
                href="tel:9764638036"
                className="flex items-center gap-1.5 text-slate-700 hover:text-emerald-700 font-bold"
              >
                <Phone className="w-4 h-4 text-emerald-600" />
                9764638036
              </a>
            </div>
          </footer>

          {/* Logout Confirmation Popup Modal (all users) */}
          {showLogoutConfirm && (
            <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl border border-slate-200 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 bg-rose-100 text-rose-700 rounded-2xl shrink-0">
                      <LogOut className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900">Confirm Logout</h3>
                      <p className="text-xs text-slate-600 mt-1">
                        Are you sure you want to sign out of your GramEase session?
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowLogoutConfirm(false)}
                    aria-label="Cancel logout"
                    className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowLogoutConfirm(false)}
                    className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-all"
                  >
                    {t('cancel', 'Cancel')}
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex-1 py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>{t('logout')}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
