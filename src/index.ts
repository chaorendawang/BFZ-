import express from 'express';
import { buildApp } from './server/app.js';
import path from 'path';
import express from 'express';
import { seedDemoData } from './server/seed.js';

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

async function main() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  await seedDemoData();
  buildApp(app);

  app.use('/', express.static(path.resolve('public')));

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error('Fatal error', err);
  process.exit(1);
});

