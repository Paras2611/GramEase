import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Landmark, Lock, Mail, Phone, MapPin, ArrowLeft, CheckCircle2, AlertCircle, Building, PlusCircle, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';
import ExistingAccountModal, { type ExistingAccountInfo } from './ExistingAccountModal';
import { api, setToken, setStoredUser } from '../utils/api';
import { useToast } from './ToastContext';

export default function PanchayatLogin({ onLogin }: { onLogin: (role: string) => void }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register form state
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [district, setDistrict] = useState('');
  const [taluka, setTaluka] = useState('');
  const [state, setState] = useState('Maharashtra');
  const [pincode, setPincode] = useState('');
  const [sarpanchName, setSarpanchName] = useState('');
  const [gramSevakName, setGramSevakName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');

  // OTP & duplicate account state
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpInput, setEmailOtpInput] = useState('');
  const [emailOtpVerified, setEmailOtpVerified] = useState(false);
  const [emailOtpInfo, setEmailOtpInfo] = useState<{ devOtp?: string; previewUrl?: string } | null>(null);
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneOtpInput, setPhoneOtpInput] = useState('');
  const [phoneOtpVerified, setPhoneOtpVerified] = useState(false);
  const [phoneOtpInfo, setPhoneOtpInfo] = useState<{ devOtp?: string } | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);
  const [existingAccount, setExistingAccount] = useState<ExistingAccountInfo | null>(null);

  const handleDemoFill = (subRole: 'sarpanch' | 'member' = 'sarpanch') => {
    if (subRole === 'member') {
      setIdentifier('member1@gramease.gov.in');
      setPassword('panchayat123');
      showToast('Demo Panchayat Member credentials filled (Form Create/Edit Only)', 'info');
    } else {
      setIdentifier('panchayat1@gramease.gov.in');
      setPassword('panchayat123');
      showToast('Demo Sarpanch credentials filled (Full Approval Authority)', 'info');
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (!identifier || !password) {
      setNotice({ type: 'error', message: 'Please enter official email/username and password.' });
      return;
    }

    try {
      setLoading(true);
      const res = await api.auth.login(identifier, password, 'panchayat');
      if (res.success && res.token) {
        setToken(res.token);
        setStoredUser(res.user);
        showToast('Login successful! Welcome to Gram Panchayat Portal', 'success');
        onLogin('panchayat');
      }
    } catch (err: any) {
      setNotice({ type: 'error', message: err.message || 'Panchayat login failed.' });
      showToast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (channel: 'email' | 'phone') => {
    setNotice(null);
    if (channel === 'email' && (!contactEmail || !contactEmail.includes('@'))) {
      setNotice({ type: 'error', message: 'Please enter a valid official email address first.' });
      return;
    }
    if (channel === 'phone' && contactPhone.replace(/\D/g, '').length < 10) {
      setNotice({ type: 'error', message: 'Please enter a valid 10-digit office phone number first.' });
      return;
    }

    try {
      setOtpLoading(true);
      const res = await api.auth.sendOtp({
        email: contactEmail || undefined,
        phone: contactPhone || undefined,
        channel,
        purpose: 'Gram Panchayat Registration'
      });
      if (res.success) {
        if (channel === 'email') {
          setEmailOtpSent(true);
          setEmailOtpVerified(false);
          setEmailOtpInfo({ devOtp: res.devOtp, previewUrl: res.previewUrl });
        } else {
          setPhoneOtpSent(true);
          setPhoneOtpVerified(false);
          setPhoneOtpInfo({ devOtp: res.devOtp });
        }
        showToast(res.message || 'OTP sent!', 'success');
      }
    } catch (err: any) {
      if (err?.data?.exists) {
        setExistingAccount({
          conflictField: err.data.conflictField,
          existingRole: err.data.existingRole,
          identifier: err.data.identifier,
          message: err.data.message
        });
      } else {
        setNotice({ type: 'error', message: err.message || 'Failed to send OTP.' });
      }
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async (channel: 'email' | 'phone') => {
    const target = channel === 'email' ? contactEmail : contactPhone;
    const code = channel === 'email' ? emailOtpInput : phoneOtpInput;
    if (!code.trim()) {
      setNotice({ type: 'error', message: 'Please enter the 6-digit OTP.' });
      return;
    }
    try {
      setOtpLoading(true);
      const res = await api.auth.verifyOtp({ target, code: code.trim(), channel });
      if (res.success && res.verified) {
        if (channel === 'email') setEmailOtpVerified(true);
        else setPhoneOtpVerified(true);
        showToast(res.message || 'Verified!', 'success');
      }
    } catch (err: any) {
      setNotice({ type: 'error', message: err.message || 'OTP verification failed.' });
    } finally {
      setOtpLoading(false);
    }
  };

  const handleGoToExistingLogin = (info: ExistingAccountInfo) => {
    setExistingAccount(null);
    if (info.existingRole === 'panchayat') {
      setIsRegister(false);
      setIdentifier(info.identifier);
    } else if (info.existingRole === 'citizen') {
      navigate('/login/citizen');
    } else {
      navigate('/login/admin');
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);

    if (!name || !district || !contactEmail || !sarpanchName || !gramSevakName || !regPassword) {
      setNotice({ type: 'error', message: 'Please complete all required fields for Panchayat registration.' });
      return;
    }
    if (!emailOtpVerified) {
      setNotice({ type: 'error', message: 'Please verify your Official Email with OTP before registering.' });
      return;
    }

    try {
      setLoading(true);
      const res = await api.auth.registerPanchayat({
        name,
        code,
        district,
        taluka,
        state,
        pincode,
        sarpanchName,
        gramSevakName,
        contactPhone,
        contactEmail,
        password: regPassword,
        officeAddress
      });

      if (res.success) {
        setNotice({
          type: 'success',
          message: res.message || 'Panchayat registration submitted! Your request has been sent to the Chief Administrator for approval.'
        });
        showToast('Panchayat registration sent to Admin for approval', 'success');
        setIsRegister(false);
      }
    } catch (err: any) {
      if (err?.data?.exists) {
        setExistingAccount({
          conflictField: err.data.conflictField,
          existingRole: err.data.existingRole,
          identifier: err.data.identifier,
          message: err.data.message
        });
      } else {
        setNotice({ type: 'error', message: err.message || 'Panchayat registration failed.' });
        showToast(err.message || 'Registration failed', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 p-3 sm:p-6">
      <div className="bg-white text-slate-900 p-4 sm:p-7 rounded-3xl sm:rounded-[2rem] shadow-xl max-w-md sm:max-w-lg lg:max-w-xl w-full border border-slate-200">
        
        {/* Top Header */}
        <div className="flex flex-wrap justify-between items-center gap-2 mb-4 sm:mb-5">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-amber-600 transition-colors">
            <ArrowLeft className="w-4 h-4" /> {t('backToPortals')}
          </Link>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle variant="light" />
            <LanguageSwitcher />
          </div>
        </div>

        <div className="flex items-center gap-3 mb-4 sm:mb-5">
          <div className="bg-orange-600 p-3 rounded-2xl text-white shadow-md shadow-orange-600/30 shrink-0">
            <Landmark className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">{t('panchayatPortal')}</h2>
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-orange-600">
              {isRegister ? t('registerNewPanchayat') : t('officialPanchayatSignIn')}
            </p>
          </div>
        </div>

        {/* Notice Alert */}
        {notice && (
          <div className={`p-4 rounded-2xl mb-6 text-sm flex items-start gap-3 border ${
            notice.type === 'success' 
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}>
            {notice.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
            )}
            <p className="leading-relaxed">{notice.message}</p>
          </div>
        )}

        {/* Switcher Tab */}
        <div className="flex p-1 bg-slate-100 rounded-xl mb-6 text-sm font-bold">
          <button
            type="button"
            onClick={() => { setIsRegister(false); setNotice(null); }}
            className={`flex-1 py-2.5 rounded-lg transition-all ${
              !isRegister ? 'bg-white text-orange-700 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {t('panchayatSignIn')}
          </button>
          <button
            type="button"
            onClick={() => { setIsRegister(true); setNotice(null); }}
            className={`flex-1 py-2.5 rounded-lg transition-all ${
              isRegister ? 'bg-white text-orange-700 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            {t('registerNewPanchayat')}
          </button>
        </div>

        {!isRegister ? (
          /* LOGIN FORM */
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t('officialEmailOrUser')}
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  placeholder="e.g. panchayat1@gramease.gov.in"
                  className="w-full p-3.5 pl-11 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 text-sm font-medium"
                />
                <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                {t('password')}
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full p-3.5 pl-11 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 text-sm font-medium"
                />
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white p-3.5 rounded-xl font-bold transition-all shadow-md shadow-orange-600/30 flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              {loading ? t('authenticating') : t('signInPanchayatBtn')}
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDemoFill('sarpanch')}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 p-2.5 rounded-xl text-xs font-bold transition-all"
              >
                {t('demoSarpanchBtn')}
              </button>
              <button
                type="button"
                onClick={() => handleDemoFill('member')}
                className="w-full bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 p-2.5 rounded-xl text-xs font-bold transition-all"
              >
                {t('demoMemberBtn')}
              </button>
            </div>
          </form>
        ) : (
          /* REGISTRATION FORM */
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-900 leading-relaxed font-medium">
              ℹ️ <strong>Approval Requirement:</strong> Newly registered Gram Panchayats are submitted to the Chief Administrator for verification and approval before they can issue certificates or manage citizens.
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Gram Panchayat Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Rampur Gram Panchayat"
                className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 text-sm font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  District *
                </label>
                <input
                  type="text"
                  value={district}
                  onChange={e => setDistrict(e.target.value)}
                  placeholder="e.g. Pune / Satara"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Taluka / Block
                </label>
                <input
                  type="text"
                  value={taluka}
                  onChange={e => setTaluka(e.target.value)}
                  placeholder="e.g. Haveli"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 text-sm font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Sarpanch Name *
                </label>
                <input
                  type="text"
                  value={sarpanchName}
                  onChange={e => setSarpanchName(e.target.value)}
                  placeholder="Sarpanch Full Name"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Gram Sevak / Secretary *
                </label>
                <input
                  type="text"
                  value={gramSevakName}
                  onChange={e => setGramSevakName(e.target.value)}
                  placeholder="Gram Sevak Full Name"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 text-sm font-medium"
                />
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Official Email *
                </label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={e => { setContactEmail(e.target.value); setEmailOtpVerified(false); setEmailOtpSent(false); }}
                    placeholder="panchayat@gramease.site"
                    className="flex-1 p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 text-sm font-medium"
                  />
                  {emailOtpVerified ? (
                    <span className="px-3 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1 shrink-0">
                      <ShieldCheck className="w-4 h-4" /> Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={otpLoading}
                      onClick={() => handleSendOtp('email')}
                      className="px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shrink-0 disabled:opacity-50"
                    >
                      {emailOtpSent ? 'Resend OTP' : 'Send OTP'}
                    </button>
                  )}
                </div>
                {emailOtpSent && !emailOtpVerified && (
                  <div className="mt-2 space-y-1.5 bg-orange-50 p-2.5 rounded-xl border border-orange-200">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        value={emailOtpInput}
                        onChange={e => setEmailOtpInput(e.target.value)}
                        placeholder="6-digit Email OTP"
                        className="flex-1 p-2 rounded-lg border border-orange-200 text-xs font-mono"
                      />
                      <button
                        type="button"
                        disabled={otpLoading}
                        onClick={() => handleVerifyOtp('email')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                      >
                        Verify
                      </button>
                    </div>
                    {emailOtpInfo?.devOtp && (
                      <p className="text-[11px] text-orange-800 font-mono">
                        OTP Code: <strong>{emailOtpInfo.devOtp}</strong>
                        {emailOtpInfo.previewUrl && (
                          <> &bull; <a href={emailOtpInfo.previewUrl} target="_blank" rel="noreferrer" className="underline">View Email</a></>
                        )}
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Office Phone * <span className="text-[10px] font-normal text-slate-400">(OTP Optional)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={e => { setContactPhone(e.target.value); setPhoneOtpVerified(false); setPhoneOtpSent(false); }}
                    placeholder="+91 98230 XXXXX"
                    className="flex-1 p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 text-sm font-medium"
                  />
                  {phoneOtpVerified ? (
                    <span className="px-3 py-2 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1 shrink-0">
                      <ShieldCheck className="w-4 h-4" /> Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={otpLoading}
                      onClick={() => handleSendOtp('phone')}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold shrink-0 disabled:opacity-50"
                    >
                      {phoneOtpSent ? 'Resend' : 'Verify (Opt)'}
                    </button>
                  )}
                </div>
                {phoneOtpSent && !phoneOtpVerified && (
                  <div className="mt-2 space-y-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={6}
                        value={phoneOtpInput}
                        onChange={e => setPhoneOtpInput(e.target.value)}
                        placeholder="6-digit Phone OTP"
                        className="flex-1 p-2 rounded-lg border border-slate-200 text-xs font-mono"
                      />
                      <button
                        type="button"
                        disabled={otpLoading}
                        onClick={() => handleVerifyOtp('phone')}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                      >
                        Verify
                      </button>
                    </div>
                    {phoneOtpInfo?.devOtp && (
                      <p className="text-[11px] text-slate-600 font-mono">
                        Mobile OTP: <strong>{phoneOtpInfo.devOtp}</strong>
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Custom Code (Optional)
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  placeholder="Auto-generated if empty"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Create Admin Password *
                </label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={e => setRegPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 text-sm font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Gram Panchayat Office Address
              </label>
              <textarea
                value={officeAddress}
                onChange={e => setOfficeAddress(e.target.value)}
                rows={2}
                placeholder="Gram Panchayat Bhavan, Village Center, Pincode"
                className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500 text-slate-800 text-sm font-medium resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !emailOtpVerified}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white p-3.5 rounded-xl font-bold transition-all shadow-md shadow-orange-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <PlusCircle className="w-4 h-4" />
              {loading ? 'Submitting to Administrator...' : emailOtpVerified ? 'Submit Panchayat for Admin Approval' : 'Verify Email OTP to Submit'}
            </button>
          </form>
        )}
      </div>
      <ExistingAccountModal
        info={existingAccount}
        onClose={() => setExistingAccount(null)}
        onGoToLogin={handleGoToExistingLogin}
      />
    </div>
  );
}
