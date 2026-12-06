import React, { useMemo } from 'react';
import QRCode from 'qrcode';
import { CertificateData } from '../utils/certificatePdf';

function toDevanagariDigits(input: string | number | undefined): string {
  if (input === undefined || input === null) return '';
  const map: Record<string, string> = {
    '0': '०', '1': '१', '2': '२', '3': '३', '4': '४',
    '5': '५', '6': '६', '7': '७', '8': '८', '9': '९'
  };
  return String(input).replace(/[0-9]/g, d => map[d] || d);
}

function formatDateDMY(dateStr?: string): string {
  if (!dateStr) return new Date().toLocaleDateString('en-GB').replace(/\//g, '/');
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  }
  return dateStr;
}

// Real ISO-compliant scannable SVG QR code encoding public https://gramease.site/verify URL
function QrCodeSvg({ value, size = 76 }: { value: string; size?: number }) {
  const qrPayload = useMemo(() => {
    const raw = (value || '').trim();
    if (raw.includes('|')) {
      const [certNo, vCode] = raw.split('|');
      return `https://gramease.site/verify?cert=${encodeURIComponent((certNo || '').trim())}&code=${encodeURIComponent((vCode || '').trim())}`;
    }
    if (raw.startsWith('http://') || raw.startsWith('https://')) {
      return raw;
    }
    return `https://gramease.site/verify?q=${encodeURIComponent(raw || 'GRAMEASE')}`;
  }, [value]);

  const { modulesCount, rects } = useMemo(() => {
    const qr = QRCode.create(qrPayload, { errorCorrectionLevel: 'M' });
    const count = qr.modules.size;
    const data = qr.modules.data;
    const list: React.ReactNode[] = [];
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (data[r * count + c]) {
          list.push(<rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0f172a" />);
        }
      }
    }
    return { modulesCount: count, rects: list };
  }, [qrPayload]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`-2 -2 ${modulesCount + 4} ${modulesCount + 4}`}
      className="bg-white border border-slate-300"
      aria-label={`QR verification code for ${qrPayload}`}
    >
      <rect x={-2} y={-2} width={modulesCount + 4} height={modulesCount + 4} fill="#ffffff" />
      {rects}
    </svg>
  );
}

// Circular Gram Panchayat Official Seal
function PanchayatSealSvg({ panchayatName, taluka, district, estDate = '१५-१-१९४१' }: {
  panchayatName: string;
  taluka: string;
  district: string;
  estDate?: string;
}) {
  const shortName = panchayatName.replace(/Gram Panchayat/i, '').trim() || panchayatName;
  return (
    <svg width="96" height="96" viewBox="0 0 120 120" className="select-none opacity-85">
      <circle cx="60" cy="60" r="55" fill="none" stroke="#1e293b" strokeWidth="2.2" />
      <circle cx="60" cy="60" r="38" fill="none" stroke="#1e293b" strokeWidth="1.2" />
      <defs>
        <path id="topArc" d="M 16,60 A 44,44 0 1,1 104,60" />
        <path id="botArc" d="M 18,66 A 44,44 0 0,0 102,66" />
      </defs>
      <text fontSize="9.5" fontWeight="700" fill="#1e293b" textAnchor="middle">
        <textPath href="#topArc" startOffset="50%">ग्रामपंचायत {shortName}</textPath>
      </text>
      <text fontSize="8.5" fontWeight="700" fill="#1e293b" textAnchor="middle">
        <textPath href="#botArc" startOffset="50%">ता.{taluka}, जि.{district}</textPath>
      </text>
      <text x="60" y="56" fontSize="8.5" fontWeight="700" fill="#1e293b" textAnchor="middle">स्थापना</text>
      <text x="60" y="68" fontSize="8.5" fontWeight="700" fill="#1e293b" textAnchor="middle">{estDate}</text>
      <text x="20" y="64" fontSize="10" fill="#1e293b">★</text>
      <text x="92" y="64" fontSize="10" fill="#1e293b">★</text>
    </svg>
  );
}

// Ashoka Emblem SVG
function AshokaEmblemSvg() {
  return (
    <svg width="54" height="68" viewBox="0 0 80 100" className="mx-auto">
      <g fill="none" stroke="#1e293b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 45 C25 30 30 14 40 12 C50 14 55 30 52 45 Z" fill="#f8fafc" />
        <circle cx="40" cy="24" r="6" />
        <circle cx="29" cy="28" r="5" />
        <circle cx="51" cy="28" r="5" />
        <rect x="20" y="45" width="40" height="14" rx="2" fill="#f8fafc" />
        <circle cx="40" cy="52" r="5" />
        <path d="M18 59 H62 L58 66 H22 Z" fill="#1e293b" />
      </g>
      <text x="40" y="80" fontSize="8" fontWeight="700" fill="#1e293b" textAnchor="middle">सत्यमेव जयते</text>
    </svg>
  );
}

// Maharashtra Health / CRS Logo SVG
function HealthDeptLogoSvg() {
  return (
    <svg width="58" height="58" viewBox="0 0 80 80" className="mx-auto">
      <circle cx="40" cy="40" r="32" fill="#1e3a8a" />
      <circle cx="40" cy="40" r="22" fill="#ffffff" />
      <circle cx="40" cy="40" r="11" fill="#1e3a8a" />
      <path d="M56 16 L66 10 L62 24 Z" fill="#1e3a8a" />
    </svg>
  );
}

export default function OfficialCertificateRenderer({ cert }: { cert: CertificateData }) {
  const d = cert.certificateData || {};
  const panchayatShort = cert.panchayatName.replace(/Gram Panchayat/i, '').trim() || cert.panchayatName;
  const taluka = cert.taluka || 'वाळवा';
  const district = cert.district || 'सांगली';
  const estDate = cert.panchayatEstDate || '१५/१/१९४१';
  const issueDateDMY = formatDateDMY(cert.issueDate);
  const issueDateMarathi = toDevanagariDigits(issueDateDMY);
  const dispatchNo = cert.dispatchNo || '5683431801670';

  const baseStyle: React.CSSProperties = {
    fontFamily: "'Noto Sans Devanagari', 'Inter', sans-serif",
    color: '#0f172a',
    backgroundColor: '#ffffff',
  };

  // ============================================================================
  // 1. नमुना ८ नियम (NAMUNA 8 - HOUSE OWNERSHIP & TAX ASSESSMENT REGISTER)
  // ============================================================================
  if (cert.type === 'house_ownership') {
    const startYear = d.assessmentFrom || '२०२३-२०२४';
    const endYear = d.assessmentTo || '२०२६-२०२७';
    const buildingTax = Number(d.buildingTax || 300);
    const lightTax = Number(d.lightTax || 30);
    const healthTax = Number(d.healthTax || 30);
    const waterTax = Number(d.waterTax || 0);
    const totalTax = buildingTax + lightTax + healthTax + waterTax;

    return (
      <div style={baseStyle} className="w-[1060px] mx-auto p-6 bg-white text-[11px] leading-snug border border-slate-300">
        {/* Header Row */}
        <div className="flex justify-between items-start mb-2">
          <div className="w-28" />
          <div className="text-center flex-1">
            <h1 className="text-xl font-extrabold tracking-wide">नमुना ८ नियम</h1>
            <p className="text-base font-bold mt-0.5">
              सन. {startYear} ते {endYear} साठी कर आकारणी नोंदवही
            </p>
          </div>
          <div className="flex items-start gap-2">
            <div className="text-right font-bold text-xs pt-2">पान नंबर : १</div>
            <PanchayatSealSvg panchayatName={panchayatShort} taluka={taluka} district={district} estDate={estDate} />
          </div>
        </div>

        {/* Subheader Info */}
        <div className="flex justify-between items-center font-bold text-xs px-1 py-1.5 border-b-2 border-slate-800 mb-1">
          <span>ग्रामपंचायत : {panchayatShort}</span>
          <span>तालुका : {taluka}</span>
          <span>जिल्हा : {district}</span>
        </div>

        {/* 27-Column Official Table */}
        <table className="w-full border-collapse border border-slate-800 text-[9.5px] text-center">
          <thead>
            <tr className="bg-slate-50 font-bold">
              <th rowSpan={2} className="border border-slate-800 p-1 w-7">अ.क्र.</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-16">रस्त्याचे नाव/गल्लीचे नाव</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-14">घर क्र./भुमापन क्र./गट क्र.</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-12">मालमत्ता क्रमांक</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-28">मालकाचे (धारण करणाऱ्याचे) नाव</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-14">भोगवटा करणाऱ्याचे नाव</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-32">मालमत्तेचे वर्णन</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-12">मिळकत बांधकामाचे वय (वर्षे)</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-14">क्षेत्रफळ चौ. मी / (चौ. फु)</th>
              <th colSpan={3} className="border border-slate-800 p-1">रेडीरेकनर दर प्रती चौ.मी</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-9">घसारा दर</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-9">इमा. वापर भारक</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-14">भांडवली मूल्य</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-9">कराचा दर</th>
              <th colSpan={5} className="border border-slate-800 p-1">वार्षिक कराची रक्कम (रुपयात)</th>
              <th colSpan={5} className="border border-slate-800 p-1">अपिलानंतर केलेली दुरुस्ती व निवारण</th>
              <th rowSpan={2} className="border border-slate-800 p-1 w-32">नंतर वाढ किंवा घट झालेल्या बाबतीत आदेशाच्या संदर्भात शेरा</th>
            </tr>
            <tr className="bg-slate-50 font-bold text-[8.5px]">
              <th className="border border-slate-800 p-0.5">जमीन</th>
              <th className="border border-slate-800 p-0.5">इमारत</th>
              <th className="border border-slate-800 p-0.5">बांधकाम</th>
              <th className="border border-slate-800 p-0.5">इमारत कर</th>
              <th className="border border-slate-800 p-0.5">दिवा बत्ती कर</th>
              <th className="border border-slate-800 p-0.5">आरोग्य कर</th>
              <th className="border border-slate-800 p-0.5">पाणी पट्टी</th>
              <th className="border border-slate-800 p-0.5">एकूण</th>
              <th className="border border-slate-800 p-0.5">इमारत कर</th>
              <th className="border border-slate-800 p-0.5">दिवा बत्ती कर</th>
              <th className="border border-slate-800 p-0.5">आरोग्य कर</th>
              <th className="border border-slate-800 p-0.5">पाणीपट्टी</th>
              <th className="border border-slate-800 p-0.5">एकूण</th>
            </tr>
            <tr className="bg-slate-100 font-bold text-[8.5px]">
              {Array.from({ length: 27 }, (_, i) => (
                <th key={i} className="border border-slate-800 py-0.5">{toDevanagariDigits(i + 1)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="align-top">
              <td className="border border-slate-800 p-1.5 font-bold">{toDevanagariDigits(d.srNo || '1')}</td>
              <td className="border border-slate-800 p-1.5">{d.wardNo || d.streetName || '----'}</td>
              <td className="border border-slate-800 p-1.5">{d.surveyGatNo || d.houseNo || '-'}</td>
              <td className="border border-slate-800 p-1.5 font-bold">{toDevanagariDigits(d.houseNo || d.propertyNo || '106')}</td>
              <td className="border border-slate-800 p-1.5 text-left font-semibold">
                {d.jointOwnerName ? `[ ${d.jointOwnerName} ]\n` : ''}
                {d.ownerName || cert.citizenName}
              </td>
              <td className="border border-slate-800 p-1.5">{d.occupantName || 'खुद्द'}</td>
              <td className="border border-slate-800 p-1.5 text-left">
                {d.propertyType || 'इतर पक्के घर (दगड विटांचे चुना किंवा सिमेंटचे घर)'}
                {d.dimensions ? ` ${d.dimensions}` : ''}
                {d.floors ? ` ${d.floors}` : ' पहिला मजला'}
              </td>
              <td className="border border-slate-800 p-1.5">{toDevanagariDigits(d.constructionYear || '2004')}</td>
              <td className="border border-slate-800 p-1.5">{d.areaSqFt || '29.74 (320.06 चौ.फु)'}</td>
              <td className="border border-slate-800 p-1.5">{toDevanagariDigits(d.landRate || '0400')}</td>
              <td className="border border-slate-800 p-1.5"></td>
              <td className="border border-slate-800 p-1.5">{toDevanagariDigits(d.constructionRate || '16853')}</td>
              <td className="border border-slate-800 p-1.5">{toDevanagariDigits(d.depreciationRate || '0.8')}</td>
              <td className="border border-slate-800 p-1.5">{toDevanagariDigits(d.usageFactor || '1')}</td>
              <td className="border border-slate-800 p-1.5">{toDevanagariDigits(d.capitalValue || '399665')}</td>
              <td className="border border-slate-800 p-1.5">{toDevanagariDigits(d.taxRate || '0.75')}</td>
              <td className="border border-slate-800 p-1.5">{toDevanagariDigits(buildingTax)}</td>
              <td className="border border-slate-800 p-1.5">{toDevanagariDigits(lightTax)}</td>
              <td className="border border-slate-800 p-1.5">{toDevanagariDigits(healthTax)}</td>
              <td className="border border-slate-800 p-1.5">{waterTax ? toDevanagariDigits(waterTax) : '-'}</td>
              <td className="border border-slate-800 p-1.5 font-bold">{toDevanagariDigits(totalTax)}</td>
              <td className="border border-slate-800 p-1.5"></td>
              <td className="border border-slate-800 p-1.5"></td>
              <td className="border border-slate-800 p-1.5"></td>
              <td className="border border-slate-800 p-1.5"></td>
              <td className="border border-slate-800 p-1.5"></td>
              <td className="border border-slate-800 p-1.5 text-left text-[8.5px]">
                {d.mutationRemark || `नोंद प्रमाणित क्र. ${cert.certificateNumber} दि. ${issueDateDMY} नुसार नोंद मंजूर.`}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Statutory Notes */}
        <div className="mt-3 space-y-1 text-[10px] font-medium text-slate-800">
          <p>सदरचा उतारा हा मालकी हक्काचा नसून कर आकारणीचा आहे. सदरच्या उताऱ्यावरुन खरेदी विक्रीचा व्यवहार झालेस त्यास ग्रामपंचायत जबाबदार राहणार नाही.</p>
          <p>शासन परिपत्रक क्र. VTM२६०३ / प्र.क्र.२७६८ / पं.रा.४ दि २० नोव्हेंबर २००३ नुसार ग्रामीण भागातील घरांची नोंदणी पती-पत्नी यांच्या संयुक्त नावे करण्याबाबत निर्देशित करण्यात आलेले आहे.</p>
        </div>

        {/* Footer */}
        <div className="mt-4 flex justify-between items-end pt-2">
          <div className="space-y-1 text-xs">
            <p className="font-bold">जावक क्रमांक :- {cert.certificateNumber}</p>
            <p className="text-[10px] text-slate-500">Verification: {cert.verificationCode}</p>
          </div>
          <div className="flex flex-col items-center">
            <QrCodeSvg value={`${cert.certificateNumber}|${cert.verificationCode}`} size={68} />
          </div>
          <div className="text-center space-y-6">
            <p className="text-xs font-bold">येणे प्रमाणे उतारा दिला असे दिनांक :- {issueDateDMY}</p>
            <div>
              <p className="text-[10px] italic text-slate-500 mb-1">[Digitally Signed: {cert.signatoryName}]</p>
              <p className="font-bold text-xs">ग्रामविकास अधिकारी</p>
              <p className="text-xs">ग्रामपंचायत {panchayatShort}</p>
              <p className="text-xs">ता. {taluka}, जि. {district}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 2. जन्म प्रमाणपत्र / BIRTH CERTIFICATE (नमुना-5 / Form-5)
  // 3. मृत्यू प्रमाणपत्र / DEATH CERTIFICATE (Form-6)
  // ============================================================================
  if (cert.type === 'birth' || cert.type === 'death') {
    const isBirth = cert.type === 'birth';
    const personName = isBirth ? (d.childName || cert.citizenName) : (d.deceasedName || cert.citizenName);
    const eventDate = formatDateDMY(isBirth ? d.dob : d.dateOfDeath);
    const eventDateMar = toDevanagariDigits(eventDate);
    const regDate = formatDateDMY(d.registrationDate || cert.issueDate);
    const regDateMar = toDevanagariDigits(regDate);
    const genderEn = (d.gender || 'MALE').toUpperCase();
    const genderMar = genderEn === 'FEMALE' ? 'स्त्री' : genderEn === 'OTHER' ? 'इतर' : 'पुरुष';

    return (
      <div style={baseStyle} className="w-[780px] mx-auto p-6 bg-white text-xs border border-slate-300">
        {/* Top Metadata Strip */}
        <div className="flex justify-between items-center text-[11px] font-bold mb-1 px-1">
          <span>प्रमाणपत्र क्रमांक / certificate no. {cert.certificateNumber}</span>
          <span>जावक क्रमांक - {dispatchNo}</span>
          <span>{isBirth ? 'नमुना-5 / Form-5' : 'नमुना-6 / Form-6'}</span>
        </div>

        {/* Outer Official Double Border */}
        <div className="border-2 border-slate-900 p-4">
          {/* Header Box */}
          <div className="grid grid-cols-5 items-center border-b-2 border-slate-900 pb-3 mb-3">
            <div className="col-span-1">
              <AshokaEmblemSvg />
            </div>
            <div className="col-span-3 text-center space-y-0.5">
              <p className="text-base font-extrabold">महाराष्ट्र शासन</p>
              <p className="text-sm font-bold tracking-wide">GOVERNMENT OF MAHARASHTRA</p>
              <p className="text-sm font-bold">आरोग्य विभाग</p>
              <p className="text-xs font-bold">HEALTH DEPARTMENT</p>
              <p className="text-xs font-semibold pt-1">प्रमाणपत्र निर्गमित करणाऱ्या स्थानिक क्षेत्राचे नाव</p>
              <p className="text-xs font-bold">Name of local body issuing Certificates: {panchayatShort}</p>
            </div>
            <div className="col-span-1">
              <HealthDeptLogoSvg />
            </div>
          </div>

          {/* Title & Statutory Citation */}
          <div className="text-center space-y-1 mb-4">
            <h2 className="text-base font-extrabold tracking-wide">
              {isBirth ? 'जन्म प्रमाणपत्र / BIRTH CERTIFICATE' : 'मृत्यू प्रमाणपत्र / DEATH CERTIFICATE'}
            </h2>
            <p className="text-[10.5px] leading-snug">
              (जन्म व मृत्यू नोंदणी अधिनियम, १९६९ च्या कलम १२/१७ व महाराष्ट्र जन्म आणि मृत्यू नोंदणी नियम २००० चे नियम ८/१३ अन्वये देण्यात आले आहे.)
            </p>
            <p className="text-[10.5px] leading-snug">
              (Issued under section 12/17 of the Registration of Birth &amp; Death Act, 1969 and Rule 8/13 of the Maharashtra Registration of Birth and Death Rules 2000)
            </p>
          </div>

          {/* Bilingual Certification Paragraph */}
          <div className="space-y-2 text-[11px] leading-relaxed mb-5 border-b border-slate-300 pb-4">
            <p>
              प्रमाणित करण्यात येत आहे की खालील माहिती {isBirth ? 'जन्माच्या' : 'मृत्यूच्या'} मूळ अभिलेखाच्या नोंदवहीतून घेण्यात आली आहे. ज्याचा की (स्थानिक क्षेत्र).{' '}
              <strong>{panchayatShort}</strong>, तालुका. <strong>{taluka}</strong>, जि. <strong>{district}</strong>, महाराष्ट्र राज्य च्या नोंदवहीत उल्लेख आहे.
            </p>
            <p>
              This is to certify that the following information has been taken from the original {isBirth ? 'record of birth' : 'records of Death'} which is in the register of (local area / local body).{' '}
              <strong>{panchayatShort}</strong> of Tahsil / Block. <strong>{taluka}</strong> of District. <strong>{district}</strong> of Maharashtra State.
            </p>
          </div>

          {/* 2-Column Bilingual Field Grid */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-[11px]">
            {/* Row 1 */}
            <div className="space-y-0.5">
              <div className="flex justify-between">
                <span className="font-semibold">{isBirth ? 'बाळाचे पूर्ण नाव :' : 'मृताचे पूर्ण नाव :'}</span>
                <span className="font-bold">{personName}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>आधार क्रमांक :</span>
                <span>{toDevanagariDigits(d.aadhaar || '----')}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">{isBirth ? 'Name of child :' : 'Name of Deceased:'}</span>
                <span className="font-bold">{personName}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Aadhaar No. :</span>
                <span>{d.aadhaar || '----'}</span>
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="flex justify-between">
                <span className="font-semibold">लिंग :</span>
                <span className="font-bold">{genderMar}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Sex :</span>
                <span className="font-bold">{genderEn}</span>
              </div>
            </div>

            {/* Row 2 */}
            <div className="space-y-0.5">
              <div className="flex justify-between">
                <span className="font-semibold">{isBirth ? 'जन्म दिनांक :' : 'मृत्यू दिनांक :'}</span>
                <span className="font-bold">{eventDateMar}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">{isBirth ? 'Date of Birth :' : 'Date of Death :'}</span>
                <span className="font-bold">{eventDate}</span>
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="flex justify-between">
                <span className="font-semibold">{isBirth ? 'जन्माचे ठिकाण :' : 'मृत्यूचे ठिकाण :'}</span>
                <span className="font-bold">{isBirth ? (d.placeOfBirth || 'HOUSE') : (d.placeOfDeath || 'Other')}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">{isBirth ? 'Place of Birth :' : 'Place of Death:'}</span>
                <span className="font-bold">{isBirth ? (d.placeOfBirth || 'HOUSE') : (d.placeOfDeath || 'Other')}</span>
              </div>
            </div>

            {/* Row 3 */}
            <div className="space-y-0.5">
              <div className="flex justify-between">
                <span className="font-semibold">आईचे पूर्ण नाव :</span>
                <span className="font-bold">{d.motherName || '----'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>आधार क्रमांक :</span>
                <span>{toDevanagariDigits(d.motherAadhaar || '----')}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Full Name of mother:</span>
                <span className="font-bold">{d.motherName || '----'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Aadhaar No. :</span>
                <span>{d.motherAadhaar || '----'}</span>
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="flex justify-between">
                <span className="font-semibold">{isBirth ? 'वडिलांचे पूर्ण नाव :' : 'वडिलांचे/पतीचे पूर्ण नाव :'}</span>
                <span className="font-bold">{d.fatherName || d.fatherOrSpouseName || '----'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>आधार क्रमांक :</span>
                <span>{toDevanagariDigits(d.fatherAadhaar || '----')}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">{isBirth ? 'Full Name of father:' : 'Full Name of father /Husband :'}</span>
                <span className="font-bold">{d.fatherName || d.fatherOrSpouseName || '----'}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Aadhaar No. :</span>
                <span>{d.fatherAadhaar || '----'}</span>
              </div>
            </div>

            {/* Row 4 */}
            <div className="space-y-0.5">
              <p className="font-semibold">{isBirth ? 'बाळाचे जन्मवेळी आई वडिलांचा पत्ता :' : 'मयत व्यक्तीचा मृत्यूसमयीचा पत्ता :'}</p>
              <p className="font-semibold">{isBirth ? 'Address of parents at the time of birth :' : 'Address of the Deceased at the time of death :'}</p>
              <p className="font-bold text-slate-800">{d.address || `रा. ${panchayatShort}, ता. ${taluka}, जि. ${district}`}</p>
            </div>

            <div className="space-y-0.5">
              <p className="font-semibold">{isBirth ? 'आई वडिलांचा कायमचा पत्ता :' : 'मयत व्यक्तीचा कायमचा पत्ता :'}</p>
              <p className="font-semibold">{isBirth ? 'Permanent address of parents :' : 'Permanent address of the deceased :'}</p>
              <p className="font-bold text-slate-800">{d.permanentAddress || d.address || `रा. ${panchayatShort}, ता. ${taluka}, जि. ${district}`}</p>
            </div>

            {/* Row 5 */}
            <div className="space-y-0.5">
              <div className="flex justify-between">
                <span className="font-semibold">नोंदणी क्रमांक :</span>
                <span className="font-bold">{toDevanagariDigits(d.registrationNo || '44')}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Registration. no:</span>
                <span className="font-bold">{d.registrationNo || '44'}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="font-semibold">शेरा :</span>
                <span>{d.remarks || ''}</span>
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="flex justify-between">
                <span className="font-semibold">नोंदणी दिनांक :</span>
                <span className="font-bold">{regDateMar}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-semibold">Date of Registration.:</span>
                <span className="font-bold">{regDate}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="font-semibold">Remarks (if any):</span>
                <span>{d.remarks || ''}</span>
              </div>
            </div>
          </div>

          {/* Issue Date & Seal/Signature Row */}
          <div className="mt-6 pt-3 flex justify-between items-end">
            <div className="space-y-3">
              <div className="text-[11px]">
                <p className="font-semibold">प्रमाणपत्र दिल्याचा दि : {issueDateMarathi}</p>
                <p className="font-semibold">Date of issue: {issueDateDMY}</p>
              </div>
              <p className="font-bold text-xs pt-4">शिक्का / seal</p>
            </div>

            <div className="flex items-center gap-4">
              <PanchayatSealSvg panchayatName={panchayatShort} taluka={taluka} district={district} estDate={estDate} />
              <QrCodeSvg value={`${cert.certificateNumber}|${cert.verificationCode}`} size={76} />
            </div>

            <div className="text-center text-[10.5px] space-y-0.5">
              <p className="text-[9.5px] italic text-slate-500 mb-3">[Digitally Signed: {cert.signatoryName}]</p>
              <p className="font-extrabold text-xs">REGISTRAR / निबंधक</p>
              <p className="font-semibold">Birth, Death &amp; Marriage Registration Officer</p>
              <p className="font-bold">ग्रामपंचायत {panchayatShort}, ता. {taluka}</p>
              <p className="font-bold">जि. {district}</p>
            </div>
          </div>

          {/* Bottom Bordered Motto Bar */}
          <div className="mt-4 pt-2 border-t-2 border-slate-900 flex justify-between items-center text-[10.5px] font-bold">
            <span>प्रत्येक जन्म आणि मृत्यूची नोंदणी करणे आवश्यक आहे.</span>
            <span>"Ensure Registration of every Birth &amp; Death"</span>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 4. विवाह नोंदणीचे प्रमाणपत्र / CERTIFICATE OF REGISTRATION OF MARRIAGE (FORM "E")
  // ============================================================================
  if (cert.type === 'marriage') {
    const marriageDate = formatDateDMY(d.marriageDate || cert.issueDate);
    const marriageDateMar = toDevanagariDigits(marriageDate);
    const regDate = formatDateDMY(d.registrationDate || cert.issueDate);
    const regDateMar = toDevanagariDigits(regDate);

    return (
      <div style={baseStyle} className="w-[780px] mx-auto p-6 bg-white text-xs border border-slate-300">
        <div className="border-2 border-slate-900 p-5">
          {/* Top Header with Husband & Wife Photos */}
          <div className="grid grid-cols-5 items-start gap-2 mb-4">
            {/* Husband Photo */}
            <div className="col-span-1 relative flex flex-col items-center">
              <div className="w-24 h-28 border-2 border-slate-700 bg-slate-100 flex items-center justify-center text-[10px] text-slate-500 text-center p-1">
                Husband Photo
              </div>
              <div className="-mt-8 ml-10">
                <PanchayatSealSvg panchayatName={panchayatShort} taluka={taluka} district={district} estDate={estDate} />
              </div>
            </div>

            {/* Center Gov Header */}
            <div className="col-span-3 text-center space-y-1">
              <AshokaEmblemSvg />
              <p className="text-sm font-extrabold">महाराष्ट्र शासन</p>
              <p className="text-[11px] font-semibold">भाग चार-ब) महाराष्ट्र शासन राजपत्र, मे 20, 1999/ वैशाख 30, शके 1921</p>
              <p className="text-sm font-bold pt-1">नमुना "ई" / FORM "E"</p>
              <h2 className="text-base font-extrabold">विवाह नोंदणीचे प्रमाणपत्र</h2>
              <h3 className="text-sm font-extrabold tracking-wide">CERTIFICATE OF REGISTRATION OF MARRIAGE</h3>
              <p className="text-[11px]">(पहा कलम ६ (१) आणि नियम ५) / (See Section 6 (1) and Rule 5)</p>
            </div>

            {/* Wife Photo */}
            <div className="col-span-1 relative flex flex-col items-center">
              <div className="w-24 h-28 border-2 border-slate-700 bg-slate-100 flex items-center justify-center text-[10px] text-slate-500 text-center p-1">
                Wife Photo
              </div>
              <div className="-mt-8 mr-10">
                <PanchayatSealSvg panchayatName={panchayatShort} taluka={taluka} district={district} estDate={estDate} />
              </div>
            </div>
          </div>

          {/* Dispatch & Cert No Row */}
          <div className="flex justify-between items-center font-bold text-[11px] border-y border-slate-400 py-2 mb-4">
            <div>
              <p>जावक क्रमांक:- {toDevanagariDigits(dispatchNo)}</p>
              <p>Dispatch No:- {dispatchNo}</p>
            </div>
            <div className="text-right">
              <p>दा.क्र.:- {cert.certificateNumber}</p>
              <p>Cert No:- {cert.certificateNumber}</p>
            </div>
          </div>

          {/* Bilingual Body */}
          <div className="space-y-3 text-[11.5px] leading-relaxed">
            <div>
              <p className="font-bold">प्रमाणित करण्यात येते की,</p>
              <p className="font-bold">Certified that the marriage between</p>
            </div>

            <div>
              <p>
                पतीचे नाव :- <strong>{d.husbandName || cert.citizenName}</strong> (आधार क्रमांक :- {toDevanagariDigits(d.husbandAadhaar || '----')}) राहणार - {d.husbandAddress || `रा. ${panchayatShort}, ता. ${taluka}, जि. ${district}`} आणि
              </p>
              <p>
                Husband Name :- <strong>{d.husbandName || cert.citizenName}</strong> (Aadhaar No :- {d.husbandAadhaar || '----'}) Residing at {d.husbandAddress || `A/P-${panchayatShort} Tal-${taluka} Dist-${district}`}. and
              </p>
            </div>

            <div>
              <p>
                पत्नीचे नाव :- <strong>{d.wifeName || '----'}</strong> (आधार क्रमांक :- {toDevanagariDigits(d.wifeAadhaar || '----')}) राहणार - {d.wifeAddress || `रा. ${panchayatShort}, ता. ${taluka}, जि. ${district}`}.
              </p>
              <p>
                Wife Name :- <strong>{d.wifeName || '----'}</strong> (Aadhaar No.:- {d.wifeAadhaar || '----'}) Residing at {d.wifeAddress || `A/P-${panchayatShort} Tal-${taluka} Dist-${district}`}
              </p>
            </div>

            <div>
              <p>यांचा विवाह दिनांक :- <strong>{marriageDateMar}</strong> रोजी {d.marriagePlace || 'घरी'} येथे (ठिकाणी)</p>
              <p>Solemnized on Marriage Date :- <strong>{marriageDate}</strong> at {d.marriagePlace || 'Home'}</p>
            </div>

            <div>
              <p>
                विवाह विधी संपन्न झाला. त्यांची महाराष्ट्र विवाह मंडळाचे विनियमन आणि विवाह नोंद विधेयक, १९९८ अन्वये ठेवण्यात आलेल्या नोंदवहीच्या खंड क्रमांक <strong>{toDevanagariDigits(d.volumeNo || '7')}</strong> च्या अनुक्रमांक:- <strong>{toDevanagariDigits(d.serialNo || '24')}</strong> वर दिनांक :- <strong>{regDateMar}</strong> रोजी माझ्याकडून नोंदणी करण्यात आली आहे.
              </p>
              <p className="mt-1">
                Registered of Marriages maintained under the Maharashtra Regulation of Marriage Bureaus and Registration of Marriages Act 1998 of volume <strong>{d.volumeNo || '7'}</strong> at Serial No. <strong>{d.serialNo || '24'}</strong> On- <strong>{regDate}</strong> registered by me.
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-4 border-t border-slate-300 flex justify-between items-end">
            <div className="space-y-2">
              <div className="text-[11px] font-bold">
                <p>ठिकाण : {panchayatShort} | Place : {panchayatShort}</p>
                <p>दिनांक : {issueDateMarathi} | Date : {issueDateDMY}</p>
              </div>
              <QrCodeSvg value={`${cert.certificateNumber}|${cert.verificationCode}`} size={74} />
              <p className="font-bold text-xs">शिक्का / Seal</p>
            </div>

            <div className="mb-4">
              <PanchayatSealSvg panchayatName={panchayatShort} taluka={taluka} district={district} estDate={estDate} />
            </div>

            <div className="text-center text-[11px] space-y-0.5">
              <p className="text-[9.5px] italic text-slate-500 mb-3">[Digitally Signed: {cert.signatoryName}]</p>
              <p className="font-extrabold">निबंधक / REGISTRAR</p>
              <p className="font-semibold">विवाह नोंदणी अधिकारी / Registrar of Marriage Grampanchayat Officer</p>
              <p className="font-bold">ग्रामपंचायत {panchayatShort}, ता. {taluka}, जि. {district}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // 5. रहिवाशी दाखला (CITIZENSHIP / RESIDENCE) - Sarpanch Letterhead
  // 6. व्यवसाय दाखला (BUSINESS) - Sarpanch Letterhead
  // 7. लोकसंख्या दाखला (POPULATION) - Gram Vikas Adhikari Letterhead
  // ============================================================================
  const isPopulation = cert.type === 'population';
  const isBusiness = cert.type === 'business';
  const addresseeTitle = isPopulation ? 'मा. ग्रामविकास अधिकारी सौ,' : 'मा. सरपंच सौ,';
  const signatoryRoleMar = isPopulation ? 'ग्रामविकास अधिकारी' : 'सरपंच';

  return (
    <div style={baseStyle} className="w-[760px] mx-auto p-10 bg-white text-sm border border-slate-300 min-h-[960px] flex flex-col justify-between">
      <div>
        {/* Official Gram Panchayat Letterhead Header */}
        <div className="flex justify-between items-center pb-3">
          <div className="w-24 text-center">
            {!isPopulation && (
              <div className="inline-flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-600 via-sky-500 to-amber-500 flex items-center justify-center text-white font-black text-xs shadow">
                  माझी<br />वसुंधरा
                </div>
              </div>
            )}
          </div>

          <div className="text-center flex-1">
            <h1 className="text-3xl font-black tracking-wide text-slate-900">
              ग्रामपंचायत {panchayatShort}
            </h1>
            <p className="text-base font-bold text-slate-800 mt-1">
              ता. {taluka}, जि. {district}
            </p>
          </div>

          <div className="w-28 text-right">
            <p className="text-xs font-bold mb-1">स्थापना {estDate}</p>
            <div className="flex justify-end">
              <PanchayatSealSvg panchayatName={panchayatShort} taluka={taluka} district={district} estDate={estDate} />
            </div>
          </div>
        </div>

        {/* Officials & Contact Bar */}
        <div className="grid grid-cols-2 gap-4 text-xs py-2 border-b-4 border-double border-slate-800">
          <div className="space-y-0.5">
            {cert.panchayatEmail && <p><strong>mail -</strong> {cert.panchayatEmail}</p>}
            <p><strong>सरपंच -</strong> {cert.sarpanchName || 'श्री. जितेंद्र लक्ष्मणराव पाटील'}</p>
            <p><strong>उपसरपंच -</strong> {cert.upSarpanchName || 'श्री. सचिन माधवराव देसाई'}</p>
            {isPopulation && <p><strong>ग्रामविकास अधिकारी -</strong> {cert.signatoryName}</p>}
          </div>
          <div className="space-y-0.5 text-right">
            {cert.panchayatWebsite && <p><strong>Website</strong> {cert.panchayatWebsite}</p>}
            <p><strong>फोन नं -</strong> {cert.panchayatPhone || '०२३४२-२४६४००'}</p>
            <p className="text-[11px] text-slate-500">प्रमाणपत्र क्र.: {cert.certificateNumber}</p>
          </div>
        </div>

        {/* जा.क्र. & दिनांक */}
        <div className="flex justify-between items-center font-bold text-sm mt-5 mb-8">
          <span>जा.क्र. &nbsp;&nbsp;&nbsp; {cert.certificateNumber.split('-').pop()} / २०२६</span>
          <span>दि. {issueDateMarathi}</span>
        </div>

        {/* Addressee */}
        <div className="space-y-1 mb-10 text-base">
          <p className="font-semibold">{addresseeTitle}</p>
          <p className="pl-8 font-semibold">ग्रामपंचायत {panchayatShort}, ता. {taluka}, जि. {district}.</p>
          <p className="text-right font-semibold pt-2 pr-8">यांजकडून ........</p>
        </div>

        {/* Certificate Body */}
        <div className="space-y-6 text-base leading-loose px-2">
          {isPopulation ? (
            <>
              <p className="indent-12">
                दाखला देण्यात येतो की, मौजे <strong>{panchayatShort}</strong> ग्रामपंचायतीची लोकसंख्या सन २०११ च्या जनगणनेनुसार{' '}
                <strong>{toDevanagariDigits(d.populationCount || '१५२२९')}</strong> इतकी आहे.
              </p>
              <p className="indent-12">
                म्हणून सदरचा दाखला <strong>{d.applicantName || cert.citizenName}</strong> यांच्या मागणी अर्जावरुन दिला असे.
              </p>
            </>
          ) : isBusiness ? (
            <>
              <p className="indent-12">
                दाखला देण्यात येतो की, श्री./सौ. <strong>{d.ownerName || cert.citizenName}</strong> हे मौजे{' '}
                <strong>{panchayatShort}</strong>, ता. <strong>{taluka}</strong>, जि. <strong>{district}</strong> येथील रहिवाशी असून त्यांचा{' '}
                <strong>{d.businessName || 'केदार डेअरी फार्म'}</strong> या नावाने <strong>{d.businessType || 'दुग्ध'}</strong> व्यवसाय चालू आहे.
              </p>
              <p className="indent-12">म्हणून सदरचा दाखला दिला असे.</p>
            </>
          ) : (
            <>
              <p className="indent-12">
                दाखला देण्यात येतो की, श्री./सौ. <strong>{d.fullName || cert.citizenName}</strong> ह्या/हे मौजे{' '}
                <strong>{panchayatShort}</strong>, ता. <strong>{taluka}</strong>, जि. <strong>{district}</strong> येथील रहिवाशी आहेत.
              </p>
              <p className="indent-12">
                म्हणून सदरचा दाखला आधारकार्ड नं. <strong>{toDevanagariDigits(d.idProofNumber || d.aadhaar || '४८२२ १७८२ ४९१६')}</strong>{' '}
                <span className="text-sm text-slate-700 font-mono">
                  (Aadhaar No.: {d.idProofNumber || d.aadhaar || '4822 1782 4916'})
                </span>{' '}
                वरुन दिला असे.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Signature & QR Footer */}
      <div className={`mt-16 pt-6 flex items-end ${isPopulation ? 'justify-between flex-row-reverse' : 'justify-between'}`}>
        <div className="flex items-center gap-3">
          <QrCodeSvg value={`${cert.certificateNumber}|${cert.verificationCode}`} size={68} />
          <div className="text-[10px] text-slate-500">
            <p className="font-bold text-slate-700">Digital Verification</p>
            <p>{cert.verificationCode}</p>
          </div>
        </div>

        <div className="text-center space-y-1">
          <p className="text-[10px] italic text-slate-500 mb-3">[Digitally Signed: {cert.signatoryName}]</p>
          <p className="font-bold text-base">{signatoryRoleMar}</p>
          <p className="font-semibold text-sm">ग्रामपंचायत {panchayatShort}</p>
          <p className="text-sm">ता. {taluka}, जि. {district}</p>
        </div>
      </div>
    </div>
  );
}

