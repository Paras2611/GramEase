import { jsPDF } from 'jspdf';

export function generatePaymentReceipt(payment: { id: number, date: Date, amount: number, status: string }) {
  const doc = new jsPDF();
  
  doc.setFontSize(22);
  doc.text('Payment Receipt', 105, 20, { align: 'center' });
  
  doc.setFontSize(14);
  doc.text(`Receipt ID: RCPT-${payment.id.toString().padStart(4, '0')}`, 20, 40);
  doc.text(`Date: ${payment.date.toLocaleDateString()}`, 20, 50);
  doc.text(`Amount: ₹${payment.amount}`, 20, 60);
  doc.text(`Status: ${payment.status}`, 20, 70);
  
  doc.line(20, 80, 190, 80);
  doc.setFontSize(10);
  doc.text('Thank you for your payment.', 105, 90, { align: 'center' });
  
  doc.save(`receipt-${payment.id}.pdf`);
}

export function generateApplicationCopy(schemeTitle: string, data: any) {
  const doc = new jsPDF();
  
  doc.setFontSize(22);
  doc.text('Application Copy', 105, 20, { align: 'center' });
  
  doc.setFontSize(16);
  doc.text(`Scheme: ${schemeTitle}`, 20, 40);
  
  doc.setFontSize(14);
  doc.text(`Applicant Name: ${data.fullName}`, 20, 60);
  doc.text(`Email: ${data.email}`, 20, 70);
  doc.text(`Mobile: ${data.mobileNumber}`, 20, 80);
  doc.text(`Address: ${data.address}`, 20, 90);
  if (data.aadharNumber) {
    doc.text(`Aadhar Number: ${data.aadharNumber}`, 20, 100);
  }
  
  doc.line(20, 110, 190, 110);
  doc.setFontSize(10);
  doc.text('This is a dynamically generated copy of your application.', 105, 120, { align: 'center' });
  
  doc.save(`application-${schemeTitle.replace(/\s+/g, '-').toLowerCase()}.pdf`);
}

export function generateComplaintCopy(data: any) {
  const doc = new jsPDF();
  
  doc.setFontSize(22);
  doc.text('Complaint Receipt', 105, 20, { align: 'center' });
  
  doc.setFontSize(16);
  doc.text(`Title: ${data.title}`, 20, 40);
  
  doc.setFontSize(14);
  doc.text(`Category: ${data.category}`, 20, 60);
  doc.text(`Location: ${data.locationDescription}`, 20, 70);
  doc.text(`Description: ${data.description}`, 20, 80);
  
  doc.line(20, 110, 190, 110);
  doc.setFontSize(10);
  doc.text('This is a dynamically generated copy of your complaint.', 105, 120, { align: 'center' });
  
  doc.save(`complaint-${data.title.replace(/\s+/g, '-').toLowerCase()}.pdf`);
}
