// Rendert alle Spielgrafiken aus den 3D-Modellen: npm run render [-- Filter]
import { createServer } from 'vite'; import { createRequire } from 'node:module'; import fs from 'node:fs';
let pw; try { pw = await import('playwright'); } catch { pw = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const s = await createServer({ configFile: false, server: { port: 5199 }, logLevel: 'error' }); await s.listen();
const b = await (pw.chromium ?? pw.default.chromium).launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), f = new RegExp(process.argv[2] ?? '.');
const p0 = await b.newPage(); p0.on('pageerror', e => console.log(e.message)); await p0.goto('http://localhost:5199/tools/render.html'); await p0.waitForFunction(() => window.ready);
const jobs = (await p0.evaluate(() => window.jobs)).filter(j => f.test(j)); console.log(jobs.length, 'Bilder');
await Promise.all([p0, ...await Promise.all([1, 2].map(async () => { const p = await b.newPage(); await p.goto('http://localhost:5199/tools/render.html'); await p.waitForFunction(() => window.ready); return p; }))].map(async p => { for (let j; j = jobs.shift();) { const d = await p.evaluate(k => window.run(k), j).catch(e => console.log(j, e.message)); if (d) fs.writeFileSync(`public/${j}.webp`, Buffer.from(d.split(',')[1], 'base64')); } }));
await b.close(); await s.close(); process.exit(0);
