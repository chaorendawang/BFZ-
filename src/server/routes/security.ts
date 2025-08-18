import type { Express, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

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
}

