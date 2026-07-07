import { useTranslation } from 'react-i18next';
import { Download, FileText } from 'lucide-react';
import { formatDate } from '../utils/date';
import { generatePaymentReceipt } from '../utils/pdf';

const paymentData = [
  { id: 1, date: new Date(2026, 5, 10), amount: 500, status: 'Paid' },
  { id: 2, date: new Date(2026, 4, 15), amount: 1200, status: 'Paid' },
  { id: 3, date: new Date(2026, 3, 20), amount: 300, status: 'Paid' },
];

export default function PaymentHistoryPage() {
  const { t, i18n } = useTranslation();
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">{t('paymentHistory')}</h2>
      
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left min-w-[600px]">
          <thead className="bg-slate-50 text-slate-500 text-sm">
            <tr>
              <th className="p-4">{t('date')}</th>
              <th className="p-4">{t('amount')}</th>
              <th className="p-4">{t('status')}</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {paymentData.map((payment) => (
              <tr key={payment.id} className="border-t border-slate-100">
                <td className="p-4 font-medium">{formatDate(payment.date, i18n.language)}</td>
                <td className="p-4">₹{payment.amount}</td>
                <td className="p-4 text-green-600 font-bold">{payment.status}</td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => generatePaymentReceipt(payment)}
                    className="flex items-center gap-2 text-indigo-900 font-bold hover:text-indigo-700 ml-auto"
                  >
                    <Download className="w-4 h-4" />
                    {t('downloadReceipt')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
