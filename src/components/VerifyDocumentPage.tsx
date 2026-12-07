import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  QrCode,
  Camera,
  Search,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ShieldCheck,
  Landmark,
  Calendar,
  User,
  FileCheck2,
  StopCircle,
  Upload,
} from 'lucide-react';
import { api } from '../utils/api';
import BrandLogo from './BrandLogo';

interface VerifiedCert {
  certificateNumber: string;
  verificationCode: string;
  title: string;
  type: string;
  citizenName: string;
  panchayatName: string;
  taluka?: string;
  district: string;
  state: string;
  issueDate: string;
  validUntil?: string;
  signatoryName: string;
  signatoryDesignation: string;
  status: string;
}

export default function VerifyDocumentPage() {
  const [searchParams] = useSearchParams();
  const [queryInput, setQueryInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifiedCert | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Camera QR Scanner state
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const runVerification = async (params: { cert?: string; code?: string; q?: string }) => {
    setLoading(true);
    setErrorMsg(null);
    setResult(null);
    try {
      const res = await api.auth.verifyCertificate(params);
      if (res.success && res.certificate) {
        setResult(res.certificate);
      } else {
        setErrorMsg(res.message || 'Certificate could not be verified.');
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'No matching official certificate found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const cert = searchParams.get('cert') || '';
    const code = searchParams.get('code') || '';
    const q = searchParams.get('q') || '';
    if (cert || code || q) {
      setQueryInput(cert || q || code);
      runVerification({ cert: cert || undefined, code: code || undefined, q: q || undefined });
    }
    return () => {
      stopScanner();
    };
  }, [searchParams]);

  const stopScanner = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setScanning(false);
  };

  const handleDecodedQrValue = (rawValue: string) => {
    stopScanner();
    setQueryInput(rawValue);
    runVerification({ q: rawValue });
  };

  const startCameraScanner = async () => {
    setScanError(null);
    const Detector = (window as any).BarcodeDetector;
    if (!Detector) {
      setScanError(
        'Live camera QR detection is not supported in this browser. Please upload a photo of the QR code or enter the Certificate Number below.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      setScanning(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);

      const detector = new Detector({ formats: ['qr_code'] });
      const scanFrame = async () => {
        if (!videoRef.current || !streamRef.current) return;
        try {
          if (videoRef.current.readyState >= 2) {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
              handleDecodedQrValue(barcodes[0].rawValue);
              return;
            }
          }
        } catch {
          // continue scanning
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };
      rafRef.current = requestAnimationFrame(scanFrame);
    } catch (err: any) {
      setScanError(err?.message || 'Camera permission denied or unavailable.');
      stopScanner();
    }
  };

  const handleImageQrUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError(null);
    const Detector = (window as any).BarcodeDetector;
    if (!Detector) {
      setScanError('QR image decoding is not supported in this browser. Please enter the Certificate Number manually.');
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const detector = new Detector({ formats: ['qr_code'] });
      const barcodes = await detector.detect(bitmap);
      if (barcodes && barcodes.length > 0 && barcodes[0].rawValue) {
        handleDecodedQrValue(barcodes[0].rawValue);
      } else {
        setScanError('No QR code detected in the selected image. Try a clearer photo or enter the Certificate Number.');
      }
    } catch {
      setScanError('Could not read QR code from image.');
    }
  };

  const handleManualSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim()) return;
    runVerification({ q: queryInput.trim() });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-3 sm:px-8 py-2.5 sm:py-3 shadow-sm sticky top-0 z-30">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          <Link to="/" className="min-w-0 flex-1 overflow-hidden">
            <BrandLogo size="sm" showDomainBadge subtitle="Public Document QR Verification" />
          </Link>
          <Link
            to="/"
            className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1 sm:gap-1.5 shrink-0 whitespace-nowrap transition-colors"
            title="Back to Home"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
            <span className="sm:hidden">Home</span>
            <span className="hidden sm:inline">Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-3 sm:px-4 py-5 sm:py-8 space-y-5 sm:space-y-6">
        <div className="bg-white rounded-3xl p-4 sm:p-8 border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-start gap-3">
            <div className="p-3 bg-indigo-100 text-indigo-700 rounded-2xl shrink-0">
              <QrCode className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                No Login Required &bull; Instant Verification
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                Verify GramEase Official Certificate
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Scan the QR code printed on any certificate or enter the Certificate Number / Verification Code.
              </p>
            </div>
          </div>

          {/* QR Scanner Controls */}
          <div className="flex flex-wrap gap-3">
            {!scanning ? (
              <button
                type="button"
                onClick={startCameraScanner}
                className="px-4 py-2.5 bg-indigo-900 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm"
              >
                <Camera className="w-4 h-4" />
                Scan QR with Camera
              </button>
            ) : (
              <button
                type="button"
                onClick={stopScanner}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm"
              >
                <StopCircle className="w-4 h-4" />
                Stop Camera
              </button>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Scan from QR Photo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleImageQrUpload}
              className="hidden"
            />
          </div>

          {scanning && (
            <div className="rounded-2xl overflow-hidden border-2 border-indigo-500 bg-black relative max-w-sm mx-auto">
              <video ref={videoRef} className="w-full h-64 object-cover" playsInline muted />
              <div className="absolute inset-0 border-4 border-emerald-400/50 m-8 rounded-xl pointer-events-none" />
            </div>
          )}

          {scanError && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium">
              {scanError}
            </div>
          )}

          {/* Manual Verification Form */}
          <form onSubmit={handleManualSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-2 border-t border-slate-100">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="e.g. BGP-CIT-2026-0042 or BGP-VRF-CIT-8842-X9K"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl text-xs font-bold shadow-sm"
            >
              {loading ? 'Verifying...' : 'Verify Certificate'}
            </button>
          </form>
        </div>

        {/* Verification Result */}
        {errorMsg && (
          <div className="bg-rose-50 border-2 border-rose-200 rounded-3xl p-6 flex items-start gap-4">
            <XCircle className="w-8 h-8 text-rose-600 shrink-0" />
            <div>
              <h3 className="font-black text-rose-900 text-base">Verification Failed</h3>
              <p className="text-xs sm:text-sm text-rose-700 mt-1">{errorMsg}</p>
            </div>
          </div>
        )}

        {result && (
          <div className="bg-white border-2 border-emerald-400 rounded-3xl p-6 sm:p-8 shadow-md space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-600 text-white px-2.5 py-0.5 rounded-full">
                    Authentic &amp; Active Record
                  </span>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-1">{result.title}</h2>
                </div>
              </div>
              <span className="font-mono text-xs font-bold bg-slate-100 text-slate-800 px-3 py-1.5 rounded-xl border border-slate-200">
                {result.certificateNumber}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-bold uppercase flex items-center gap-1">
                  <User className="w-3.5 h-3.5" /> Certificate Holder
                </span>
                <p className="font-black text-slate-900 text-sm mt-1">{result.citizenName}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-bold uppercase flex items-center gap-1">
                  <Landmark className="w-3.5 h-3.5" /> Issuing Gram Panchayat
                </span>
                <p className="font-black text-slate-900 text-sm mt-1">
                  {result.panchayatName}
                  {result.taluka ? `, Tal. ${result.taluka}` : ''}, {result.district}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-bold uppercase flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Issue Date &amp; Validity
                </span>
                <p className="font-bold text-slate-800 mt-1">
                  {result.issueDate} ({result.validUntil || 'Active'})
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 font-bold uppercase flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Digitally Signed By
                </span>
                <p className="font-bold text-slate-800 mt-1">
                  {result.signatoryName} ({result.signatoryDesignation})
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 font-mono">
              <span className="flex items-center gap-1">
                <FileCheck2 className="w-3.5 h-3.5 text-emerald-600" />
                Verification Code: {result.verificationCode}
              </span>
              <span>gramease.site</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
