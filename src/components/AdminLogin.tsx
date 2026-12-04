import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Shield, Lock, Mail, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import LanguageSwitcher from './LanguageSwitcher';
import ThemeToggle from './ThemeToggle';
import { api, setToken, setStoredUser } from '../utils/api';
import { useToast } from './ToastContext';

export default function AdminLogin({ onLogin }: { onLogin: (role: string) => void }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleDemoFill = () => {
    setIdentifier('admin@gramease.gov.in');
    setPassword('admin123');
    showToast('Demo Administrator credentials filled', 'info');
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!identifier || !password) {
      setError('Please provide administrative credentials.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.auth.login(identifier, password, 'admin');
      if (res.success && res.token) {
        setToken(res.token);
        setStoredUser(res.user);
        showToast('Administrator authentication successful', 'success');
        onLogin('admin');
      }
    } catch (err: any) {
      setError(err.message || 'Administrator login failed.');
      showToast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-900 p-4 sm:p-6">
      <div className="bg-white text-slate-900 p-6 sm:p-10 rounded-[2.5rem] shadow-xl max-w-md w-full border border-slate-200">
        
        {/* Top Header */}
        <div className="flex justify-between items-center gap-2 mb-6">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-purple-600 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Portals
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle variant="light" />
            <LanguageSwitcher />
          </div>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="bg-purple-700 p-4 rounded-2xl text-white shadow-lg shadow-purple-700/30">
            <Shield className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900">Admin Portal</h2>
            <p className="text-xs font-bold uppercase tracking-wider text-purple-700">Chief System Administrator</p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-2xl mb-6 text-sm flex items-start gap-3 bg-rose-50 text-rose-800 border border-rose-200">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
            <p className="leading-relaxed">{error}</p>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Admin Username / Email
            </label>
            <div className="relative">
              <input
                type="text"
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                placeholder="admin@gramease.gov.in"
                className="w-full p-3.5 pl-11 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-600 text-slate-800 text-sm font-medium"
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
                placeholder="••••••••••••"
                className="w-full p-3.5 pl-11 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-600 text-slate-800 text-sm font-medium"
              />
              <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-700 hover:bg-purple-800 text-white p-3.5 rounded-xl font-bold transition-all shadow-md shadow-purple-700/30 flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
          >
            <Shield className="w-4 h-4" />
            {loading ? 'Authenticating System...' : 'Sign In as Administrator'}
          </button>

          <button
            type="button"
            onClick={handleDemoFill}
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 p-2.5 rounded-xl text-xs font-bold transition-all"
          >
            ⚡ Fill Chief Admin Credentials
          </button>
        </form>
      </div>
    </div>
  );
}
