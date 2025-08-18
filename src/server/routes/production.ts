import type { Express, Request, Response } from 'express';
import { createWorkOrder, reportProduction } from '../../services/production.js';
import { requirePermission } from './security.js';

export function registerProductionRoutes(app: Express) {
  app.post('/api/work-orders', requirePermission('PRODUCTION_WRITE'), async (req: Request, res: Response) => {
    const result = await createWorkOrder(req.body);
    res.json(result);
  });

  app.post('/api/work-orders/:id/report', requirePermission('PRODUCTION_WRITE'), async (req: Request, res: Response) => {
    const result = await reportProduction(req.params.id, req.body);
    res.json(result);
  });
}

