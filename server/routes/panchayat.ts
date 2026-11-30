import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { authenticate, requireRole, AuthenticatedRequest } from '../auth.js';
import { User, CertificateApplication, IssuedCertificate, ActivityLog, CertificateType } from '../types.js';

const router = Router();

// Protect all panchayat routes
router.use(authenticate, requireRole('panchayat'));

function getCertificateTitle(type: CertificateType): string {
  switch (type) {
    case 'citizenship':
      return 'Certificate of Citizenship & Gram Domicile';
    case 'house_ownership':
      return 'Certificate of House Ownership & Property Assessment (Ghar Patti)';
    case 'birth':
      return 'Official Certificate of Birth';
    case 'death':
      return 'Official Certificate of Death';
    case 'income':
      return 'Certificate of Annual Family Income';
    case 'caste':
      return 'Gram Panchayat Caste Verification Certificate';
    default:
      return 'Official Gram Panchayat Certificate';
  }
}

function generateCertificateNumber(type: CertificateType, panchayatCode: string): string {
  const prefixMap: Record<CertificateType, string> = {
    citizenship: 'CIT',
    house_ownership: 'PROP',
    birth: 'BIRTH',
    death: 'DEATH',
    income: 'INC',
    caste: 'CST'
  };
  const typeCode = prefixMap[type] || 'GEN';
  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `${panchayatCode}-${typeCode}-${year}-${randomSuffix}`;
}

// 1. Dashboard statistics
router.get('/dashboard', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId;
  if (!panchayatId) {
    res.status(400).json({ success: false, message: 'User is not linked to any Gram Panchayat.' });
    return;
  }

  const analysis = db.getPanchayatAnalysis(panchayatId);
  res.json({ success: true, data: analysis });
});

// 2. Citizens under this Panchayat
router.get('/citizens', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId;
  if (!panchayatId) {
    res.status(400).json({ success: false, message: 'User has no linked Panchayat.' });
    return;
  }

  const citizens = db.getCitizensByPanchayat(panchayatId);
  res.json({ success: true, citizens });
});

// Approve citizen registration request ("users to their panchayt respectively")
router.post('/citizens/:id/approve', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId;
  const { id } = req.params;
  const citizen = db.findUserById(id);

  if (!citizen || citizen.role !== 'citizen') {
    res.status(404).json({ success: false, message: 'Citizen not found.' });
    return;
  }

  if (citizen.panchayatId !== panchayatId) {
    res.status(403).json({ success: false, message: 'This citizen does not belong to your Gram Panchayat.' });
    return;
  }

  const now = new Date().toISOString();
  db.updateUser(id, { status: 'approved', rejectionReason: undefined });

  const panchayat = db.getPanchayatById(panchayatId);
  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    type: 'citizen_approved',
    description: `Citizen "${citizen.name}" registration approved by ${panchayat ? panchayat.name : 'Panchayat'}.`,
    actorRole: 'panchayat',
    actorName: req.user!.name,
    targetId: citizen.id,
    panchayatId: panchayatId,
    timestamp: now
  };
  db.addActivity(activity);

  res.json({
    success: true,
    message: `Citizen "${citizen.name}" has been approved. They can now login and apply for certificates.`,
    citizen: db.findUserById(id)
  });
});

// Reject citizen registration request
router.post('/citizens/:id/reject', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId;
  const { id } = req.params;
  const { reason = 'Citizen address or Aadhaar details could not be verified by Gram Panchayat.' } = req.body;
  const citizen = db.findUserById(id);

  if (!citizen || citizen.role !== 'citizen') {
    res.status(404).json({ success: false, message: 'Citizen not found.' });
    return;
  }

  if (citizen.panchayatId !== panchayatId) {
    res.status(403).json({ success: false, message: 'This citizen does not belong to your Gram Panchayat.' });
    return;
  }

  db.updateUser(id, { status: 'rejected', rejectionReason: reason });

  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    type: 'citizen_rejected',
    description: `Citizen "${citizen.name}" was rejected by Panchayat. Reason: ${reason}`,
    actorRole: 'panchayat',
    actorName: req.user!.name,
    targetId: citizen.id,
    panchayatId: panchayatId,
    timestamp: new Date().toISOString()
  };
  db.addActivity(activity);

  res.json({
    success: true,
    message: `Citizen "${citizen.name}" registration rejected.`,
    citizen: db.findUserById(id)
  });
});

// Add citizen directly under this Panchayat
router.post('/citizens', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId;
  if (!panchayatId) {
    res.status(400).json({ success: false, message: 'User has no linked Panchayat.' });
    return;
  }

  const { name, email, phone, password = 'citizen123', aadhaar, address, username } = req.body;

  if (!name || !email) {
    res.status(400).json({ success: false, message: 'Name and email are required.' });
    return;
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanUsername = (username || email).trim().toLowerCase();

  if (db.findUserByEmail(cleanEmail) || db.findUserByUsername(cleanUsername)) {
    res.status(400).json({ success: false, message: 'User with this email or username already exists.' });
    return;
  }

  const now = new Date().toISOString();
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync(password, salt);

  const newCitizen: User = {
    id: `usr-cit-${Date.now()}`,
    role: 'citizen',
    username: cleanUsername,
    email: cleanEmail,
    password: hashedPassword,
    name: name.trim(),
    phone: (phone || '').trim(),
    status: 'approved', // Directly enrolled by Panchayat
    panchayatId: panchayatId,
    aadhaar: (aadhaar || '').trim(),
    address: (address || '').trim(),
    createdAt: now,
    updatedAt: now
  };

  db.createUser(newCitizen);

  const panchayat = db.getPanchayatById(panchayatId);
  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    type: 'citizen_approved',
    description: `Panchayat ${panchayat ? panchayat.name : ''} directly enrolled Citizen "${newCitizen.name}".`,
    actorRole: 'panchayat',
    actorName: req.user!.name,
    targetId: newCitizen.id,
    panchayatId: panchayatId,
    timestamp: now
  };
  db.addActivity(activity);

  res.status(201).json({
    success: true,
    message: `Citizen "${newCitizen.name}" created and enrolled successfully.`,
    citizen: newCitizen
  });
});

// 3. Certificate Applications
router.get('/applications', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId;
  if (!panchayatId) {
    res.status(400).json({ success: false, message: 'No linked Panchayat.' });
    return;
  }

  const applications = db.getApplicationsByPanchayat(panchayatId);
  res.json({ success: true, applications });
});

// Approve & Allocate Certificate from an application
router.post('/applications/:id/approve', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId!;
  const { id } = req.params;
  const { remarks, validUntil } = req.body;

  const app = db.getApplicationById(id);
  if (!app) {
    res.status(404).json({ success: false, message: 'Application not found.' });
    return;
  }

  if (app.panchayatId !== panchayatId) {
    res.status(403).json({ success: false, message: 'This application does not belong to your Gram Panchayat.' });
    return;
  }

  const panchayat = db.getPanchayatById(panchayatId)!;
  const now = new Date().toISOString();
  const certId = `CERT-${app.type.toUpperCase()}-${Date.now().toString().slice(-6)}`;
  const certNumber = generateCertificateNumber(app.type, panchayat.code || 'GP');
  const verificationCode = `VRF-${app.type.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-4)}`;

  const newCertificate: IssuedCertificate = {
    id: certId,
    certificateNumber: certNumber,
    applicationId: app.id,
    type: app.type,
    title: getCertificateTitle(app.type),
    citizenId: app.citizenId,
    citizenName: app.applicantName,
    panchayatId: panchayat.id,
    panchayatName: panchayat.name,
    district: panchayat.district,
    state: panchayat.state,
    issueDate: now.split('T')[0],
    validUntil: validUntil || (app.type === 'citizenship' || app.type === 'birth' || app.type === 'death' ? 'Permanent / Lifetime' : '1 Year from Issue Date'),
    signatoryName: panchayat.gramSevakName || req.user!.name,
    signatoryDesignation: 'Gram Sevak / Executive Officer',
    verificationCode,
    certificateData: app.data,
    status: 'active',
    createdAt: now
  };

  db.createCertificate(newCertificate);

  // Update application
  db.updateApplication(app.id, {
    status: 'approved',
    issuedCertificateId: newCertificate.id,
    remarks: remarks || 'Documents verified and certificate allocated successfully.',
    reviewedBy: req.user!.id,
    reviewedAt: now
  });

  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    type: 'certificate_allocated',
    description: `${newCertificate.title} (${newCertificate.certificateNumber}) allocated to ${newCertificate.citizenName} by ${panchayat.name}.`,
    actorRole: 'panchayat',
    actorName: req.user!.name,
    targetId: newCertificate.id,
    panchayatId: panchayat.id,
    timestamp: now
  };
  db.addActivity(activity);

  res.json({
    success: true,
    message: `Certificate allocated successfully! Certificate Number: ${certNumber}`,
    certificate: newCertificate,
    application: db.getApplicationById(id)
  });
});

// Reject Certificate Application
router.post('/applications/:id/reject', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId!;
  const { id } = req.params;
  const { reason = 'Supporting documents are incomplete or could not be verified by Gram Panchayat.' } = req.body;

  const app = db.getApplicationById(id);
  if (!app) {
    res.status(404).json({ success: false, message: 'Application not found.' });
    return;
  }

  if (app.panchayatId !== panchayatId) {
    res.status(403).json({ success: false, message: 'This application does not belong to your Gram Panchayat.' });
    return;
  }

  const now = new Date().toISOString();
  db.updateApplication(app.id, {
    status: 'rejected',
    remarks: reason,
    reviewedBy: req.user!.id,
    reviewedAt: now
  });

  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    type: 'certificate_rejected',
    description: `Certificate application ${app.id} (${app.type}) for ${app.applicantName} was rejected. Reason: ${reason}`,
    actorRole: 'panchayat',
    actorName: req.user!.name,
    targetId: app.id,
    panchayatId: panchayatId,
    timestamp: now
  };
  db.addActivity(activity);

  res.json({
    success: true,
    message: 'Application rejected.',
    application: db.getApplicationById(id)
  });
});

// Direct Allocation: Panchayat directly issues/allocates certificate to a citizen
router.post('/allocate-certificate', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId!;
  const panchayat = db.getPanchayatById(panchayatId);

  if (!panchayat) {
    res.status(400).json({ success: false, message: 'Panchayat not found.' });
    return;
  }

  const { citizenId, type, certificateData, remarks, validUntil } = req.body;

  if (!citizenId || !type || !certificateData) {
    res.status(400).json({ success: false, message: 'Citizen selection, Certificate type, and data are required.' });
    return;
  }

  const citizen = db.findUserById(citizenId);
  if (!citizen || citizen.role !== 'citizen') {
    res.status(404).json({ success: false, message: 'Citizen not found.' });
    return;
  }

  if (citizen.panchayatId !== panchayatId) {
    res.status(403).json({ success: false, message: 'This citizen is not registered under your Gram Panchayat.' });
    return;
  }

  const now = new Date().toISOString();
  const certId = `CERT-${type.toUpperCase()}-${Date.now().toString().slice(-6)}`;
  const certNumber = generateCertificateNumber(type, panchayat.code || 'GP');
  const verificationCode = `VRF-${type.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-4)}`;

  const newCertificate: IssuedCertificate = {
    id: certId,
    certificateNumber: certNumber,
    type,
    title: getCertificateTitle(type),
    citizenId: citizen.id,
    citizenName: citizen.name,
    panchayatId: panchayat.id,
    panchayatName: panchayat.name,
    district: panchayat.district,
    state: panchayat.state,
    issueDate: now.split('T')[0],
    validUntil: validUntil || (type === 'citizenship' || type === 'birth' || type === 'death' ? 'Permanent / Lifetime' : '1 Year from Issue Date'),
    signatoryName: panchayat.gramSevakName || req.user!.name,
    signatoryDesignation: 'Gram Sevak / Executive Officer',
    verificationCode,
    certificateData,
    status: 'active',
    createdAt: now
  };

  db.createCertificate(newCertificate);

  // Also create a completed application record for history
  const application: CertificateApplication = {
    id: `APP-DIR-${Date.now().toString().slice(-6)}`,
    type,
    citizenId: citizen.id,
    panchayatId: panchayat.id,
    applicantName: citizen.name,
    applicantPhone: citizen.phone,
    applicantEmail: citizen.email,
    status: 'approved',
    issuedCertificateId: newCertificate.id,
    data: certificateData,
    documents: [],
    remarks: remarks || 'Direct on-desk certificate allocation by Gram Panchayat Officer.',
    reviewedBy: req.user!.id,
    reviewedAt: now,
    appliedAt: now
  };
  db.createApplication(application);

  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    type: 'certificate_allocated',
    description: `${newCertificate.title} directly issued & allocated to ${citizen.name} by ${panchayat.name}.`,
    actorRole: 'panchayat',
    actorName: req.user!.name,
    targetId: newCertificate.id,
    panchayatId: panchayat.id,
    timestamp: now
  };
  db.addActivity(activity);

  res.status(201).json({
    success: true,
    message: `Certificate allocated successfully to ${citizen.name}! Certificate No: ${certNumber}`,
    certificate: newCertificate
  });
});

// 4. Issued Certificates
router.get('/certificates', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId!;
  const certificates = db.getCertificatesByPanchayat(panchayatId);
  res.json({ success: true, certificates });
});

export default router;
