import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { authenticate, requireRole, AuthenticatedRequest } from '../auth.js';
import { User, CertificateApplication, IssuedCertificate, ActivityLog, CertificateType } from '../types.js';

const router = Router();

// Protect all panchayat routes
router.use(authenticate, requireRole('panchayat'));

// Only Sarpanch can approve/reject citizens, approve/allocate certificates, or add Panchayat members.
// Panchayat Members (panchayatRole === 'member') can create & edit forms only.
function requireSarpanch(req: AuthenticatedRequest, res: Response, next: Function): void {
  const subRole = req.user?.panchayatRole || 'sarpanch';
  if (subRole !== 'sarpanch') {
    res.status(403).json({
      success: false,
      message: 'Approval restricted: Only the Sarpanch can approve or allocate. Panchayat Members can create and edit forms only.'
    });
    return;
  }
  next();
}

function getCertificateTitle(type: CertificateType): string {
  switch (type) {
    case 'citizenship':
      return 'रहिवाशी दाखला / Residence & Citizenship Certificate';
    case 'house_ownership':
      return 'नमुना ८ नियम / House Ownership & Tax Assessment (Namuna 8)';
    case 'birth':
      return 'जन्म प्रमाणपत्र / BIRTH CERTIFICATE (Form-5)';
    case 'death':
      return 'मृत्यू प्रमाणपत्र / DEATH CERTIFICATE (Form-6)';
    case 'marriage':
      return 'विवाह नोंदणीचे प्रमाणपत्र / MARRIAGE CERTIFICATE (Form-E)';
    case 'business':
      return 'व्यवसाय दाखला / Business & Trade Certificate';
    case 'population':
      return 'लोकसंख्या दाखला / Population Certificate';
    case 'income':
      return 'Certificate of Annual Family Income';
    case 'caste':
      return 'Gram Panchayat Caste Verification Certificate';
    default:
      return 'Official Gram Panchayat Certificate';
  }
}

function getPanchayatInitials(panchayatName: string): string {
  const words = (panchayatName || 'GP')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'GP';
  return words.map(w => w[0].toUpperCase()).join('');
}

function generateCertificateNumber(type: CertificateType, panchayatName: string): string {
  const prefixMap: Record<CertificateType, string> = {
    citizenship: 'RES',
    house_ownership: 'NAM8',
    birth: 'BIRTH',
    death: 'DEATH',
    marriage: 'MARR',
    business: 'BUS',
    population: 'POP',
    income: 'INC',
    caste: 'CST'
  };
  const initials = getPanchayatInitials(panchayatName);
  const typeCode = prefixMap[type] || 'GEN';
  const year = new Date().getFullYear();
  const randomSuffix = Math.floor(100000 + Math.random() * 900000);
  return `${initials}-${typeCode}-${year}-${randomSuffix}`;
}

function buildIssuedCertificate(params: {
  type: CertificateType;
  panchayat: any;
  citizenId: string;
  citizenName: string;
  certificateData: Record<string, any>;
  signatoryFallback: string;
  applicationId?: string;
  validUntil?: string;
}): IssuedCertificate {
  const { type, panchayat, citizenId, citizenName, certificateData, signatoryFallback, applicationId, validUntil } = params;
  const now = new Date().toISOString();
  const initials = getPanchayatInitials(panchayat.name);
  const certId = `CERT-${initials}-${type.toUpperCase()}-${Date.now().toString().slice(-6)}`;
  const certNumber = generateCertificateNumber(type, panchayat.name);
  const dispatchNo = `${Math.floor(100000000000 + Math.random() * 900000000000)}`;
  const verificationCode = `${initials}-VRF-${type.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-4)}`;

  const isSarpanchSigned = type === 'citizenship' || type === 'business';
  const signatoryName = isSarpanchSigned
    ? (panchayat.sarpanchName || signatoryFallback)
    : (panchayat.gramSevakName || signatoryFallback);
  const signatoryDesignation = isSarpanchSigned
    ? 'सरपंच / Sarpanch'
    : (type === 'birth' || type === 'death' || type === 'marriage')
      ? 'निबंधक / Registrar (Birth, Death & Marriage)'
      : 'ग्रामविकास अधिकारी / Gram Vikas Adhikari';

  return {
    id: certId,
    certificateNumber: certNumber,
    dispatchNo,
    applicationId,
    type,
    title: getCertificateTitle(type),
    citizenId,
    citizenName,
    panchayatId: panchayat.id,
    panchayatName: panchayat.name,
    taluka: panchayat.taluka || 'वाळवा',
    district: panchayat.district,
    state: panchayat.state,
    sarpanchName: panchayat.sarpanchName,
    upSarpanchName: panchayat.upSarpanchName || 'श्री. सचिन माधवराव देसाई',
    panchayatEstDate: panchayat.estDate || '१५/१/१९४१',
    panchayatEmail: panchayat.contactEmail,
    panchayatPhone: panchayat.contactPhone,
    panchayatWebsite: panchayat.website || '',
    issueDate: now.split('T')[0],
    validUntil: validUntil || (['citizenship', 'birth', 'death', 'marriage'].includes(type) ? 'Permanent / Lifetime' : '1 Year from Issue Date'),
    signatoryName,
    signatoryDesignation,
    verificationCode,
    certificateData,
    status: 'active',
    createdAt: now
  };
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

// Approve citizen registration request ("users to their panchayt respectively") — SARPANCH ONLY
router.post('/citizens/:id/approve', requireSarpanch, (req: AuthenticatedRequest, res: Response) => {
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

// Reject citizen registration request — SARPANCH ONLY
router.post('/citizens/:id/reject', requireSarpanch, (req: AuthenticatedRequest, res: Response) => {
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

// Create a certificate application form on behalf of a citizen (Panchayat Member & Sarpanch)
router.post('/applications', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId!;
  const { citizenId, type, data, remarks } = req.body;

  if (!citizenId || !type || !data) {
    res.status(400).json({ success: false, message: 'Citizen, certificate type, and form data are required.' });
    return;
  }

  const citizen = db.findUserById(citizenId);
  if (!citizen || citizen.role !== 'citizen' || citizen.panchayatId !== panchayatId) {
    res.status(404).json({ success: false, message: 'Citizen not found in this Gram Panchayat.' });
    return;
  }

  const now = new Date().toISOString();
  const newApp: CertificateApplication = {
    id: `APP-${Date.now().toString().slice(-6)}`,
    type,
    citizenId: citizen.id,
    panchayatId,
    applicantName: citizen.name,
    applicantPhone: citizen.phone,
    applicantEmail: citizen.email,
    status: 'pending',
    data,
    documents: [],
    remarks: remarks || `Form prepared by ${req.user!.name} — awaiting Sarpanch approval.`,
    appliedAt: now
  };

  db.createApplication(newApp);

  db.addActivity({
    id: `act-${Date.now()}`,
    type: 'application_submitted',
    description: `${req.user!.name} created ${type.replace('_', ' ').toUpperCase()} form for ${citizen.name} (Pending Sarpanch Approval).`,
    actorRole: 'panchayat',
    actorName: req.user!.name,
    targetId: newApp.id,
    panchayatId,
    timestamp: now
  });

  res.status(201).json({
    success: true,
    message: `Form created for ${citizen.name} and queued for Sarpanch approval.`,
    application: newApp
  });
});

// Edit a pending certificate application form (Panchayat Member & Sarpanch)
router.put('/applications/:id', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId!;
  const { id } = req.params;
  const { data, remarks } = req.body;

  const app = db.getApplicationById(id);
  if (!app) {
    res.status(404).json({ success: false, message: 'Application not found.' });
    return;
  }

  if (app.panchayatId !== panchayatId) {
    res.status(403).json({ success: false, message: 'This application does not belong to your Gram Panchayat.' });
    return;
  }

  const appCitizen = db.findUserById(app.citizenId);
  if (!appCitizen || appCitizen.panchayatId !== panchayatId) {
    res.status(403).json({ success: false, message: 'This citizen belongs to another Gram Panchayat.' });
    return;
  }

  if (app.status !== 'pending') {
    res.status(400).json({ success: false, message: 'Only pending applications can be edited.' });
    return;
  }

  const updated = db.updateApplication(id, {
    data: data ? { ...app.data, ...data } : app.data,
    remarks: remarks !== undefined ? remarks : app.remarks
  });

  res.json({
    success: true,
    message: `Application ${id} updated successfully. Awaiting Sarpanch approval.`,
    application: updated
  });
});

// Approve & Allocate Certificate from an application — SARPANCH ONLY
router.post('/applications/:id/approve', requireSarpanch, (req: AuthenticatedRequest, res: Response) => {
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

  const citizen = db.findUserById(app.citizenId);
  if (!citizen || citizen.panchayatId !== panchayatId) {
    res.status(403).json({ success: false, message: 'Cross-village approval blocked: This citizen belongs to another Gram Panchayat.' });
    return;
  }

  if (app.status !== 'pending') {
    res.status(400).json({ success: false, message: `Application ${id} is already ${app.status}.` });
    return;
  }

  const panchayat = db.getPanchayatById(panchayatId)!;
  const now = new Date().toISOString();
  const newCertificate = buildIssuedCertificate({
    type: app.type,
    panchayat,
    citizenId: app.citizenId,
    citizenName: app.applicantName,
    certificateData: app.data,
    signatoryFallback: req.user!.name,
    applicationId: app.id,
    validUntil
  });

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
    message: `Certificate allocated successfully! Certificate Number: ${newCertificate.certificateNumber}`,
    certificate: newCertificate,
    application: db.getApplicationById(id)
  });
});

// Reject Certificate Application — SARPANCH ONLY
router.post('/applications/:id/reject', requireSarpanch, (req: AuthenticatedRequest, res: Response) => {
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

// Direct Allocation: Panchayat directly issues/allocates certificate to a citizen — SARPANCH ONLY
router.post('/allocate-certificate', requireSarpanch, (req: AuthenticatedRequest, res: Response) => {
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
  const newCertificate = buildIssuedCertificate({
    type,
    panchayat,
    citizenId: citizen.id,
    citizenName: citizen.name,
    certificateData,
    signatoryFallback: req.user!.name,
    validUntil
  });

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
    message: `Certificate allocated successfully to ${citizen.name}! Certificate No: ${newCertificate.certificateNumber}`,
    certificate: newCertificate
  });
});

// 4. Issued Certificates
router.get('/certificates', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId!;
  const certificates = db.getCertificatesByPanchayat(panchayatId);
  res.json({ success: true, certificates });
});

// 5. Panchayat Members Management
router.get('/members', (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId!;
  const members = db.getMembersByPanchayat(panchayatId).map(({ password: _pw, ...safe }) => safe);
  res.json({ success: true, members });
});

// Add a new Panchayat Member (can create/edit forms, cannot approve) — SARPANCH ONLY
router.post('/members', requireSarpanch, (req: AuthenticatedRequest, res: Response) => {
  const panchayatId = req.user!.panchayatId!;
  const { name, email, phone, password = 'member123', address } = req.body;

  if (!name || !email) {
    res.status(400).json({ success: false, message: 'Member name and email are required.' });
    return;
  }

  const cleanEmail = email.trim().toLowerCase();
  if (db.findUserByEmail(cleanEmail)) {
    res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    return;
  }

  const now = new Date().toISOString();
  const salt = bcrypt.genSaltSync(10);
  const newMember: User = {
    id: `usr-mem-${Date.now()}`,
    role: 'panchayat',
    panchayatRole: 'member',
    username: cleanEmail,
    email: cleanEmail,
    password: bcrypt.hashSync(password, salt),
    name: `${name.trim()} (Panchayat Member)`,
    phone: (phone || '').trim(),
    status: 'approved',
    panchayatId,
    address: (address || '').trim(),
    createdAt: now,
    updatedAt: now
  };

  db.createUser(newMember);

  db.addActivity({
    id: `act-${Date.now()}`,
    type: 'citizen_approved',
    description: `Sarpanch ${req.user!.name} added Panchayat Member "${newMember.name}".`,
    actorRole: 'panchayat',
    actorName: req.user!.name,
    targetId: newMember.id,
    panchayatId,
    timestamp: now
  });

  const { password: _pw, ...safeMember } = newMember;
  res.status(201).json({
    success: true,
    message: `Panchayat Member "${name}" added successfully. They can create and edit user forms.`,
    member: safeMember
  });
});

export default router;
