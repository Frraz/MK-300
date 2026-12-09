// Tira screenshots do app (desktop e celular) com o Chromium do Playwright e mostra erros do console.
// Uso: com o app rodando, node scripts/telas.mjs [rota ...]
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { APP, URL_APP } from './comum.mjs';

const rotas = process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/presets', '/presets/009', '/presets/025', '/presets/001', '/presets/017/editar', '/pedaleira', '/comparar?a=15&b=16', '/base/AMP', '/globais', '/guia/05-cadeia-de-sinal-blocos'];
const pasta = path.join(APP, 'telas');
fs.mkdirSync(pasta, { recursive: true });
const tema = process.env.TEMA || 'dark';
const nav = await chromium.launch();
let falhas = 0;
for (const [nome, vp] of [['pc', { width: 1440, height: 900 }], ['cel', { width: 375, height: 812 }]]) {
  const ctx = await nav.newContext({ viewport: vp, deviceScaleFactor: 1, colorScheme: tema === 'dark' ? 'dark' : 'light' });
  await ctx.addInitScript((t) => localStorage.setItem('mk300-tema', t), tema);
  const pg = await ctx.newPage();
  pg.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') { falhas++; console.log(`[${nome}] console.${m.type()}: ${m.text()}`); } });
  pg.on('pageerror', (e) => { falhas++; console.log(`[${nome}] ERRO: ${e.message}`); });
  for (const r of rotas) {
    await pg.goto(URL_APP.replace(/\/$/, '') + r, { waitUntil: 'networkidle' });
    await pg.waitForTimeout(300);
    const arq = path.join(pasta, `${nome}-${tema}-${r.replace(/[^\w]+/g, '_').replace(/^_|_$/g, '') || 'painel'}.png`);
    await pg.screenshot({ path: arq, fullPage: process.env.CHEIA === '1' });
    console.log('ok', arq);
  }
  await ctx.close();
}
await nav.close();
console.log(falhas ? `${falhas} avisos/erros no console` : 'sem erros no console');
