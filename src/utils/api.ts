/**
 * GramEase API Client
 */

const RENDER_API_URL = 'https://gramease.onrender.com/api';

function resolveApiBase(): string {
  const envUrl = (import.meta as any).env?.VITE_API_URL;
  if (envUrl && typeof envUrl === 'string') {
    return envUrl.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host.endsWith('.vercel.app') || host === 'gramease.site' || host.endsWith('.gramease.site')) {
      return RENDER_API_URL;
    }
  }
  return '/api';
}

const API_BASE = resolveApiBase();

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  [key: string]: any;
}

export function getToken(): string | null {
  return sessionStorage.getItem('token');
}

export function setToken(token: string): void {
  localStorage.removeItem('token');
  sessionStorage.setItem('token', token);
}

export function removeToken(): void {
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
  sessionStorage.removeItem('userRole');
  sessionStorage.removeItem('isLoggedIn');
  sessionStorage.removeItem('sessionExpiresAt');
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('userRole');
  localStorage.removeItem('isLoggedIn');
}

export function getStoredUser(): any | null {
  try {
    const raw = sessionStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: any): void {
  localStorage.removeItem('user');
  localStorage.removeItem('userRole');
  localStorage.removeItem('isLoggedIn');
  sessionStorage.setItem('user', JSON.stringify(user));
  sessionStorage.setItem('userRole', user.role);
  sessionStorage.setItem('isLoggedIn', 'true');
}

async function request<T = any>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = `${API_BASE}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      mode: 'cors',
      credentials: 'omit'
    });

    const rawText = await response.text();
    const contentType = response.headers.get('content-type') || '';

    let data: any = null;
    if (rawText) {
      const trimmed = rawText.trim();
      if (trimmed.startsWith('<') || (!contentType.includes('application/json') && !trimmed.startsWith('{') && !trimmed.startsWith('['))) {
        throw new Error(
          response.ok
            ? 'Received an unexpected HTML response instead of JSON from the API.'
            : `Backend service returned ${response.status} (HTML). The Render server may be waking up—please retry in a few seconds.`
        );
      }
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error(`Invalid JSON response from server (status ${response.status}).`);
      }
    } else {
      data = { success: response.ok };
    }

    if (!response.ok) {
      if (response.status === 401 && endpoint !== '/auth/login') {
        removeToken();
        window.location.href = '/';
      }
      const err: any = new Error(data?.message || `Request failed with status ${response.status}`);
      err.status = response.status;
      err.data = data;
      throw err;
    }

    return data;
  } catch (error: any) {
    console.error(`API Error [${endpoint}]:`, error);
    throw error;
  }
}

export const api = {
  // Auth
  auth: {
    getPublicPanchayats: () => request('/auth/panchayats'),
    registerPanchayat: (body: any) => request('/auth/register-panchayat', { method: 'POST', body: JSON.stringify(body) }),
    registerCitizen: (body: any) => request('/auth/register-citizen', { method: 'POST', body: JSON.stringify(body) }),
    sendOtp: (body: { email?: string; phone?: string; channel: 'email' | 'phone'; purpose?: string }) =>
      request('/auth/send-otp', { method: 'POST', body: JSON.stringify(body) }),
    verifyOtp: (body: { target: string; code: string; channel: 'email' | 'phone' }) =>
      request('/auth/verify-otp', { method: 'POST', body: JSON.stringify(body) }),
    login: (identifier: string, password: string, role?: string) => 
      request('/auth/login', { method: 'POST', body: JSON.stringify({ identifier, password, role }) }),
    me: () => request('/auth/me'),
    extendSession: () => request('/auth/extend-session', { method: 'POST' }),
    verifyCertificate: (params: { cert?: string; code?: string; q?: string }) => {
      const qs = new URLSearchParams();
      if (params.cert) qs.set('cert', params.cert);
      if (params.code) qs.set('code', params.code);
      if (params.q) qs.set('q', params.q);
      return request(`/auth/verify-certificate?${qs.toString()}`);
    },
  },

  // Admin
  admin: {
    getAnalysis: () => request('/admin/analysis'),
    getPanchayats: () => request('/admin/panchayats'),
    approvePanchayat: (id: string) => request(`/admin/panchayats/${id}/approve`, { method: 'POST' }),
    rejectPanchayat: (id: string, reason?: string) => request(`/admin/panchayats/${id}/reject`, { method: 'POST', body: JSON.stringify({ reason }) }),
    createPanchayat: (body: any) => request('/admin/panchayats', { method: 'POST', body: JSON.stringify(body) }),
    getCitizens: () => request('/admin/citizens'),
    createCitizen: (body: any) => request('/admin/citizens', { method: 'POST', body: JSON.stringify(body) }),
    approveCitizen: (id: string) => request(`/admin/citizens/${id}/approve`, { method: 'POST' }),
    getApplications: () => request('/admin/applications'),
    getCertificates: () => request('/admin/certificates'),
    getActivities: () => request('/admin/activities'),
    getSessions: () => request('/admin/sessions'),
    terminateSession: (sid: string) => request(`/admin/sessions/${sid}/terminate`, { method: 'POST' }),
    terminateUserSessions: (id: string) => request(`/admin/users/${id}/terminate-sessions`, { method: 'POST' }),
  },

  // Panchayat
  panchayat: {
    getDashboard: () => request('/panchayat/dashboard'),
    getCitizens: () => request('/panchayat/citizens'),
    approveCitizen: (id: string) => request(`/panchayat/citizens/${id}/approve`, { method: 'POST' }),
    rejectCitizen: (id: string, reason?: string) => request(`/panchayat/citizens/${id}/reject`, { method: 'POST', body: JSON.stringify({ reason }) }),
    createCitizen: (body: any) => request('/panchayat/citizens', { method: 'POST', body: JSON.stringify(body) }),
    getApplications: () => request('/panchayat/applications'),
    createApplication: (body: any) =>
      request('/panchayat/applications', { method: 'POST', body: JSON.stringify(body) }),
    updateApplication: (id: string, body: any) =>
      request(`/panchayat/applications/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    approveApplication: (id: string, remarks?: string, validUntil?: string) => 
      request(`/panchayat/applications/${id}/approve`, { method: 'POST', body: JSON.stringify({ remarks, validUntil }) }),
    rejectApplication: (id: string, reason?: string) => 
      request(`/panchayat/applications/${id}/reject`, { method: 'POST', body: JSON.stringify({ reason }) }),
    allocateCertificateDirect: (body: any) => 
      request('/panchayat/allocate-certificate', { method: 'POST', body: JSON.stringify(body) }),
    getCertificates: () => request('/panchayat/certificates'),
    getMembers: () => request('/panchayat/members'),
    createMember: (body: any) =>
      request('/panchayat/members', { method: 'POST', body: JSON.stringify(body) }),
  },

  // Citizen
  citizen: {
    getOverview: () => request('/citizen/overview'),
    getApplications: () => request('/citizen/applications'),
    applyCertificate: (type: string, data: any, documents: any[] = []) => 
      request('/citizen/apply', { method: 'POST', body: JSON.stringify({ type, data, documents }) }),
    getCertificates: () => request('/citizen/certificates'),
    getCertificateById: (id: string) => request(`/citizen/certificates/${id}`),
  }
};
