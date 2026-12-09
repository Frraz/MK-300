// Para o app iniciado pelo start.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { MODO, PID, PORTA, esperar, lerPid, respondendo, vivo } from './comum.mjs';

const pid = lerPid();
if (!pid || !vivo(pid)) {
  fs.rmSync(PID, { force: true });
  fs.rmSync(MODO, { force: true });
  if (await respondendo()) {
    console.log(`Algo responde na porta ${PORTA}, mas não foi iniciado pelo start (sem PID). Feche a janela onde ele está rodando.`);
    process.exit(1);
  }
  console.log('O app não estava rodando.');
  process.exit(0);
}
if (process.platform === 'win32') spawnSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
else { try { process.kill(pid, 'SIGTERM'); } catch { /* já saiu */ } }

for (let i = 0; i < 20 && vivo(pid); i++) await esperar(250);
if (vivo(pid) && process.platform !== 'win32') { try { process.kill(pid, 'SIGKILL'); } catch { /* já saiu */ } }
fs.rmSync(PID, { force: true });
fs.rmSync(MODO, { force: true });
console.log('App MK-300 parado.');
