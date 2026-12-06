import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Printer, X, ShieldCheck } from 'lucide-react';
import OfficialCertificateRenderer from './OfficialCertificateRenderer';
import { CertificateData, printCertificateElement } from '../utils/certificatePdf';

interface Props {
  cert: CertificateData | null;
  onClose: () => void;
}

export default function OfficialCertificateModal({ cert, onClose }: Props) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);

  if (!cert) return null;

  const isLandscape = cert.type === 'house_ownership';

  const handlePrintOrPdf = () => {
    if (!containerRef.current) return;
    printCertificateElement(containerRef.current, cert, isLandscape);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center p-3 sm:p-6">
      <div className="bg-slate-100 rounded-3xl w-full max-w-6xl max-h-[94vh] flex flex-col shadow-2xl overflow-hidden border border-slate-300">
        {/* Modal Toolbar */}
        <div className="bg-white px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm sm:text-base">{cert.title}</h3>
              <p className="text-xs text-slate-500 font-mono">
                No: {cert.certificateNumber} &bull; Verification: {cert.verificationCode}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintOrPdf}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
            >
              <Printer className="w-4 h-4" />
              {t('printSavePdf')}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Document Preview (left-aligned on mobile so horizontal scroll never clips left edge) */}
        <div className="flex-1 overflow-auto p-3 sm:p-8 flex justify-start lg:justify-center">
          <div ref={containerRef} className="official-cert-paper shadow-xl bg-white h-fit shrink-0">
            <OfficialCertificateRenderer cert={cert} />
          </div>
        </div>
      </div>
    </div>
  );
}

