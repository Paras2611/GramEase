import { jsPDF } from 'jspdf';

export interface CertificateData {
  certificateNumber: string;
  type: string;
  title: string;
  citizenName: string;
  panchayatName: string;
  district: string;
  state: string;
  issueDate: string;
  validUntil?: string;
  signatoryName: string;
  signatoryDesignation: string;
  verificationCode: string;
  certificateData: Record<string, any>;
}

export function generateCertificatePDF(cert: CertificateData): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // 1. Decorative Borders
  doc.setDrawColor(26, 54, 93); // Dark Navy Blue
  doc.setLineWidth(2);
  doc.rect(10, 10, pageWidth - 20, pageHeight - 20);

  doc.setDrawColor(221, 107, 32); // Gold / Orange border line
  doc.setLineWidth(0.8);
  doc.rect(13, 13, pageWidth - 26, pageHeight - 26);

  // 2. Corner Ornaments (decorative small rectangles)
  doc.setFillColor(26, 54, 93);
  doc.rect(10, 10, 8, 8, 'F');
  doc.rect(pageWidth - 18, 10, 8, 8, 'F');
  doc.rect(10, pageHeight - 18, 8, 8, 'F');
  doc.rect(pageWidth - 18, pageHeight - 18, 8, 8, 'F');

  // 3. Government / Gram Panchayat Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(100, 116, 139);
  doc.text('GOVERNMENT OF INDIA & STATE RURAL DEVELOPMENT DEPARTMENT', pageWidth / 2, 24, { align: 'center' });

  doc.setFontSize(18);
  doc.setTextColor(30, 41, 59);
  doc.text(cert.panchayatName.toUpperCase(), pageWidth / 2, 33, { align: 'center' });

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`District: ${cert.district} | State: ${cert.state}`, pageWidth / 2, 39, { align: 'center' });

  // Divider Line
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.line(25, 43, pageWidth - 25, 43);

  // 4. Certificate Title Box
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(25, 48, pageWidth - 50, 14, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(194, 65, 12); // Deep orange / amber
  doc.text(cert.title.toUpperCase(), pageWidth / 2, 57, { align: 'center' });

  // 5. Metadata Badges (Cert No & Issue Date)
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text(`Certificate No: ${cert.certificateNumber}`, 25, 70);
  doc.text(`Issue Date: ${cert.issueDate}`, pageWidth - 25, 70, { align: 'right' });

  if (cert.validUntil) {
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text(`Validity: ${cert.validUntil}`, 25, 75);
  }

  // 6. Certificate Specific Body Content
  let currentY = 86;
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);

  const d = cert.certificateData || {};

  if (cert.type === 'citizenship') {
    doc.text('TO WHOMSOEVER IT MAY CONCERN', pageWidth / 2, currentY, { align: 'center' });
    currentY += 10;

    const certText = `This is to certify that Shri/Smt. ${cert.citizenName}, resident of ${d.address || 'the jurisdiction of this Gram Panchayat'}, has been an authentic permanent resident and citizen residing in this village for approximately ${d.residenceYears || 'multiple'} years.`;
    const lines = doc.splitTextToSize(certText, pageWidth - 50);
    doc.text(lines, 25, currentY);
    currentY += lines.length * 6 + 6;

    // Details Grid
    drawKeyValue(doc, 'Applicant Full Name:', cert.citizenName, 25, currentY);
    drawKeyValue(doc, "Father's / Spouse Name:", d.fatherOrSpouseName || 'N/A', 25, currentY + 7);
    drawKeyValue(doc, 'Date of Birth:', d.dob || 'N/A', 25, currentY + 14);
    drawKeyValue(doc, 'Place of Birth:', d.placeOfBirth || 'N/A', 25, currentY + 21);
    drawKeyValue(doc, 'Identity Proof:', `${d.idProofType || 'Aadhaar'} - ${d.idProofNumber || 'Verified'}`, 25, currentY + 28);
    drawKeyValue(doc, 'Purpose:', d.purpose || 'Official Documentation & Citizenship Verification', 25, currentY + 35);
    currentY += 46;

  } else if (cert.type === 'house_ownership') {
    doc.text('CERTIFICATE OF PROPERTY ASSESSMENT & OWNERSHIP (GHAR PATTI)', pageWidth / 2, currentY, { align: 'center' });
    currentY += 10;

    const certText = `This is to officially certify that the property detailed below is recorded in the official Gram Panchayat Property Assessment Register (Namuna 8 / Form 8) in the name of the registered owner Shri/Smt. ${d.ownerName || cert.citizenName}.`;
    const lines = doc.splitTextToSize(certText, pageWidth - 50);
    doc.text(lines, 25, currentY);
    currentY += lines.length * 6 + 6;

    // Property Details
    drawKeyValue(doc, 'Registered Owner:', d.ownerName || cert.citizenName, 25, currentY);
    drawKeyValue(doc, 'House / Property No:', d.houseNo || 'N/A', 25, currentY + 7);
    drawKeyValue(doc, 'Survey / Gat No:', d.surveyGatNo || 'N/A', 25, currentY + 14);
    drawKeyValue(doc, 'Property Type:', d.propertyType || 'Residential Building', 25, currentY + 21);
    drawKeyValue(doc, 'Built-up / Land Area:', d.areaSqFt || 'N/A', 25, currentY + 28);
    drawKeyValue(doc, 'Ward / Division:', d.wardNo || 'Main Ward', 25, currentY + 35);
    
    if (d.boundaries) {
      drawKeyValue(doc, 'Boundaries - North:', d.boundaries.north || 'Road', 25, currentY + 42);
      drawKeyValue(doc, 'Boundaries - South:', d.boundaries.south || 'Adjacent Plot', 25, currentY + 49);
      drawKeyValue(doc, 'Boundaries - East:', d.boundaries.east || 'Private Property', 25, currentY + 56);
      drawKeyValue(doc, 'Boundaries - West:', d.boundaries.west || 'Main Road', 25, currentY + 63);
      currentY += 72;
    } else {
      currentY += 44;
    }

  } else if (cert.type === 'birth') {
    doc.text('CERTIFICATE OF BIRTH', pageWidth / 2, currentY, { align: 'center' });
    currentY += 10;

    const certText = `Issued under Section 12/17 of the Registration of Births and Deaths Act, 1969. This is to certify that the following information has been taken from the original record of birth which is in the register for ${cert.panchayatName}.`;
    const lines = doc.splitTextToSize(certText, pageWidth - 50);
    doc.text(lines, 25, currentY);
    currentY += lines.length * 6 + 6;

    drawKeyValue(doc, "Child's Full Name:", d.childName || cert.citizenName, 25, currentY);
    drawKeyValue(doc, 'Gender:', d.gender || 'N/A', 25, currentY + 7);
    drawKeyValue(doc, 'Date of Birth:', d.dob || 'N/A', 25, currentY + 14);
    drawKeyValue(doc, 'Time of Birth:', d.tob || 'N/A', 25, currentY + 21);
    drawKeyValue(doc, 'Place of Birth:', d.placeOfBirth || 'Primary Health Centre', 25, currentY + 28);
    drawKeyValue(doc, "Father's Name:", d.fatherName || 'N/A', 25, currentY + 35);
    drawKeyValue(doc, "Mother's Name:", d.motherName || 'N/A', 25, currentY + 42);
    drawKeyValue(doc, 'Hospital / Slip No:', d.registrationSlipNo || d.hospitalName || 'Official PHC Register', 25, currentY + 49);
    currentY += 58;

  } else if (cert.type === 'death') {
    doc.text('CERTIFICATE OF DEATH', pageWidth / 2, currentY, { align: 'center' });
    currentY += 10;

    const certText = `Issued under Section 12/17 of the Registration of Births and Deaths Act, 1969. This is to certify that the following information has been recorded in the permanent death register of ${cert.panchayatName}.`;
    const lines = doc.splitTextToSize(certText, pageWidth - 50);
    doc.text(lines, 25, currentY);
    currentY += lines.length * 6 + 6;

    drawKeyValue(doc, 'Deceased Full Name:', d.deceasedName || cert.citizenName, 25, currentY);
    drawKeyValue(doc, 'Gender & Age:', `${d.gender || 'N/A'}, Age: ${d.age || 'N/A'} yrs`, 25, currentY + 7);
    drawKeyValue(doc, 'Date of Death:', d.dateOfDeath || 'N/A', 25, currentY + 14);
    drawKeyValue(doc, 'Place of Death:', d.placeOfDeath || 'N/A', 25, currentY + 21);
    drawKeyValue(doc, 'Cause of Death:', d.causeOfDeath || 'Natural / Medical', 25, currentY + 28);
    drawKeyValue(doc, "Father's / Spouse's Name:", d.fatherOrSpouseName || 'N/A', 25, currentY + 35);
    drawKeyValue(doc, 'Informant Name & Relation:', `${d.informantName || 'N/A'} (${d.informantRelation || 'Relative'})`, 25, currentY + 42);
    currentY += 52;

  } else {
    // General / Income / Caste
    doc.text(`${cert.title.toUpperCase()}`, pageWidth / 2, currentY, { align: 'center' });
    currentY += 10;

    const certText = `This is to certify that the records and information for ${cert.citizenName} have been duly verified in accordance with the rules and regulations of this Gram Panchayat.`;
    const lines = doc.splitTextToSize(certText, pageWidth - 50);
    doc.text(lines, 25, currentY);
    currentY += lines.length * 6 + 8;

    Object.entries(d).forEach(([key, val], idx) => {
      if (typeof val === 'string' || typeof val === 'number') {
        const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
        drawKeyValue(doc, `${label}:`, String(val), 25, currentY + (idx * 7));
      }
    });
    currentY += Object.keys(d).length * 7 + 10;
  }

  // 7. Security / Verification Disclaimer Box
  currentY = Math.max(currentY + 10, pageHeight - 75);

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(25, currentY, pageWidth - 50, 20, 2, 2, 'FD');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('DIGITAL VERIFICATION & AUTHENTICITY NOTICE', 28, currentY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Digital Verification Code: ${cert.verificationCode}`, 28, currentY + 10);
  doc.text('This is a digitally issued, tamper-evident certificate by GramEase. No physical stamp required.', 28, currentY + 15);

  // 8. Signatures & Seal Section
  currentY += 32;

  // Gram Panchayat Digital Seal (circular badge)
  doc.setDrawColor(30, 58, 138);
  doc.setLineWidth(1);
  doc.circle(50, currentY + 2, 12);
  doc.setFontSize(6);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 58, 138);
  doc.text('GRAM PANCHAYAT', 50, currentY, { align: 'center' });
  doc.text('OFFICIAL SEAL', 50, currentY + 4, { align: 'center' });

  // Authorized Signatory
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(cert.signatoryName, pageWidth - 30, currentY, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(cert.signatoryDesignation, pageWidth - 30, currentY + 5, { align: 'right' });
  doc.text(cert.panchayatName, pageWidth - 30, currentY + 10, { align: 'right' });

  // Save the PDF
  const filename = `${cert.certificateNumber.replace(/[^a-zA-Z0-9_-]/g, '_')}.pdf`;
  doc.save(filename);
}

function drawKeyValue(doc: jsPDF, key: string, value: string, x: number, y: number): void {
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text(key, x, y);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(value, x + 55, y);
}
