import { v4 as uuid } from 'uuid';
import { currentDB } from '../store/memory.js';

type WorkOrderInput = {
  number?: string;
  itemId: string;
  quantity: number;
  uom: string;
  dueDate?: string | null;
};

export async function createWorkOrder(input: WorkOrderInput) {
  if (!input.itemId || !input.quantity) throw new Error('Invalid work order');
  const id = uuid();
  const number = input.number ?? `WO-${Date.now()}`;
  const now = new Date().toISOString();
  const wo = {
    id,
    number,
    itemId: input.itemId,
    quantity: input.quantity,
    uom: input.uom,
    startDate: null,
    dueDate: input.dueDate ?? null,
    status: 'RELEASED',
    createdAt: now,
    updatedAt: now,
  };
  currentDB().wo.push(wo);
  return wo;
}

export async function reportProduction(id: string, payload: { goodQty: number; scrapQty?: number }) {
  const db = currentDB();
  const wo = db.wo.find((w) => w.id === id);
  if (!wo) throw new Error('Work order not found');
  const good = payload.goodQty;
  const scrap = payload.scrapQty ?? 0;
  const now = new Date().toISOString();
  db.operations.push({
    id: uuid(),
    workOrderId: id,
    sequence: 1,
    stationId: null,
    plannedTimeMin: 0,
    actualTimeMin: 0,
    goodQty: good,
    scrapQty: scrap,
    operatorId: 'system',
    startedAt: now,
    endedAt: now,
  });
  // Produce to default FG location if exists
  const fgLocation = db.locations.find((l) => l.code === 'FG' || l.name?.toUpperCase() === 'FG');
  db.stock.push({
    id: uuid(),
    itemId: wo.itemId,
    locationId: fgLocation?.id ?? db.locations[0]?.id,
    batchNo: null,
    serialNo: null,
    quantity: good,
    uom: wo.uom,
    status: 'AVAILABLE',
    createdAt: now,
    updatedAt: now,
  });
  wo.status = 'DONE';
  wo.updatedAt = now;
  return { ok: true };
}

