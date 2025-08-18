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
  const auth = { Authorization: `Bearer ${token}` };

  // list templates
  await request(app).get('/api/templates').set(auth).expect(200);

  // create GRN
  const itemsRes = await request(app).get('/health'); // health is open
  if (!itemsRes.ok) throw new Error('Health check failed');

  // command execute stub
  const cmd = await request(app).post('/api/commands/execute').set(auth).send({ text: '收一下A料到A01' });
  if (cmd.body.intent !== 'create_goods_receipt') throw new Error('Command routing failed');

  console.log('API tests passed');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});

