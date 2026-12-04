import { Router, Response } from 'express';
import { db } from '../db.js';
import { authenticate, requireRole, AuthenticatedRequest } from '../auth.js';
import { CertificateApplication, ActivityLog } from '../types.js';

const router = Router();

// Protect all citizen routes
router.use(authenticate, requireRole('citizen'));

// 1. Citizen Overview
router.get('/overview', (req: AuthenticatedRequest, res: Response) => {
  const citizen = req.user!;
  const panchayat = citizen.panchayatId ? db.getPanchayatById(citizen.panchayatId) : null;
  const applications = db.getApplicationsByCitizen(citizen.id);
  const certificates = db.getCertificatesByCitizen(citizen.id);

  res.json({
    success: true,
    data: {
      citizen: {
        id: citizen.id,
        name: citizen.name,
        email: citizen.email,
        phone: citizen.phone,
        status: citizen.status,
        aadhaar: citizen.aadhaar,
        address: citizen.address
      },
      panchayat: panchayat ? {
        id: panchayat.id,
        name: panchayat.name,
        code: panchayat.code,
        taluka: panchayat.taluka,
        district: panchayat.district,
        state: panchayat.state,
        sarpanchName: panchayat.sarpanchName,
        gramSevakName: panchayat.gramSevakName,
        contactPhone: panchayat.contactPhone,
        officeAddress: panchayat.officeAddress
      } : null,
      stats: {
        totalApplications: applications.length,
        pendingApplications: applications.filter(a => a.status === 'pending').length,
        approvedApplications: applications.filter(a => a.status === 'approved').length,
        rejectedApplications: applications.filter(a => a.status === 'rejected').length,
        issuedCertificatesCount: certificates.length
      }
    }
  });
});

// 2. Applications list
router.get('/applications', (req: AuthenticatedRequest, res: Response) => {
  const citizen = req.user!;
  const applications = db.getApplicationsByCitizen(citizen.id);
  res.json({ success: true, applications });
});

// Apply for a certificate
router.post('/apply', (req: AuthenticatedRequest, res: Response) => {
  const citizen = req.user!;

  if (citizen.status !== 'approved') {
    res.status(403).json({
      success: false,
      message: 'Your citizen registration is not yet approved by your Gram Panchayat. You can only apply for certificates after approval.'
    });
    return;
  }

  if (!citizen.panchayatId) {
    res.status(400).json({ success: false, message: 'No Gram Panchayat assigned to your account.' });
    return;
  }

  const { type, data, documents = [] } = req.body;

  if (!type || !data) {
    res.status(400).json({ success: false, message: 'Certificate type and required form data must be provided.' });
    return;
  }

  const validTypes = ['citizenship', 'house_ownership', 'birth', 'death', 'marriage', 'business', 'population', 'income', 'caste'];
  if (!validTypes.includes(type)) {
    res.status(400).json({ success: false, message: `Invalid certificate type. Allowed: ${validTypes.join(', ')}` });
    return;
  }

  const now = new Date().toISOString();
  const appId = `APP-${Date.now().toString().slice(-6)}`;

  const newApp: CertificateApplication = {
    id: appId,
    type,
    citizenId: citizen.id,
    panchayatId: citizen.panchayatId,
    applicantName: citizen.name,
    applicantPhone: citizen.phone,
    applicantEmail: citizen.email,
    status: 'pending',
    data,
    documents,
    appliedAt: now
  };

  db.createApplication(newApp);

  const panchayat = db.getPanchayatById(citizen.panchayatId);
  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    type: 'application_submitted',
    description: `Citizen ${citizen.name} applied for ${type.replace('_', ' ').toUpperCase()} Certificate under ${panchayat ? panchayat.name : 'Panchayat'}.`,
    actorRole: 'citizen',
    actorName: citizen.name,
    targetId: newApp.id,
    panchayatId: citizen.panchayatId,
    timestamp: now
  };
  db.addActivity(activity);

  res.status(201).json({
    success: true,
    message: `Your application for ${type.replace('_', ' ')} certificate has been submitted to ${panchayat ? panchayat.name : 'your Gram Panchayat'}.`,
    application: newApp
  });
});

// 3. Certificates
router.get('/certificates', (req: AuthenticatedRequest, res: Response) => {
  const citizen = req.user!;
  const certificates = db.getCertificatesByCitizen(citizen.id);
  res.json({ success: true, certificates });
});

router.get('/certificates/:id', (req: AuthenticatedRequest, res: Response) => {
  const citizen = req.user!;
  const cert = db.getCertificateById(req.params.id);

  if (!cert) {
    res.status(404).json({ success: false, message: 'Certificate not found.' });
    return;
  }

  if (cert.citizenId !== citizen.id) {
    res.status(403).json({ success: false, message: 'Unauthorized. This certificate does not belong to you.' });
    return;
  }

  res.json({ success: true, certificate: cert });
});

export default router;
