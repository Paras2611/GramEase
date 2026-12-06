import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User, UserRole } from './types.js';
import { db } from './db.js';

const JWT_SECRET = process.env.JWT_SECRET || 'gramease-super-secret-jwt-key-2026';
const ADMIN_JWT_EXPIRES_IN = '7d';
const USER_SESSION_EXPIRES_IN = '10m';

export interface TokenPayload {
  userId: string;
  role: UserRole;
  panchayatId?: string;
  email: string;
  name: string;
  sid?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: User;
  sessionId?: string;
}

export function generateToken(user: User, sid?: string): string {
  const payload: TokenPayload = {
    userId: user.id,
    role: user.role,
    panchayatId: user.panchayatId,
    email: user.email,
    name: user.name,
    ...(sid ? { sid } : {})
  };

  const expiresIn = (user.role === 'citizen' || user.role === 'panchayat')
    ? USER_SESSION_EXPIRES_IN
    : ADMIN_JWT_EXPIRES_IN;

  return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    return null;
  }
}

export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, message: 'Authentication required. No token provided.' });
    return;
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);

  if (!payload) {
    res.status(401).json({ success: false, message: 'Invalid or expired authentication token.' });
    return;
  }

  const user = db.findUserById(payload.userId);
  if (!user) {
    res.status(401).json({ success: false, message: 'User account not found.' });
    return;
  }

  if (payload.sid) {
    const session = db.getSessionById(payload.sid);
    if (session && session.status === 'terminated') {
      res.status(401).json({ success: false, message: 'Your session was terminated by an Administrator. Please sign in again.' });
      return;
    }
    if (session) {
      db.touchSession(payload.sid);
    }
    req.sessionId = payload.sid;
  }

  req.user = user;
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Unauthorized. Please login.' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ 
        success: false, 
        message: `Forbidden. You do not have permissions for this action. Required roles: ${roles.join(', ')}` 
      });
      return;
    }

    next();
  };
}
