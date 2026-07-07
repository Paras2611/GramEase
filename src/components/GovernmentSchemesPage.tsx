import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, ScrollText } from 'lucide-react';
import SchemeApplicationModal from './SchemeApplicationModal';

const schemesData = [
  { id: 1, title: 'Agriculture Subsidy', category: 'Agriculture', description: 'Subsidy for seeds and fertilizers.' },
  { id: 2, title: 'Scholarship Scheme', category: 'Education', description: 'Financial aid for students.' },
  { id: 3, title: 'Healthcare Access', category: 'Health', description: 'Free medical check-ups and meds.' },
];

export default function GovernmentSchemesPage() {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  const [selectedScheme, setSelectedScheme] = useState<string | null>(null);

  const filteredSchemes = schemesData.filter(scheme => 
    (selectedCategory === 'All' || scheme.category === selectedCategory) &&
    scheme.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
      <h2 className="text-2xl font-bold mb-8">{t('governmentSchemes')}</h2>
      
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <div className="relative flex-1">
            <Search className="absolute left-3 top-3.5 text-slate-400" />
            <input 
              type="text" 
              placeholder={t('searchSchemes')} 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 pl-10 rounded-xl border border-slate-200" 
            />
        </div>
        <select 
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="p-3 rounded-xl border border-slate-200 w-full sm:w-auto"
        >
          <option value="All">{t('allCategories')}</option>
          <option value="Agriculture">{t('agriculture')}</option>
          <option value="Education">{t('education')}</option>
          <option value="Health">{t('health')}</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSchemes.map(scheme => (
          <div key={scheme.id} className="border border-slate-200 p-6 rounded-2xl space-y-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-indigo-100 text-indigo-600 p-3 rounded-2xl w-fit">
              <ScrollText className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold">{scheme.title}</h3>
            <p className="text-slate-600 text-sm">{scheme.description}</p>
            <div className="flex gap-2 pt-4">
              <button className="flex-1 bg-slate-100 text-slate-800 p-2 rounded-xl text-sm font-bold">{t('checkEligibility')}</button>
              <button 
                onClick={() => setSelectedScheme(scheme.title)}
                className="flex-1 bg-indigo-900 text-white p-2 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {t('applyNow')}
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <SchemeApplicationModal 
        isOpen={selectedScheme !== null} 
        onClose={() => setSelectedScheme(null)} 
        schemeTitle={selectedScheme || ''} 
      />
    </div>
  );
}
