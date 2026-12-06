import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { DatabaseSchema, User, Panchayat, CertificateApplication, IssuedCertificate, ActivityLog, UserSession } from './types.js';

const DATA_DIR = process.env.DATA_DIR || path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'gramease_db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function buildExtraVillages(now: string): Panchayat[] {
  const specs = [
    { id: 'panchayat-shirpur', name: 'Shirpur Gram Panchayat', code: 'GP-MH-DHL-002', district: 'Dhule', taluka: 'Shirpur', pincode: '425405', sarpanchName: 'Shri. Pravin Borse', gramSevakName: 'Shri. Manoj Patil', contactPhone: '+91 98232 11002', contactEmail: 'shirpur@gramease.gov.in', officeAddress: 'Main Gram Panchayat Bhavan, Shirpur' },
    { id: 'panchayat-khedgaon', name: 'Khedgaon Gram Panchayat', code: 'GP-MH-NSK-003', district: 'Nashik', taluka: 'Dindori', pincode: '422205', sarpanchName: 'Smt. Kavita Pawar', gramSevakName: 'Shri. Nitin Aher', contactPhone: '+91 98233 11003', contactEmail: 'khedgaon@gramease.gov.in', officeAddress: 'Near Bazar Peth, Khedgaon' },
    { id: 'panchayat-pimpalgaon', name: 'Pimpalgaon Gram Panchayat', code: 'GP-MH-PUN-004', district: 'Pune', taluka: 'Junnar', pincode: '410502', sarpanchName: 'Shri. Ganesh Thorat', gramSevakName: 'Smt. Snehal Kulkarni', contactPhone: '+91 98234 11004', contactEmail: 'pimpalgaon@gramease.gov.in', officeAddress: 'Gram Panchayat Karyalaya, Pimpalgaon' },
    { id: 'panchayat-wadgaon', name: 'Wadgaon Gram Panchayat', code: 'GP-MH-SAT-005', district: 'Satara', taluka: 'Karad', pincode: '415110', sarpanchName: 'Smt. Vandana Chavan', gramSevakName: 'Shri. Amol Salunkhe', contactPhone: '+91 98235 11005', contactEmail: 'wadgaon@gramease.gov.in', officeAddress: 'Main Road, Wadgaon' },
    { id: 'panchayat-akluj', name: 'Akluj Gram Panchayat', code: 'GP-MH-SOL-006', district: 'Solapur', taluka: 'Malshiras', pincode: '413101', sarpanchName: 'Shri. Vijayrao Deshmukh', gramSevakName: 'Shri. Deepak Kale', contactPhone: '+91 98236 11006', contactEmail: 'akluj@gramease.gov.in', officeAddress: 'Station Road, Akluj' },
    { id: 'panchayat-kankavli', name: 'Kankavli Gram Panchayat', code: 'GP-MH-SND-007', district: 'Sindhudurg', taluka: 'Kankavli', pincode: '416602', sarpanchName: 'Smt. Prajakta Sawant', gramSevakName: 'Shri. Mahesh Rane', contactPhone: '+91 98237 11007', contactEmail: 'kankavli@gramease.gov.in', officeAddress: 'Tilak Chowk, Kankavli' },
    { id: 'panchayat-ralegansiddhi', name: 'Ralegan Siddhi Gram Panchayat', code: 'GP-MH-AHM-008', district: 'Ahilyanagar', taluka: 'Parner', pincode: '414302', sarpanchName: 'Shri. Jaisingh Mapari', gramSevakName: 'Shri. Santosh Shinde', contactPhone: '+91 98238 11008', contactEmail: 'ralegansiddhi@gramease.gov.in', officeAddress: 'Gram Sabhagruha, Ralegan Siddhi' },
    { id: 'panchayat-hiwarebazar', name: 'Hiware Bazar Gram Panchayat', code: 'GP-MH-AHM-009', district: 'Ahilyanagar', taluka: 'Nagar', pincode: '414005', sarpanchName: 'Shri. Popatrao Pawar', gramSevakName: 'Smt. Rohini Shelke', contactPhone: '+91 98239 11009', contactEmail: 'hiwarebazar@gramease.gov.in', officeAddress: 'Adarsh Gaon Bhavan, Hiware Bazar' },
    { id: 'panchayat-mendhalekha', name: 'Mendha Lekha Gram Panchayat', code: 'GP-MH-GAD-010', district: 'Gadchiroli', taluka: 'Dhanora', pincode: '442606', sarpanchName: 'Shri. Devaji Tofa', gramSevakName: 'Shri. Prakash Madavi', contactPhone: '+91 98240 11010', contactEmail: 'mendhalekha@gramease.gov.in', officeAddress: 'Gram Sabha Office, Mendha Lekha' }
  ];

  return specs.map(s => ({
    ...s,
    state: 'Maharashtra',
    status: 'approved',
    approvedAt: now,
    createdAt: now,
    updatedAt: now
  }));
}

let cache: DatabaseSchema | null = null;

function getEmptySchema(): DatabaseSchema {
  return {
    users: [],
    panchayats: [],
    applications: [],
    certificates: [],
    activities: [],
    sessions: []
  };
}

export function loadDatabase(): DatabaseSchema {
  if (cache) return cache;

  if (fs.existsSync(DB_FILE)) {
    try {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      cache = JSON.parse(data) as DatabaseSchema;
      // Ensure panchayatRole defaults & seed demo member if absent
      let mutated = false;
      for (const u of cache.users) {
        if (u.role === 'panchayat' && !u.panchayatRole) {
          u.panchayatRole = 'sarpanch';
          mutated = true;
        }
      }
      if (!cache.users.some(u => u.id === 'usr-panchayat-member-01') && cache.panchayats.some(p => p.id === 'panchayat-shivajinagar' || p.id === 'panchayat-borgaon')) {
        const now = new Date().toISOString();
        const salt = bcrypt.genSaltSync(10);
        const defaultP = cache.panchayats.find(p => p.id === 'panchayat-borgaon' || p.id === 'panchayat-shivajinagar');
        cache.users.push({
          id: 'usr-panchayat-member-01',
          role: 'panchayat',
          panchayatRole: 'member',
          username: 'borgaon_member',
          email: 'member1@gramease.gov.in',
          password: bcrypt.hashSync('panchayat123', salt),
          name: 'Suresh Kulkarni (Panchayat Member)',
          phone: '+91 98231 99887',
          status: 'approved',
          panchayatId: defaultP?.id || 'panchayat-borgaon',
          address: 'Ward 2, Borgaon Gram Panchayat',
          createdAt: now,
          updatedAt: now
        });
        mutated = true;
      }
      // Migrate legacy Shivaji Nagar demo village to Borgaon
      for (const p of cache.panchayats) {
        if (p.id === 'panchayat-shivajinagar' || p.name === 'Shivaji Nagar Gram Panchayat') {
          p.name = 'Borgaon Gram Panchayat';
          p.code = 'GP-MH-SGL-001';
          p.taluka = 'Walwa';
          p.district = 'Sangli';
          p.pincode = '415413';
          p.officeAddress = 'Main Gram Panchayat Bhavan, Borgaon';
          mutated = true;
        }
      }
      for (const cert of cache.certificates) {
        if (cert.panchayatName === 'Shivaji Nagar Gram Panchayat') {
          cert.panchayatName = 'Borgaon Gram Panchayat';
          cert.taluka = 'Walwa';
          cert.district = 'Sangli';
          mutated = true;
        }
        if (cert.certificateNumber === 'GP-CIT-2026-0042') {
          cert.certificateNumber = 'BGP-CIT-2026-0042';
          mutated = true;
        }
        if (cert.verificationCode === 'VRF-CIT-8842-X9K') {
          cert.verificationCode = 'BGP-VRF-CIT-8842-X9K';
          mutated = true;
        }
      }
      // Ensure 10 approved villages exist
      if (!Array.isArray(cache.sessions)) {
        cache.sessions = [];
        mutated = true;
      }
      const nowIso = new Date().toISOString();
      for (const v of buildExtraVillages(nowIso)) {
        if (!cache.panchayats.some(p => p.id === v.id || p.name.toLowerCase() === v.name.toLowerCase())) {
          cache.panchayats.push(v);
          mutated = true;
        }
      }
      if (mutated) saveDatabase(cache);
      return cache;
    } catch (err) {
      console.error('[DB] Failed to read database file, initializing fresh:', err);
    }
  }

  cache = getEmptySchema();
  seedInitialData(cache);
  saveDatabase(cache);
  return cache;
}

export function saveDatabase(db: DatabaseSchema): void {
  cache = db;
  const tempFile = `${DB_FILE}.tmp.${Date.now()}`;
  try {
    fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), 'utf-8');
    fs.renameSync(tempFile, DB_FILE);
  } catch (error) {
    if (fs.existsSync(tempFile)) {
      try { fs.unlinkSync(tempFile); } catch {}
    }
    console.error('[DB] Error saving database:', error);
  }
}

// Initial seed data with hashed passwords
export function seedInitialData(db: DatabaseSchema): void {
  const now = new Date().toISOString();
  const salt = bcrypt.genSaltSync(10);
  const adminPasswordHash = bcrypt.hashSync('admin123', salt);
  const panchayatPasswordHash = bcrypt.hashSync('panchayat123', salt);
  const citizenPasswordHash = bcrypt.hashSync('citizen123', salt);

  // Default Super Admin
  const adminUser: User = {
    id: 'usr-admin-01',
    role: 'admin',
    username: 'admin',
    email: 'admin@gramease.gov.in',
    password: adminPasswordHash,
    name: 'Chief Administrative Officer',
    phone: '+91 99220 01100',
    status: 'approved',
    address: 'Zilla Parishad Headquarters, Pune',
    createdAt: now,
    updatedAt: now
  };

  // Default Approved Panchayat (Demo Village: Borgaon)
  const panchayat1: Panchayat = {
    id: 'panchayat-borgaon',
    name: 'Borgaon Gram Panchayat',
    code: 'GP-MH-SGL-001',
    district: 'Sangli',
    taluka: 'Walwa',
    state: 'Maharashtra',
    pincode: '415413',
    sarpanchName: 'Smt. Sunanda Deshmukh',
    gramSevakName: 'Shri. Ramesh Jadhav',
    contactPhone: '+91 98231 45678',
    contactEmail: 'panchayat1@gramease.gov.in',
    officeAddress: 'Main Gram Panchayat Bhavan, Borgaon',
    status: 'approved',
    approvedAt: now,
    createdAt: now,
    updatedAt: now
  };

  // Default Pending Panchayat (for admin approval testing)
  const panchayat2: Panchayat = {
    id: 'panchayat-rampur',
    name: 'Rampur Gram Panchayat',
    code: 'GP-MH-SAT-002',
    district: 'Satara',
    taluka: 'Karad',
    state: 'Maharashtra',
    pincode: '415110',
    sarpanchName: 'Shri. Balasaheb Patil',
    gramSevakName: 'Shri. Vikas Shinde',
    contactPhone: '+91 98901 23456',
    contactEmail: 'panchayat2@gramease.gov.in',
    officeAddress: 'Near Primary Health Centre, Rampur',
    status: 'pending',
    createdAt: now,
    updatedAt: now
  };

  // Panchayat Sarpanch User for Borgaon
  const panchayatUser1: User = {
    id: 'usr-panchayat-01',
    role: 'panchayat',
    panchayatRole: 'sarpanch',
    username: 'borgaon_gp',
    email: 'panchayat1@gramease.gov.in',
    password: panchayatPasswordHash,
    name: 'Smt. Sunanda Deshmukh (Sarpanch)',
    phone: '+91 98231 45678',
    status: 'approved',
    panchayatId: panchayat1.id,
    address: 'Borgaon Gram Panchayat Office',
    createdAt: now,
    updatedAt: now
  };

  // Panchayat Member User for Borgaon (can create/edit forms, cannot approve)
  const panchayatMember1: User = {
    id: 'usr-panchayat-member-01',
    role: 'panchayat',
    panchayatRole: 'member',
    username: 'borgaon_member',
    email: 'member1@gramease.gov.in',
    password: panchayatPasswordHash,
    name: 'Suresh Kulkarni (Panchayat Member)',
    phone: '+91 98231 99887',
    status: 'approved',
    panchayatId: panchayat1.id,
    address: 'Ward 2, Borgaon Gram Panchayat',
    createdAt: now,
    updatedAt: now
  };

  // Panchayat User for Rampur (Pending)
  const panchayatUser2: User = {
    id: 'usr-panchayat-02',
    role: 'panchayat',
    panchayatRole: 'sarpanch',
    username: 'rampur_gp',
    email: 'panchayat2@gramease.gov.in',
    password: panchayatPasswordHash,
    name: 'Balasaheb Patil (Sarpanch)',
    phone: '+91 98901 23456',
    status: 'pending',
    panchayatId: panchayat2.id,
    address: 'Rampur Gram Panchayat Office',
    createdAt: now,
    updatedAt: now
  };

  // Approved Citizen under Borgaon
  const citizen1: User = {
    id: 'usr-citizen-01',
    role: 'citizen',
    username: 'rahul_gaikwad',
    email: 'rahul@gmail.com',
    password: citizenPasswordHash,
    name: 'Rahul Gaikwad',
    phone: '+91 98765 43210',
    status: 'approved',
    panchayatId: panchayat1.id,
    aadhaar: '4532 8901 7654',
    address: 'House No. 42, Borgaon Ward 2, Tal. Walwa, Sangli',
    createdAt: now,
    updatedAt: now
  };

  // Pending Citizen under Borgaon (waiting for Panchayat approval)
  const citizen2: User = {
    id: 'usr-citizen-02',
    role: 'citizen',
    username: 'sunita_patil',
    email: 'sunita@gmail.com',
    password: citizenPasswordHash,
    name: 'Sunita Patil',
    phone: '+91 98221 67890',
    status: 'pending',
    panchayatId: panchayat1.id,
    aadhaar: '6789 1234 9876',
    address: 'Gat No. 104, Green Field Road, Borgaon',
    createdAt: now,
    updatedAt: now
  };

  // Sample Applications
  const app1: CertificateApplication = {
    id: 'APP-2026-0001',
    type: 'citizenship',
    citizenId: citizen1.id,
    panchayatId: panchayat1.id,
    applicantName: citizen1.name,
    applicantPhone: citizen1.phone,
    applicantEmail: citizen1.email,
    status: 'approved',
    issuedCertificateId: 'CERT-CIT-2026-0001',
    data: {
      fullName: 'Rahul Gaikwad',
      fatherOrSpouseName: 'Suresh Gaikwad',
      dob: '1996-05-14',
      placeOfBirth: 'Sangli, Maharashtra',
      residenceYears: 28,
      address: 'House No. 42, Borgaon Ward 2, Tal. Walwa, Sangli',
      idProofType: 'Aadhaar Card',
      idProofNumber: '4532 8901 7654',
      purpose: 'Government Job Application & Domicile Proof'
    },
    documents: [
      { name: 'Aadhaar_Card_Proof.pdf', type: 'application/pdf' },
      { name: 'Electricity_Bill_Address_Proof.pdf', type: 'application/pdf' }
    ],
    reviewedBy: panchayatUser1.id,
    reviewedAt: now,
    remarks: 'Verified resident of Borgaon for over 25 years.',
    appliedAt: new Date(Date.now() - 5 * 86400000).toISOString()
  };

  const cert1: IssuedCertificate = {
    id: 'CERT-CIT-2026-0001',
    certificateNumber: 'BGP-CIT-2026-0042',
    applicationId: app1.id,
    type: 'citizenship',
    title: 'Certificate of Citizenship & Gram Domicile',
    citizenId: citizen1.id,
    citizenName: citizen1.name,
    panchayatId: panchayat1.id,
    panchayatName: panchayat1.name,
    taluka: panchayat1.taluka,
    district: panchayat1.district,
    state: panchayat1.state,
    issueDate: new Date().toISOString().split('T')[0],
    validUntil: 'Lifetime / Permanent',
    signatoryName: panchayat1.gramSevakName,
    signatoryDesignation: 'Gram Sevak / Executive Officer',
    verificationCode: 'BGP-VRF-CIT-8842-X9K',
    certificateData: app1.data,
    status: 'active',
    createdAt: now
  };

  const app2: CertificateApplication = {
    id: 'APP-2026-0002',
    type: 'house_ownership',
    citizenId: citizen1.id,
    panchayatId: panchayat1.id,
    applicantName: citizen1.name,
    applicantPhone: citizen1.phone,
    applicantEmail: citizen1.email,
    status: 'pending',
    data: {
      ownerName: 'Rahul Suresh Gaikwad',
      houseNo: 'Plot No. 42-B',
      surveyGatNo: 'Gat No. 112/3',
      propertyType: 'Residential RCC Building',
      areaSqFt: '1,450 sq.ft',
      boundaries: {
        north: 'Internal Road (20ft)',
        south: 'Plot No. 43 (Patil Residence)',
        east: 'Open Gram Panchayat Land',
        west: 'Main Village Road'
      },
      previousTaxReceiptNo: 'TAX-2025-0891',
      wardNo: 'Ward No. 2'
    },
    documents: [
      { name: 'House_Tax_Receipt_2025.pdf', type: 'application/pdf' },
      { name: 'Property_Measurement_Map.pdf', type: 'application/pdf' }
    ],
    appliedAt: new Date(Date.now() - 2 * 86400000).toISOString()
  };

  const app3: CertificateApplication = {
    id: 'APP-2026-0003',
    type: 'birth',
    citizenId: citizen1.id,
    panchayatId: panchayat1.id,
    applicantName: citizen1.name,
    applicantPhone: citizen1.phone,
    applicantEmail: citizen1.email,
    status: 'pending',
    data: {
      childName: 'Aarav Rahul Gaikwad',
      gender: 'Male',
      dob: '2026-01-15',
      tob: '09:45 AM',
      placeOfBirth: 'Primary Health Centre, Borgaon',
      fatherName: 'Rahul Suresh Gaikwad',
      fatherAadhaar: '4532 8901 7654',
      motherName: 'Pooja Rahul Gaikwad',
      motherAadhaar: '9012 3456 7890',
      hospitalName: 'Govt. Rural Hospital / PHC',
      registrationSlipNo: 'PHC-B-2026-104'
    },
    documents: [
      { name: 'Hospital_Birth_Discharge_Slip.pdf', type: 'application/pdf' }
    ],
    appliedAt: new Date(Date.now() - 1 * 86400000).toISOString()
  };

  const activities: ActivityLog[] = [
    {
      id: 'act-001',
      type: 'panchayat_created',
      description: 'Borgaon Gram Panchayat registered and was approved by Admin',
      actorRole: 'admin',
      actorName: 'Chief Administrative Officer',
      targetId: panchayat1.id,
      panchayatId: panchayat1.id,
      timestamp: new Date(Date.now() - 10 * 86400000).toISOString()
    },
    {
      id: 'act-002',
      type: 'panchayat_created',
      description: 'Rampur Gram Panchayat submitted registration request (Pending Approval)',
      actorRole: 'panchayat',
      actorName: 'Rampur Gram Panchayat',
      targetId: panchayat2.id,
      panchayatId: panchayat2.id,
      timestamp: new Date(Date.now() - 3 * 86400000).toISOString()
    },
    {
      id: 'act-003',
      type: 'citizen_registered',
      description: 'Sunita Patil registered for Borgaon Gram Panchayat (Pending Panchayat Approval)',
      actorRole: 'citizen',
      actorName: 'Sunita Patil',
      targetId: citizen2.id,
      panchayatId: panchayat1.id,
      timestamp: new Date(Date.now() - 2 * 86400000).toISOString()
    },
    {
      id: 'act-004',
      type: 'certificate_allocated',
      description: 'Citizenship Certificate GP-CIT-2026-0042 allocated to Rahul Gaikwad',
      actorRole: 'panchayat',
      actorName: panchayat1.gramSevakName,
      targetId: cert1.id,
      panchayatId: panchayat1.id,
      timestamp: new Date(Date.now() - 1 * 86400000).toISOString()
    }
  ];

  db.users = [adminUser, panchayatUser1, panchayatMember1, panchayatUser2, citizen1, citizen2];
  db.panchayats = [panchayat1, ...buildExtraVillages(now), panchayat2];
  db.applications = [app1, app2, app3];
  db.certificates = [cert1];
  db.activities = activities;
}

// ----------------- DB API Methods ----------------- //

export const db = {
  // Users
  findUserById(id: string): User | undefined {
    return loadDatabase().users.find(u => u.id === id);
  },
  findUserByEmail(email: string): User | undefined {
    const cleanEmail = email.trim().toLowerCase();
    return loadDatabase().users.find(u => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanEmail);
  },
  findUserByUsername(username: string): User | undefined {
    const clean = username.trim().toLowerCase();
    return loadDatabase().users.find(u => u.username.toLowerCase() === clean);
  },
  findUserByPhone(phone: string): User | undefined {
    const digits = (phone || '').replace(/\D/g, '').slice(-10);
    if (digits.length < 10) return undefined;
    return loadDatabase().users.find(u => (u.phone || '').replace(/\D/g, '').slice(-10) === digits);
  },
  getCitizensByPanchayat(panchayatId: string): User[] {
    return loadDatabase().users.filter(u => u.role === 'citizen' && u.panchayatId === panchayatId);
  },
  getMembersByPanchayat(panchayatId: string): User[] {
    return loadDatabase().users.filter(u => u.role === 'panchayat' && u.panchayatId === panchayatId);
  },
  getAllCitizens(): User[] {
    return loadDatabase().users.filter(u => u.role === 'citizen');
  },
  getAllUsers(): User[] {
    return loadDatabase().users;
  },
  createUser(user: User): User {
    const database = loadDatabase();
    database.users.push(user);
    saveDatabase(database);
    return user;
  },
  updateUser(id: string, updates: Partial<User>): User | null {
    const database = loadDatabase();
    const index = database.users.findIndex(u => u.id === id);
    if (index === -1) return null;
    database.users[index] = { ...database.users[index], ...updates, updatedAt: new Date().toISOString() };
    saveDatabase(database);
    return database.users[index];
  },

  // Panchayats
  getPanchayatById(id: string): Panchayat | undefined {
    return loadDatabase().panchayats.find(p => p.id === id);
  },
  getPanchayatByCode(code: string): Panchayat | undefined {
    return loadDatabase().panchayats.find(p => p.code.toLowerCase() === code.trim().toLowerCase());
  },
  getAllPanchayats(): Panchayat[] {
    return loadDatabase().panchayats;
  },
  getApprovedPanchayats(): Panchayat[] {
    return loadDatabase().panchayats.filter(p => p.status === 'approved');
  },
  createPanchayat(panchayat: Panchayat): Panchayat {
    const database = loadDatabase();
    database.panchayats.push(panchayat);
    saveDatabase(database);
    return panchayat;
  },
  updatePanchayat(id: string, updates: Partial<Panchayat>): Panchayat | null {
    const database = loadDatabase();
    const index = database.panchayats.findIndex(p => p.id === id);
    if (index === -1) return null;
    database.panchayats[index] = { ...database.panchayats[index], ...updates, updatedAt: new Date().toISOString() };
    saveDatabase(database);
    return database.panchayats[index];
  },

  // Applications
  getApplicationById(id: string): CertificateApplication | undefined {
    return loadDatabase().applications.find(a => a.id === id);
  },
  getApplicationsByPanchayat(panchayatId: string): CertificateApplication[] {
    return loadDatabase().applications.filter(a => a.panchayatId === panchayatId);
  },
  getApplicationsByCitizen(citizenId: string): CertificateApplication[] {
    return loadDatabase().applications.filter(a => a.citizenId === citizenId);
  },
  getAllApplications(): CertificateApplication[] {
    return loadDatabase().applications;
  },
  createApplication(app: CertificateApplication): CertificateApplication {
    const database = loadDatabase();
    database.applications.unshift(app);
    saveDatabase(database);
    return app;
  },
  updateApplication(id: string, updates: Partial<CertificateApplication>): CertificateApplication | null {
    const database = loadDatabase();
    const index = database.applications.findIndex(a => a.id === id);
    if (index === -1) return null;
    database.applications[index] = { ...database.applications[index], ...updates };
    saveDatabase(database);
    return database.applications[index];
  },

  // Certificates
  getCertificateById(id: string): IssuedCertificate | undefined {
    return loadDatabase().certificates.find(c => c.id === id);
  },
  getCertificatesByPanchayat(panchayatId: string): IssuedCertificate[] {
    return loadDatabase().certificates.filter(c => c.panchayatId === panchayatId);
  },
  getCertificatesByCitizen(citizenId: string): IssuedCertificate[] {
    return loadDatabase().certificates.filter(c => c.citizenId === citizenId);
  },
  getAllCertificates(): IssuedCertificate[] {
    return loadDatabase().certificates;
  },
  createCertificate(cert: IssuedCertificate): IssuedCertificate {
    const database = loadDatabase();
    database.certificates.unshift(cert);
    saveDatabase(database);
    return cert;
  },

  // Activities
  addActivity(activity: ActivityLog): void {
    const database = loadDatabase();
    database.activities.unshift(activity);
    if (database.activities.length > 200) {
      database.activities = database.activities.slice(0, 200);
    }
    saveDatabase(database);
  },
  getRecentActivities(limit: number = 30): ActivityLog[] {
    return loadDatabase().activities.slice(0, limit);
  },
  getActivitiesByPanchayat(panchayatId: string, limit: number = 30): ActivityLog[] {
    return loadDatabase().activities.filter(a => a.panchayatId === panchayatId).slice(0, limit);
  },

  // Analytics
  getAdminAnalysis() {
    const database = loadDatabase();
    const totalPanchayats = database.panchayats.length;
    const approvedPanchayats = database.panchayats.filter(p => p.status === 'approved').length;
    const pendingPanchayats = database.panchayats.filter(p => p.status === 'pending').length;
    const rejectedPanchayats = database.panchayats.filter(p => p.status === 'rejected').length;

    const citizens = database.users.filter(u => u.role === 'citizen');
    const totalCitizens = citizens.length;
    const approvedCitizens = citizens.filter(u => u.status === 'approved').length;
    const pendingCitizens = citizens.filter(u => u.status === 'pending').length;

    const totalApplications = database.applications.length;
    const pendingApplications = database.applications.filter(a => a.status === 'pending').length;
    const approvedApplications = database.applications.filter(a => a.status === 'approved').length;
    const rejectedApplications = database.applications.filter(a => a.status === 'rejected').length;
    const totalIssuedCertificates = database.certificates.length;
    const nowMs = Date.now();
    const activeSessions = (database.sessions || []).filter(
      s => s.status === 'active' && new Date(s.expiresAt).getTime() > nowMs
    ).length;

    // By certificate type
    const typeBreakdown = {
      citizenship: database.applications.filter(a => a.type === 'citizenship').length,
      house_ownership: database.applications.filter(a => a.type === 'house_ownership').length,
      birth: database.applications.filter(a => a.type === 'birth').length,
      death: database.applications.filter(a => a.type === 'death').length,
      marriage: database.applications.filter(a => a.type === 'marriage').length,
      business: database.applications.filter(a => a.type === 'business').length,
      population: database.applications.filter(a => a.type === 'population').length,
      income: database.applications.filter(a => a.type === 'income').length,
      caste: database.applications.filter(a => a.type === 'caste').length,
    };

    // By panchayat performance
    const panchayatStats = database.panchayats.map(p => {
      const pCitizens = citizens.filter(c => c.panchayatId === p.id);
      const pApps = database.applications.filter(a => a.panchayatId === p.id);
      const pCerts = database.certificates.filter(c => c.panchayatId === p.id);
      return {
        id: p.id,
        name: p.name,
        code: p.code,
        district: p.district,
        state: p.state,
        status: p.status,
        citizensCount: pCitizens.length,
        applicationsCount: pApps.length,
        pendingApplications: pApps.filter(a => a.status === 'pending').length,
        certificatesIssued: pCerts.length,
      };
    });

    return {
      summary: {
        totalPanchayats,
        approvedPanchayats,
        pendingPanchayats,
        rejectedPanchayats,
        totalCitizens,
        approvedCitizens,
        pendingCitizens,
        totalApplications,
        pendingApplications,
        approvedApplications,
        rejectedApplications,
        totalIssuedCertificates,
        activeSessions,
        totalUsers: database.users.length
      },
      typeBreakdown,
      panchayatStats,
      recentActivities: database.activities.slice(0, 15)
    };
  },

  getPanchayatAnalysis(panchayatId: string) {
    const database = loadDatabase();
    const panchayat = database.panchayats.find(p => p.id === panchayatId);
    const citizens = database.users.filter(u => u.role === 'citizen' && u.panchayatId === panchayatId);
    const applications = database.applications.filter(a => a.panchayatId === panchayatId);
    const certificates = database.certificates.filter(c => c.panchayatId === panchayatId);
    const activities = database.activities.filter(a => a.panchayatId === panchayatId).slice(0, 15);

    return {
      panchayat,
      stats: {
        totalCitizens: citizens.length,
        approvedCitizens: citizens.filter(c => c.status === 'approved').length,
        pendingCitizens: citizens.filter(c => c.status === 'pending').length,
        totalApplications: applications.length,
        pendingApplications: applications.filter(a => a.status === 'pending').length,
        approvedApplications: applications.filter(a => a.status === 'approved').length,
        rejectedApplications: applications.filter(a => a.status === 'rejected').length,
        totalIssuedCertificates: certificates.length,
      },
      recentActivities: activities
    };
  },

  // Public Certificate Verification (no login required)
  getCertificateByVerification(certNumber?: string, verificationCode?: string): IssuedCertificate | undefined {
    const database = loadDatabase();
    const cleanCert = (certNumber || '').trim().toLowerCase();
    const cleanCode = (verificationCode || '').trim().toLowerCase();
    if (!cleanCert && !cleanCode) return undefined;

    return database.certificates.find(c => {
      const matchCert = cleanCert ? c.certificateNumber.toLowerCase() === cleanCert : true;
      const matchCode = cleanCode ? c.verificationCode.toLowerCase() === cleanCode : true;
      return matchCert && matchCode;
    });
  },

  // Session Surveillance & Termination
  createSession(session: UserSession): UserSession {
    const database = loadDatabase();
    if (!database.sessions) database.sessions = [];
    database.sessions.unshift(session);
    if (database.sessions.length > 500) {
      database.sessions = database.sessions.slice(0, 500);
    }
    saveDatabase(database);
    return session;
  },
  getSessionById(id: string): UserSession | undefined {
    const database = loadDatabase();
    return (database.sessions || []).find(s => s.id === id);
  },
  touchSession(id: string): void {
    const database = loadDatabase();
    const s = (database.sessions || []).find(item => item.id === id);
    if (s && s.status === 'active') {
      s.lastActiveAt = new Date().toISOString();
    }
  },
  extendSession(id: string, newExpiresAt: string): void {
    const database = loadDatabase();
    const s = (database.sessions || []).find(item => item.id === id);
    if (s && s.status === 'active') {
      s.expiresAt = newExpiresAt;
      s.lastActiveAt = new Date().toISOString();
      saveDatabase(database);
    }
  },
  terminateSession(id: string, actorName: string): UserSession | null {
    const database = loadDatabase();
    const s = (database.sessions || []).find(item => item.id === id);
    if (!s) return null;
    s.status = 'terminated';
    s.terminatedBy = actorName;
    s.terminatedAt = new Date().toISOString();
    saveDatabase(database);
    return s;
  },
  terminateUserSessions(userId: string, actorName: string): number {
    const database = loadDatabase();
    let count = 0;
    const now = new Date().toISOString();
    for (const s of database.sessions || []) {
      if (s.userId === userId && s.status === 'active') {
        s.status = 'terminated';
        s.terminatedBy = actorName;
        s.terminatedAt = now;
        count++;
      }
    }
    if (count > 0) saveDatabase(database);
    return count;
  },
  getAllSessions(): UserSession[] {
    const database = loadDatabase();
    return database.sessions || [];
  }
};
