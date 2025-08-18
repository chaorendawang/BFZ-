import type { Express, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import YAML from 'yaml';
import { applyTemplateToTenant, getTenantConfig } from '../../store/config.js';
import { queryAudit } from '../../store/audit.js';
import { requirePermission } from './security.js';
import { persistTenant } from '../../store/persist.js';

export function registerSystemRoutes(app: Express) {
  app.get('/api/templates', requirePermission('SYSTEM_READ'), (_req: Request, res: Response) => {
    const dir = path.resolve('templates');
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
    const data = files.map((f) => ({ name: f, path: `/templates/${f}` }));
    res.json({ templates: data });
  });

  app.post('/api/commands/execute', requirePermission('SYSTEM_WRITE'), (req: Request, res: Response) => {
    // simple router based on commands YAML to demo NL2Action contract
    const text: string = req.body?.text ?? '';
    if (!text) return res.status(400).json({ error: 'text is required' });
    // demo: route by keywords
    if (text.includes('收') && text.includes('到')) {
      return res.json({ intent: 'create_goods_receipt', parsed: true });
    }
    if (text.includes('移到')) {
      return res.json({ intent: 'create_transfer', parsed: true });
    }
    if (text.includes('发') || text.includes('出库')) {
      return res.json({ intent: 'create_shipment', parsed: true });
    }
    return res.json({ intent: 'unknown' });
  });

  app.post('/api/ai/suggest', requirePermission('SYSTEM_WRITE'), (req: Request, res: Response) => {
    const type = req.body?.type ?? 'replenish';
    // placeholder suggestions
    if (type === 'replenish') return res.json({ suggestions: [{ itemSku: 'A-001', qty: 50 }] });
    if (type === 'shortage') return res.json({ shortages: [{ itemSku: 'B-001', shortage: 20 }] });
    return res.json({ ok: true });
  });

  app.post('/api/templates/install', requirePermission('SYSTEM_WRITE'), (req: Request, res: Response) => {
    const name: string = req.body?.name;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const file = path.resolve('templates', name);
    if (!fs.existsSync(file)) return res.status(404).json({ error: 'template not found' });
    const content = fs.readFileSync(file, 'utf-8');
    const json = JSON.parse(content);
    const cfg = applyTemplateToTenant(name, json);
    persistTenant('default');
    res.json({ ok: true, config: cfg });
  });

  app.get('/api/config', requirePermission('SYSTEM_READ'), (_req: Request, res: Response) => {
    const cfg = getTenantConfig();
    res.json(cfg);
  });

  app.get('/api/audit', requirePermission('SYSTEM_READ'), (req: Request, res: Response) => {
    const limit = Number(req.query.limit ?? 100);
    res.json({ events: queryAudit(limit) });
  });
}

