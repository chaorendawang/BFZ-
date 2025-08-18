import type { Express, Request, Response } from 'express';
import { createWorkOrder, reportProduction } from '../../services/production.js';

export function registerProductionRoutes(app: Express) {
  app.post('/api/work-orders', async (req: Request, res: Response) => {
    const result = await createWorkOrder(req.body);
    res.json(result);
  });

  app.post('/api/work-orders/:id/report', async (req: Request, res: Response) => {
    const result = await reportProduction(req.params.id, req.body);
    res.json(result);
  });
}

