export interface CertificateData {
  certificateNumber: string;
  dispatchNo?: string;
  type: string;
  title: string;
  citizenName: string;
  panchayatName: string;
  taluka?: string;
  district: string;
  state: string;
  sarpanchName?: string;
  upSarpanchName?: string;
  panchayatEstDate?: string;
  panchayatEmail?: string;
  panchayatPhone?: string;
  panchayatWebsite?: string;
  issueDate: string;
  validUntil?: string;
  signatoryName: string;
  signatoryDesignation: string;
  verificationCode: string;
  certificateData: Record<string, any>;
}

/**
 * Opens a clean print-ready A4 window (Portrait or Landscape for Namuna 8)
 * preserving exact Marathi (Devanagari) + English bilingual typography,
 * tables, seals, and QR codes for vector-sharp PDF export or printing.
 */
export function printCertificateElement(
  element: HTMLElement,
  cert: CertificateData,
  landscape: boolean = false
): void {
  const printWindow = window.open('', '_blank', 'width=1100,height=850');
  if (!printWindow) {
    window.print();
    return;
  }

  // Collect active stylesheets from the current page so Tailwind classes render identically
  const styleTags = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map(node => node.outerHTML)
    .join('\n');

  const html = `<!DOCTYPE html>
<html lang="mr">
<head>
  <meta charset="UTF-8" />
  <title>${cert.certificateNumber} - ${cert.title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Noto+Sans+Devanagari:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
  ${styleTags}
  <style>
    @page {
      size: A4 ${landscape ? 'landscape' : 'portrait'};
      margin: 6mm;
    }
    html, body {
      background: #ffffff !important;
      margin: 0;
      padding: 0;
      font-family: 'Noto Sans Devanagari', 'Inter', sans-serif !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .print-wrapper {
      display: flex;
      justify-content: center;
      padding: 8px;
    }
    @media print {
      .print-wrapper {
        padding: 0;
      }
      .no-print {
        display: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="no-print" style="background:#0f172a;color:#fff;padding:10px 20px;display:flex;justify-content:space-between;align-items:center;font-family:sans-serif;font-size:13px;">
    <span><strong>${cert.certificateNumber}</strong> — Ready to Print / Save as PDF</span>
    <button onclick="window.print()" style="background:#10b981;color:#fff;border:none;padding:8px 16px;border-radius:8px;font-weight:700;cursor:pointer;">
      Print / Save as PDF
    </button>
  </div>
  <div class="print-wrapper">
    ${element.innerHTML}
  </div>
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 450);
    };
  </script>
</body>
</html>`;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
