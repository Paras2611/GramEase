export type UserRole = 'admin' | 'panchayat' | 'citizen';
export type PanchayatSubRole = 'sarpanch' | 'member';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type CertificateType = 
  | 'citizenship' 
  | 'house_ownership' 
  | 'birth' 
  | 'death' 
  | 'marriage'
  | 'business'
  | 'population'
  | 'income' 
  | 'caste';

export interface User {
  id: string;
  role: UserRole;
  username: string;
  email: string;
  password: string; // hashed
  name: string;
  phone: string;
  status: ApprovalStatus;
  panchayatId?: string; // For citizens: chosen panchayat; for panchayat users: their panchayat
  panchayatRole?: PanchayatSubRole; // For panchayat users: 'sarpanch' (can approve) or 'member' (can create/edit forms only)
  aadhaar?: string;
  address?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Panchayat {
  id: string;
  name: string;
  code: string;
  district: string;
  taluka: string;
  state: string;
  pincode: string;
  sarpanchName: string;
  upSarpanchName?: string;
  gramSevakName: string;
  estDate?: string;
  website?: string;
  contactPhone: string;
  contactEmail: string;
  officeAddress: string;
  status: ApprovalStatus;
  adminNotes?: string;
  rejectionReason?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CertificateApplication {
  id: string;
  type: CertificateType;
  citizenId: string;
  panchayatId: string;
  applicantName: string;
  applicantPhone: string;
  applicantEmail: string;
  status: ApprovalStatus;
  data: Record<string, any>;
  documents: Array<{ name: string; url?: string; type?: string }>;
  issuedCertificateId?: string;
  remarks?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  appliedAt: string;
}

export interface IssuedCertificate {
  id: string;
  certificateNumber: string;
  dispatchNo?: string;
  applicationId?: string;
  type: CertificateType;
  title: string;
  citizenId: string;
  citizenName: string;
  panchayatId: string;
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
  status: 'active' | 'revoked';
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  type: 
    | 'panchayat_created'
    | 'panchayat_approved'
    | 'panchayat_rejected'
    | 'citizen_registered'
    | 'citizen_approved'
    | 'citizen_rejected'
    | 'application_submitted'
    | 'certificate_allocated'
    | 'certificate_rejected'
    | 'session_terminated';
  description: string;
  actorRole: UserRole | 'system';
  actorName: string;
  targetId: string;
  panchayatId?: string;
  timestamp: string;
}

export interface UserSession {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  role: UserRole;
  panchayatId?: string;
  panchayatName?: string;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
  lastActiveAt: string;
  expiresAt: string;
  status: 'active' | 'terminated';
  terminatedBy?: string;
  terminatedAt?: string;
}

export interface DatabaseSchema {
  users: User[];
  panchayats: Panchayat[];
  applications: CertificateApplication[];
  certificates: IssuedCertificate[];
  activities: ActivityLog[];
  sessions?: UserSession[];
}
