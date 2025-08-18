import type { Express, Request, Response } from 'express';
import { createGoodsReceipt, createShipment, createTransfer } from '../../services/inventory.js';
import { requirePermission } from './security.js';

export function registerMobileRoutes(app: Express) {
  // Scan-based quick actions
  app.post('/api/mobile/scan/receive', requirePermission('INVENTORY_WRITE'), async (req: Request, res: Response) => {
    const { itemId, locationId, quantity, uom, batchNo } = req.body ?? {};
    const grn = await createGoodsReceipt({ lines: [{ itemId, locationId, quantity, uom, batchNo }] });
    res.json(grn);
  });

  app.post('/api/mobile/scan/ship', requirePermission('INVENTORY_WRITE'), async (req: Request, res: Response) => {
    const { itemId, quantity, uom } = req.body ?? {};
    const shp = await createShipment({ lines: [{ itemId, quantity, uom }] });
    res.json(shp);
  });

  app.post('/api/mobile/scan/transfer', requirePermission('INVENTORY_WRITE'), async (req: Request, res: Response) => {
    const { itemId, sourceLocationId, targetLocationId, quantity, uom } = req.body ?? {};
    const trf = await createTransfer({ sourceLocationId, targetLocationId, lines: [{ itemId, quantity, uom }] });
    res.json(trf);
  });
}

