import assert from 'assert';
import { resetDB, currentDB } from '../store/memory.js';
import { seedDemoData } from '../server/seed.js';
import { createGoodsReceipt, createShipment, createTransfer, createStockCount, reportStockCount } from '../services/inventory.js';
import { createWorkOrder, reportProduction } from '../services/production.js';
import { v4 as uuid } from 'uuid';

async function testInventoryFlow() {
  resetDB();
  await seedDemoData();
  const db = currentDB();
  const loc = db.locations[0];
  const item = db.items[0];

  const grn = await createGoodsReceipt({
    lines: [{ itemId: item.id, quantity: 10, uom: 'PCS', locationId: loc.id }],
  });
  assert.ok(grn.id);
  const stockTotal = db.stock.filter((s) => s.itemId === item.id).reduce((a, b) => a + b.quantity, 0);
  assert.ok(stockTotal >= 110);

  const trf = await createTransfer({
    sourceLocationId: loc.id,
    targetLocationId: db.locations[1].id,
    lines: [{ itemId: item.id, quantity: 5, uom: 'PCS' }],
  });
  assert.equal(trf.status, 'COMPLETED');

  const shp = await createShipment({
    lines: [{ itemId: item.id, quantity: 20, uom: 'PCS' }],
  });
  assert.ok(shp.id);

  const cnt = await createStockCount({});
  assert.ok(cnt.id);
  const anyStock = db.stock[0];
  await reportStockCount(cnt.id, { results: [{ stockId: anyStock.id, countedQty: anyStock.quantity }] });
}

async function testProductionFlow() {
  resetDB();
  await seedDemoData();
  const db2 = currentDB();
  const item = db2.items[1];
  const wo = await createWorkOrder({ itemId: item.id, quantity: 30, uom: 'PCS' });
  assert.ok(wo.id);
  await reportProduction(wo.id, { goodQty: 30 });
  const fgTotal = db2.stock.filter((s) => s.itemId === item.id).reduce((a, b) => a + b.quantity, 0);
  assert.ok(fgTotal >= 30);
}

async function run() {
  await testInventoryFlow();
  await testProductionFlow();
  console.log('All tests passed');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

