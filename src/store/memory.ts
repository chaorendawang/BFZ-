import { v4 as uuid } from 'uuid';
import { getCurrentTenantId } from '../server/context.js';

export type DB = {
  items: any[];
  vendors: any[];
  customers: any[];
  locations: any[];
  stock: any[];
  grn: any[];
  shipment: any[];
  transfer: any[];
  count: any[];
  wo: any[];
  operations: any[];
};

const emptyDB = (): DB => ({
  items: [],
  vendors: [],
  customers: [],
  locations: [],
  stock: [],
  grn: [],
  shipment: [],
  transfer: [],
  count: [],
  wo: [],
  operations: [],
});

const tenantDBMap = new Map<string, DB>();

export function getTenantDB(tenantId: string): DB {
  if (!tenantDBMap.has(tenantId)) tenantDBMap.set(tenantId, emptyDB());
  return tenantDBMap.get(tenantId)!;
}

export function currentDB(): DB {
  const tenantId = getCurrentTenantId();
  return getTenantDB(tenantId);
}

export function resetDB(tenantId?: string) {
  const t = tenantId ?? getCurrentTenantId();
  tenantDBMap.set(t, emptyDB());
}

export function genId() {
  return uuid();
}

