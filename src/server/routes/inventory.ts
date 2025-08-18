import type { Express, Request, Response } from 'express';
import {
  createGoodsReceipt,
  createShipment,
  createTransfer,
  createStockCount,
  reportStockCount,
} from '../../services/inventory.js';

export function registerInventoryRoutes(app: Express) {
  app.post('/api/grn', async (req: Request, res: Response) => {
    const result = await createGoodsReceipt(req.body);
    res.json(result);
  });

  app.post('/api/shipment', async (req: Request, res: Response) => {
    const result = await createShipment(req.body);
    res.json(result);
  });

  app.post('/api/transfer', async (req: Request, res: Response) => {
    const result = await createTransfer(req.body);
    res.json(result);
  });

  app.post('/api/stock-count', async (req: Request, res: Response) => {
    const result = await createStockCount(req.body);
    res.json(result);
  });

  app.post('/api/stock-count/:id/report', async (req: Request, res: Response) => {
    const result = await reportStockCount(req.params.id, req.body);
    res.json(result);
  });
}

