// Zeichnet das App-Icon in allen Größen: npm run icon [-- Zielordner]
import { createServer } from 'vite'; import fs from 'node:fs'; import { launch } from './pw.mjs';
const to = process.argv[2] ?? 'public/icons', s = await createServer({ configFile: false, server: { port: 5198 }, logLevel: 'error' }); await s.listen(); fs.mkdirSync(to, { recursive: true });
const b = await launch(), p = await b.newPage(); p.on('pageerror', e => console.log(e.message)); await p.goto('http://localhost:5198/tools/icon.html'); await p.waitForFunction(() => window.ready, null, { timeout: 40000 });
for (const [n, size, fit] of [['icon-180', 180, 1], ['icon-192', 192, 1], ['icon-512', 512, 1], ['icon-rund-512', 512, .76]]) fs.writeFileSync(`${to}/${n}.png`, Buffer.from((await p.evaluate(([a, b]) => window.icon(a, b), [size, fit])).split(',')[1], 'base64'));
await b.close(); await s.close(); process.exit(0);
