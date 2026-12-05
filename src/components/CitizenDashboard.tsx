import { useState, useEffect, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  FileText, Wallet, AlertTriangle, Download, Calendar, UploadCloud, 
  CheckCircle2, Clock, XCircle, Home, Baby, Users, Shield, 
  Landmark, ArrowRight, PlusCircle, RefreshCw, Heart, Briefcase, Eye, ChevronDown
} from 'lucide-react';
import { api, getStoredUser } from '../utils/api';
import { useToast } from './ToastContext';
import { CertificateData } from '../utils/certificatePdf';
import OfficialCertificateModal from './OfficialCertificateModal';
import FileComplaintModal from './FileComplaintModal';
import EmergencyAlertModal from './EmergencyAlertModal';

export default function CitizenDashboard({ isLoading: initialLoading = false }: { isLoading?: boolean }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const currentUser = getStoredUser();

  const [loading, setLoading] = useState(true);
  const [overviewData, setOverviewData] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);

  // Apply Modal state
  const [activeApplyModal, setActiveApplyModal] = useState<string | null>(null);
  const [applyData, setApplyData] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [previewCert, setPreviewCert] = useState<CertificateData | null>(null);
  const [expandedDocsAppId, setExpandedDocsAppId] = useState<string | null>(null);
  const [certTypeFilter, setCertTypeFilter] = useState<string>('all');
  const [isAppTrackerOpen, setIsAppTrackerOpen] = useState(false);
  const [isIssuedCertsOpen, setIsIssuedCertsOpen] = useState(false);

  // Other modals
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);

  const loadCitizenData = async () => {
    try {
      setLoading(true);
      const [ovRes, appRes, certRes] = await Promise.all([
        api.citizen.getOverview(),
        api.citizen.getApplications(),
        api.citizen.getCertificates()
      ]);

      if (ovRes.success) setOverviewData(ovRes.data);
      if (appRes.success) setApplications(appRes.applications || []);
      if (certRes.success) setCertificates(certRes.certificates || []);
    } catch (err: any) {
      console.error('Failed to load citizen data:', err);
      showToast(err.message || 'Error loading dashboard records', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCitizenData();
  }, []);

  const handleOpenApplyModal = (type: string) => {
    setActiveApplyModal(type);
    // Initialize defaults based on user profile
    const citizenAadhaar = overviewData?.citizen?.aadhaar || currentUser?.aadhaar || '';
    setApplyData({
      fullName: currentUser?.name || '',
      applicantPhone: currentUser?.phone || '',
      address: currentUser?.address || '',
      aadhaar: citizenAadhaar,
      idProofNumber: citizenAadhaar,
      dob: '1998-05-15',
      gender: 'Male'
    });
  };

  const handleApplySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeApplyModal) return;

    try {
      setSubmitting(true);
      const res = await api.citizen.applyCertificate(activeApplyModal, applyData);
      if (res.success) {
        showToast(res.message || 'Application submitted to Gram Panchayat!', 'success');
        setActiveApplyModal(null);
        setApplyData({});
        await loadCitizenData();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to submit application', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadPDF = (cert: any) => {
    const payload: CertificateData = {
      certificateNumber: cert.certificateNumber,
      dispatchNo: cert.dispatchNo,
      type: cert.type,
      title: cert.title,
      citizenName: cert.citizenName,
      panchayatName: cert.panchayatName || pInfo?.name || currentUser?.panchayatName || 'Borgaon Gram Panchayat',
      taluka: cert.taluka || pInfo?.taluka || 'Walwa',
      district: cert.district || pInfo?.district || 'Sangli',
      state: cert.state || pInfo?.state || 'Maharashtra',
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

    setPreviewCert(payload);
  };

  const pInfo = overviewData?.panchayat;
  const isApproved = overviewData?.citizen?.status === 'approved' || currentUser?.status === 'approved';

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-6 sm:p-8 rounded-[2rem] shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-blue-300 text-xs font-bold uppercase tracking-wider mb-1">
            <Landmark className="w-4 h-4 text-orange-400" />
            Gram Panchayat: {pInfo?.name || currentUser?.panchayatName || 'Borgaon Gram Panchayat'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            {t('welcome')}, {overviewData?.citizen?.name || currentUser?.name || 'Rahul Gaikwad'}
          </h2>
          <p className="text-xs sm:text-sm text-blue-200/90 mt-1">
            {t('residentOf')} {overviewData?.citizen?.address || currentUser?.address || 'Ward No. 2'} &bull; {pInfo?.district || 'Sangli'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={loadCitizenData}
            disabled={loading}
            className="p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-all flex items-center gap-2 text-sm font-bold"
            title={t('refresh')}
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            {t('refresh')}
          </button>
          <span className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
            isApproved ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
          }`}>
            {isApproved ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Clock className="w-4 h-4 text-amber-400" />}
            {isApproved ? t('approvedCitizen') : t('pendingPanchayatApproval')}
          </span>
        </div>
      </div>

      {/* Available Certificates Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <div>
            <h3 className="text-xl font-black text-slate-900">{t('gpCertServices')}</h3>
            <p className="text-xs text-slate-500">{t('gpCertServicesDesc')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Citizenship Certificate */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:border-blue-400 hover:shadow-md transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">{t('certCitizenshipTitle')}</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t('certCitizenshipDesc')}</p>
            </div>
            <button
              onClick={() => handleOpenApplyModal('citizenship')}
              className="mt-5 w-full py-2.5 px-4 bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              {t('applyNow')}
            </button>
          </div>

          {/* 2. House Ownership Certificate */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:border-orange-400 hover:shadow-md transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Home className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">{t('certHouseTitle')}</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t('certHouseDesc')}</p>
            </div>
            <button
              onClick={() => handleOpenApplyModal('house_ownership')}
              className="mt-5 w-full py-2.5 px-4 bg-orange-50 hover:bg-orange-600 text-orange-700 hover:text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              {t('applyNow')}
            </button>
          </div>

          {/* 3. Birth Certificate */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:border-emerald-400 hover:shadow-md transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Baby className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">{t('certBirthTitle')}</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t('certBirthDesc')}</p>
            </div>
            <button
              onClick={() => handleOpenApplyModal('birth')}
              className="mt-5 w-full py-2.5 px-4 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              {t('applyNow')}
            </button>
          </div>

          {/* 4. Death Certificate */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:border-slate-400 hover:shadow-md transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">{t('certDeathTitle')}</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t('certDeathDesc')}</p>
            </div>
            <button
              onClick={() => handleOpenApplyModal('death')}
              className="mt-5 w-full py-2.5 px-4 bg-slate-100 hover:bg-slate-700 text-slate-700 hover:text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              {t('applyNow')}
            </button>
          </div>

          {/* 5. Marriage Registration Certificate (Form-E) */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:border-pink-400 hover:shadow-md transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-pink-100 text-pink-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Heart className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">{t('certMarriageTitle')}</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t('certMarriageDesc')}</p>
            </div>
            <button
              onClick={() => handleOpenApplyModal('marriage')}
              className="mt-5 w-full py-2.5 px-4 bg-pink-50 hover:bg-pink-600 text-pink-700 hover:text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              {t('applyNow')}
            </button>
          </div>

          {/* 6. Business Certificate */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:border-amber-400 hover:shadow-md transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Briefcase className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">{t('certBusinessTitle')}</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t('certBusinessDesc')}</p>
            </div>
            <button
              onClick={() => handleOpenApplyModal('business')}
              className="mt-5 w-full py-2.5 px-4 bg-amber-50 hover:bg-amber-600 text-amber-800 hover:text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              {t('applyNow')}
            </button>
          </div>

          {/* 7. Population Certificate */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm hover:border-purple-400 hover:shadow-md transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="font-bold text-slate-900 text-base">{t('certPopulationTitle')}</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">{t('certPopulationDesc')}</p>
            </div>
            <button
              onClick={() => handleOpenApplyModal('population')}
              className="mt-5 w-full py-2.5 px-4 bg-purple-50 hover:bg-purple-600 text-purple-700 hover:text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              {t('applyNow')}
            </button>
          </div>
        </div>
      </div>

      {/* Grid: My Applications Tracker & My Issued Certificates (Collapsed by default) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Live Application Tracker */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
          <button
            type="button"
            onClick={() => setIsAppTrackerOpen(prev => !prev)}
            className="w-full flex justify-between items-center gap-3 text-left"
            aria-expanded={isAppTrackerOpen}
          >
            <div>
              <h3 className="font-bold text-lg text-slate-900">{t('appStatusTracker')}</h3>
              <p className="text-xs text-slate-500">{t('appStatusTrackerDesc')}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-mono font-bold bg-slate-100 px-2.5 py-1 rounded-lg text-slate-700">
                {applications.length} {t('submittedCount')}
              </span>
              <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform ${isAppTrackerOpen ? 'rotate-180' : ''}`} />
            </div>
          </button>

          {isAppTrackerOpen && (
          <div className="space-y-3 overflow-y-auto max-h-[360px] pr-1 flex-1 mt-4 pt-4 border-t border-slate-100">
            {applications.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">
                <FileText className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>{t('noApplicationsYet')}</p>
                <p className="text-xs mt-1">{t('chooseCertAbove')}</p>
              </div>
            ) : (
              applications.map(app => (
                <div key={app.id} className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-slate-50 transition-colors">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-200/60 px-2 py-0.5 rounded">
                        {app.id}
                      </span>
                      <h4 className="font-bold text-slate-900 text-sm mt-1 capitalize">
                        {app.type.replace('_', ' ')}
                      </h4>
                    </div>

                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                      app.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                      app.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {app.status === 'approved' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                      {app.status === 'pending' && <Clock className="w-3 h-3 text-amber-600 animate-pulse" />}
                      {app.status === 'rejected' && <XCircle className="w-3 h-3 text-rose-600" />}
                      {app.status === 'approved' ? t('approvedAndAllocated') :
                       app.status === 'pending' ? t('pendingReviewStatus') : t('rejectedStatus')}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-2">
                    {t('date')}: {new Date(app.appliedAt).toLocaleDateString()}
                  </p>

                  {app.remarks && (
                    <p className="text-xs text-slate-600 bg-white p-2 rounded-xl border border-slate-100 mt-2 font-medium">
                      {t('panchayatNoteLabel')} {app.remarks}
                    </p>
                  )}

                  {/* Documents Dropdown for Approved / Issued Applications */}
                  {app.status === 'approved' && (
                    <div className="mt-2.5 pt-2 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => setExpandedDocsAppId(expandedDocsAppId === app.id ? null : app.id)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white hover:bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold transition-all"
                      >
                        <span className="flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-emerald-600" />
                          {expandedDocsAppId === app.id ? t('hideDocumentsList') : t('viewDocumentsList')}
                        </span>
                        <ChevronDown className={`w-4 h-4 transition-transform ${expandedDocsAppId === app.id ? 'rotate-180' : ''}`} />
                      </button>

                      {expandedDocsAppId === app.id && (
                        <div className="mt-2 space-y-1.5 bg-white p-2.5 rounded-xl border border-slate-200">
                          {(() => {
                            const linkedCert = certificates.find(
                              c => c.id === app.issuedCertificateId || c.applicationId === app.id
                            );
                            return linkedCert ? (
                              <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-emerald-50 border border-emerald-100">
                                <div className="min-w-0">
                                  <p className="text-[10px] font-bold uppercase text-emerald-700">{t('officialIssuedCert')}</p>
                                  <p className="text-xs font-bold text-slate-900 truncate">{linkedCert.certificateNumber} — {linkedCert.title}</p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleDownloadPDF(linkedCert)}
                                  className="shrink-0 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1"
                                >
                                  <Download className="w-3 h-3" />
                                  PDF
                                </button>
                              </div>
                            ) : null;
                          })()}

                          {Array.isArray(app.documents) && app.documents.length > 0 && (
                            <div className="space-y-1 pt-1">
                              <p className="text-[10px] font-bold uppercase text-slate-500">{t('supportingDocs')}</p>
                              {app.documents.map((doc: any, idx: number) => (
                                <div key={idx} className="text-xs text-slate-700 flex items-center gap-1.5 px-2 py-1 bg-slate-50 rounded-md">
                                  <FileText className="w-3 h-3 text-slate-400" />
                                  <span className="truncate">{doc.name}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
          )}
        </div>

        {/* Issued Certificates (Download Center - Collapsed by default) */}
        <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col">
          <button
            type="button"
            onClick={() => setIsIssuedCertsOpen(prev => !prev)}
            className="w-full flex justify-between items-center gap-3 text-left"
            aria-expanded={isIssuedCertsOpen}
          >
            <div>
              <h3 className="font-bold text-lg text-slate-900">{t('myIssuedCerts')}</h3>
              <p className="text-xs text-slate-500">{t('myIssuedCertsDesc')}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-mono font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-lg">
                {certificates.length} {t('approved')}
              </span>
              <ChevronDown className={`w-5 h-5 text-slate-500 transition-transform ${isIssuedCertsOpen ? 'rotate-180' : ''}`} />
            </div>
          </button>

          {isIssuedCertsOpen && (
          <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
            <div className="flex justify-end">
              <select
                value={certTypeFilter}
                onChange={(e) => setCertTypeFilter(e.target.value)}
                aria-label={t('allDocumentsFilter')}
                className="p-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white"
              >
                <option value="all">{t('allDocumentsFilter')} ({certificates.length})</option>
                <option value="citizenship">{t('certCitizenshipTitle')}</option>
                <option value="house_ownership">{t('certHouseTitle')}</option>
                <option value="birth">{t('certBirthTitle')}</option>
                <option value="death">{t('certDeathTitle')}</option>
                <option value="marriage">{t('certMarriageTitle')}</option>
                <option value="business">{t('certBusinessTitle')}</option>
                <option value="population">{t('certPopulationTitle')}</option>
              </select>
            </div>

          <div className="space-y-3 overflow-y-auto max-h-[360px] pr-1 flex-1">
            {certificates.filter(c => certTypeFilter === 'all' || c.type === certTypeFilter).length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-sm">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>{t('noCertsYet')}</p>
                <p className="text-xs mt-1">{t('noCertsDesc')}</p>
              </div>
            ) : (
              certificates
                .filter(c => certTypeFilter === 'all' || c.type === certTypeFilter)
                .map(cert => (
                <div key={cert.id} className="p-4 rounded-2xl border-2 border-emerald-100 bg-emerald-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-emerald-800 bg-emerald-200/60 px-2 py-0.5 rounded">
                        {cert.certificateNumber}
                      </span>
                      <span className="text-[10px] text-slate-500 font-semibold">{cert.issueDate}</span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm mt-1">{cert.title}</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {t('issuedBy')} {cert.signatoryName} ({cert.signatoryDesignation})
                    </p>
                  </div>

                  <button
                    onClick={() => handleDownloadPDF(cert)}
                    className="shrink-0 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {t('downloadPdf')}
                  </button>
                </div>
              ))
            )}
          </div>
          </div>
          )}
        </div>
      </div>

      {/* Quick Village Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          onClick={() => setIsComplaintModalOpen(true)}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-red-400 hover:shadow-sm transition-all flex items-center gap-3 text-left"
        >
          <div className="p-3 bg-red-100 text-red-600 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h5 className="font-bold text-slate-900 text-sm">{t('registerComplaint')}</h5>
            <p className="text-xs text-slate-500">{t('registerComplaintDesc')}</p>
          </div>
        </button>

        <button
          onClick={() => setIsEmergencyModalOpen(true)}
          className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-orange-400 hover:shadow-sm transition-all flex items-center gap-3 text-left"
        >
          <div className="p-3 bg-orange-100 text-orange-600 rounded-xl">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h5 className="font-bold text-slate-900 text-sm">{t('emergencyAlert')}</h5>
            <p className="text-xs text-slate-500">{t('emergencyAlertDesc')}</p>
          </div>
        </button>
      </div>

      {/* ================= MODAL: APPLY FOR CERTIFICATE ================= */}
      {activeApplyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] p-6 sm:p-8 max-w-lg w-full shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-3">
              <div>
                <span className="text-[10px] font-bold uppercase bg-blue-100 text-blue-800 px-2.5 py-1 rounded-md">
                  Gram Panchayat Service
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1 capitalize">
                  Apply for {activeApplyModal.replace('_', ' ')} Certificate
                </h3>
              </div>
              <button
                onClick={() => setActiveApplyModal(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="space-y-3.5 my-4">
              {/* Form fields based on certificate type */}
              {activeApplyModal === 'citizenship' && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Full Name of Applicant *</label>
                    <input
                      type="text"
                      required
                      value={applyData.fullName || ''}
                      onChange={e => setApplyData({ ...applyData, fullName: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Father's / Spouse Name *</label>
                      <input
                        type="text"
                        required
                        value={applyData.fatherOrSpouseName || ''}
                        onChange={e => setApplyData({ ...applyData, fatherOrSpouseName: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Date of Birth *</label>
                      <input
                        type="date"
                        required
                        value={applyData.dob || ''}
                        onChange={e => setApplyData({ ...applyData, dob: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Place of Birth</label>
                      <input
                        type="text"
                        placeholder="Village, District"
                        value={applyData.placeOfBirth || ''}
                        onChange={e => setApplyData({ ...applyData, placeOfBirth: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Years of Residence</label>
                      <input
                        type="number"
                        placeholder="e.g. 25"
                        value={applyData.residenceYears || ''}
                        onChange={e => setApplyData({ ...applyData, residenceYears: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Aadhaar Card Number *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 4532 8901 7654"
                        value={applyData.idProofNumber || applyData.aadhaar || ''}
                        onChange={e => setApplyData({ ...applyData, idProofNumber: e.target.value, aadhaar: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Purpose of Certificate</label>
                      <input
                        type="text"
                        placeholder="e.g. Employment / Higher Education / Passport"
                        value={applyData.purpose || ''}
                        onChange={e => setApplyData({ ...applyData, purpose: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                </>
              )}

              {activeApplyModal === 'house_ownership' && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Property Owner Full Name *</label>
                    <input
                      type="text"
                      required
                      value={applyData.ownerName || applyData.fullName || ''}
                      onChange={e => setApplyData({ ...applyData, ownerName: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">House / Property No. *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Plot No. 42-B"
                        value={applyData.houseNo || ''}
                        onChange={e => setApplyData({ ...applyData, houseNo: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Survey / Gat No.</label>
                      <input
                        type="text"
                        placeholder="e.g. Gat 112/3"
                        value={applyData.surveyGatNo || ''}
                        onChange={e => setApplyData({ ...applyData, surveyGatNo: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Property Type</label>
                      <input
                        type="text"
                        placeholder="Residential RCC / Sheet House"
                        value={applyData.propertyType || ''}
                        onChange={e => setApplyData({ ...applyData, propertyType: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Built-up Area</label>
                      <input
                        type="text"
                        placeholder="e.g. 1,250 sq.ft"
                        value={applyData.areaSqFt || ''}
                        onChange={e => setApplyData({ ...applyData, areaSqFt: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Ward / Area</label>
                    <input
                      type="text"
                      placeholder="e.g. Ward No. 2, Shivaji Chowk"
                      value={applyData.wardNo || ''}
                      onChange={e => setApplyData({ ...applyData, wardNo: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </>
              )}

              {activeApplyModal === 'birth' && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Child's Full Name *</label>
                    <input
                      type="text"
                      required
                      value={applyData.childName || ''}
                      onChange={e => setApplyData({ ...applyData, childName: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Gender *</label>
                      <select
                        value={applyData.gender || 'Male'}
                        onChange={e => setApplyData({ ...applyData, gender: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Date of Birth *</label>
                      <input
                        type="date"
                        required
                        value={applyData.dob || ''}
                        onChange={e => setApplyData({ ...applyData, dob: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Father's Name *</label>
                      <input
                        type="text"
                        required
                        value={applyData.fatherName || ''}
                        onChange={e => setApplyData({ ...applyData, fatherName: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Mother's Name *</label>
                      <input
                        type="text"
                        required
                        value={applyData.motherName || ''}
                        onChange={e => setApplyData({ ...applyData, motherName: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Place of Birth (Hospital / PHC / Home)</label>
                    <input
                      type="text"
                      placeholder="Primary Health Centre, Village / Hospital Name"
                      value={applyData.placeOfBirth || ''}
                      onChange={e => setApplyData({ ...applyData, placeOfBirth: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </>
              )}

              {activeApplyModal === 'death' && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Deceased Person's Full Name *</label>
                    <input
                      type="text"
                      required
                      value={applyData.deceasedName || ''}
                      onChange={e => setApplyData({ ...applyData, deceasedName: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Date of Death *</label>
                      <input
                        type="date"
                        required
                        value={applyData.dateOfDeath || ''}
                        onChange={e => setApplyData({ ...applyData, dateOfDeath: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Age at Death</label>
                      <input
                        type="number"
                        placeholder="Age in years"
                        value={applyData.age || ''}
                        onChange={e => setApplyData({ ...applyData, age: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Father's / Spouse's Name</label>
                      <input
                        type="text"
                        value={applyData.fatherOrSpouseName || ''}
                        onChange={e => setApplyData({ ...applyData, fatherOrSpouseName: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Cause of Death</label>
                      <input
                        type="text"
                        placeholder="Natural / Illness / Age"
                        value={applyData.causeOfDeath || ''}
                        onChange={e => setApplyData({ ...applyData, causeOfDeath: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Informant Relationship</label>
                    <input
                      type="text"
                      placeholder="e.g. Son / Daughter / Spouse"
                      value={applyData.informantRelation || ''}
                      onChange={e => setApplyData({ ...applyData, informantRelation: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </>
              )}

              {activeApplyModal === 'marriage' && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Husband Full Name *</label>
                      <input
                        type="text"
                        required
                        value={applyData.husbandName || ''}
                        onChange={e => setApplyData({ ...applyData, husbandName: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Husband Aadhaar *</label>
                      <input
                        type="text"
                        required
                        value={applyData.husbandAadhaar || ''}
                        onChange={e => setApplyData({ ...applyData, husbandAadhaar: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Wife Full Name *</label>
                      <input
                        type="text"
                        required
                        value={applyData.wifeName || ''}
                        onChange={e => setApplyData({ ...applyData, wifeName: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Wife Aadhaar *</label>
                      <input
                        type="text"
                        required
                        value={applyData.wifeAadhaar || ''}
                        onChange={e => setApplyData({ ...applyData, wifeAadhaar: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Marriage Date *</label>
                      <input
                        type="date"
                        required
                        value={applyData.marriageDate || ''}
                        onChange={e => setApplyData({ ...applyData, marriageDate: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Place of Marriage</label>
                      <input
                        type="text"
                        placeholder="Home / Marriage Hall"
                        value={applyData.marriagePlace || ''}
                        onChange={e => setApplyData({ ...applyData, marriagePlace: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                </>
              )}

              {activeApplyModal === 'business' && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Proprietor / Owner Name *</label>
                    <input
                      type="text"
                      required
                      value={applyData.ownerName || applyData.fullName || ''}
                      onChange={e => setApplyData({ ...applyData, ownerName: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Business / Firm Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. केदार डेअरी फार्म"
                        value={applyData.businessName || ''}
                        onChange={e => setApplyData({ ...applyData, businessName: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Business Type *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. दुग्ध / किराणा / शेती"
                        value={applyData.businessType || ''}
                        onChange={e => setApplyData({ ...applyData, businessType: e.target.value })}
                        className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                      />
                    </div>
                  </div>
                </>
              )}

              {activeApplyModal === 'population' && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Applicant Full Name *</label>
                    <input
                      type="text"
                      required
                      value={applyData.applicantName || applyData.fullName || ''}
                      onChange={e => setApplyData({ ...applyData, applicantName: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Purpose / Reference</label>
                    <input
                      type="text"
                      placeholder="e.g. Official Tender / Bank / Govt Scheme"
                      value={applyData.purpose || ''}
                      onChange={e => setApplyData({ ...applyData, purpose: e.target.value })}
                      className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                    />
                  </div>
                </>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveApplyModal(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-600 text-xs"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/30 flex items-center gap-1.5"
                >
                  {submitting ? t('submittingApp') : t('sendAppToPanchayat')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Certificate Preview & Print/PDF Modal */}
      <OfficialCertificateModal cert={previewCert} onClose={() => setPreviewCert(null)} />

      {/* Complaint and Emergency modals */}
      <FileComplaintModal isOpen={isComplaintModalOpen} onClose={() => setIsComplaintModalOpen(false)} />
      <EmergencyAlertModal isOpen={isEmergencyModalOpen} onClose={() => setIsEmergencyModalOpen(false)} />
    </div>
  );
}
