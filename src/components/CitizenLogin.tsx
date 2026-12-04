import { useState, useEffect, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { User, Lock, Mail, Phone, MapPin, CreditCard, ArrowLeft, CheckCircle2, AlertCircle, Building2, UserPlus } from 'lucide-react';
import { Link } from 'react-router-dom';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';
import { api, setToken, setStoredUser } from '../utils/api';
import { useToast } from './ToastContext';

export default function CitizenLogin({ onLogin }: { onLogin: (role: string) => void }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [isRegister, setIsRegister] = useState(false);
  const [panchayats, setPanchayats] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regPanchayatId, setRegPanchayatId] = useState('');
  const [regAadhaar, setRegAadhaar] = useState('');
  const [regAddress, setRegAddress] = useState('');

  useEffect(() => {
    // Fetch approved Panchayats for citizen selection
    api.auth.getPublicPanchayats()
      .then(res => {
        if (res.success && res.panchayats) {
          setPanchayats(res.panchayats);
          if (res.panchayats.length > 0) {
            setRegPanchayatId(res.panchayats[0].id);
          }
        }
      })
      .catch(err => console.error('Failed to load Panchayats:', err));
  }, []);

  const handleDemoFill = () => {
    setIdentifier('rahul@gmail.com');
    setPassword('citizen123');
    showToast('Demo credentials filled for Rahul Gaikwad', 'info');
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (!identifier || !password) {
      setNotice({ type: 'error', message: 'Please enter your email/username and password.' });
      return;
    }

    try {
      setLoading(true);
      const res = await api.auth.login(identifier, password, 'citizen');
      if (res.success && res.token) {
        setToken(res.token);
        setStoredUser(res.user);
        showToast('Login successful! Welcome to Citizen Portal', 'success');
        onLogin('citizen');
      }
    } catch (err: any) {
      setNotice({ type: 'error', message: err.message || 'Login failed.' });
      showToast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setNotice(null);
    if (!regName || !regEmail || !regPhone || !regPassword || !regPanchayatId) {
      setNotice({ type: 'error', message: 'Please fill in all required fields.' });
      return;
    }

    try {
      setLoading(true);
      const res = await api.auth.registerCitizen({
        name: regName,
        email: regEmail,
        phone: regPhone,
        password: regPassword,
        panchayatId: regPanchayatId,
        aadhaar: regAadhaar,
        address: regAddress
      });

      if (res.success) {
        setNotice({
          type: 'success',
          message: res.message || 'Registration submitted! Your application has been sent to your Gram Panchayat for approval.'
        });
        showToast('Registration sent to Panchayat for approval', 'success');
        setIsRegister(false);
      }
    } catch (err: any) {
      setNotice({ type: 'error', message: err.message || 'Registration failed.' });
      showToast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 p-4 sm:p-6">
      <div className="bg-white text-slate-900 p-6 sm:p-10 rounded-[2.5rem] shadow-xl max-w-lg w-full border border-slate-200">
        
        {/* Top Header */}
        <div className="flex justify-between items-center gap-2 mb-6">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-indigo-600 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Portals
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle variant="light" />
            <LanguageSwitcher />
          </div>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="bg-blue-600 p-4 rounded-2xl text-white shadow-lg shadow-blue-500/30">
            <User className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">Citizen Portal</h2>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
              {isRegister ? 'New Citizen Enrollment' : 'Citizen Sign In'}
            </p>
          </div>
        </div>

        {/* Status Notice Alert */}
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
              !isRegister ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setIsRegister(true); setNotice(null); }}
            className={`flex-1 py-2.5 rounded-lg transition-all ${
              isRegister ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Register with Panchayat
          </button>
        </div>

        {!isRegister ? (
          /* LOGIN FORM */
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Email / Mobile / Username
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={identifier}
                  onChange={e => setIdentifier(e.target.value)}
                  placeholder="e.g. rahul@gmail.com"
                  className="w-full p-3.5 pl-11 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-800 text-sm font-medium"
                />
                <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full p-3.5 pl-11 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-800 text-sm font-medium"
                />
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3.5 rounded-xl font-bold transition-all shadow-md shadow-blue-600/30 flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              <Lock className="w-4 h-4" />
              {loading ? 'Authenticating...' : 'Sign In as Citizen'}
            </button>

            <button
              type="button"
              onClick={handleDemoFill}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 p-2.5 rounded-xl text-xs font-bold transition-all"
            >
              ⚡ Fill Demo Citizen (Rahul Gaikwad - Shivaji Nagar)
            </button>
          </form>
        ) : (
          /* REGISTRATION FORM */
          <form onSubmit={handleRegisterSubmit} className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Select Your Gram Panchayat *
              </label>
              <select
                value={regPanchayatId}
                onChange={e => setRegPanchayatId(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-sm font-medium bg-white"
              >
                {panchayats.length === 0 ? (
                  <option value="">No approved Panchayats available</option>
                ) : (
                  panchayats.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.district}, {p.state})
                    </option>
                  ))
                )}
              </select>
              <p className="text-[11px] text-slate-400 mt-1">
                Your registration will be sent directly to this Panchayat for verification and approval.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={regName}
                onChange={e => setRegName(e.target.value)}
                placeholder="Full Legal Name"
                className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-sm font-medium"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={regEmail}
                  onChange={e => setRegEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={regPhone}
                  onChange={e => setRegPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-sm font-medium"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Aadhaar / ID No.
                </label>
                <input
                  type="text"
                  value={regAadhaar}
                  onChange={e => setRegAadhaar(e.target.value)}
                  placeholder="12-digit Aadhaar"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-sm font-medium"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Create Password *
                </label>
                <input
                  type="password"
                  value={regPassword}
                  onChange={e => setRegPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-sm font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                Village Residential Address
              </label>
              <textarea
                value={regAddress}
                onChange={e => setRegAddress(e.target.value)}
                rows={2}
                placeholder="House No, Ward/Gali, Village"
                className="w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 text-sm font-medium resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3.5 rounded-xl font-bold transition-all shadow-md shadow-blue-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <UserPlus className="w-4 h-4" />
              {loading ? 'Submitting Application...' : 'Send Registration to Panchayat'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
