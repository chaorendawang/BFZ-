import { v4 as uuid } from 'uuid';
import { db } from '../store/memory.js';

type GoodsReceiptInput = {
  number?: string;
  poId?: string | null;
  vendorId?: string | null;
  lines: Array<{
    itemId: string;
    quantity: number;
    uom: string;
    locationId: string;
    batchNo?: string | null;
    serials?: string[] | null;
  }>;
};

export async function createGoodsReceipt(input: GoodsReceiptInput) {
  if (!input || !Array.isArray(input.lines) || input.lines.length === 0) {
    throw new Error('Invalid GRN payload');
  }
  const id = uuid();
  const number = input.number ?? `GRN-${Date.now()}`;
  const now = new Date().toISOString();
  const grn = { id, number, ...input, receivedDate: now };
  db.grn.push(grn);
  for (const line of input.lines) {
    db.stock.push({
      id: uuid(),
      itemId: line.itemId,
      locationId: line.locationId,
      batchNo: line.batchNo ?? null,
      serialNo: null,
      quantity: line.quantity,
      uom: line.uom,
      status: 'AVAILABLE',
      createdAt: now,
      updatedAt: now,
    });
  }
  return grn;
}

type ShipmentInput = {
  number?: string;
  soId?: string | null;
  lines: Array<{
    itemId: string;
    quantity: number;
    uom: string;
    locationId?: string | null;
    batchNo?: string | null;
  }>;
};

export async function createShipment(input: ShipmentInput) {
  if (!input || !Array.isArray(input.lines) || input.lines.length === 0) {
    throw new Error('Invalid shipment payload');
  }
  const id = uuid();
  const number = input.number ?? `SHP-${Date.now()}`;
  const now = new Date().toISOString();
  const shipment = { id, number, ...input, shippedDate: now };
  db.shipment.push(shipment);

  for (const line of input.lines) {
    let remaining = line.quantity;
    const candidates = db.stock
      .filter((s) => s.itemId === line.itemId && s.status === 'AVAILABLE')
      .sort((a, b) => (a.updatedAt < b.updatedAt ? -1 : 1));
    for (const stock of candidates) {
      if (remaining <= 0) break;
      const pickQty = Math.min(remaining, stock.quantity);
      stock.quantity -= pickQty;
      stock.updatedAt = now;
      remaining -= pickQty;
    }
    if (remaining > 0) throw new Error('Insufficient stock');
  }
  return shipment;
}

type TransferInput = {
  number?: string;
  sourceLocationId: string;
  targetLocationId: string;
  lines: Array<{
    itemId: string;
    quantity: number;
    uom: string;
    batchNo?: string | null;
  }>;
};

export async function createTransfer(input: TransferInput) {
  if (!input || !Array.isArray(input.lines) || input.lines.length === 0) {
    throw new Error('Invalid transfer payload');
  }
  const id = uuid();
  const number = input.number ?? `TRF-${Date.now()}`;
  const now = new Date().toISOString();

  for (const line of input.lines) {
    let remaining = line.quantity;
    const fromLots = db.stock
      .filter(
        (s) =>
          s.itemId === line.itemId &&
          s.locationId === input.sourceLocationId &&
          s.status === 'AVAILABLE'
      )
      .sort((a, b) => (a.updatedAt < b.updatedAt ? -1 : 1));
    for (const lot of fromLots) {
      if (remaining <= 0) break;
      const moveQty = Math.min(remaining, lot.quantity);
      lot.quantity -= moveQty;
      lot.updatedAt = now;
      remaining -= moveQty;
      db.stock.push({
        id: uuid(),
        itemId: line.itemId,
        locationId: input.targetLocationId,
        batchNo: lot.batchNo,
        serialNo: null,
        quantity: moveQty,
        uom: line.uom,
        status: 'AVAILABLE',
        createdAt: now,
        updatedAt: now,
      });
    }
    if (remaining > 0) throw new Error('Insufficient stock for transfer');
  }

  const transfer = { id, number, ...input, status: 'COMPLETED', createdAt: now };
  db.transfer.push(transfer);
  return transfer;
}

type StockCountInput = {
  number?: string;
  type?: 'CYCLE' | 'FULL';
  scope?: string | 'ALL';
};

export async function createStockCount(input: StockCountInput) {
  const id = uuid();
  const number = input.number ?? `CNT-${Date.now()}`;
  const now = new Date().toISOString();
  const count = { id, number, type: input.type ?? 'CYCLE', scope: input.scope ?? 'ALL', status: 'PLANNED', createdAt: now };
  db.count.push(count);
  return count;
}

export async function reportStockCount(id: string, payload: { results: Array<{ stockId: string; countedQty: number }> }) {
  const now = new Date().toISOString();
  for (const r of payload.results) {
    const stock = db.stock.find((s) => s.id === r.stockId);
    if (!stock) continue;
    stock.quantity = r.countedQty;
    stock.updatedAt = now;
  }
  const count = db.count.find((c) => c.id === id);
  if (count) count.status = 'POSTED';
  return { ok: true };
}

