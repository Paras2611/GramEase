import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, X, FileText, ChevronDown, ChevronUp, Download } from 'lucide-react';
import { useToast } from './ToastContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

interface CertificateRequest {
  id: string;
  type: string;
  applicantName: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  applicantDetails: {
    email: string;
    phone: string;
    address: string;
  };
  documents: { name: string; url: string }[];
}

const initialRequests: CertificateRequest[] = [
  { 
    id: 'REQ-001', 
    type: 'birthCertificate', 
    applicantName: 'Rahul Gaikwad', 
    date: '2023-10-24', 
    status: 'pending',
    applicantDetails: { email: 'rahul.g@example.com', phone: '+91 98765 43210', address: '12 Shivaji Nagar, Pune' },
    documents: [{ name: 'Hospital Proof.pdf', url: '#' }, { name: 'ID_Card.jpg', url: '#' }]
  },
  { 
    id: 'REQ-002', 
    type: 'deathCertificate', 
    applicantName: 'Amit Sharma', 
    date: '2023-10-23', 
    status: 'pending',
    applicantDetails: { email: 'amit.s@example.com', phone: '+91 87654 32109', address: '45 MG Road, Mumbai' },
    documents: [{ name: 'Medical_Report.pdf', url: '#' }]
  },
  { 
    id: 'REQ-003', 
    type: 'incomeCertificate', 
    applicantName: 'Priya Patel', 
    date: '2023-10-22', 
    status: 'pending',
    applicantDetails: { email: 'priya.p@example.com', phone: '+91 76543 21098', address: 'Flat 302, Green Park, Ahmedabad' },
    documents: [{ name: 'Salary_Slips.pdf', url: '#' }, { name: 'Aadhar_Card.pdf', url: '#' }]
  },
  { 
    id: 'REQ-004', 
    type: 'casteCertificate', 
    applicantName: 'Suresh Kumar', 
    date: '2023-10-21', 
    status: 'pending',
    applicantDetails: { email: 'suresh.k@example.com', phone: '+91 65432 10987', address: 'Lane 5, Banjara Hills, Hyderabad' },
    documents: [{ name: 'Old_Caste_Proof.pdf', url: '#' }, { name: 'Affidavit.pdf', url: '#' }]
  },
];

const certificateTrends = [
  { month: 'Jan', birth: 45, death: 12, income: 78, caste: 34 },
  { month: 'Feb', birth: 52, death: 15, income: 85, caste: 42 },
  { month: 'Mar', birth: 48, death: 10, income: 90, caste: 38 },
  { month: 'Apr', birth: 61, death: 18, income: 105, caste: 45 },
  { month: 'May', birth: 55, death: 14, income: 95, caste: 50 },
  { month: 'Jun', birth: 67, death: 11, income: 110, caste: 55 },
];

const taxCollection = [
  { month: 'Jan', collected: 450000, target: 500000 },
  { month: 'Feb', collected: 520000, target: 500000 },
  { month: 'Mar', collected: 680000, target: 500000 },
  { month: 'Apr', collected: 410000, target: 500000 },
  { month: 'May', collected: 490000, target: 500000 },
  { month: 'Jun', collected: 550000, target: 500000 },
];

export default function AdminDashboard() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [requests, setRequests] = useState<CertificateRequest[]>(initialRequests);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const handleApprove = (id: string) => {
    setRequests(requests.map(req => req.id === id ? { ...req, status: 'approved' } : req));
    showToast(`Request ${id} approved successfully`, 'success');
  };

  const handleReject = (id: string) => {
    setRequests(requests.map(req => req.id === id ? { ...req, status: 'rejected' } : req));
    showToast(`Request ${id} rejected`, 'error');
  };

  const pendingRequests = requests.filter(req => req.status === 'pending');
  const processedRequests = requests.filter(req => req.status !== 'pending');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold">{t('adminDashboardTitle')}</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="font-bold mb-6 text-lg text-slate-800">{t('certificateRequestsTrend')}</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={certificateTrends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Legend iconType="circle" />
                <Bar dataKey="income" name={t('incomeCertificate')} stackId="a" fill="#3b82f6" radius={[0, 0, 4, 4]} />
                <Bar dataKey="birth" name={t('birthCertificate')} stackId="a" fill="#10b981" />
                <Bar dataKey="caste" name={t('casteCertificate')} stackId="a" fill="#f59e0b" />
                <Bar dataKey="death" name={t('deathCertificate')} stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="font-bold mb-6 text-lg text-slate-800">{t('taxCollectionPerformance')}</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={taxCollection}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} tickFormatter={(value) => `₹${value / 1000}k`} />
                <Tooltip 
                  cursor={{stroke: '#cbd5e1', strokeWidth: 2, strokeDasharray: '4 4'}}
                  contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                  formatter={(value: number, name: string) => [`₹${value.toLocaleString()}`, name]}
                />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="collected" name={t('collected')} stroke="#6366f1" strokeWidth={3} dot={{r: 4, strokeWidth: 2}} activeDot={{r: 6, strokeWidth: 0}} />
                <Line type="monotone" dataKey="target" name={t('target')} stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
        <h3 className="font-bold mb-4 text-lg text-slate-800">{t('pendingRequests')}</h3>
        {pendingRequests.length === 0 ? (
          <p className="text-slate-500">{t('noPendingRequests')}</p>
        ) : (
          <div className="space-y-4">
            {pendingRequests.map(req => (
              <div key={req.id} className="flex flex-col border border-slate-100 rounded-2xl bg-slate-50 overflow-hidden">
                <button 
                  onClick={() => toggleExpand(req.id)}
                  className="flex flex-col md:flex-row items-center justify-between p-4 w-full text-left gap-4 hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative bg-indigo-100 text-indigo-600 p-3 rounded-xl shrink-0">
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full animate-ping opacity-75"></div>
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white"></div>
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-800">{t(req.type)}</p>
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold uppercase rounded-full">{t('newBadge')}</span>
                      </div>
                      <p className="text-sm text-slate-500">{req.applicantName} • {req.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 w-full md:w-auto justify-end text-slate-400">
                    {expandedId === req.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </button>
                
                {expandedId === req.id && (
                  <div className="p-4 border-t border-slate-200 bg-white animate-in slide-in-from-top-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                      <div>
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">{t('applicantDetails')}</h4>
                        <div className="space-y-1 text-sm text-slate-700">
                          <p><span className="font-semibold">{t('emailLabel')}</span> {req.applicantDetails.email}</p>
                          <p><span className="font-semibold">{t('phoneLabel')}</span> {req.applicantDetails.phone}</p>
                          <p><span className="font-semibold">{t('addressLabel')}</span> {req.applicantDetails.address}</p>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">{t('attachedDocuments')}</h4>
                        <div className="space-y-2">
                          {req.documents.map((doc, idx) => (
                            <a key={idx} href={doc.url} onClick={(e) => e.preventDefault()} className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-2 rounded-lg transition-colors">
                              <Download className="w-4 h-4 shrink-0" />
                              <span className="truncate">{doc.name}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 justify-end pt-4 border-t border-slate-100">
                      <button 
                        onClick={() => handleReject(req.id)}
                        className="flex items-center gap-2 bg-red-50 text-red-700 border border-red-200 px-5 py-2.5 rounded-xl font-bold hover:bg-red-100 transition-colors"
                      >
                        <X className="w-4 h-4" /> {t('rejectBtn')}
                      </button>
                      <button 
                        onClick={() => handleApprove(req.id)}
                        className="flex items-center gap-2 bg-green-500 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-green-600 transition-colors shadow-sm"
                      >
                        <Check className="w-4 h-4" /> {t('approveBtn')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 mt-6">
        <h3 className="font-bold mb-4 text-lg text-slate-800">{t('processedRequests')}</h3>
        {processedRequests.length === 0 ? (
          <p className="text-slate-500">{t('noProcessedRequests')}</p>
        ) : (
          <div className="space-y-4">
            {processedRequests.map(req => (
              <div key={req.id} className="flex flex-col border border-slate-100 rounded-2xl bg-slate-50 overflow-hidden">
                <button 
                  onClick={() => toggleExpand(req.id)}
                  className="flex flex-col md:flex-row items-center justify-between p-4 w-full text-left gap-4 hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="bg-slate-200 text-slate-600 p-3 rounded-xl relative shrink-0">
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-slate-400 rounded-full border-2 border-white"></div>
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-slate-800">{t(req.type)}</p>
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold uppercase rounded-full">{t('processedBadge')}</span>
                      </div>
                      <p className="text-sm text-slate-500">{req.applicantName} • {req.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 w-full md:w-auto justify-end">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${req.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {t(req.status)}
                    </span>
                    <div className="text-slate-400">
                      {expandedId === req.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </div>
                  </div>
                </button>
                
                {expandedId === req.id && (
                  <div className="p-4 border-t border-slate-200 bg-white animate-in slide-in-from-top-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">{t('applicantDetails')}</h4>
                        <div className="space-y-1 text-sm text-slate-700">
                          <p><span className="font-semibold">{t('emailLabel')}</span> {req.applicantDetails.email}</p>
                          <p><span className="font-semibold">{t('phoneLabel')}</span> {req.applicantDetails.phone}</p>
                          <p><span className="font-semibold">{t('addressLabel')}</span> {req.applicantDetails.address}</p>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">{t('attachedDocuments')}</h4>
                        <div className="space-y-2">
                          {req.documents.map((doc, idx) => (
                            <a key={idx} href={doc.url} onClick={(e) => e.preventDefault()} className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-2 rounded-lg transition-colors">
                              <Download className="w-4 h-4 shrink-0" />
                              <span className="truncate">{doc.name}</span>
                            </a>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
