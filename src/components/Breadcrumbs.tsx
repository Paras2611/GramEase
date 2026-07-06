import { useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumbs() {
  const location = useLocation();
  const { t } = useTranslation();
  
  const pathnames = location.pathname.split('/').filter((x) => x);

  if (pathnames.length === 0) return null;

  return (
    <nav className="flex flex-nowrap items-center overflow-x-auto whitespace-nowrap text-sm font-bold text-slate-500 mb-6 bg-white p-4 rounded-xl border border-slate-200 hide-scrollbar">
      <Link to="/" className="flex items-center hover:text-indigo-900 transition-colors shrink-0">
        <Home className="w-4 h-4 mr-2" />
        {t('home')}
      </Link>
      {pathnames.map((value, index) => {
        const last = index === pathnames.length - 1;
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;

        return (
          <div key={to} className="flex items-center shrink-0">
            <ChevronRight className="w-4 h-4 mx-2" />
            {last ? (
              <span className="text-indigo-900">{t(value)}</span>
            ) : (
              <Link to={to} className="hover:text-indigo-900 transition-colors">{t(value)}</Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
