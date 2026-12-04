import { useState, useEffect, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Landmark, Users, FileText, CheckCircle2, XCircle, Clock, 
  Download, Eye, PlusCircle, Search, UserCheck, AlertTriangle, 
  Home, Baby, FileSpreadsheet, RefreshCw, Heart, Briefcase, Edit3, Shield
} from 'lucide-react';
import { api, getStoredUser } from '../utils/api';
import { useToast } from './ToastContext';
import { CertificateData } from '../utils/certificatePdf';
import OfficialCertificateModal from './OfficialCertificateModal';

export default function PanchayatDashboard() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const currentUser = getStoredUser();
  const isSarpanch = (currentUser?.panchayatRole || 'sarpanch') === 'sarpanch';

  const [activeTab, setActiveTab] = useState<'applications' | 'citizens' | 'certificates' | 'direct' | 'members'>('applications');
  const [loading, setLoading] = useState(true);

  // Data
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [citizens, setCitizens] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);

  // Modals & Action states
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [editingApp, setEditingApp] = useState<any | null>(null);
  const [editFormData, setEditFormData] = useState<Record<string, any>>({});
  const [editRemarks, setEditRemarks] = useState('');
  const [previewCert, setPreviewCert] = useState<CertificateData | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [isAddCitizenOpen, setIsAddCitizenOpen] = useState(false);
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);

  // New Member Form State
  const [newMName, setNewMName] = useState('');
  const [newMEmail, setNewMEmail] = useState('');
  const [newMPhone, setNewMPhone] = useState('');
  const [newMPassword, setNewMPassword] = useState('member123');

  // New Citizen Form State
  const [newCName, setNewCName] = useState('');
  const [newCEmail, setNewCEmail] = useState('');
  const [newCPhone, setNewCPhone] = useState('');
  const [newCAadhaar, setNewCAadhaar] = useState('');
  const [newCAddress, setNewCAddress] = useState('');

  // Direct Allocation Form State
  const [directCitizenId, setDirectCitizenId] = useState('');
  const [directType, setDirectType] = useState<'citizenship' | 'house_ownership' | 'birth' | 'death' | 'marriage' | 'business' | 'population'>('citizenship');
  const [directData, setDirectData] = useState<Record<string, any>>({});
  const [directRemarks, setDirectRemarks] = useState('');

  // Filters
  const [appTypeFilter, setAppTypeFilter] = useState('all');
  const [appSearch, setAppSearch] = useState('');

  const loadPanchayatData = async () => {
    try {
      setLoading(true);
      const [dashRes, citRes, appRes, certRes, memRes] = await Promise.all([
        api.panchayat.getDashboard(),
        api.panchayat.getCitizens(),
        api.panchayat.getApplications(),
        api.panchayat.getCertificates(),
        api.panchayat.getMembers()
      ]);

      if (dashRes.success) setDashboardData(dashRes.data);
      if (citRes.success) {
        setCitizens(citRes.citizens || []);
        if (citRes.citizens?.length > 0 && !directCitizenId) {
          setDirectCitizenId(citRes.citizens[0].id);
        }
      }
      if (appRes.success) setApplications(appRes.applications || []);
      if (certRes.success) setCertificates(certRes.certificates || []);
      if (memRes.success) setMembers(memRes.members || []);
    } catch (err: any) {
      console.error('Failed to load Panchayat data:', err);
      showToast(err.message || 'Error loading Panchayat records', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPanchayatData();
  }, []);

  // Citizen Approval by this Panchayat
  const handleApproveCitizen = async (id: string, name: string) => {
    try {
      setActionLoading(true);
      const res = await api.panchayat.approveCitizen(id);
      if (res.success) {
        showToast(`Citizen "${name}" enrollment approved!`, 'success');
        await loadPanchayatData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to approve citizen', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Citizen Rejection by this Panchayat
  const handleRejectCitizen = async (id: string, name: string) => {
    const reason = prompt(`Enter rejection reason for citizen "${name}":`, 'Resident proof or Aadhaar could not be verified by Panchayat.');
    if (!reason) return;

    try {
      setActionLoading(true);
      const res = await api.panchayat.rejectCitizen(id, reason);
      if (res.success) {
        showToast(`Citizen "${name}" registration rejected`, 'info');
        await loadPanchayatData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to reject citizen', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Approve & Allocate Certificate from Application
  const handleApproveAndAllocate = async (app: any) => {
    try {
      setActionLoading(true);
      const res = await api.panchayat.approveApplication(app.id, 'Verified and allocated by Gram Panchayat.');
      if (res.success) {
        showToast(`Certificate allocated! Number: ${res.certificate?.certificateNumber}`, 'success');
        setSelectedApp(null);
        await loadPanchayatData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to allocate certificate', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Reject Certificate Application
  const handleRejectApp = async (app: any) => {
    const reason = prompt(`Reason for rejecting ${app.applicantName}'s application:`, 'Incomplete particulars or supporting documents missing.');
    if (!reason) return;

    try {
      setActionLoading(true);
      const res = await api.panchayat.rejectApplication(app.id, reason);
      if (res.success) {
        showToast('Application marked as rejected', 'info');
        setSelectedApp(null);
        await loadPanchayatData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to reject application', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Add Citizen directly
  const handleCreateCitizenSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCName || !newCEmail) {
      showToast('Name and email are required', 'error');
      return;
    }

    try {
      setActionLoading(true);
      const res = await api.panchayat.createCitizen({
        name: newCName,
        email: newCEmail,
        phone: newCPhone,
        aadhaar: newCAadhaar,
        address: newCAddress
      });

      if (res.success) {
        showToast(`Citizen "${newCName}" enrolled successfully!`, 'success');
        setIsAddCitizenOpen(false);
        setNewCName('');
        setNewCEmail('');
        setNewCPhone('');
        await loadPanchayatData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to add citizen', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Direct Certificate Allocation (Sarpanch) OR Form Creation (Panchayat Member)
  const handleDirectAllocateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!directCitizenId) {
      showToast('Please select an enrolled citizen', 'error');
      return;
    }

    try {
      setActionLoading(true);
      if (isSarpanch) {
        const res = await api.panchayat.allocateCertificateDirect({
          citizenId: directCitizenId,
          type: directType,
          certificateData: directData,
          remarks: directRemarks || 'Direct on-desk allocation by Sarpanch.'
        });

        if (res.success) {
          showToast(`Certificate allocated! Certificate No: ${res.certificate?.certificateNumber}`, 'success');
          setDirectData({});
          setDirectRemarks('');
          setActiveTab('certificates');
          await loadPanchayatData();
        }
      } else {
        const res = await api.panchayat.createApplication({
          citizenId: directCitizenId,
          type: directType,
          data: directData,
          remarks: directRemarks || `Prepared by ${currentUser?.name} — awaiting Sarpanch approval.`
        });
        if (res.success) {
          showToast('Form created and sent to Sarpanch for approval!', 'success');
          setDirectData({});
          setDirectRemarks('');
          setActiveTab('applications');
          await loadPanchayatData();
        }
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to submit form', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Open Edit Application Form Modal (Member & Sarpanch)
  const handleOpenEditApp = (app: any) => {
    setEditingApp(app);
    setEditFormData({ ...(app.data || {}) });
    setEditRemarks(app.remarks || '');
  };

  const handleSaveEditApp = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingApp) return;
    try {
      setActionLoading(true);
      const res = await api.panchayat.updateApplication(editingApp.id, {
        data: editFormData,
        remarks: editRemarks
      });
      if (res.success) {
        showToast(`Application ${editingApp.id} updated. Pending Sarpanch approval.`, 'success');
        setEditingApp(null);
        await loadPanchayatData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to update application form', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Add Panchayat Member (Sarpanch Only)
  const handleCreateMemberSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newMName || !newMEmail) {
      showToast('Member name and email are required', 'error');
      return;
    }
    try {
      setActionLoading(true);
      const res = await api.panchayat.createMember({
        name: newMName,
        email: newMEmail,
        phone: newMPhone,
        password: newMPassword
      });
      if (res.success) {
        showToast(res.message || 'Panchayat Member added!', 'success');
        setIsAddMemberOpen(false);
        setNewMName('');
        setNewMEmail('');
        setNewMPhone('');
        await loadPanchayatData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to add Panchayat Member', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // Preview & Print/Download Official Certificate
  const handleDownloadPDF = (cert: any) => {
    const certPayload: CertificateData = {
      certificateNumber: cert.certificateNumber,
      dispatchNo: cert.dispatchNo,
      type: cert.type,
      title: cert.title,
      citizenName: cert.citizenName,
      panchayatName: cert.panchayatName,
      taluka: cert.taluka,
      district: cert.district,
      state: cert.state,
      sarpanchName: cert.sarpanchName,
      upSarpanchName: cert.upSarpanchName,
      panchayatEstDate: cert.panchayatEstDate,
      panchayatEmail: cert.panchayatEmail,
      panchayatPhone: cert.panchayatPhone,
      panchayatWebsite: cert.panchayatWebsite,
      issueDate: cert.issueDate,
      validUntil: cert.validUntil,
      signatoryName: cert.signatoryName,
      signatoryDesignation: cert.signatoryDesignation,
      verificationCode: cert.verificationCode,
      certificateData: cert.certificateData || {}
    };

    setPreviewCert(certPayload);
  };

  const pendingCitizens = citizens.filter(c => c.status === 'pending');
  const approvedCitizens = citizens.filter(c => c.status === 'approved');

  const filteredApplications = applications.filter(app => {
    const matchesType = appTypeFilter === 'all' || app.type === appTypeFilter;
    const matchesSearch = app.applicantName.toLowerCase().includes(appSearch.toLowerCase()) ||
      app.id.toLowerCase().includes(appSearch.toLowerCase());
    return matchesType && matchesSearch;
  });

  const pDetails = dashboardData?.panchayat || {};

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-orange-900 to-slate-900 text-white p-6 sm:p-8 rounded-[2rem] shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider mb-1">
            <Landmark className="w-4 h-4 text-orange-400" />
            <span>{t('panchayatPortal')}</span>
            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
              isSarpanch ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40' : 'bg-amber-500/20 text-amber-200 border border-amber-400/40'
            }`}>
              {isSarpanch ? t('sarpanchBadge') : t('memberBadge')}
            </span>
          </div>
          <h2 className="text-xl sm:text-3xl font-black tracking-tight text-white">
            {pDetails.name || currentUser?.panchayatName || 'Gram Panchayat Bhavan'}
          </h2>
          <p className="text-xs sm:text-sm text-amber-200/90 mt-1">
            District: {pDetails.district || currentUser?.panchayatDistrict || 'Pune'} &bull; Code: {pDetails.code || currentUser?.panchayatCode || 'GP'} &bull; Sarpanch: {pDetails.sarpanchName || 'Hon. Sarpanch'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full md:w-auto">
          <button
            onClick={loadPanchayatData}
            disabled={loading}
            className="p-2.5 sm:p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all flex items-center gap-2 text-xs sm:text-sm font-bold"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {t('refresh')}
          </button>
          <button
            onClick={() => setActiveTab('direct')}
            className="px-4 py-2.5 sm:py-3 bg-orange-500 hover:bg-orange-600 rounded-xl text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4" />
            {isSarpanch ? t('allocateCertBtn') : t('createUserFormBtn')}
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs uppercase font-bold text-slate-500 tracking-wider">{t('registeredCitizens')}</p>
            <h3 className="text-3xl font-black text-slate-900 mt-1">{dashboardData?.stats?.totalCitizens || citizens.length}</h3>
            <p className="text-xs font-semibold text-emerald-600 mt-1">
              {dashboardData?.stats?.approvedCitizens || approvedCitizens.length} {t('approved')} &bull; {dashboardData?.stats?.pendingCitizens || pendingCitizens.length} {t('pending')}
            </p>
          </div>
          <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center font-bold">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs uppercase font-bold text-slate-500 tracking-wider">{t('citizenApprovals')}</p>
            <h3 className="text-3xl font-black text-slate-900 mt-1">{pendingCitizens.length}</h3>
            <p className="text-xs font-semibold text-amber-600 mt-1">{t('requirePanchayatApproval')}</p>
          </div>
          <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-2xl flex items-center justify-center font-bold">
            <UserCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs uppercase font-bold text-slate-500 tracking-wider">{t('pendingCertRequests')}</p>
            <h3 className="text-3xl font-black text-slate-900 mt-1">
              {applications.filter(a => a.status === 'pending').length}
            </h3>
            <p className="text-xs font-semibold text-orange-600 mt-1">{t('awaitingVerification')}</p>
          </div>
          <div className="w-12 h-12 bg-orange-100 text-orange-700 rounded-2xl flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs uppercase font-bold text-slate-500 tracking-wider">{t('issuedCertificates')}</p>
            <h3 className="text-3xl font-black text-slate-900 mt-1">{certificates.length}</h3>
            <p className="text-xs font-semibold text-emerald-600 mt-1">{t('officiallyAllocated')}</p>
          </div>
          <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-2xl flex items-center justify-center font-bold">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Pending Citizen Approvals Notice if any */}
      {pendingCitizens.length > 0 && (
        <div className="bg-amber-50 border-2 border-amber-300 p-5 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-amber-500 text-white p-3 rounded-2xl">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-amber-950 text-base">
                {pendingCitizens.length} Citizen Registration{pendingCitizens.length > 1 ? 's' : ''} Sent to Your Panchayat
              </h4>
              <p className="text-xs text-amber-800 mt-0.5">
                New citizens who registered under your Gram Panchayat require your approval before they can apply for certificates.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('citizens')}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all"
          >
            Review Citizen Registrations &rarr;
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-white rounded-2xl border border-slate-200 shadow-sm text-sm font-bold">
        <button
          onClick={() => setActiveTab('applications')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all ${
            activeTab === 'applications' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-4 h-4" />
          {t('tabCertApps')}
          {applications.filter(a => a.status === 'pending').length > 0 && (
            <span className="bg-amber-400 text-slate-900 text-xs px-2 py-0.5 rounded-full font-black">
              {applications.filter(a => a.status === 'pending').length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('citizens')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all relative ${
            activeTab === 'citizens' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Users className="w-4 h-4" />
          {t('tabCitizenDir')}
          {pendingCitizens.length > 0 && (
            <span className="bg-rose-500 text-white text-xs px-2 py-0.5 rounded-full font-black animate-pulse">
              {pendingCitizens.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('certificates')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all ${
            activeTab === 'certificates' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          {t('tabIssuedCerts')} ({certificates.length})
        </button>

        <button
          onClick={() => setActiveTab('direct')}
          className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl transition-all text-xs sm:text-sm ${
            activeTab === 'direct' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          {isSarpanch ? t('tabDirectAlloc') : t('createUserFormBtn')}
        </button>

        <button
          onClick={() => setActiveTab('members')}
          className={`flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl transition-all text-xs sm:text-sm ${
            activeTab === 'members' ? 'bg-orange-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Shield className="w-4 h-4" />
          {t('tabPanchayatMembers')} ({members.length})
        </button>
      </div>

      {/* ================= TAB 1: APPLICATIONS & ALLOCATION ================= */}
      {activeTab === 'applications' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="font-bold text-lg text-slate-900">Certificate Applications Review & Allocation</h3>
              <p className="text-xs text-slate-500">Review documents and allocate official certificates to citizens</p>
            </div>

            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <select
                value={appTypeFilter}
                onChange={e => setAppTypeFilter(e.target.value)}
                className="p-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 bg-white"
              >
                <option value="all">All Certificate Types</option>
                <option value="citizenship">रहिवाशी दाखला (Citizenship)</option>
                <option value="house_ownership">नमुना ८ नियम (House Ownership)</option>
                <option value="birth">जन्म प्रमाणपत्र (Birth Form-5)</option>
                <option value="death">मृत्यू प्रमाणपत्र (Death Form-6)</option>
                <option value="marriage">विवाह नोंदणी (Marriage Form-E)</option>
                <option value="business">व्यवसाय दाखला (Business)</option>
                <option value="population">लोकसंख्या दाखला (Population)</option>
                <option value="income">Income Certificate</option>
                <option value="caste">Caste Certificate</option>
              </select>

              <div className="relative flex-1 sm:w-60">
                <input
                  type="text"
                  value={appSearch}
                  onChange={e => setAppSearch(e.target.value)}
                  placeholder="Search applicant or App ID..."
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
            </div>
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
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApplications.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400 text-sm">
                      No applications found for this filter.
                    </td>
                  </tr>
                ) : (
                  filteredApplications.map(app => (
                    <tr key={app.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-xs font-bold text-slate-700">{app.id}</td>
                      <td className="py-3 px-4">
                        <span className="font-bold text-xs uppercase px-2.5 py-1 rounded-lg bg-orange-50 text-orange-700">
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
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          app.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                          app.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {app.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                          <button
                            onClick={() => setSelectedApp(app)}
                            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-600 text-xs font-bold flex items-center gap-1 border border-slate-200"
                            title="Inspect Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            {t('reviewBtn')}
                          </button>

                          {app.status === 'pending' && (
                            <button
                              onClick={() => handleOpenEditApp(app)}
                              className="p-1.5 hover:bg-amber-50 rounded-lg text-amber-700 text-xs font-bold flex items-center gap-1 border border-amber-200"
                              title={t('editFormBtn')}
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              {t('editFormBtn')}
                            </button>
                          )}

                          {app.status === 'pending' && isSarpanch && (
                            <button
                              onClick={() => handleApproveAndAllocate(app)}
                              disabled={actionLoading}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-all shadow-sm"
                            >
                              {t('approveAllocateBtn')}
                            </button>
                          )}

                          {app.status === 'pending' && !isSarpanch && (
                            <span className="px-2 py-1 bg-slate-100 text-slate-500 text-[10px] font-bold rounded-lg">
                              {t('sarpanchApprovalReq')}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 2: CITIZEN DIRECTORY & APPROVALS ================= */}
      {activeTab === 'citizens' && (
        <div className="space-y-6">
          {/* Pending Citizen Registrations */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-amber-500" />
                  Citizen Registration Requests Sent to this Panchayat ({pendingCitizens.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Verify residency and approve users so they can access Panchayat services.
                </p>
              </div>
            </div>

            {pendingCitizens.length === 0 ? (
              <div className="p-8 text-center text-slate-400 bg-slate-50 rounded-2xl">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="font-medium text-sm">No pending citizen registration requests.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingCitizens.map((c) => (
                  <div key={c.id} className="p-5 rounded-2xl border-2 border-amber-200 bg-amber-50/40 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-base text-slate-900">{c.name}</h4>
                          <span className="text-xs font-mono text-slate-500">Aadhaar: {c.aadhaar || 'Not provided'}</span>
                        </div>
                        <span className="text-xs bg-amber-500 text-white font-bold px-2 py-0.5 rounded-full uppercase">
                          Pending Approval
                        </span>
                      </div>

                      <div className="mt-3 text-xs space-y-1 text-slate-600">
                        <p><strong className="text-slate-800">Email:</strong> {c.email}</p>
                        <p><strong className="text-slate-800">Phone:</strong> {c.phone}</p>
                        <p><strong className="text-slate-800">Address:</strong> {c.address || 'Village residential address'}</p>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-5 pt-3 border-t border-amber-200/60">
                      {isSarpanch ? (
                        <>
                          <button
                            onClick={() => handleApproveCitizen(c.id, c.name)}
                            disabled={actionLoading}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            Approve Citizen
                          </button>
                          <button
                            onClick={() => handleRejectCitizen(c.id, c.name)}
                            disabled={actionLoading}
                            className="bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold py-2 px-3 rounded-xl text-xs transition-all flex items-center justify-center gap-1.5"
                          >
                            <XCircle className="w-4 h-4" />
                            Reject
                          </button>
                        </>
                      ) : (
                        <div className="w-full text-center py-2 px-3 rounded-xl bg-amber-100/80 text-amber-900 text-xs font-bold">
                          Only Sarpanch can approve or reject citizen registrations
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Enrolled Approved Citizens */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg text-slate-900">Enrolled Citizens in Jurisdiction</h3>
                <p className="text-xs text-slate-500">Approved citizens who can apply for and receive certificates</p>
              </div>

              <button
                onClick={() => setIsAddCitizenOpen(true)}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
              >
                <PlusCircle className="w-4 h-4" />
                Enrol Citizen Directly
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400 tracking-wider">
                    <th className="py-3 px-4">Citizen Name</th>
                    <th className="py-3 px-4">Contact</th>
                    <th className="py-3 px-4">Aadhaar / ID</th>
                    <th className="py-3 px-4">Address</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {approvedCitizens.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-slate-400 text-sm">No approved citizens yet.</td>
                    </tr>
                  ) : (
                    approvedCitizens.map(c => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="py-3 px-4 font-bold text-slate-900">{c.name}</td>
                        <td className="py-3 px-4 text-xs text-slate-600">
                          <p>{c.email}</p>
                          <p>{c.phone}</p>
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-600">{c.aadhaar || 'Verified'}</td>
                        <td className="py-3 px-4 text-xs text-slate-600">{c.address || 'Village Center'}</td>
                        <td className="py-3 px-4">
                          <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                            ACTIVE
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: ISSUED CERTIFICATES ================= */}
      {activeTab === 'certificates' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-bold text-lg text-slate-900">Official Certificates Repository</h3>
            <p className="text-xs text-slate-500">All certificates generated and digitally allocated by this Gram Panchayat</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400 tracking-wider">
                  <th className="py-3 px-4">Certificate No.</th>
                  <th className="py-3 px-4">Certificate Title</th>
                  <th className="py-3 px-4">Citizen Name</th>
                  <th className="py-3 px-4">Issue Date</th>
                  <th className="py-3 px-4">Signatory</th>
                  <th className="py-3 px-4 text-right">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {certificates.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400 text-sm">No certificates issued yet.</td>
                  </tr>
                ) : (
                  certificates.map(cert => (
                    <tr key={cert.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-xs font-bold text-orange-700">{cert.certificateNumber}</td>
                      <td className="py-3 px-4 font-bold text-slate-800 text-xs">{cert.title}</td>
                      <td className="py-3 px-4 text-xs font-semibold text-slate-700">{cert.citizenName}</td>
                      <td className="py-3 px-4 text-xs text-slate-500">{cert.issueDate}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{cert.signatoryName}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleDownloadPDF(cert)}
                          className="px-3 py-1.5 bg-orange-100 hover:bg-orange-200 text-orange-800 font-bold text-xs rounded-xl transition-all inline-flex items-center gap-1.5 shadow-sm"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download PDF
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 4: DIRECT CERTIFICATE ALLOCATION ================= */}
      {activeTab === 'direct' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm max-w-2xl mx-auto space-y-6">
          <div>
            <h3 className="font-bold text-xl text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-6 h-6 text-orange-600" />
              Direct On-Desk Certificate Allocation
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Issue and allocate an official certificate immediately to an enrolled citizen (for in-person walk-ins).
            </p>
          </div>

          <form onSubmit={handleDirectAllocateSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Select Enrolled Citizen *</label>
              <select
                value={directCitizenId}
                onChange={e => setDirectCitizenId(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium bg-white"
              >
                {approvedCitizens.length === 0 ? (
                  <option value="">No approved citizens available</option>
                ) : (
                  approvedCitizens.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Certificate Type *</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'citizenship', label: 'रहिवाशी / Residence', icon: Users },
                  { id: 'house_ownership', label: 'नमुना ८ / House', icon: Home },
                  { id: 'birth', label: 'जन्म / Birth', icon: Baby },
                  { id: 'death', label: 'मृत्यू / Death', icon: AlertTriangle },
                  { id: 'marriage', label: 'विवाह / Marriage', icon: Heart },
                  { id: 'business', label: 'व्यवसाय / Business', icon: Briefcase },
                  { id: 'population', label: 'लोकसंख्या / Population', icon: Users }
                ].map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => { setDirectType(item.id as any); setDirectData({}); }}
                    className={`p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                      directType === item.id 
                        ? 'border-orange-600 bg-orange-50 text-orange-800' 
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <item.icon className="w-5 h-5" />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic fields based on certificate type */}
            {directType === 'citizenship' && (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-700">Citizenship Particulars</h4>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Father's / Spouse Name"
                    value={directData.fatherOrSpouseName || ''}
                    onChange={e => setDirectData({ ...directData, fatherOrSpouseName: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="date"
                    placeholder="Date of Birth"
                    value={directData.dob || ''}
                    onChange={e => setDirectData({ ...directData, dob: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Place of Birth"
                    value={directData.placeOfBirth || ''}
                    onChange={e => setDirectData({ ...directData, placeOfBirth: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="number"
                    placeholder="Years of Residence (e.g. 25)"
                    value={directData.residenceYears || ''}
                    onChange={e => setDirectData({ ...directData, residenceYears: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
              </div>
            )}

            {directType === 'house_ownership' && (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-700">Property & Ghar Patti Particulars</h4>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="House / Property No. (e.g. Plot 42-B)"
                    value={directData.houseNo || ''}
                    onChange={e => setDirectData({ ...directData, houseNo: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Survey / Gat No. (e.g. Gat 112/3)"
                    value={directData.surveyGatNo || ''}
                    onChange={e => setDirectData({ ...directData, surveyGatNo: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Built-up Area (e.g. 1,200 sq.ft)"
                    value={directData.areaSqFt || ''}
                    onChange={e => setDirectData({ ...directData, areaSqFt: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Ward / Area No."
                    value={directData.wardNo || ''}
                    onChange={e => setDirectData({ ...directData, wardNo: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
              </div>
            )}

            {directType === 'birth' && (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-700">Birth Registration Details</h4>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Child's Full Name"
                    value={directData.childName || ''}
                    onChange={e => setDirectData({ ...directData, childName: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <select
                    value={directData.gender || 'Male'}
                    onChange={e => setDirectData({ ...directData, gender: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={directData.dob || ''}
                    onChange={e => setDirectData({ ...directData, dob: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Hospital / PHC / Place of Birth"
                    value={directData.placeOfBirth || ''}
                    onChange={e => setDirectData({ ...directData, placeOfBirth: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
              </div>
            )}

            {directType === 'death' && (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-700">Death Registration Details</h4>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Deceased Full Name"
                    value={directData.deceasedName || ''}
                    onChange={e => setDirectData({ ...directData, deceasedName: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="number"
                    placeholder="Age at Death"
                    value={directData.age || ''}
                    onChange={e => setDirectData({ ...directData, age: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="date"
                    value={directData.dateOfDeath || ''}
                    onChange={e => setDirectData({ ...directData, dateOfDeath: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Cause of Death"
                    value={directData.causeOfDeath || ''}
                    onChange={e => setDirectData({ ...directData, causeOfDeath: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
              </div>
            )}

            {directType === 'marriage' && (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-700">Marriage Registration (Form "E") Details</h4>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Husband Full Name"
                    value={directData.husbandName || ''}
                    onChange={e => setDirectData({ ...directData, husbandName: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Husband Aadhaar No."
                    value={directData.husbandAadhaar || ''}
                    onChange={e => setDirectData({ ...directData, husbandAadhaar: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Wife Full Name"
                    value={directData.wifeName || ''}
                    onChange={e => setDirectData({ ...directData, wifeName: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Wife Aadhaar No."
                    value={directData.wifeAadhaar || ''}
                    onChange={e => setDirectData({ ...directData, wifeAadhaar: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="date"
                    value={directData.marriageDate || ''}
                    onChange={e => setDirectData({ ...directData, marriageDate: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Volume No. (e.g. 7)"
                    value={directData.volumeNo || ''}
                    onChange={e => setDirectData({ ...directData, volumeNo: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Serial No. (e.g. 24)"
                    value={directData.serialNo || ''}
                    onChange={e => setDirectData({ ...directData, serialNo: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
              </div>
            )}

            {directType === 'business' && (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-700">व्यवसाय दाखला (Business Certificate) Details</h4>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Business / Firm Name (e.g. केदार डेअरी फार्म)"
                    value={directData.businessName || ''}
                    onChange={e => setDirectData({ ...directData, businessName: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Business Type (e.g. दुग्ध व्यवसाय)"
                    value={directData.businessType || ''}
                    onChange={e => setDirectData({ ...directData, businessType: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
              </div>
            )}

            {directType === 'population' && (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-700">लोकसंख्या दाखला (Population Certificate) Details</h4>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="2011 Census Population (e.g. १५२२९)"
                    value={directData.populationCount || ''}
                    onChange={e => setDirectData({ ...directData, populationCount: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Applicant Name on Request"
                    value={directData.applicantName || ''}
                    onChange={e => setDirectData({ ...directData, applicantName: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Official Remarks</label>
              <input
                type="text"
                placeholder="e.g. Documents verified from physical records."
                value={directRemarks}
                onChange={e => setDirectRemarks(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 text-xs"
              />
            </div>

            <button
              type="submit"
              disabled={actionLoading || approvedCitizens.length === 0}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white p-3.5 rounded-xl font-bold transition-all shadow-md shadow-orange-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              {actionLoading
                ? 'Submitting...'
                : isSarpanch
                  ? 'Allocate & Issue Official Certificate'
                  : 'Create Form & Submit for Sarpanch Approval'}
            </button>
          </form>
        </div>
      )}

      {/* ================= TAB 5: PANCHAYAT MEMBERS ================= */}
      {activeTab === 'members' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="font-bold text-lg text-slate-900">Gram Panchayat Officials &amp; Members</h3>
              <p className="text-xs text-slate-500">
                Panchayat Members can create &amp; edit citizen forms; only the Sarpanch can approve &amp; allocate certificates.
              </p>
            </div>
            {isSarpanch && (
              <button
                onClick={() => setIsAddMemberOpen(true)}
                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
              >
                <PlusCircle className="w-4 h-4" />
                Add Panchayat Member
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-400 tracking-wider">
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Role / Authority</th>
                  <th className="py-3 px-4">Email &amp; Phone</th>
                  <th className="py-3 px-4">Permissions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((m) => {
                  const sub = m.panchayatRole || 'sarpanch';
                  return (
                    <tr key={m.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-slate-900">{m.name}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                          sub === 'sarpanch' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {sub === 'sarpanch' ? 'Sarpanch' : 'Panchayat Member'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        <p>{m.email}</p>
                        <p>{m.phone}</p>
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {sub === 'sarpanch'
                          ? 'Full Access (Create, Edit, Approve & Allocate)'
                          : 'Create & Edit User Forms Only (Cannot Approve)'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= MODAL: REVIEW APPLICATION DETAILS ================= */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="text-[10px] font-mono uppercase bg-orange-100 text-orange-800 px-2.5 py-1 rounded-md font-bold">
                  {selectedApp.id}
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1 capitalize">
                  {selectedApp.type.replace('_', ' ')} Application
                </h3>
              </div>
              <button
                onClick={() => setSelectedApp(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs my-4">
              <div className="p-3 bg-slate-50 rounded-xl space-y-1">
                <p><strong className="text-slate-700">Applicant:</strong> {selectedApp.applicantName}</p>
                <p><strong className="text-slate-700">Phone:</strong> {selectedApp.applicantPhone}</p>
                <p><strong className="text-slate-700">Email:</strong> {selectedApp.applicantEmail}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 mb-2 uppercase text-[11px] tracking-wider">Application Data</h4>
                <div className="bg-slate-50 p-4 rounded-xl space-y-2 border border-slate-100">
                  {Object.entries(selectedApp.data || {}).map(([key, val]) => (
                    <div key={key} className="flex justify-between border-b border-slate-200/50 pb-1">
                      <span className="text-slate-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                      <span className="font-semibold text-slate-800 text-right">
                        {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {selectedApp.documents?.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-800 mb-1.5 uppercase text-[11px] tracking-wider">Attached Proofs</h4>
                  <div className="space-y-1">
                    {selectedApp.documents.map((doc: any, i: number) => (
                      <div key={i} className="p-2 bg-indigo-50/50 rounded-lg text-indigo-900 font-medium flex items-center gap-2">
                        <FileText className="w-3.5 h-3.5 text-indigo-600" />
                        <span>{doc.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-600 text-xs"
              >
                Close
              </button>

              {selectedApp.status === 'pending' && isSarpanch && (
                <>
                  <button
                    type="button"
                    onClick={() => handleRejectApp(selectedApp)}
                    disabled={actionLoading}
                    className="flex-1 bg-rose-100 hover:bg-rose-200 text-rose-700 font-bold py-2.5 rounded-xl text-xs transition-all"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApproveAndAllocate(selectedApp)}
                    disabled={actionLoading}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-md shadow-emerald-600/30"
                  >
                    Approve &amp; Allocate Cert
                  </button>
                </>
              )}
              {selectedApp.status === 'pending' && !isSarpanch && (
                <button
                  type="button"
                  onClick={() => {
                    const app = selectedApp;
                    setSelectedApp(null);
                    handleOpenEditApp(app);
                  }}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-bold py-2.5 rounded-xl text-xs transition-all"
                >
                  Edit Form (Awaiting Sarpanch Approval)
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD CITIZEN DIRECTLY ================= */}
      {isAddCitizenOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-black text-slate-900 mb-1">Enrol Citizen Directly</h3>
            <p className="text-xs text-slate-500 mb-4">Add and activate a resident in your Panchayat database.</p>

            <form onSubmit={handleCreateCitizenSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  value={newCName}
                  onChange={e => setNewCName(e.target.value)}
                  placeholder="Citizen Full Name"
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
                    placeholder="email@example.com"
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
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Aadhaar Number</label>
                <input
                  type="text"
                  value={newCAadhaar}
                  onChange={e => setNewCAadhaar(e.target.value)}
                  placeholder="12-digit Aadhaar"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Village Residential Address</label>
                <textarea
                  value={newCAddress}
                  onChange={e => setNewCAddress(e.target.value)}
                  rows={2}
                  placeholder="House No, Ward, Area"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm font-medium resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddCitizenOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold shadow-md shadow-orange-600/30"
                >
                  {actionLoading ? 'Enrolling...' : 'Enrol Citizen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ================= MODAL: EDIT APPLICATION FORM (MEMBER & SARPANCH) ================= */}
      {editingApp && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-black text-slate-900 mb-1">Edit Citizen Form ({editingApp.id})</h3>
            <p className="text-xs text-slate-500 mb-4">
              Update particulars for {editingApp.applicantName}. Final approval remains with the Sarpanch.
            </p>

            <form onSubmit={handleSaveEditApp} className="space-y-3">
              {Object.entries(editFormData).map(([key, val]) => {
                if (typeof val === 'object') return null;
                return (
                  <div key={key}>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                      {key.replace(/([A-Z])/g, ' $1')}
                    </label>
                    <input
                      type="text"
                      value={String(val ?? '')}
                      onChange={(e) => setEditFormData({ ...editFormData, [key]: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                );
              })}

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Remarks / Verification Notes</label>
                <input
                  type="text"
                  value={editRemarks}
                  onChange={(e) => setEditRemarks(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingApp(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold"
                >
                  {actionLoading ? 'Saving...' : 'Save Form Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: ADD PANCHAYAT MEMBER (SARPANCH ONLY) ================= */}
      {isAddMemberOpen && isSarpanch && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-6 sm:p-8 max-w-md w-full shadow-2xl border border-slate-100">
            <h3 className="text-xl font-black text-slate-900 mb-1">Add Panchayat Member</h3>
            <p className="text-xs text-slate-500 mb-4">
              Members can create &amp; edit citizen forms, but only you (Sarpanch) can approve them.
            </p>

            <form onSubmit={handleCreateMemberSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Member Name *</label>
                <input
                  type="text"
                  required
                  value={newMName}
                  onChange={(e) => setNewMName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={newMEmail}
                  onChange={(e) => setNewMEmail(e.target.value)}
                  placeholder="member@gramease.gov.in"
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={newMPhone}
                    onChange={(e) => setNewMPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Password</label>
                  <input
                    type="password"
                    value={newMPassword}
                    onChange={(e) => setNewMPassword(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddMemberOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-bold"
                >
                  {actionLoading ? 'Adding...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Certificate Preview & Print/PDF Modal */}
      <OfficialCertificateModal cert={previewCert} onClose={() => setPreviewCert(null)} />
    </div>
  );
}
