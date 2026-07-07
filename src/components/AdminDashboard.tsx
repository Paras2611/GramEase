import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, X, FileText } from 'lucide-react';
import { useToast } from './ToastContext';

interface CertificateRequest {
  id: string;
  type: string;
  applicantName: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
}

const initialRequests: CertificateRequest[] = [
  { id: 'REQ-001', type: 'Birth Certificate', applicantName: 'Rahul Gaikwad', date: '2023-10-24', status: 'pending' },
  { id: 'REQ-002', type: 'Death Certificate', applicantName: 'Amit Sharma', date: '2023-10-23', status: 'pending' },
  { id: 'REQ-003', type: 'Income Certificate', applicantName: 'Priya Patel', date: '2023-10-22', status: 'pending' },
  { id: 'REQ-004', type: 'Caste Certificate', applicantName: 'Suresh Kumar', date: '2023-10-21', status: 'pending' },
];

export default function AdminDashboard() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [requests, setRequests] = useState<CertificateRequest[]>(initialRequests);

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
        <h2 className="text-2xl font-bold">Admin Dashboard - Certificate Approvals</h2>
      </div>
      
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
        <h3 className="font-bold mb-4 text-lg text-slate-800">Pending Requests</h3>
        {pendingRequests.length === 0 ? (
          <p className="text-slate-500">No pending requests.</p>
        ) : (
          <div className="space-y-4">
            {pendingRequests.map(req => (
              <div key={req.id} className="flex flex-col md:flex-row items-center justify-between p-4 border border-slate-100 rounded-2xl bg-slate-50 gap-4">
                <div className="flex items-center gap-4 w-full md:w-auto">
                  <div className="bg-indigo-100 text-indigo-600 p-3 rounded-xl">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">{req.type}</p>
                    <p className="text-sm text-slate-500">{req.applicantName} • {req.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                  <button 
                    onClick={() => handleApprove(req.id)}
                    className="flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-xl font-bold hover:bg-green-200 transition-colors"
                  >
                    <Check className="w-4 h-4" /> Approve
                  </button>
                  <button 
                    onClick={() => handleReject(req.id)}
                    className="flex items-center gap-2 bg-red-100 text-red-700 px-4 py-2 rounded-xl font-bold hover:bg-red-200 transition-colors"
                  >
                    <X className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 mt-6">
        <h3 className="font-bold mb-4 text-lg text-slate-800">Processed Requests</h3>
        {processedRequests.length === 0 ? (
          <p className="text-slate-500">No processed requests.</p>
        ) : (
          <div className="space-y-4">
            {processedRequests.map(req => (
              <div key={req.id} className="flex flex-col md:flex-row items-center justify-between p-4 border border-slate-100 rounded-2xl bg-slate-50 gap-4">
                <div className="flex items-center gap-4">
                  <div className="bg-slate-200 text-slate-600 p-3 rounded-xl">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800">{req.type}</p>
                    <p className="text-sm text-slate-500">{req.applicantName} • {req.date}</p>
                  </div>
                </div>
                <div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${req.status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {req.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
