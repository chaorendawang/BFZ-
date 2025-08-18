import fs from 'fs';
import path from 'path';
import { getTenantConfig } from './config.js';
import { getTenantDB } from './memory.js';

export function persistTenant(tenantId: string) {
  const dir = path.resolve('.data', tenantId);
  fs.mkdirSync(dir, { recursive: true });
  const cfg = getTenantConfig(tenantId);
  const db = getTenantDB(tenantId);
  fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify(cfg, null, 2));
  fs.writeFileSync(path.join(dir, 'db.json'), JSON.stringify(db, null, 2));
}

