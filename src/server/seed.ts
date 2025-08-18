import { currentDB } from '../store/memory.js';
import { v4 as uuid } from 'uuid';

export async function seedDemoData() {
  const db = currentDB();
  if (db.items.length > 0) return;
  const now = new Date().toISOString();
  const w1 = { id: uuid(), code: 'WH', name: '主仓', createdAt: now, updatedAt: now };
  const fg = { id: uuid(), code: 'FG', name: '成品区', createdAt: now, updatedAt: now };
  db.locations.push(w1, fg);

  const itemA = { id: uuid(), sku: 'A-001', name: 'A料', unitOfMeasure: 'PCS', createdAt: now, updatedAt: now };
  const itemB = { id: uuid(), sku: 'B-001', name: 'B料', unitOfMeasure: 'PCS', createdAt: now, updatedAt: now };
  db.items.push(itemA, itemB);

  db.vendors.push({ id: uuid(), code: 'V001', name: '王师傅', createdAt: now, updatedAt: now });
  db.customers.push({ id: uuid(), code: 'C001', name: '张三客户', createdAt: now, updatedAt: now });

  // Seed some stock
  db.stock.push({ id: uuid(), itemId: itemA.id, locationId: w1.id, batchNo: null, serialNo: null, quantity: 100, uom: 'PCS', status: 'AVAILABLE', createdAt: now, updatedAt: now });
}

