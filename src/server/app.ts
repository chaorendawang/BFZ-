import type { Express } from 'express';
import { registerInventoryRoutes } from './routes/inventory.js';
import { registerProductionRoutes } from './routes/production.js';

export function buildApp(app: Express) {
  registerInventoryRoutes(app);
  registerProductionRoutes(app);
}

