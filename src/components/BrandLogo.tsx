import { useTranslation } from 'react-i18next';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  showDomainBadge?: boolean;
}

export default function BrandLogo({
  size = 'md',
  subtitle,
  showDomainBadge = false,
}: BrandLogoProps) {
  const { i18n } = useTranslation();
  const isMarathi = i18n.language === 'mr';

  const imgSize =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-12 h-12 sm:w-14 sm:h-14' : 'w-10 h-10 sm:w-11 sm:h-11';
  const titleSize =
    size === 'sm' ? 'text-lg sm:text-xl' : size === 'lg' ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl';

  return (
    <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
      <img
        src="/icons/gramease-logo.webp"
        alt="GramEase Logo"
        style={{ backgroundColor: '#ffffff' }}
        className={`${imgSize} logo-white-bg rounded-xl p-0.5 object-contain shrink-0`}
      />
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={`${titleSize} font-black tracking-tight leading-none text-[#0f2544]`}>
            {isMarathi ? 'ग्राम' : 'Gram'}
            <span className="text-orange-600">{isMarathi ? 'ईझ' : 'Ease'}</span>
          </span>
          {showDomainBadge && (
            <span className="text-[10px] font-mono font-bold bg-blue-50 text-blue-800 border border-blue-200 px-1.5 py-0.5 rounded">
              gramease.site
            </span>
          )}
        </div>
        <p className="text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-slate-500 leading-tight mt-0.5 truncate">
          {subtitle || (isMarathi ? 'स्मार्ट डिजिटल ग्रामपंचायत' : 'Smart Digital Gram Panchayat')}
        </p>
      </div>
    </div>
  );
}
