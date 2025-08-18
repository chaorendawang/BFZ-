import type { Express, Request, Response, NextFunction } from 'express';
import { registerInventoryRoutes } from './routes/inventory.js';
import { registerProductionRoutes } from './routes/production.js';
import { registerAuthRoutes, authMiddleware } from './routes/security.js';
import { registerSystemRoutes } from './routes/system.js';
import { registerMobileRoutes } from './routes/mobile.js';
import { requestContext } from './context.js';
import { appendAudit } from '../store/audit.js';

export function buildApp(app: Express) {
  app.get('/health', (_req: Request, res: Response) => res.json({ ok: true }));
  // simple audit log
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () => {
      const ctx = requestContext.getStore();
      const ev = {
        at: new Date().toISOString(),
        tenantId: ctx?.tenantId ?? 'default',
        userId: (req as any).user?.sub ?? null,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        ms: Date.now() - start,
        level: res.statusCode >= 400 ? 'error' : 'info',
      };
      appendAudit(ev);
      console.log(JSON.stringify({ tenant: ev.tenantId, user: ev.userId, method: ev.method, path: ev.path, status: ev.status, ms: ev.ms }));
    });
    next();
  });
  registerAuthRoutes(app);
  app.use(authMiddleware);
  registerInventoryRoutes(app);
  registerProductionRoutes(app);
  registerSystemRoutes(app);
  registerMobileRoutes(app);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Error:', err);
    res.status(400).json({ error: err?.message ?? 'Unknown error' });
  });
}

