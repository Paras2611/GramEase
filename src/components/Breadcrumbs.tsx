import { useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Home } from 'lucide-react';

export default function Breadcrumbs() {
  const location = useLocation();
  const { t } = useTranslation();
  
  const pathnames = location.pathname.split('/').filter((x) => x);

  if (pathnames.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className="flex flex-nowrap items-center overflow-x-auto whitespace-nowrap text-sm font-bold text-slate-500 mb-6 bg-white p-4 rounded-xl border border-slate-200 hide-scrollbar">
      <ol className="flex items-center space-x-2">
        <li>
          <Link to="/" className="flex items-center hover:text-indigo-900 transition-colors shrink-0 focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-1">
            <Home className="w-4 h-4 mr-2" aria-hidden="true" />
            {t('home')}
          </Link>
        </li>
        {pathnames.map((value, index) => {
          const last = index === pathnames.length - 1;
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;
          
          return (
            <li key={to} className="flex items-center shrink-0">
              <ChevronRight className="w-4 h-4 mx-2 text-slate-400" aria-hidden="true" />
              {last ? (
                <span className="text-indigo-900" aria-current="page">{t(value)}</span>
              ) : (
                <Link to={to} className="hover:text-indigo-900 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded px-1">{t(value)}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
