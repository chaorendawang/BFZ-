import type { Express, Request, Response, NextFunction } from 'express';
import { registerInventoryRoutes } from './routes/inventory.js';
import { registerProductionRoutes } from './routes/production.js';
import { registerAuthRoutes, authMiddleware } from './routes/security.js';
import { registerSystemRoutes } from './routes/system.js';
import { requestContext } from './context.js';

export function buildApp(app: Express) {
  app.get('/health', (_req: Request, res: Response) => res.json({ ok: true }));
  // simple audit log
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () => {
      const ctx = requestContext.getStore();
      console.log(JSON.stringify({
        at: new Date().toISOString(),
        tenant: ctx?.tenantId ?? 'default',
        user: (req as any).user?.sub ?? null,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        ms: Date.now() - start,
      }));
    });
    next();
  });
  registerAuthRoutes(app);
  app.use(authMiddleware);
  registerInventoryRoutes(app);
  registerProductionRoutes(app);
  registerSystemRoutes(app);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    console.error('Error:', err);
    res.status(400).json({ error: err?.message ?? 'Unknown error' });
  });
}

