// API da aba Medir: guarda gravações e resultados em medicao/ e prepara o volume da MK300 no Linux.
//   GET  /api/medicao/estado            DIs, sessões, calibração, perfil da guitarra, teste dos comandos e diagnósticos
//   GET  /api/medicao/arquivo?caminho=  lê um arquivo de medicao/ (só os caminhos permitidos)
//   PUT  /api/medicao/arquivo?caminho=  grava (corpo binário, até 128 MB)
//                                       um diário de diagnóstico novo (diagnostico/*.jsonl) manda os mais velhos que
//                                       os 10 mais novos para a lixeira, com a pasta de áudios deles
//   POST /api/medicao/preparar          Linux: volumes da MK300 em 100% (amixer + wpctl)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import type { Connect } from 'vite';
import { paraLixeira } from './lixeira.ts';

const PERMITIDOS = [
  /^di\/[\w-]+\.wav$/,
  /^sessoes\/[\w-]+\/[\w.-]+\.(wav|json|md)$/,
  /^(calibracao|perfil-guitarra|pedaleira-midi)\.json$/,
  /^diagnostico\/[\w-]+\.jsonl$/,
  /^diagnostico\/[\w-]+\/[\w.-]+\.wav$/,
];
const DIAGNOSTICOS = 10;
const LIMITE = 128 * 1024 * 1024;

export function criarMedicao(raiz: string) {
  const M = path.join(raiz, 'medicao');

  function caminho(rel: string): string {
    if (!PERMITIDOS.some((r) => r.test(rel))) throw Object.assign(new Error('Caminho não permitido: ' + rel), { codigo: 400 });
    const f = path.resolve(M, rel);
    if (!f.startsWith(M + path.sep)) throw Object.assign(new Error('Caminho fora de medicao/.'), { codigo: 400 });
    return f;
  }

  function binario(req: Connect.IncomingMessage): Promise<Buffer> {
    return new Promise((ok, falha) => {
      const partes: Buffer[] = [];
      let n = 0;
      req.on('data', (d: Buffer | string) => { const c = typeof d === 'string' ? Buffer.from(d) : d; n += c.length; if (n > LIMITE) { falha(new Error('arquivo grande demais (máx. 128 MB)')); req.destroy(); } else partes.push(c); });
      req.on('end', () => ok(Buffer.concat(partes)));
      req.on('error', falha);
    });
  }

  const lerJson = (f: string) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

  function estado() {
    const dirDi = path.join(M, 'di'), dirS = path.join(M, 'sessoes');
    const dis = fs.existsSync(dirDi) ? fs.readdirSync(dirDi).filter((f) => f.endsWith('.wav') && !/-(curto|acordes)\.wav$/.test(f)).sort().reverse() : [];
    const sessoes = fs.existsSync(dirS)
      ? fs.readdirSync(dirS).filter((d) => fs.statSync(path.join(dirS, d)).isDirectory()).sort().reverse().map((d) => ({
        nome: d,
        medidas: fs.existsSync(path.join(dirS, d, 'medidas.json')),
        wavs: fs.readdirSync(path.join(dirS, d)).filter((f) => /^\d{3}\.wav$/.test(f)).length,
      }))
      : [];
    return {
      dis, sessoes, calibracao: lerJson(path.join(M, 'calibracao.json')), perfil: lerJson(path.join(M, 'perfil-guitarra.json')),
      pedaleira: lerJson(path.join(M, 'pedaleira-midi.json')), diagnosticos: diagnosticos(),
    };
  }

  const dirDiag = path.join(M, 'diagnostico');
  /** sessões do diário, a mais nova primeiro (o nome começa com a data) */
  const diagnosticos = () => (fs.existsSync(dirDiag) ? fs.readdirSync(dirDiag).filter((f) => f.endsWith('.jsonl')).map((f) => f.slice(0, -6)).sort().reverse() : []);
  /** ficam os 10 diários mais novos; os outros (e a pasta de áudios deles) vão para a lixeira */
  function limparDiagnosticos() {
    for (const nome of diagnosticos().slice(DIAGNOSTICOS)) {
      const reserva = path.join(dirDiag, '.lixeira');
      paraLixeira(path.join(dirDiag, nome + '.jsonl'), reserva);
      if (fs.existsSync(path.join(dirDiag, nome))) paraLixeira(path.join(dirDiag, nome), reserva);
    }
  }

  /** Linux: põe a saída (PCM) e a entrada (Mic) da MK300 em 100% no ALSA e no PipeWire. */
  function preparar() {
    if (process.platform !== 'linux') {
      return { sistema: process.platform, feito: [], avisos: ['Fora do Linux o app não mexe no volume: deixe a saída e a entrada "MK300" do sistema em 100%.'] };
    }
    const feito: string[] = [], avisos: string[] = [];
    const rodar = (cmd: string, args: string[]) => spawnSync(cmd, args, { encoding: 'utf8', timeout: 5000 });
    for (const [ctl, extra] of [['PCM', 'unmute'], ['Mic', 'cap']] as const) {
      const r = rodar('amixer', ['-q', '-c', 'MK300', 'sset', ctl, '100%', extra]);
      if (r.error) { avisos.push('amixer não encontrado (pacote alsa-utils).'); break; }
      if (r.status === 0) feito.push(`ALSA ${ctl} = 100%`); else avisos.push(`ALSA ${ctl}: ${String(r.stderr).trim() || 'falhou'}`);
    }
    const st = rodar('wpctl', ['status']);
    if (st.error) avisos.push('wpctl não encontrado (PipeWire).');
    else {
      // nós de áudio (sinks e sources) da MK300: "65. MK300 Estéreo analógico [vol: 1.00]"
      const ids = [...String(st.stdout).matchAll(/(\d+)\.\s+MK300[^\n[]*\[vol:/g)].map((m) => m[1]);
      for (const id of ids) {
        const a = rodar('wpctl', ['set-volume', id, '1.0']), b = rodar('wpctl', ['set-mute', id, '0']);
        if (a.status === 0 && b.status === 0) feito.push(`PipeWire nó ${id} = 100%`); else avisos.push(`PipeWire nó ${id}: falhou`);
      }
      if (!ids.length) avisos.push('A MK300 não aparece no PipeWire: confira o cabo USB.');
    }
    return { sistema: 'linux', feito, avisos };
  }

  return async function handler(req: Connect.IncomingMessage, res: any, url: string, json: (res: any, c: number, d: unknown) => void): Promise<boolean> {
    if (!url.startsWith('/api/medicao/')) return false;
    const q = new URL(req.url || '', 'http://x').searchParams;
    try {
      if (req.method === 'GET' && url === '/api/medicao/estado') { json(res, 200, estado()); return true; }
      if (req.method === 'POST' && url === '/api/medicao/preparar') { json(res, 200, preparar()); return true; }
      if (url === '/api/medicao/arquivo') {
        const f = caminho(q.get('caminho') || '');
        if (req.method === 'GET') {
          if (!fs.existsSync(f)) { json(res, 404, { erro: 'Arquivo não encontrado.' }); return true; }
          res.statusCode = 200;
          res.setHeader('Content-Type', f.endsWith('.json') ? 'application/json; charset=utf-8' : f.endsWith('.md') ? 'text/markdown; charset=utf-8' : f.endsWith('.jsonl') ? 'application/x-ndjson; charset=utf-8' : 'audio/wav');
          res.setHeader('Cache-Control', 'no-store');
          fs.createReadStream(f).pipe(res);
          return true;
        }
        if (req.method === 'PUT') {
          const dados = await binario(req);
          const novoDiario = f.endsWith('.jsonl') && !fs.existsSync(f);
          fs.mkdirSync(path.dirname(f), { recursive: true });
          const tmp = f + '.tmp';
          fs.writeFileSync(tmp, dados);
          fs.renameSync(tmp, f);
          if (novoDiario) limparDiagnosticos();
          json(res, 200, { ok: true, caminho: path.relative(raiz, f).split(path.sep).join('/'), bytes: dados.length });
          return true;
        }
      }
      json(res, 404, { erro: 'Rota de medição não encontrada.' });
    } catch (e) {
      json(res, (e as { codigo?: number }).codigo ?? 500, { erro: (e as Error).message });
    }
    return true;
  };
}
