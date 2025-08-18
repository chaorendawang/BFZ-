import type { Express, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { requestContext } from '../context.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

const users = [
  { id: 'u1', name: 'admin', passwordHash: bcrypt.hashSync('admin123', 8), roles: ['ADMIN'] },
  { id: 'u2', name: 'worker', passwordHash: bcrypt.hashSync('worker123', 8), roles: ['WORKER'] },
];

export function registerAuthRoutes(app: Express) {
  app.post('/auth/login', (req: Request, res: Response) => {
    const { username, password } = req.body ?? {};
    const u = users.find((x) => x.name === username);
    if (!u || !bcrypt.compareSync(password ?? '', u.passwordHash)) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ sub: u.id, roles: u.roles }, JWT_SECRET, { expiresIn: '12h' });
    res.json({ token });
  });
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  // tenant context
  const tenantId = (req.headers['x-tenant-id'] as string) || 'default';
  const run = () => {
    if (req.path.startsWith('/auth/') || req.path === '/health') return next();
    const auth = req.headers.authorization;
    if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
    const token = auth.slice(7);
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      (req as any).user = decoded;
      next();
    } catch (e) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
  };
  requestContext.run({ tenantId, user: (req as any).user }, run);
}

const ROLE_PERMS: Record<string, string[]> = {
  ADMIN: ['*'],
  WORKER: ['INVENTORY_READ', 'INVENTORY_WRITE'],
  SUPERVISOR: ['INVENTORY_READ', 'INVENTORY_WRITE', 'PRODUCTION_WRITE', 'SYSTEM_READ'],
  VIEWER: ['INVENTORY_READ', 'SYSTEM_READ'],
};

export function requirePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user: any = (req as any).user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    const roles: string[] = user.roles ?? [];
    const perms = new Set<string>();
    for (const r of roles) for (const p of ROLE_PERMS[r] ?? []) perms.add(p);
    if (perms.has('*') || perms.has(permission)) return next();
    return res.status(403).json({ error: 'Forbidden' });
  };
}

