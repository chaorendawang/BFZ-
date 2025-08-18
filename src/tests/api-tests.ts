import express from 'express';
import request from 'supertest';
import { buildApp } from '../server/app.js';
import { seedDemoData } from '../server/seed.js';

async function getToken(app: express.Express) {
  const res = await request(app).post('/auth/login').send({ username: 'admin', password: 'admin123' });
  return res.body.token as string;
}

async function run() {
  const app = express();
  app.use(express.json());
  await seedDemoData();
  buildApp(app);

  const token = await getToken(app);
  const auth = { Authorization: `Bearer ${token}`, 'x-tenant-id': 't1' } as any;

  // list templates
  await request(app).get('/api/templates').set(auth).expect(200);
  // install a template
  await request(app).post('/api/templates/install').set(auth).send({ name: 'shop.min.json' }).expect(200);
  const cfg = await request(app).get('/api/config').set(auth).expect(200);
  if (!cfg.body.installedTemplates || cfg.body.installedTemplates.length === 0) throw new Error('Template install failed');

  // create GRN
  const itemsRes = await request(app).get('/health'); // health is open
  if (!itemsRes.ok) throw new Error('Health check failed');

  // command execute stub
  const cmd = await request(app).post('/api/commands/execute').set(auth).send({ text: '收一下A料到A01' });
  if (cmd.body.intent !== 'create_goods_receipt') throw new Error('Command routing failed');

  // audit query
  await request(app).get('/api/audit').set(auth).expect(200);

  // mobile scan endpoints
  const db = await (await import('../store/memory.js')).currentDB();
  const i = db.items[0];
  const loc = db.locations[0];
  await request(app).post('/api/mobile/scan/receive').set(auth).send({ itemId: i.id, locationId: loc.id, quantity: 1, uom: 'PCS' }).expect(200);

  console.log('API tests passed');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

