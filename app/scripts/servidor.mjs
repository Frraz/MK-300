// O servidor do app (Vite + API de arquivos). Normalmente iniciado pelo start, em segundo plano.
// MK300_REDE=1 deixa o app visível para os outros aparelhos da rede local (celular, tablet, outro PC).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createServer } from 'vite';
import { APP, MODO, PID, PORTA } from './comum.mjs';

const rede = process.env.MK300_REDE === '1';
const nome = os.hostname().toLowerCase();
const server = await createServer({
  configFile: path.join(APP, 'vite.config.ts'),
  root: APP,
  server: {
    port: PORTA, strictPort: true, open: false,
    // Em rede: escuta em todas as placas. Endereços IP sempre passam; libera também o nome do PC (ex.: meupc.local).
    ...(rede ? { host: '0.0.0.0', allowedHosts: [nome, `${nome}.local`, `${nome}.lan`] } : {}),
  },
});
await server.listen();
fs.writeFileSync(PID, String(process.pid));
fs.writeFileSync(MODO, rede ? 'rede' : 'local');
server.printUrls();

let saindo = false;
async function sair() {
  if (saindo) return;
  saindo = true;
  try { await server.close(); } finally {
    try { if (Number(fs.readFileSync(PID, 'utf8')) === process.pid) { fs.unlinkSync(PID); fs.rmSync(MODO, { force: true }); } } catch { /* já removido */ }
    process.exit(0);
  }
}
process.on('SIGINT', sair);
process.on('SIGTERM', sair);
process.on('SIGHUP', sair);
