import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { generateToken, authenticate, AuthenticatedRequest } from '../auth.js';
import { User, Panchayat, ActivityLog } from '../types.js';

const router = Router();

// Public: Get list of approved Panchayats for registration dropdown
router.get('/panchayats', (_req, res) => {
  const list = db.getApprovedPanchayats().map(p => ({
    id: p.id,
    name: p.name,
    code: p.code,
    district: p.district,
    taluka: p.taluka,
    state: p.state
  }));
  res.json({ success: true, panchayats: list });
});

// Register Panchayat -> status: 'pending' (sent to Admin for approval)
router.post('/register-panchayat', (req, res) => {
  try {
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
      password,
      username
    } = req.body;

    if (!name || !district || !contactEmail || !password || !sarpanchName || !gramSevakName) {
      res.status(400).json({ success: false, message: 'All required Panchayat details and credentials must be provided.' });
      return;
    }

    const cleanEmail = contactEmail.trim().toLowerCase();
    const cleanUsername = (username || contactEmail).trim().toLowerCase();
    const cleanCode = (code || `GP-${district.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`).trim().toUpperCase();

    // Check uniqueness
    if (db.findUserByEmail(cleanEmail) || db.findUserByUsername(cleanUsername)) {
      res.status(400).json({ success: false, message: 'An account with this email or username already exists.' });
      return;
    }

    if (db.getPanchayatByCode(cleanCode)) {
      res.status(400).json({ success: false, message: 'A Panchayat with this Code already exists.' });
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
      status: 'pending', // PENDING APPROVAL BY ADMIN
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
      status: 'pending', // PENDING APPROVAL BY ADMIN
      panchayatId: panchayatId,
      panchayatRole: 'sarpanch',
      address: officeAddress || '',
      createdAt: now,
      updatedAt: now
    };

    db.createPanchayat(newPanchayat);
    db.createUser(newUser);

    const activity: ActivityLog = {
      id: `act-${Date.now()}`,
      type: 'panchayat_created',
      description: `New Panchayat "${newPanchayat.name}" registered and is awaiting Admin approval.`,
      actorRole: 'panchayat',
      actorName: newPanchayat.name,
      targetId: newPanchayat.id,
      panchayatId: newPanchayat.id,
      timestamp: now
    };
    db.addActivity(activity);

    res.status(201).json({
      success: true,
      message: 'Gram Panchayat registration submitted successfully! It has been routed to the Chief Administrator for review and approval.',
      panchayat: {
        id: newPanchayat.id,
        name: newPanchayat.name,
        code: newPanchayat.code,
        status: newPanchayat.status
      }
    });
  } catch (error: any) {
    console.error('Panchayat registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during Panchayat registration.', error: error.message });
  }
});

// Register Citizen -> status: 'pending' (sent to respective Panchayat for approval)
router.post('/register-citizen', (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      panchayatId,
      aadhaar,
      address,
      username
    } = req.body;

    if (!name || !email || !password || !phone || !panchayatId) {
      res.status(400).json({ success: false, message: 'Full name, email, phone, password, and Panchayat selection are required.' });
      return;
    }

    // Verify panchayat exists and is approved
    const panchayat = db.getPanchayatById(panchayatId);
    if (!panchayat) {
      res.status(400).json({ success: false, message: 'Selected Gram Panchayat does not exist.' });
      return;
    }

    if (panchayat.status !== 'approved') {
      res.status(400).json({ success: false, message: 'Selected Gram Panchayat is pending approval. You cannot register under it yet.' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = (username || email).trim().toLowerCase();

    if (db.findUserByEmail(cleanEmail) || db.findUserByUsername(cleanUsername)) {
      res.status(400).json({ success: false, message: 'An account with this email or username already exists.' });
      return;
    }

    const now = new Date().toISOString();
    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const newUser: User = {
      id: `usr-cit-${Date.now()}`,
      role: 'citizen',
      username: cleanUsername,
      email: cleanEmail,
      password: hashedPassword,
      name: name.trim(),
      phone: phone.trim(),
      status: 'pending', // PENDING APPROVAL BY PANCHAYAT
      panchayatId: panchayat.id,
      aadhaar: (aadhaar || '').trim(),
      address: (address || '').trim(),
      createdAt: now,
      updatedAt: now
    };

    db.createUser(newUser);

    const activity: ActivityLog = {
      id: `act-${Date.now()}`,
      type: 'citizen_registered',
      description: `Citizen "${newUser.name}" registered under "${panchayat.name}" (Pending Panchayat Approval).`,
      actorRole: 'citizen',
      actorName: newUser.name,
      targetId: newUser.id,
      panchayatId: panchayat.id,
      timestamp: now
    };
    db.addActivity(activity);

    res.status(201).json({
      success: true,
      message: `Citizen registration submitted successfully! Your account has been sent to ${panchayat.name} for verification and approval.`,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        panchayatName: panchayat.name,
        status: newUser.status
      }
    });
  } catch (error: any) {
    console.error('Citizen registration error:', error);
    res.status(500).json({ success: false, message: 'Server error during citizen registration.', error: error.message });
  }
});

// Universal Login
router.post('/login', (req, res) => {
  try {
    const { identifier, password, role } = req.body;

    if (!identifier || !password) {
      res.status(400).json({ success: false, message: 'Email/Username and password are required.' });
      return;
    }

    const user = db.findUserByEmail(identifier) || db.findUserByUsername(identifier);

    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid credentials. User not found.' });
      return;
    }

    if (role && user.role !== role) {
      res.status(403).json({ 
        success: false, 
        message: `Account role mismatch. This account is registered as "${user.role.toUpperCase()}", not "${role.toUpperCase()}".` 
      });
      return;
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid credentials. Incorrect password.' });
      return;
    }

    // Check status
    if (user.status === 'pending') {
      if (user.role === 'panchayat') {
        res.status(403).json({
          success: false,
          status: 'pending',
          message: 'Your Gram Panchayat registration is currently pending review & approval by the Chief Administrator. You will be able to login once approved.'
        });
        return;
      }
      if (user.role === 'citizen') {
        const panchayat = user.panchayatId ? db.getPanchayatById(user.panchayatId) : null;
        res.status(403).json({
          success: false,
          status: 'pending',
          message: `Your Citizen account is currently pending verification and approval by ${panchayat ? panchayat.name : 'your Gram Panchayat'}. Please wait for your Panchayat officer to approve your registration.`
        });
        return;
      }
    }

    if (user.status === 'rejected') {
      res.status(403).json({
        success: false,
        status: 'rejected',
        message: `Your account registration was rejected. Reason: ${user.rejectionReason || 'Details could not be verified'}.`
      });
      return;
    }

    // Active & Approved
    const token = generateToken(user);
    const panchayat = user.panchayatId ? db.getPanchayatById(user.panchayatId) : null;

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        role: user.role,
        name: user.name,
        email: user.email,
        phone: user.phone,
        status: user.status,
        panchayatId: user.panchayatId,
        panchayatRole: user.panchayatRole || (user.role === 'panchayat' ? 'sarpanch' : undefined),
        panchayatName: panchayat ? panchayat.name : undefined,
        panchayatDistrict: panchayat ? panchayat.district : undefined,
        panchayatCode: panchayat ? panchayat.code : undefined,
        aadhaar: user.aadhaar,
        address: user.address
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.', error: error.message });
  }
});

// Get current logged-in user profile
router.get('/me', authenticate, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const panchayat = user.panchayatId ? db.getPanchayatById(user.panchayatId) : null;

  res.json({
    success: true,
    user: {
      id: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
      phone: user.phone,
      status: user.status,
      panchayatId: user.panchayatId,
      panchayatRole: user.panchayatRole || (user.role === 'panchayat' ? 'sarpanch' : undefined),
      panchayatName: panchayat ? panchayat.name : undefined,
      panchayatDistrict: panchayat ? panchayat.district : undefined,
      panchayatCode: panchayat ? panchayat.code : undefined,
      aadhaar: user.aadhaar,
      address: user.address,
      createdAt: user.createdAt
    }
  });
});

// Extend current user session by 10 minutes
router.post('/extend-session', authenticate, (req: AuthenticatedRequest, res: Response) => {
  const user = req.user!;
  const token = generateToken(user);
  res.json({
    success: true,
    message: 'Session extended by 10 minutes.',
    token,
    expiresInSeconds: 600
  });
});

export default router;
