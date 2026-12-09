import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PID = path.join(APP, '.mk300.pid');
export const LOG = path.join(APP, '.mk300.log');
export const MODO = path.join(APP, '.mk300.modo'); // 'rede' ou 'local', escrito pelo servidor
export const PORTA = 5300;
export const URL_APP = `http://127.0.0.1:${PORTA}/`;

export function lerPid() {
  try { return Number(fs.readFileSync(PID, 'utf8').trim()) || null; } catch { return null; }
}
export function vivo(pid) {
  if (!pid) return false;
  try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; }
}
export async function respondendo() {
  try {
    const r = await fetch(URL_APP + 'api/dados', { signal: AbortSignal.timeout(1500) });
    return r.ok;
  } catch { return false; }
}
export const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

/** Modo do app em execução: 'rede' (visível na LAN) ou 'local'. */
export function lerModo() {
  try { return fs.readFileSync(MODO, 'utf8').trim(); } catch { return 'local'; }
}
/** Endereços IPv4 desta máquina na rede local (Wi-Fi/cabo), sem os virtuais mais comuns. */
export function ipsLan() {
  const virtual = /vethernet|virtualbox|vmware|docker|wsl|hyper-v|loopback|tailscale|zerotier|^br-|^veth|^virbr/i;
  const ips = [];
  for (const [nome, lista] of Object.entries(os.networkInterfaces())) {
    if (virtual.test(nome)) continue;
    for (const a of lista ?? []) if (a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')) ips.push(a.address);
  }
  return ips;
}
