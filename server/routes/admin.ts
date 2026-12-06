import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { authenticate, requireRole, AuthenticatedRequest } from '../auth.js';
import { Panchayat, User, ActivityLog } from '../types.js';

const router = Router();

// Protect all admin routes
router.use(authenticate, requireRole('admin'));

// 1. Analysis Dashboard
router.get('/analysis', (_req, res: Response) => {
  const analysis = db.getAdminAnalysis();
  res.json({ success: true, data: analysis });
});

// 2. Panchayats Management
router.get('/panchayats', (_req, res: Response) => {
  const panchayats = db.getAllPanchayats();
  res.json({ success: true, panchayats });
});

// Approve Panchayat creation request
router.post('/panchayats/:id/approve', (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const panchayat = db.getPanchayatById(id);

  if (!panchayat) {
    res.status(404).json({ success: false, message: 'Panchayat not found.' });
    return;
  }

  const now = new Date().toISOString();
  db.updatePanchayat(id, { status: 'approved', approvedAt: now, rejectionReason: undefined });

  // Also approve corresponding panchayat users
  const users = db.getAllUsers().filter(u => u.panchayatId === id && u.role === 'panchayat');
  for (const user of users) {
    db.updateUser(user.id, { status: 'approved', rejectionReason: undefined });
  }

  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    type: 'panchayat_approved',
    description: `Gram Panchayat "${panchayat.name}" was approved by Administrator ${req.user!.name}.`,
    actorRole: 'admin',
    actorName: req.user!.name,
    targetId: panchayat.id,
    panchayatId: panchayat.id,
    timestamp: now
  };
  db.addActivity(activity);

  res.json({
    success: true,
    message: `Panchayat "${panchayat.name}" has been approved successfully. Officials can now login and manage citizens.`,
    panchayat: db.getPanchayatById(id)
  });
});

// Reject Panchayat creation request
router.post('/panchayats/:id/reject', (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { reason = 'Verification documents could not be authenticated.' } = req.body;
  const panchayat = db.getPanchayatById(id);

  if (!panchayat) {
    res.status(404).json({ success: false, message: 'Panchayat not found.' });
    return;
  }

  const now = new Date().toISOString();
  db.updatePanchayat(id, { status: 'rejected', rejectionReason: reason });

  const users = db.getAllUsers().filter(u => u.panchayatId === id && u.role === 'panchayat');
  for (const user of users) {
    db.updateUser(user.id, { status: 'rejected', rejectionReason: reason });
  }

  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    type: 'panchayat_rejected',
    description: `Panchayat "${panchayat.name}" was rejected. Reason: ${reason}`,
    actorRole: 'admin',
    actorName: req.user!.name,
    targetId: panchayat.id,
    panchayatId: panchayat.id,
    timestamp: now
  };
  db.addActivity(activity);

  res.json({
    success: true,
    message: `Panchayat "${panchayat.name}" registration was rejected.`,
    panchayat: db.getPanchayatById(id)
  });
});

// Admin directly creates / adds a new Panchayat
router.post('/panchayats', (req: AuthenticatedRequest, res: Response) => {
  const {
    name,
    code,
    district,
    taluka,
    state = 'Maharashtra',
    pincode,
    sarpanchName,
    gramSevakName,
    contactPhone,
    contactEmail,
    officeAddress,
    password = 'panchayat123',
    username
  } = req.body;

  if (!name || !district || !contactEmail || !sarpanchName || !gramSevakName) {
    res.status(400).json({ success: false, message: 'Required fields missing for Panchayat creation.' });
    return;
  }

  const cleanEmail = contactEmail.trim().toLowerCase();
  const cleanUsername = (username || contactEmail).trim().toLowerCase();
  const cleanCode = (code || `GP-${district.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`).trim().toUpperCase();

  if (db.findUserByEmail(cleanEmail) || db.findUserByUsername(cleanUsername)) {
    res.status(400).json({ success: false, message: 'User with this email or username already exists.' });
    return;
  }

  const now = new Date().toISOString();
  const panchayatId = `panchayat-${Date.now()}`;
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync(password, salt);

  const newPanchayat: Panchayat = {
    id: panchayatId,
    name: name.trim(),
    code: cleanCode,
    district: district.trim(),
    taluka: (taluka || '').trim(),
    state: state.trim(),
    pincode: (pincode || '').trim(),
    sarpanchName: sarpanchName.trim(),
    gramSevakName: gramSevakName.trim(),
    contactPhone: (contactPhone || '').trim(),
    contactEmail: cleanEmail,
    officeAddress: (officeAddress || '').trim(),
    status: 'approved', // Directly approved since created by Admin
    approvedAt: now,
    createdAt: now,
    updatedAt: now
  };

  const newUser: User = {
    id: `usr-${Date.now()}`,
    role: 'panchayat',
    username: cleanUsername,
    email: cleanEmail,
    password: hashedPassword,
    name: `${gramSevakName} (${name})`,
    phone: contactPhone || '',
    status: 'approved',
    panchayatId: panchayatId,
    address: officeAddress || '',
    createdAt: now,
    updatedAt: now
  };

  db.createPanchayat(newPanchayat);
  db.createUser(newUser);

  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    type: 'panchayat_created',
    description: `Administrator ${req.user!.name} created Panchayat "${newPanchayat.name}" directly.`,
    actorRole: 'admin',
    actorName: req.user!.name,
    targetId: newPanchayat.id,
    panchayatId: newPanchayat.id,
    timestamp: now
  };
  db.addActivity(activity);

  res.status(201).json({
    success: true,
    message: `Panchayat "${newPanchayat.name}" created and activated directly.`,
    panchayat: newPanchayat
  });
});

// 3. Citizens Management for Admin
router.get('/citizens', (_req, res: Response) => {
  const citizens = db.getAllCitizens();
  const panchayats = db.getAllPanchayats();
  const panchayatMap = new Map(panchayats.map(p => [p.id, p.name]));

  const enriched = citizens.map(c => ({
    ...c,
    panchayatName: c.panchayatId ? panchayatMap.get(c.panchayatId) || 'Unknown' : 'Unassigned'
  }));

  res.json({ success: true, citizens: enriched });
});

// Admin directly adds citizen to any Panchayat
router.post('/citizens', (req: AuthenticatedRequest, res: Response) => {
  const { name, email, phone, password = 'citizen123', panchayatId, aadhaar, address, username } = req.body;

  if (!name || !email || !panchayatId) {
    res.status(400).json({ success: false, message: 'Name, email, and Panchayat selection are required.' });
    return;
  }

  const panchayat = db.getPanchayatById(panchayatId);
  if (!panchayat) {
    res.status(400).json({ success: false, message: 'Selected Panchayat not found.' });
    return;
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanUsername = (username || email).trim().toLowerCase();

  if (db.findUserByEmail(cleanEmail) || db.findUserByUsername(cleanUsername)) {
    res.status(400).json({ success: false, message: 'User with this email/username already exists.' });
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
    status: 'approved', // Directly approved by Admin
    panchayatId: panchayat.id,
    aadhaar: (aadhaar || '').trim(),
    address: (address || '').trim(),
    createdAt: now,
    updatedAt: now
  };

  db.createUser(newCitizen);

  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    type: 'citizen_approved',
    description: `Administrator ${req.user!.name} created & enrolled Citizen "${newCitizen.name}" under "${panchayat.name}".`,
    actorRole: 'admin',
    actorName: req.user!.name,
    targetId: newCitizen.id,
    panchayatId: panchayat.id,
    timestamp: now
  };
  db.addActivity(activity);

  res.status(201).json({
    success: true,
    message: `Citizen "${newCitizen.name}" added and activated successfully under ${panchayat.name}.`,
    citizen: newCitizen
  });
});

// Admin approves citizen
router.post('/citizens/:id/approve', (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const citizen = db.findUserById(id);

  if (!citizen || citizen.role !== 'citizen') {
    res.status(404).json({ success: false, message: 'Citizen not found.' });
    return;
  }

  db.updateUser(id, { status: 'approved', rejectionReason: undefined });

  const activity: ActivityLog = {
    id: `act-${Date.now()}`,
    type: 'citizen_approved',
    description: `Citizen "${citizen.name}" was approved by Administrator ${req.user!.name}.`,
    actorRole: 'admin',
    actorName: req.user!.name,
    targetId: citizen.id,
    panchayatId: citizen.panchayatId,
    timestamp: new Date().toISOString()
  };
  db.addActivity(activity);

  res.json({
    success: true,
    message: `Citizen "${citizen.name}" approved successfully.`,
    citizen: db.findUserById(id)
  });
});

// 4. Global Applications & Certificates
router.get('/applications', (_req, res: Response) => {
  const applications = db.getAllApplications();
  res.json({ success: true, applications });
});

router.get('/certificates', (_req, res: Response) => {
  const certificates = db.getAllCertificates();
  res.json({ success: true, certificates });
});

// 5. Activity Audit Trail
router.get('/activities', (_req, res: Response) => {
  const activities = db.getRecentActivities(100);
  res.json({ success: true, activities });
});

// 6. User Data Surveillance & Active Session Management
router.get('/sessions', (_req, res: Response) => {
  const sessions = db.getAllSessions();
  const users = db.getAllUsers().map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    username: u.username,
    role: u.role,
    panchayatRole: u.panchayatRole,
    panchayatId: u.panchayatId,
    phone: u.phone,
    aadhaar: u.aadhaar,
    status: u.status,
    createdAt: u.createdAt
  }));
  const nowMs = Date.now();
  const activeSessions = sessions.filter(s => s.status === 'active' && new Date(s.expiresAt).getTime() > nowMs);
  res.json({
    success: true,
    sessions,
    users,
    summary: {
      totalTracked: sessions.length,
      activeCount: activeSessions.length,
      terminatedCount: sessions.filter(s => s.status === 'terminated').length,
      citizenActive: activeSessions.filter(s => s.role === 'citizen').length,
      panchayatActive: activeSessions.filter(s => s.role === 'panchayat').length
    }
  });
});

// Terminate a specific user session immediately
router.post('/sessions/:sid/terminate', (req: AuthenticatedRequest, res: Response) => {
  const { sid } = req.params;
  if (req.sessionId && req.sessionId === sid) {
    res.status(400).json({ success: false, message: 'Cannot terminate your own active Admin session.' });
    return;
  }

  const terminated = db.terminateSession(sid, req.user!.name);
  if (!terminated) {
    res.status(404).json({ success: false, message: 'Session not found.' });
    return;
  }

  db.addActivity({
    id: `act-${Date.now()}`,
    type: 'session_terminated',
    description: `Administrator ${req.user!.name} terminated session ${sid} for ${terminated.userName} (${terminated.role}).`,
    actorRole: 'admin',
    actorName: req.user!.name,
    targetId: terminated.userId,
    panchayatId: terminated.panchayatId,
    timestamp: new Date().toISOString()
  });

  res.json({
    success: true,
    message: `Session for ${terminated.userName} has been terminated immediately.`,
    session: terminated
  });
});

// Terminate all active sessions for a given user
router.post('/users/:id/terminate-sessions', (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const target = db.findUserById(id);
  if (!target) {
    res.status(404).json({ success: false, message: 'User not found.' });
    return;
  }
  if (req.user!.id === id) {
    res.status(400).json({ success: false, message: 'Cannot terminate your own active Admin sessions.' });
    return;
  }

  const count = db.terminateUserSessions(id, req.user!.name);
  db.addActivity({
    id: `act-${Date.now()}`,
    type: 'session_terminated',
    description: `Administrator ${req.user!.name} force-terminated ${count} active session(s) for ${target.name}.`,
    actorRole: 'admin',
    actorName: req.user!.name,
    targetId: target.id,
    panchayatId: target.panchayatId,
    timestamp: new Date().toISOString()
  });

  res.json({
    success: true,
    message: `Terminated ${count} active session(s) for ${target.name}.`,
    terminatedCount: count
  });
});

export default router;
