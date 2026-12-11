// Inicia o app em segundo plano e abre o navegador.
// Uso: node scripts/start.mjs [--rede] [--sem-navegador]
//   --rede           deixa o app visível para os outros aparelhos da rede local (celular, tablet, outro PC)
//   --sem-navegador  não abre o navegador
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { APP, LOG, MODO, PID, PORTA, URL_APP, esperar, ipsLan, lerModo, lerPid, respondendo, vivo } from './comum.mjs';

const semNavegador = process.argv.includes('--sem-navegador');
const rede = process.argv.includes('--rede');
const [maior] = process.versions.node.split('.').map(Number);
if (maior < 20) {
  console.error(`Node ${process.versions.node} é antigo demais. Instale o Node 20 ou mais novo (veja start.md).`);
  process.exit(1);
}

function abrir(url) {
  if (semNavegador) return;
  const [cmd, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '""', url]]
    : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  try { spawn(cmd, args, { detached: true, stdio: 'ignore', windowsHide: true }).unref(); }
  catch { /* sem navegador gráfico: o endereço está impresso abaixo */ }
}

const REGRA = `MK-300 app (porta ${PORTA})`;
/** Windows: libera a porta no Firewall só para redes privadas (pede permissão de administrador uma vez). */
function liberarFirewallWindows() {
  if (process.platform !== 'win32') return;
  const existe = spawnSync('netsh', ['advfirewall', 'firewall', 'show', 'rule', `name=${REGRA}`], { stdio: 'ignore' });
  if (existe.status === 0) return;
  console.log('Liberando a porta ' + PORTA + ' no Firewall do Windows (só redes privadas).');
  console.log('O Windows vai pedir permissão de administrador: clique em Sim.');
  const regra = `advfirewall firewall add rule name="${REGRA}" dir=in action=allow protocol=TCP localport=${PORTA} profile=private`;
  const r = spawnSync('powershell', ['-NoProfile', '-Command',
    `Start-Process netsh -ArgumentList '${regra}' -Verb RunAs -Wait -WindowStyle Hidden`], { stdio: 'ignore' });
  const ok = r.status === 0 && spawnSync('netsh', ['advfirewall', 'firewall', 'show', 'rule', `name=${REGRA}`], { stdio: 'ignore' }).status === 0;
  if (!ok) console.log('Não deu para criar a regra do Firewall (permissão negada?). Veja "Ver no celular" em start.md.');
}

function mostrarEnderecos(modo = lerModo()) {
  console.log(`\nNeste computador: ${URL_APP}`);
  if (modo !== 'rede') return;
  const ips = ipsLan();
  if (!ips.length) { console.log('Nenhuma rede local encontrada (o PC está conectado ao Wi-Fi ou cabo?).'); return; }
  console.log('Nos outros aparelhos da mesma rede (celular, tablet, outro PC), abra no navegador:');
  for (const ip of ips) console.log(`   http://${ip}:${PORTA}/`);
}

if (await respondendo()) {
  if (rede && lerModo() !== 'rede') {
    console.log('O app está rodando só neste computador. Reiniciando no modo rede…');
    spawnSync(process.execPath, [path.join(APP, 'scripts', 'stop.mjs')], { stdio: 'inherit' });
  } else {
    console.log('O app já está rodando.');
    mostrarEnderecos();
    abrir(URL_APP);
    process.exit(0);
  }
}
const antigo = lerPid();
if (antigo && !vivo(antigo)) { fs.rmSync(PID, { force: true }); fs.rmSync(MODO, { force: true }); }

// node_modules é por sistema: uma pasta copiada do Windows não roda no Linux (e vice-versa).
const MODULOS = path.join(APP, 'node_modules');
const MARCA = path.join(MODULOS, '.mk300-plataforma');
const plataforma = `${process.platform}-${process.arch}`;
const marcaAtual = fs.existsSync(MARCA) ? fs.readFileSync(MARCA, 'utf8').trim() : null;
const temVite = fs.existsSync(path.join(MODULOS, 'vite'));
if (!temVite || (marcaAtual && marcaAtual !== plataforma)) {
  if (temVite) {
    console.log(`As dependências foram instaladas em outro sistema (${marcaAtual}). Reinstalando para ${plataforma}…`);
    fs.rmSync(MODULOS, { recursive: true, force: true });
  } else {
    console.log('Primeira vez: instalando as dependências (precisa de internet, leva 1–2 minutos)…');
  }
  const r = spawnSync('npm', ['install', '--no-audit', '--no-fund'], { cwd: APP, stdio: 'inherit', shell: true });
  if (r.status !== 0) { console.error('A instalação falhou. Veja a mensagem acima.'); process.exit(1); }
}
if (marcaAtual !== plataforma) fs.writeFileSync(MARCA, plataforma + '\n');

if (rede) liberarFirewallWindows();

const log = fs.openSync(LOG, 'w');
const filho = spawn(process.execPath, [path.join(APP, 'scripts', 'servidor.mjs')], {
  cwd: APP, detached: true, stdio: ['ignore', log, log], windowsHide: true,
  env: { ...process.env, MK300_REDE: rede ? '1' : '0' },
});
filho.unref();

process.stdout.write('Iniciando o app MK-300' + (rede ? ' (modo rede)' : ''));
for (let i = 0; i < 60; i++) {
  await esperar(500);
  if (await respondendo()) {
    console.log('\nPronto.');
    mostrarEnderecos(rede ? 'rede' : 'local');
    console.log('\nPara parar: ícone "Parar MK-300" ou stop (veja start.md). O app continua rodando se você fechar esta janela.');
    abrir(URL_APP);
    process.exit(0);
  }
  if (filho.exitCode !== null) break;
  process.stdout.write('.');
}
console.error('\nO app não respondeu. Últimas linhas do registro (' + LOG + '):\n');
try { console.error(fs.readFileSync(LOG, 'utf8').split('\n').slice(-25).join('\n')); } catch { /* sem registro */ }
process.exit(1);
