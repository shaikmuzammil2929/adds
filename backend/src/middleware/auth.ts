import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';

export interface AuthUser {
  id: string;
  role: string;
  username: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export const JWT_SECRET = process.env.JWT_SECRET || 'ticketfree-dev-jwt-secret-key-2026-32chars';
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'ticketfree-dev-refresh-secret-key-2026-32';

export function signAccessToken(user: AuthUser): string {
  return jwt.sign({ id: user.id, role: user.role, username: user.username }, JWT_SECRET, { expiresIn: '30d' });
}

export function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) return header.slice(7);
  const cookieHeader = req.headers.cookie || '';
  const match = cookieHeader.match(/(?:^|;\s*)radds_session=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function signRefreshToken(user: AuthUser): string {
  return jwt.sign({ id: user.id, role: user.role, username: user.username }, JWT_REFRESH_SECRET, { expiresIn: '30d' });
}

export function authenticate(req: Request, res: Response, next: NextFunction) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication required' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser;
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'INVALID_TOKEN', message: 'Session expired or invalid token' });
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try {
      req.user = jwt.verify(header.slice(7), JWT_SECRET) as AuthUser;
    } catch {
      // Guest fallback
    }
  }
  next();
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'UNAUTHORIZED', message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'FORBIDDEN', message: `Requires one of roles: ${roles.join(', ')}` });
    }
    next();
  };
}

export async function writeAuditLog(params: {
  actorId: string;
  action: string;
  entity: string;
  entityId: string;
  beforeState?: unknown;
  afterState?: unknown;
  reason?: string;
}) {
  await prisma.auditLog.create({
    data: {
      actorId: params.actorId,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId,
      beforeState: params.beforeState ? JSON.stringify(params.beforeState) : null,
      afterState: params.afterState ? JSON.stringify(params.afterState) : null,
      reason: params.reason || null,
    },
  });
}
