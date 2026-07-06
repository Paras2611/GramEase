import { useTranslation } from 'react-i18next';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const data = [
  { name: 'Jan', total: 4000, pending: 2400 },
  { name: 'Feb', total: 3000, pending: 1398 },
  { name: 'Mar', total: 2000, pending: 9800 },
  { name: 'Apr', total: 2780, pending: 3908 },
];

const taxData = [
  { name: 'Property', value: 400 },
  { name: 'Water', value: 300 },
  { name: 'Other', value: 300 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28'];

export default function ExecutiveDashboard() {
  const { t } = useTranslation();
  // Using a prop for demonstration, though App manages state. 
  // For now I'll just leave it as placeholder for real admin logic.

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-2xl font-bold">{t('adminDashboard')}</h2>
        <button className="bg-red-600 text-white px-4 py-2 rounded-xl font-bold w-full sm:w-auto">Trigger Emergency Alert</button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="font-bold mb-4">{t('totalApplications')} vs {t('pendingRequests')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="total" fill="#8884d8" />
                <Bar dataKey="pending" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
          <h3 className="font-bold mb-4">{t('monthlyTax')}</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={taxData} innerRadius={60} outerRadius={80} fill="#8884d8" paddingAngle={5} dataKey="value">
                  {taxData.map((_entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
