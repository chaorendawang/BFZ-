import type { Express, Request, Response, NextFunction } from 'express';
import { registerInventoryRoutes } from './routes/inventory.js';
import { registerProductionRoutes } from './routes/production.js';
import { registerAuthRoutes, authMiddleware } from './routes/security.js';
import { registerSystemRoutes } from './routes/system.js';

export function buildApp(app: Express) {
  app.get('/health', (_req: Request, res: Response) => res.json({ ok: true }));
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

