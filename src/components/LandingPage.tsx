import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Search,
  ChevronDown,
  User,
  Landmark,
  Shield,
  FileCheck2,
  Home,
  Baby,
  HeartHandshake,
  Briefcase,
  MessageSquareWarning,
  Phone,
  Mail,
  Globe,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';
import AndroidInstallPrompt from './AndroidInstallPrompt';

interface ServiceTile {
  id: string;
  titleMr: string;
  titleEn: string;
  subtitleMr: string;
  subtitleEn: string;
  countLabel: string;
  gradient: string;
  patternAccent: string;
  icon: typeof FileCheck2;
  to: string;
}

const SERVICE_TILES: ServiceTile[] = [
  {
    id: 'residence',
    titleMr: 'रहिवाशी व अधिवास दाखला',
    titleEn: 'Residence & Domicile Certificate',
    subtitleMr: 'आधार क्रमांक संलग्न ग्राम नागरिकत्व व रहिवास प्रमाणपत्र',
    subtitleEn: 'Aadhaar-linked Citizen & Gram Domicile verification',
    countLabel: 'Aadhaar Verified',
    gradient: 'from-slate-900/85 via-blue-950/75 to-indigo-900/80',
    patternAccent: 'bg-blue-500/20',
    icon: FileCheck2,
    to: '/login/citizen',
  },
  {
    id: 'namuna8',
    titleMr: 'नमुना ८ कर आकारणी उतारा',
    titleEn: 'Namuna 8 House & Tax Register',
    subtitleMr: 'मालमत्ता नोंदणी, घरपट्टी व कर आकारणी प्रमाणपत्र',
    subtitleEn: 'Official property ownership & annual tax assessment',
    countLabel: 'Form-8 Register',
    gradient: 'from-slate-900/85 via-emerald-950/75 to-teal-900/80',
    patternAccent: 'bg-emerald-500/20',
    icon: Home,
    to: '/login/citizen',
  },
  {
    id: 'vital',
    titleMr: 'जन्म व मृत्यू नोंदणी दाखला',
    titleEn: 'Birth & Death Certificates',
    subtitleMr: 'नमुना क्र. ५ (जन्म) व नमुना क्र. ६ (मृत्यू) द्विभाषिक दाखले',
    subtitleEn: 'Official Form-5 Birth & Form-6 Death bilingual records',
    countLabel: 'Form 5 & 6',
    gradient: 'from-slate-900/85 via-amber-950/75 to-orange-900/80',
    patternAccent: 'bg-amber-500/20',
    icon: Baby,
    to: '/login/citizen',
  },
  {
    id: 'marriage',
    titleMr: 'विवाह नोंदणी प्रमाणपत्र (नमुना ई)',
    titleEn: 'Marriage Registration (Form-E)',
    subtitleMr: 'साक्षीदार पडताळणीसह अधिकृत विवाह नोंदणी दाखला',
    subtitleEn: 'Witness-verified official Marriage Certificate',
    countLabel: 'Form-E Official',
    gradient: 'from-slate-900/85 via-rose-950/75 to-pink-900/80',
    patternAccent: 'bg-rose-500/20',
    icon: HeartHandshake,
    to: '/login/citizen',
  },
  {
    id: 'business-pop',
    titleMr: 'व्यवसाय व लोकसंख्या दाखला',
    titleEn: 'Business NOC & Population',
    subtitleMr: 'ग्रामपंचायत व्यवसाय ना-हरकत व जनगणना लोकसंख्या प्रमाणपत्र',
    subtitleEn: 'Trade NOC & census-based Population Certificates',
    countLabel: '2 Services',
    gradient: 'from-slate-900/85 via-purple-950/75 to-violet-900/80',
    patternAccent: 'bg-purple-500/20',
    icon: Briefcase,
    to: '/login/citizen',
  },
  {
    id: 'panchayat-desk',
    titleMr: 'तक्रार निवारण व ग्रामपंचायत प्रशासन',
    titleEn: 'Grievances & Panchayat Desk',
    subtitleMr: 'ऑनलाइन तक्रार नोंदणी, सरपंच मंजुरी व .docx प्रमाणपत्र प्रणाली',
    subtitleEn: 'Citizen complaints, Sarpanch approvals & .docx templates',
    countLabel: '10 Villages Live',
    gradient: 'from-slate-800/90 via-slate-900/85 to-cyan-950/85',
    patternAccent: 'bg-cyan-500/20',
    icon: MessageSquareWarning,
    to: '/login/panchayat',
  },
];

const ONBOARDED_VILLAGES = [
  'Borgaon (Demo)',
  'Shirpur',
  'Khedgaon',
  'Pimpalgaon',
  'Wadgaon',
  'Akluj',
  'Kankavli',
  'Ralegan Siddhi',
  'Hiware Bazar',
  'Mendha Lekha',
];

export default function LandingPage() {
  const { i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';
  const [searchQuery, setSearchQuery] = useState('');
  const [loginOpen, setLoginOpen] = useState(false);
  const [accentColor, setAccentColor] = useState<'orange' | 'navy' | 'crimson' | 'slate'>('orange');
  const loginDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (loginDropdownRef.current && !loginDropdownRef.current.contains(e.target as Node)) {
        setLoginOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const setFontScale = (sizePx: number) => {
    document.documentElement.style.fontSize = `${sizePx}px`;
  };

  const filteredTiles = SERVICE_TILES.filter((tile) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      tile.titleEn.toLowerCase().includes(q) ||
      tile.titleMr.toLowerCase().includes(q) ||
      tile.subtitleEn.toLowerCase().includes(q) ||
      tile.subtitleMr.toLowerCase().includes(q)
    );
  });

  const accentBadgeClass =
    accentColor === 'navy'
      ? 'bg-blue-800 hover:bg-blue-900'
      : accentColor === 'crimson'
        ? 'bg-rose-700 hover:bg-rose-800'
        : accentColor === 'slate'
          ? 'bg-slate-900 hover:bg-slate-800'
          : 'bg-orange-500 hover:bg-orange-600';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* 1. Top Government Accessibility Utility Bar */}
      <div className="bg-[#0f2544] text-white text-xs px-3 sm:px-8 py-2 border-b border-white/10">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-amber-400 text-[#0f2544] font-black text-[11px] flex items-center justify-center shrink-0">
              GE
            </span>
            <span className="font-bold tracking-wide">
              {isMarathi ? 'महाराष्ट्र ग्रामपंचायत ई-प्रशासन' : 'Maharashtra Gram Panchayat e-Governance'}
            </span>
            <span className="hidden sm:inline text-white/50">|</span>
            <a
              href="https://gramease.site"
              className="hidden sm:inline text-amber-300 hover:underline font-mono text-[11px]"
            >
              gramease.site
            </a>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            <a
              href="#main-services"
              className="hidden md:inline text-white/85 hover:text-white underline-offset-2 hover:underline"
            >
              {isMarathi ? 'मुख्य आशयाकडे जा' : 'Skip to Main Content'}
            </a>
            <span className="hidden md:inline text-white/30">|</span>
            <div className="flex items-center gap-1" aria-label="Font size controls">
              <button
                type="button"
                onClick={() => setFontScale(17)}
                className="px-1.5 py-0.5 rounded hover:bg-white/15 font-bold"
                title="Increase text size"
              >
                A+
              </button>
              <button
                type="button"
                onClick={() => setFontScale(16)}
                className="px-1.5 py-0.5 rounded bg-white text-[#0f2544] font-black"
                title="Default text size"
              >
                A
              </button>
              <button
                type="button"
                onClick={() => setFontScale(14)}
                className="px-1.5 py-0.5 rounded hover:bg-white/15 font-bold"
                title="Decrease text size"
              >
                A-
              </button>
            </div>
            <span className="text-white/30">|</span>
            <div className="hidden sm:flex items-center gap-1" aria-label="Accent color selector">
              <button
                type="button"
                onClick={() => setAccentColor('orange')}
                aria-label="Saffron accent"
                className="w-4 h-4 rounded-sm bg-orange-500 border border-white/70"
              />
              <button
                type="button"
                onClick={() => setAccentColor('navy')}
                aria-label="Navy accent"
                className="w-4 h-4 rounded-sm bg-blue-700 border border-white/70"
              />
              <button
                type="button"
                onClick={() => setAccentColor('crimson')}
                aria-label="Crimson accent"
                className="w-4 h-4 rounded-sm bg-rose-700 border border-white/70"
              />
              <button
                type="button"
                onClick={() => setAccentColor('slate')}
                aria-label="Dark accent"
                className="w-4 h-4 rounded-sm bg-slate-900 border border-white/70"
              />
            </div>
            <LanguageSwitcher />
            <ThemeToggle variant="navbar" />
          </div>
        </div>
      </div>

      {/* 2. Main Portal Header */}
      <header className="bg-white border-b border-slate-200 px-3 sm:px-8 py-3 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <div className="w-11 h-11 rounded-2xl bg-[#0f2544] text-amber-400 flex items-center justify-center shadow-sm border border-amber-400/30">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-[#0f2544]">
                  {isMarathi ? 'ग्राम' : 'Gram'}
                  <span className="text-orange-600">{isMarathi ? 'ईझ' : 'Ease'}</span>
                </span>
                <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-800 border border-blue-200 px-1.5 py-0.5 rounded">
                  gramease.site
                </span>
              </div>
              <p className="text-[11px] font-semibold text-slate-500 leading-tight">
                {isMarathi ? 'डिजिटल ग्रामपंचायत व नागरिक सेवा पोर्टल' : 'Digital Gram Panchayat & Citizen Portal'}
              </p>
            </div>
          </Link>

          {/* Search Bar */}
          <div className="order-3 md:order-2 w-full md:flex-1 md:max-w-md">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isMarathi ? 'दाखले, सेवा किंवा विभाग शोधा...' : 'Search certificates, services...'}
                aria-label="Search GramEase services"
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>
          </div>

          {/* Action Buttons: Login Dropdown & Register */}
          <div className="order-2 md:order-3 flex items-center gap-2 sm:gap-2.5">
            <AndroidInstallPrompt variant="header" />

            <div className="relative" ref={loginDropdownRef}>
              <button
                type="button"
                onClick={() => setLoginOpen((prev) => !prev)}
                className={`px-4 py-2 rounded-lg text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-sm transition-colors ${accentBadgeClass}`}
              >
                <span>{isMarathi ? 'लॉगिन' : 'Login'}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${loginOpen ? 'rotate-180' : ''}`} />
              </button>

              {loginOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50">
                  <Link
                    to="/login/citizen"
                    onClick={() => setLoginOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-blue-50 text-slate-800 text-xs font-bold"
                  >
                    <User className="w-4 h-4 text-blue-600" />
                    <span>{isMarathi ? 'नागरिक लॉगिन (Citizen)' : 'Citizen Portal Login'}</span>
                  </Link>
                  <Link
                    to="/login/panchayat"
                    onClick={() => setLoginOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-orange-50 text-slate-800 text-xs font-bold"
                  >
                    <Landmark className="w-4 h-4 text-orange-600" />
                    <span>{isMarathi ? 'ग्रामपंचायत लॉगिन (Panchayat)' : 'Gram Panchayat Login'}</span>
                  </Link>
                  <Link
                    to="/login/admin"
                    onClick={() => setLoginOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-purple-50 text-slate-800 text-xs font-bold"
                  >
                    <Shield className="w-4 h-4 text-purple-600" />
                    <span>{isMarathi ? 'प्रशासक लॉगिन (Admin)' : 'Administrator Login'}</span>
                  </Link>
                </div>
              )}
            </div>

            <Link
              to="/login/citizen"
              className="px-4 py-2 rounded-lg bg-[#0f2544] hover:bg-[#1a3a66] text-white font-bold text-xs sm:text-sm shadow-sm transition-colors"
            >
              {isMarathi ? 'नोंदणी करा' : 'Register'}
            </Link>
          </div>
        </div>
      </header>

      {/* 3. Breaking Updates Strip (MahaDBT-style Ticker) */}
      <div className="bg-[#142d52] text-white text-xs border-b border-blue-900">
        <div className="max-w-7xl mx-auto flex items-center overflow-hidden">
          <span className="bg-orange-500 text-white font-black px-3.5 py-2 shrink-0 rounded-r-full text-[11px] uppercase tracking-wider shadow">
            {isMarathi ? 'ताज्या घडामोडी' : 'Latest Updates'}
          </span>
          <div className="px-4 py-2 truncate font-medium text-blue-100">
            {isMarathi
              ? 'GramEase पोर्टल (gramease.site) वर बोरगाव सह १० ग्रामपंचायती सक्रिय! आधार संलग्न रहिवाशी, नमुना ८, जन्म, मृत्यू, विवाह व व्यवसाय दाखले आता ऑनलाइन उपलब्ध. मदतीसाठी: support@gramease.site'
              : 'GramEase (gramease.site) is live across 10 Gram Panchayats including Borgaon! Apply online for Aadhaar-linked Residence, Namuna 8, Birth, Death, Marriage & Business certificates. Support: support@gramease.site'}
          </div>
        </div>
      </div>

      {/* 4. Full-Bleed 6-Tile Service Showcase Grid */}
      <section id="main-services" className="relative bg-slate-900">
        {/* Center Floating Title Pill (just like MahaDBT) */}
        <div className="hidden sm:flex justify-center pointer-events-none">
          <div className="absolute top-3 z-20 bg-[#0f2544] text-white font-black text-sm px-6 py-2 rounded-xl shadow-lg border border-white/20">
            {isMarathi ? 'ग्रामपंचायत डिजिटल सेवा' : 'GramEase Digital Services'}
          </div>
        </div>

        {/* Side Floating Quick Tabs */}
        <Link
          to="/login/citizen"
          className="hidden xl:flex fixed left-0 top-1/2 -translate-y-1/2 z-30 bg-[#0f2544] hover:bg-orange-600 text-white text-[11px] font-bold px-2 py-4 rounded-r-xl shadow-lg transition-colors [writing-mode:vertical-rl] rotate-180"
        >
          {isMarathi ? 'लॉगिन करा' : 'Portal Login'}
        </Link>
        <a
          href="#portals"
          className="hidden xl:flex fixed right-0 top-1/2 -translate-y-1/2 z-30 bg-[#0f2544] hover:bg-orange-600 text-white text-[11px] font-bold px-2 py-4 rounded-l-xl shadow-lg transition-colors [writing-mode:vertical-rl]"
        >
          {isMarathi ? 'आपले पोर्टल निवडा' : 'Explore Portals'}
        </a>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTiles.map((tile) => {
            const Icon = tile.icon;
            return (
              <Link
                key={tile.id}
                to={tile.to}
                className="group relative h-56 sm:h-64 overflow-hidden border border-white/10 flex flex-col justify-end p-6 text-white transition-all"
              >
                {/* Rich Atmospheric Backdrop */}
                <div className={`absolute inset-0 bg-gradient-to-br ${tile.gradient} transition-transform duration-500 group-hover:scale-105`} />
                <div className={`absolute -right-10 -top-10 w-44 h-44 rounded-full blur-2xl ${tile.patternAccent}`} />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />

                {/* Foreground Content */}
                <div className="relative z-10 space-y-2">
                  <div className="w-11 h-11 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center group-hover:bg-orange-500 group-hover:border-orange-400 transition-colors">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-black leading-snug drop-shadow-sm">
                      {isMarathi ? tile.titleMr : tile.titleEn}
                    </h2>
                    <p className="text-xs text-white/85 line-clamp-2 mt-0.5">
                      {isMarathi ? tile.subtitleMr : tile.subtitleEn}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                      {tile.countLabel}
                    </span>
                    <span className="text-xs font-bold flex items-center gap-1 text-white/90 group-hover:translate-x-1 transition-transform">
                      {isMarathi ? 'अर्ज करा' : 'Open'} <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Portal Entry Cards & Purpose Section */}
      <section id="portals" className="max-w-7xl mx-auto w-full px-4 sm:px-8 py-10 space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <span className="text-[11px] font-black uppercase tracking-widest text-orange-600 bg-orange-50 px-3 py-1 rounded-full border border-orange-200">
            gramease.site &bull; Enterprise Rural e-Governance
          </span>
          <h3 className="text-2xl sm:text-3xl font-black text-[#0f2544] mt-3">
            {isMarathi ? 'ग्रामीण प्रशासनासाठी एकसंध डिजिटल व्यासपीठ' : 'Unified Digital Platform for Gram Panchayats & Citizens'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-2">
            {isMarathi
              ? 'नागरिकांना घरबसल्या प्रमाणपत्र अर्ज, आधार पडताळणी, तक्रार नोंदणी व ग्रामपंचायतींना जलद मंजुरी व दस्तऐवज निर्मिती.'
              : 'Empowering citizens to apply for official certificates online while enabling Gram Panchayats to verify, approve, and issue QR-verified bilingual documents.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            to="/login/citizen"
            className="bg-white p-6 rounded-2xl border-2 border-blue-100 hover:border-blue-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="p-3 rounded-xl bg-blue-600 text-white shrink-0">
                <User className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-base">
                  {isMarathi ? 'नागरिक सेवा पोर्टल' : 'Citizen Services Portal'}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  {isMarathi
                    ? '७ दाखल्यांसाठी अर्ज करा, अर्जाची स्थिती पहा आणि अधिकृत PDF डाउनलोड करा.'
                    : 'Register under your village, apply for 7 certificate types, track status, and download verified PDFs.'}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-blue-700 flex items-center gap-1">
              {isMarathi ? 'नागरिक लॉगिन / नोंदणी' : 'Enter Citizen Portal'} <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            to="/login/panchayat"
            className="bg-white p-6 rounded-2xl border-2 border-amber-100 hover:border-orange-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="p-3 rounded-xl bg-orange-600 text-white shrink-0">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-base">
                  {isMarathi ? 'ग्रामपंचायत अधिकारी व सरपंच' : 'Gram Panchayat Desk'}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  {isMarathi
                    ? 'स्वतःच्या गावातील नागरिकांची पडताळणी, सरपंच मंजुरी व Word (.docx) दस्तऐवज निर्मिती.'
                    : 'Village-isolated citizen verification, Sarpanch/Member workflow, and .docx certificate studio.'}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-orange-700 flex items-center gap-1">
              {isMarathi ? 'ग्रामपंचायत लॉगिन' : 'Enter Panchayat Desk'} <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>

          <Link
            to="/login/admin"
            className="bg-white p-6 rounded-2xl border-2 border-purple-100 hover:border-purple-500 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="p-3 rounded-xl bg-purple-700 text-white shrink-0">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-black text-slate-900 text-base">
                  {isMarathi ? 'जिल्हा / राज्य प्रशासक' : 'District & State Admin'}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  {isMarathi
                    ? 'नवीन ग्रामपंचायत नोंदणी मंजूर करा, जिल्हावार कामकाज व विश्लेषण पहा.'
                    : 'Onboard new Gram Panchayats, audit activity logs, and monitor district-wide governance.'}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-purple-700 flex items-center gap-1">
              {isMarathi ? 'प्रशासक लॉगिन' : 'Enter Admin Console'} <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </Link>
        </div>

        {/* Onboarded Villages */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-600 mb-3">
            <MapPin className="w-4 h-4 text-orange-600" />
            <span>{isMarathi ? 'सक्रिय ग्रामपंचायती (१० गावे)' : 'Live Onboarded Gram Panchayats (10 Villages)'}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {ONBOARDED_VILLAGES.map((v) => (
              <span
                key={v}
                className={`px-3 py-1 rounded-full text-xs font-bold border ${
                  v.includes('Borgaon')
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {v}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Enterprise Footer (gramease.site) */}
      <footer className="mt-auto bg-[#0f2544] text-white border-t border-white/10 px-4 sm:px-8 py-5 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-center md:text-left">
            <Globe className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              &copy; {new Date().getFullYear()} <strong>GramEase</strong> &bull; Hosted at{' '}
              <a href="https://gramease.site" className="text-amber-300 hover:underline font-mono">
                https://gramease.site
              </a>
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <a
              href="mailto:support@gramease.site?subject=GramEase%20Support%20Query"
              className="flex items-center gap-1.5 text-white/90 hover:text-amber-300"
            >
              <Mail className="w-4 h-4 text-amber-400" />
              <span>support@gramease.site</span>
            </a>
            <a href="tel:9764638036" className="flex items-center gap-1.5 text-white/90 hover:text-amber-300">
              <Phone className="w-4 h-4 text-amber-400" />
              <span>9764638036</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
