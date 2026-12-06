import { useState, useEffect, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Building2, Users, FileText, CheckCircle2, XCircle, Clock, 
  BarChart3, Activity, PlusCircle, Search, Shield, ChevronRight,
  Filter, AlertTriangle, RefreshCw, Eye, PowerOff, MonitorSmartphone
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { api } from '../utils/api';
import { useToast } from './ToastContext';

export default function AdminDashboard() {
  const { t } = useTranslation();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'analysis' | 'panchayats' | 'citizens' | 'applications' | 'surveillance'>('analysis');
  const [loading, setLoading] = useState(true);

  // Data states
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [panchayats, setPanchayats] = useState<any[]>([]);
  const [citizens, setCitizens] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [sessionSummary, setSessionSummary] = useState<any>(null);
  const [surveillanceUsers, setSurveillanceUsers] = useState<any[]>([]);

  // Modals & Forms
  const [isAddPanchayatOpen, setIsAddPanchayatOpen] = useState(false);
  const [isAddCitizenOpen, setIsAddCitizenOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // New Panchayat Form state
  const [newPName, setNewPName] = useState('');
  const [newPDistrict, setNewPDistrict] = useState('');
  const [newPTaluka, setNewPTaluka] = useState('');
  const [newPSarpanch, setNewPSarpanch] = useState('');
  const [newPGramSevak, setNewPGramSevak] = useState('');
  const [newPEmail, setNewPEmail] = useState('');
  const [newPPhone, setNewPPhone] = useState('');
  const [newPPassword, setNewPPassword] = useState('panchayat123');

  // New Citizen Form state
  const [newCName, setNewCName] = useState('');
  const [newCEmail, setNewCEmail] = useState('');
  const [newCPhone, setNewCPhone] = useState('');
  const [newCPanchayatId, setNewCPanchayatId] = useState('');
  const [newCAadhaar, setNewCAadhaar] = useState('');
  const [newCAddress, setNewCAddress] = useState('');

  // Filters
  const [panchayatSearch, setPanchayatSearch] = useState('');
  const [citizenFilterStatus, setCitizenFilterStatus] = useState<string>('all');
  const [citizenSearch, setCitizenSearch] = useState('');

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [anlRes, panRes, citRes, appRes, actRes, sesRes] = await Promise.all([
        api.admin.getAnalysis(),
        api.admin.getPanchayats(),
        api.admin.getCitizens(),
        api.admin.getApplications(),
        api.admin.getActivities(),
        api.admin.getSessions().catch(() => ({ success: false } as any))
      ]);

      if (anlRes.success) setAnalysisData(anlRes.data);
      if (panRes.success) {
        setPanchayats(panRes.panchayats || []);
        if (panRes.panchayats?.length > 0 && !newCPanchayatId) {
          setNewCPanchayatId(panRes.panchayats[0].id);
        }
      }
      if (citRes.success) setCitizens(citRes.citizens || []);
      if (appRes.success) setApplications(appRes.applications || []);
      if (actRes.success) setActivities(actRes.activities || []);
      if (sesRes?.success) {
        setSessions(sesRes.sessions || []);
        setSessionSummary(sesRes.summary || null);
        setSurveillanceUsers(sesRes.users || []);
      }
    } catch (err: any) {
      console.error('Failed to load admin data:', err);
      showToast(err.message || 'Error loading dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Panchayat Approval
  const handleApprovePanchayat = async (id: string, name: string) => {
    try {
      setActionLoading(true);
      const res = await api.admin.approvePanchayat(id);
      if (res.success) {
        showToast(`Gram Panchayat "${name}" approved successfully!`, 'success');
        await loadAllData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to approve Panchayat', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Panchayat Rejection
  const handleRejectPanchayat = async (id: string, name: string) => {
    const reason = prompt(`Enter rejection reason for "${name}":`, 'Documentation incomplete or invalid jurisdiction.');
    if (!reason) return;

    try {
      setActionLoading(true);
      const res = await api.admin.rejectPanchayat(id, reason);
      if (res.success) {
        showToast(`Panchayat "${name}" registration rejected`, 'info');
        await loadAllData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to reject Panchayat', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Citizen Approval by Admin
  const handleApproveCitizen = async (id: string, name: string) => {
    try {
      setActionLoading(true);
      const res = await api.admin.approveCitizen(id);
      if (res.success) {
        showToast(`Citizen "${name}" approved by Administrator`, 'success');
        await loadAllData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to approve citizen', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Add Panchayat Directly
  const handleCreatePanchayatSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newPName || !newPDistrict || !newPEmail || !newPSarpanch || !newPGramSevak) {
      showToast('Please fill all required Panchayat fields', 'error');
      return;
    }

    try {
      setActionLoading(true);
      const res = await api.admin.createPanchayat({
        name: newPName,
        district: newPDistrict,
        taluka: newPTaluka,
        sarpanchName: newPSarpanch,
        gramSevakName: newPGramSevak,
        contactEmail: newPEmail,
        contactPhone: newPPhone,
        password: newPPassword
      });

      if (res.success) {
        showToast(`Panchayat "${newPName}" created and activated!`, 'success');
        setIsAddPanchayatOpen(false);
        setNewPName('');
        setNewPDistrict('');
        setNewPEmail('');
        await loadAllData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to create Panchayat', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Add Citizen Directly
  const handleCreateCitizenSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCName || !newCEmail || !newCPanchayatId) {
      showToast('Please fill all required citizen fields', 'error');
      return;
    }

    try {
      setActionLoading(true);
      const res = await api.admin.createCitizen({
        name: newCName,
        email: newCEmail,
        phone: newCPhone,
        panchayatId: newCPanchayatId,
        aadhaar: newCAadhaar,
        address: newCAddress
      });

      if (res.success) {
        showToast(`Citizen "${newCName}" enrolled successfully!`, 'success');
        setIsAddCitizenOpen(false);
        setNewCName('');
        setNewCEmail('');
        setNewCPhone('');
        await loadAllData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to create citizen', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Terminate Session
  const handleTerminateSession = async (sid: string, userName: string) => {
    try {
      setActionLoading(true);
      const res = await api.admin.terminateSession(sid);
      if (res.success) {
        showToast(`Terminated session for ${userName}`, 'success');
        await loadAllData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to terminate session', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleTerminateUserSessions = async (userId: string, userName: string) => {
    try {
      setActionLoading(true);
      const res = await api.admin.terminateUserSessions(userId);
      if (res.success) {
        showToast(res.message || `Terminated sessions for ${userName}`, 'success');
        await loadAllData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to terminate user sessions', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const pendingPanchayats = panchayats.filter(p => p.status === 'pending');
  const approvedPanchayats = panchayats.filter(p => p.status === 'approved');

  const filteredPanchayats = panchayats.filter(p => 
    p.name.toLowerCase().includes(panchayatSearch.toLowerCase()) ||
    p.district.toLowerCase().includes(panchayatSearch.toLowerCase()) ||
    p.code.toLowerCase().includes(panchayatSearch.toLowerCase())
  );

  const filteredCitizens = citizens.filter(c => {
    const matchesStatus = citizenFilterStatus === 'all' || c.status === citizenFilterStatus;
    const matchesSearch = c.name.toLowerCase().includes(citizenSearch.toLowerCase()) ||
      c.email.toLowerCase().includes(citizenSearch.toLowerCase()) ||
      (c.panchayatName && c.panchayatName.toLowerCase().includes(citizenSearch.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  // Chart data from analysis
  const chartData = analysisData?.typeBreakdown ? [
    { name: 'Residence', count: analysisData.typeBreakdown.citizenship || 0 },
    { name: 'Namuna 8', count: analysisData.typeBreakdown.house_ownership || 0 },
    { name: 'Birth', count: analysisData.typeBreakdown.birth || 0 },
    { name: 'Death', count: analysisData.typeBreakdown.death || 0 },
    { name: 'Marriage', count: analysisData.typeBreakdown.marriage || 0 },
    { name: 'Business', count: analysisData.typeBreakdown.business || 0 },
    { name: 'Population', count: analysisData.typeBreakdown.population || 0 }
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-6 sm:p-8 rounded-[2rem] shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-300 text-xs font-bold uppercase tracking-wider mb-1">
            <Shield className="w-4 h-4 text-purple-400" />
            {t('centralGovAdmin')}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">{t('adminControlCenter')}</h2>
          <p className="text-sm text-purple-200/80 mt-1">{t('adminControlDesc')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={loadAllData}
            disabled={loading}
            className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all flex items-center gap-2 text-sm font-bold"
            title={t('refresh')}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {t('refresh')}
          </button>
          <button
            onClick={() => setIsAddPanchayatOpen(true)}
            className="px-4 py-3 bg-purple-500 hover:bg-purple-600 rounded-xl text-white transition-all shadow-md font-bold text-sm flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            {t('addPanchayat')}
          </button>
          <button
            onClick={() => setIsAddCitizenOpen(true)}
            className="px-4 py-3 bg-indigo-500 hover:bg-indigo-600 rounded-xl text-white transition-all shadow-md font-bold text-sm flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            {t('addCitizen')}
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-sm text-sm font-bold">
        <button
          onClick={() => setActiveTab('analysis')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all ${
            activeTab === 'analysis' ? 'bg-purple-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          {t('tabAnalysis')}
        </button>

        <button
          onClick={() => setActiveTab('panchayats')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all relative ${
            activeTab === 'panchayats' ? 'bg-purple-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Building2 className="w-4 h-4" />
          {t('tabPanchayatsApprovals')}
          {pendingPanchayats.length > 0 && (
            <span className="bg-amber-500 text-white text-xs px-2 py-0.5 rounded-full font-black animate-pulse">
              {pendingPanchayats.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('citizens')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all ${
            activeTab === 'citizens' ? 'bg-purple-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" />
          {t('tabCitizensDir')}
        </button>

        <button
          onClick={() => setActiveTab('applications')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all ${
            activeTab === 'applications' ? 'bg-purple-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-4 h-4" />
          {t('tabAppsCerts')}
        </button>

        <button
          onClick={() => setActiveTab('surveillance')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all ${
            activeTab === 'surveillance' ? 'bg-rose-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>Surveillance &amp; Sessions</span>
          {sessionSummary?.activeCount > 0 && (
            <span className="bg-emerald-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
              {sessionSummary.activeCount}
            </span>
          )}
        </button>
      </div>

      {/* ================= TAB 1: ANALYSIS DASHBOARD ================= */}
      {activeTab === 'analysis' && (
        <div className="space-y-6">
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold text-slate-500 tracking-wider">{t('totalPanchayats')}</p>
                <h3 className="text-3xl font-black text-slate-900 mt-1">{analysisData?.summary?.totalPanchayats || 0}</h3>
                <p className="text-xs font-semibold text-emerald-600 mt-1">
                  {analysisData?.summary?.approvedPanchayats || 0} {t('approved')} &bull; {analysisData?.summary?.pendingPanchayats || 0} {t('pending')}
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center font-bold">
                <Building2 className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold text-slate-500 tracking-wider">{t('totalCitizens')}</p>
                <h3 className="text-3xl font-black text-slate-900 mt-1">{analysisData?.summary?.totalCitizens || 0}</h3>
                <p className="text-xs font-semibold text-indigo-600 mt-1">
                  {analysisData?.summary?.approvedCitizens || 0} {t('approved')} &bull; {analysisData?.summary?.pendingCitizens || 0} {t('pending')}
                </p>
              </div>
              <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center font-bold">
                <Users className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold text-slate-500 tracking-wider">{t('totalApplications')}</p>
                <h3 className="text-3xl font-black text-slate-900 mt-1">{analysisData?.summary?.totalApplications || 0}</h3>
                <p className="text-xs font-semibold text-orange-600 mt-1">
                  {analysisData?.summary?.pendingApplications || 0} {t('pending')}
                </p>
              </div>
              <div className="w-12 h-12 bg-orange-100 text-orange-700 rounded-2xl flex items-center justify-center font-bold">
                <FileText className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs uppercase font-bold text-slate-500 tracking-wider">{t('issuedCertificates')}</p>
                <h3 className="text-3xl font-black text-slate-900 mt-1">{analysisData?.summary?.totalIssuedCertificates || 0}</h3>
                <p className="text-xs font-semibold text-emerald-600 mt-1">{t('officiallyAllocated')}</p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center font-bold">
                <CheckCircle2 className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Pending Approvals Callout Banner if any */}
          {pendingPanchayats.length > 0 && (
            <div className="bg-amber-50 border-2 border-amber-300 p-6 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-amber-500 text-white p-3 rounded-2xl">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-amber-950 text-base">
                    {pendingPanchayats.length} Gram Panchayat{pendingPanchayats.length > 1 ? 's' : ''} Awaiting Approval
                  </h4>
                  <p className="text-xs text-amber-800 mt-0.5">
                    Newly submitted Panchayats cannot issue certificates or manage citizens until approved by you.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setActiveTab('panchayats')}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
              >
                Review Applications &rarr;
              </button>
            </div>
          )}

          {/* Charts & Activity Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart: Certificate Applications Breakdown */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
              <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-600" />
                Certificate Demands by Category
              </h3>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 20, right: 20, left: -10, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="count" name="Applications" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Live System Activity Stream */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
              <h3 className="font-bold text-lg text-slate-800 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-indigo-600" />
                Real-Time System Audit Log
              </h3>
              <div className="space-y-3 overflow-y-auto max-h-[280px] pr-2 flex-1">
                {activities.length === 0 ? (
                  <p className="text-sm text-slate-400">No activity recorded yet.</p>
                ) : (
                  activities.map((act) => (
                    <div key={act.id} className="p-3 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-100 flex items-start gap-3 transition-colors">
                      <div className="w-2 h-2 rounded-full bg-purple-600 mt-2 shrink-0"></div>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-slate-800 leading-snug">{act.description}</p>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-[10px] text-purple-700 font-bold uppercase">{act.actorRole}: {act.actorName}</span>
                          <span className="text-[10px] text-slate-400">{new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Panchayat Performance Table */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-lg text-slate-800 mb-4">Gram Panchayat Jurisdictions & Coverage</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400 tracking-wider">
                    <th className="py-3 px-4">Panchayat Name</th>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">District</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Citizens</th>
                    <th className="py-3 px-4 text-center">Applications</th>
                    <th className="py-3 px-4 text-center">Issued Certs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {analysisData?.panchayatStats?.map((ps: any) => (
                    <tr key={ps.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">{ps.name}</td>
                      <td className="py-3 px-4 text-slate-500 font-mono text-xs">{ps.code}</td>
                      <td className="py-3 px-4 text-slate-600">{ps.district}, {ps.state}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          ps.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                          ps.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {ps.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center font-bold text-slate-700">{ps.citizensCount}</td>
                      <td className="py-3 px-4 text-center font-bold text-slate-700">{ps.applicationsCount}</td>
                      <td className="py-3 px-4 text-center font-bold text-purple-700">{ps.certificatesIssued}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 2: PANCHAYATS MANAGEMENT ================= */}
      {activeTab === 'panchayats' && (
        <div className="space-y-6">
          {/* Pending Approval Section */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-amber-500" />
                  Pending Panchayat Approval Requests ({pendingPanchayats.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Approve newly registered Gram Panchayats so they can commence administrative duties.
                </p>
              </div>
            </div>

            {pendingPanchayats.length === 0 ? (
              <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-2xl">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="font-medium text-sm">All Panchayat registration requests have been reviewed.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingPanchayats.map((p) => (
                  <div key={p.id} className="p-5 rounded-2xl border-2 border-amber-200 bg-amber-50/40 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-base text-slate-900">{p.name}</h4>
                          <span className="text-xs font-mono bg-amber-200/70 text-amber-900 px-2 py-0.5 rounded font-bold">{p.code}</span>
                        </div>
                        <span className="text-xs bg-amber-500 text-white font-bold px-2.5 py-0.5 rounded-full uppercase">
                          Pending Approval
                        </span>
                      </div>

                      <div className="mt-3 text-xs space-y-1 text-slate-600">
                        <p><strong className="text-slate-800">District / Taluka:</strong> {p.district}, {p.taluka || 'Haveli'} ({p.state})</p>
                        <p><strong className="text-slate-800">Sarpanch:</strong> {p.sarpanchName}</p>
                        <p><strong className="text-slate-800">Gram Sevak:</strong> {p.gramSevakName}</p>
                        <p><strong className="text-slate-800">Contact:</strong> {p.contactEmail} &bull; {p.contactPhone}</p>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-5 pt-3 border-t border-amber-200/60">
                      <button
                        onClick={() => handleApprovePanchayat(p.id, p.name)}
                        disabled={actionLoading}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        Approve Panchayat
                      </button>
                      <button
                        onClick={() => handleRejectPanchayat(p.id, p.name)}
                        disabled={actionLoading}
                        className="bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold py-2 px-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* All Panchayats List */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              <div>
                <h3 className="font-bold text-lg text-slate-900">Registered Gram Panchayats Directory</h3>
                <p className="text-xs text-slate-500">Active Gram Panchayats across the state</p>
              </div>

              <div className="relative w-full sm:w-64">
                <input
                  type="text"
                  value={panchayatSearch}
                  onChange={e => setPanchayatSearch(e.target.value)}
                  placeholder="Search name, code, district..."
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400 tracking-wider">
                    <th className="py-3 px-4">Panchayat Details</th>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-4">Sarpanch / Gram Sevak</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredPanchayats.map(p => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{p.name}</p>
                        <p className="text-xs text-slate-500">{p.district}, {p.state}</p>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600">{p.code}</td>
                      <td className="py-3 px-4 text-xs">
                        <p className="font-bold text-slate-800">{p.sarpanchName} (Sarpanch)</p>
                        <p className="text-slate-500">{p.gramSevakName} (Gram Sevak)</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        <p>{p.contactEmail}</p>
                        <p>{p.contactPhone}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          p.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                          p.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {p.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: CITIZENS DIRECTORY ================= */}
      {activeTab === 'citizens' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="font-bold text-lg text-slate-900">Enrolled Citizens Management</h3>
              <p className="text-xs text-slate-500">View and approve citizens across all Gram Panchayats</p>
            </div>

            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <select
                value={citizenFilterStatus}
                onChange={e => setCitizenFilterStatus(e.target.value)}
                className="p-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 bg-white"
              >
                <option value="all">All Statuses</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending Approval</option>
              </select>

              <div className="relative flex-1 sm:w-60">
                <input
                  type="text"
                  value={citizenSearch}
                  onChange={e => setCitizenSearch(e.target.value)}
                  placeholder="Search citizen or panchayat..."
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400 tracking-wider">
                  <th className="py-3 px-4">Citizen Name</th>
                  <th className="py-3 px-4">Assigned Gram Panchayat</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Aadhaar / ID</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCitizens.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400 text-sm">
                      No citizens matching current filter.
                    </td>
                  </tr>
                ) : (
                  filteredCitizens.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{c.name}</p>
                        <p className="text-xs text-slate-500">{c.address || 'Address on file'}</p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-xs text-indigo-700 bg-indigo-50 px-2 py-1 rounded-lg">
                          {c.panchayatName}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        <p>{c.email}</p>
                        <p>{c.phone}</p>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600">{c.aadhaar || 'N/A'}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          c.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                          c.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {c.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {c.status === 'pending' && (
                          <button
                            onClick={() => handleApproveCitizen(c.id, c.name)}
                            disabled={actionLoading}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-all"
                          >
                            Approve
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 4: GLOBAL APPLICATIONS ================= */}
      {activeTab === 'applications' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-lg text-slate-900">Certificate Applications & Allocation Tracker</h3>
            <p className="text-xs text-slate-500">Live stream of all citizen certificate requests across Panchayats</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400 tracking-wider">
                  <th className="py-3 px-4">App ID</th>
                  <th className="py-3 px-4">Certificate Type</th>
                  <th className="py-3 px-4">Applicant</th>
                  <th className="py-3 px-4">Submitted Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400 text-sm">No applications recorded.</td>
                  </tr>
                ) : (
                  applications.map(app => (
                    <tr key={app.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-xs font-bold text-slate-700">{app.id}</td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-xs uppercase px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700">
                          {app.type.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-800 text-xs">{app.applicantName}</p>
                        <p className="text-[11px] text-slate-500">{app.applicantPhone}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500">
                        {new Date(app.appliedAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-bold ${
                          app.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                          app.status === 'pending' ? 'bg-orange-100 text-orange-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {app.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-xs truncate">
                        {app.remarks || (app.issuedCertificateId ? `Allocated: ${app.issuedCertificateId}` : 'Under verification')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 5: SURVEILLANCE & SESSION CONTROL ================= */}
      {activeTab === 'surveillance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold uppercase text-slate-500">Active Sessions</p>
              <h4 className="text-2xl font-black text-emerald-700 mt-1">{sessionSummary?.activeCount || 0}</h4>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold uppercase text-slate-500">Active Citizens</p>
              <h4 className="text-2xl font-black text-blue-700 mt-1">{sessionSummary?.citizenActive || 0}</h4>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold uppercase text-slate-500">Active Panchayats</p>
              <h4 className="text-2xl font-black text-amber-700 mt-1">{sessionSummary?.panchayatActive || 0}</h4>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
              <p className="text-xs font-bold uppercase text-slate-500">Terminated</p>
              <h4 className="text-2xl font-black text-rose-700 mt-1">{sessionSummary?.terminatedCount || 0}</h4>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <MonitorSmartphone className="w-5 h-5 text-rose-600" />
                Live User Sessions &amp; Termination Control
              </h3>
              <span className="text-xs font-mono text-slate-500">Total Logged: {sessions.length}</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 font-bold uppercase text-slate-400">
                    <th className="py-3 px-3">User &amp; Role</th>
                    <th className="py-3 px-3">Village / Panchayat</th>
                    <th className="py-3 px-3">IP &amp; Client</th>
                    <th className="py-3 px-3">Last Active / Expires</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {sessions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-slate-400">No tracked sessions yet.</td>
                    </tr>
                  ) : (
                    sessions.map((s) => (
                      <tr key={s.id} className="hover:bg-slate-50">
                        <td className="py-3 px-3">
                          <p className="font-bold text-slate-900">{s.userName}</p>
                          <p className="text-[11px] text-slate-500">{s.userEmail} &bull; <span className="uppercase font-bold">{s.role}</span></p>
                        </td>
                        <td className="py-3 px-3 text-slate-700">{s.panchayatName || 'Central Admin'}</td>
                        <td className="py-3 px-3">
                          <p className="font-mono font-bold text-slate-800">{s.ipAddress}</p>
                          <p className="text-[10px] text-slate-400 max-w-[200px] truncate">{s.userAgent}</p>
                        </td>
                        <td className="py-3 px-3 text-slate-600">
                          <p>Active: {new Date(s.lastActiveAt).toLocaleTimeString()}</p>
                          <p className="text-[10px] text-slate-400">Exp: {new Date(s.expiresAt).toLocaleTimeString()}</p>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                            s.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          {s.status === 'active' ? (
                            <button
                              type="button"
                              disabled={actionLoading}
                              onClick={() => handleTerminateSession(s.id, s.userName)}
                              className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg inline-flex items-center gap-1"
                            >
                              <PowerOff className="w-3.5 h-3.5" />
                              Terminate
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-400">By {s.terminatedBy || 'Admin'}</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-indigo-600" />
              All Registered Users Data Surveillance ({surveillanceUsers.length})
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 font-bold uppercase text-slate-400">
                    <th className="py-3 px-3">Name &amp; Username</th>
                    <th className="py-3 px-3">Role</th>
                    <th className="py-3 px-3">Contact &amp; Aadhaar</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3 text-right">Session Control</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {surveillanceUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-900">{u.name}</p>
                        <p className="text-[11px] text-slate-500">{u.email} ({u.username})</p>
                      </td>
                      <td className="py-3 px-3 uppercase font-bold text-slate-700">
                        {u.role}{u.panchayatRole ? ` (${u.panchayatRole})` : ''}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600">
                        <p>{u.phone || '—'}</p>
                        <p className="text-[10px] text-slate-400">UIDAI: {u.aadhaar || 'N/A'}</p>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                          u.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                          u.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {u.role !== 'admin' && (
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleTerminateUserSessions(u.id, u.name)}
                            className="px-2.5 py-1.5 bg-slate-100 hover:bg-rose-100 hover:text-rose-700 text-slate-700 font-bold rounded-lg"
                          >
                            Force Logout All
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD PANCHAYAT DIRECTLY ================= */}
      {isAddPanchayatOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-black text-slate-900 mb-1">Directly Add & Activate Panchayat</h3>
            <p className="text-xs text-slate-500 mb-4">Admin-created Panchayats are activated immediately without waiting.</p>

            <form onSubmit={handleCreatePanchayatSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Panchayat Name *</label>
                <input
                  type="text"
                  value={newPName}
                  onChange={e => setNewPName(e.target.value)}
                  placeholder="e.g. Anand Gram Panchayat"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">District *</label>
                  <input
                    type="text"
                    value={newPDistrict}
                    onChange={e => setNewPDistrict(e.target.value)}
                    placeholder="e.g. Pune"
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Taluka / Block</label>
                  <input
                    type="text"
                    value={newPTaluka}
                    onChange={e => setNewPTaluka(e.target.value)}
                    placeholder="e.g. Haveli"
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Sarpanch Name *</label>
                  <input
                    type="text"
                    value={newPSarpanch}
                    onChange={e => setNewPSarpanch(e.target.value)}
                    placeholder="Full name"
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Gram Sevak *</label>
                  <input
                    type="text"
                    value={newPGramSevak}
                    onChange={e => setNewPGramSevak(e.target.value)}
                    placeholder="Full name"
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Official Email *</label>
                  <input
                    type="email"
                    value={newPEmail}
                    onChange={e => setNewPEmail(e.target.value)}
                    placeholder="panchayat@gramease.gov.in"
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={newPPhone}
                    onChange={e => setNewPPhone(e.target.value)}
                    placeholder="+91 98230 XXXXX"
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Initial Password</label>
                <input
                  type="password"
                  value={newPPassword}
                  onChange={e => setNewPPassword(e.target.value)}
                  placeholder="panchayat123"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddPanchayatOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-sm font-bold shadow-md shadow-purple-700/30"
                >
                  {actionLoading ? 'Creating...' : 'Create & Activate Panchayat'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD CITIZEN DIRECTLY ================= */}
      {isAddCitizenOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-black text-slate-900 mb-1">Directly Enrol Citizen</h3>
            <p className="text-xs text-slate-500 mb-4">Add and activate a citizen immediately under any Gram Panchayat.</p>

            <form onSubmit={handleCreateCitizenSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Assign to Gram Panchayat *</label>
                <select
                  value={newCPanchayatId}
                  onChange={e => setNewCPanchayatId(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium bg-white"
                >
                  {approvedPanchayats.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.district})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Citizen Full Name *</label>
                <input
                  type="text"
                  value={newCName}
                  onChange={e => setNewCName(e.target.value)}
                  placeholder="Full Legal Name"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Email *</label>
                  <input
                    type="email"
                    value={newCEmail}
                    onChange={e => setNewCEmail(e.target.value)}
                    placeholder="citizen@example.com"
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={newCPhone}
                    onChange={e => setNewCPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Aadhaar No.</label>
                <input
                  type="text"
                  value={newCAadhaar}
                  onChange={e => setNewCAadhaar(e.target.value)}
                  placeholder="12-digit Aadhaar"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Address</label>
                <textarea
                  value={newCAddress}
                  onChange={e => setNewCAddress(e.target.value)}
                  rows={2}
                  placeholder="House No, Ward, Village"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddCitizenOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-600/30"
                >
                  {actionLoading ? 'Enrolling...' : 'Enrol Citizen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
