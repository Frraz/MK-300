// API local do app (só existe no servidor do Vite, na sua máquina).
//   GET    /api/dados             presets + estado
//   PUT    /api/presets/:slot     grava um preset (cria se não existir). Valida antes; faz backup.
//   DELETE /api/presets/:slot     apaga um preset (com backup)
//   POST   /api/presets/volumes   muda o Preset Vol de vários presets (um backup só)
//   PUT    /api/estado            grava situação, passos, anotações e pendências
//   GET    /api/historico         lista os backups
//   /api/dzh/…                    arquivos da pedaleira (ver dzh-api.ts)
//   /api/medicao/…                gravações e resultados da aba Medir (ver medicao-api.ts)
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, Connect } from 'vite';
import type { ArquivoPresets, BaseDB, Estado, Preset } from '../shared/tipos.ts';
import { validarPreset, temErro } from '../shared/validar.ts';
import { gerarFichas } from './fichas.ts';
import { criarDzh } from './dzh-api.ts';
import { criarMedicao } from './medicao-api.ts';

export function apiMk300(raiz: string): Plugin {
  const P = {
    presets: path.join(raiz, 'presets', 'presets.json'),
    estado: path.join(raiz, 'presets', 'estado.json'),
    historico: path.join(raiz, 'presets', 'historico'),
    base: path.join(raiz, 'docs', 'base-de-dados', 'mk300-v076.json'),
  };
  const ler = <T,>(f: string): T => JSON.parse(fs.readFileSync(f, 'utf8'));
  const gravar = (f: string, dados: unknown) => {
    const tmp = f + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(dados, null, 2) + '\n');
    fs.renameSync(tmp, f);
  };
  const carimbo = () => new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15);
  const backup = () => {
    fs.mkdirSync(P.historico, { recursive: true });
    fs.copyFileSync(P.presets, path.join(P.historico, `presets-${carimbo()}.json`));
    // guarda os 60 mais recentes
    // só os automáticos (presets-AAAAMMDD-HHMMSS.json): os backups com nome escrito à mão nunca são apagados
    const l = fs.readdirSync(P.historico).filter((f) => /^presets-\d{8}-\d{6}\.json$/.test(f)).sort();
    for (const f of l.slice(0, Math.max(0, l.length - 60))) fs.unlinkSync(path.join(P.historico, f));
  };
  const dzh = criarDzh(raiz, ler, P);
  const medicao = criarMedicao(raiz);
  const estadoVazio = (): Estado => ({ versao: 1, situacao: {}, passos: {}, notas: {}, pendencias: {} });

  function corpo(req: Connect.IncomingMessage): Promise<any> {
    return new Promise((ok, falha) => {
      let s = '';
      req.on('data', (c) => { s += c; if (s.length > 2_000_000) falha(new Error('corpo grande demais')); });
      req.on('end', () => { try { ok(s ? JSON.parse(s) : null); } catch (e) { falha(e); } });
    });
  }
  function json(res: any, code: number, dados: unknown) {
    res.statusCode = code;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(dados));
  }

  const handler: Connect.NextHandleFunction = async (req, res, next) => {
    const url = (req.url || '').split('?')[0];
    if (!url.startsWith('/api/')) return next();
    if (await medicao(req, res, url, json)) return;
    try {
      if (req.method === 'GET' && url === '/api/dados') {
        const estado = fs.existsSync(P.estado) ? ler<Estado>(P.estado) : estadoVazio();
        return json(res, 200, { presets: ler<ArquivoPresets>(P.presets), estado });
      }
      const m = url.match(/^\/api\/presets\/(\d{1,3})$/);
      if (m && req.method === 'PUT') {
        const slot = +m[1];
        const preset = (await corpo(req)) as Preset;
        if (!preset || preset.slot !== slot) return json(res, 400, { erro: 'O slot do endereço e o do preset não batem.' });
        const base = ler<BaseDB>(P.base);
        const probs = validarPreset(base, preset);
        if (temErro(probs)) return json(res, 400, { erro: 'O preset tem erros e não foi salvo.', problemas: probs });
        const arq = ler<ArquivoPresets>(P.presets);
        backup();
        const i = arq.presets.findIndex((p) => p.slot === slot);
        if (i >= 0) arq.presets[i] = preset; else arq.presets.push(preset);
        arq.presets.sort((a, b) => a.slot - b.slot);
        arq.atualizado = new Date().toISOString();
        gravar(P.presets, arq);
        const fichas = gerarFichas(raiz, arq, base);
        return json(res, 200, { ok: true, arquivo: arq, fichas, avisos: probs });
      }
      if (m && req.method === 'DELETE') {
        const slot = +m[1];
        const arq = ler<ArquivoPresets>(P.presets);
        if (!arq.presets.some((p) => p.slot === slot)) return json(res, 404, { erro: 'Esse slot não tem preset.' });
        backup();
        arq.presets = arq.presets.filter((p) => p.slot !== slot);
        arq.atualizado = new Date().toISOString();
        gravar(P.presets, arq);
        gerarFichas(raiz, arq, ler<BaseDB>(P.base));
        return json(res, 200, { ok: true, arquivo: arq });
      }
      if (req.method === 'POST' && url === '/api/presets/volumes') {
        // vários Preset Vol de uma vez (aba Medir): um backup só
        const l = (await corpo(req))?.mudancas as { slot: number; vol: number }[] | undefined;
        if (!Array.isArray(l) || !l.length) return json(res, 400, { erro: 'Nenhuma mudança enviada.' });
        const arq = ler<ArquivoPresets>(P.presets);
        for (const { slot, vol } of l) {
          if (!Number.isInteger(slot) || slot <= 8) return json(res, 400, { erro: `O slot ${slot} não pode ser mudado aqui (1–8 são de fábrica).` });
          if (!Number.isInteger(vol) || vol < 0 || vol > 100) return json(res, 400, { erro: `Preset Vol inválido no slot ${slot}.` });
          if (!arq.presets.some((p) => p.slot === slot)) return json(res, 404, { erro: `O slot ${slot} não tem preset.` });
        }
        backup();
        for (const { slot, vol } of l) arq.presets.find((p) => p.slot === slot)!.vol = vol;
        arq.atualizado = new Date().toISOString();
        gravar(P.presets, arq);
        const fichas = gerarFichas(raiz, arq, ler<BaseDB>(P.base));
        return json(res, 200, { ok: true, arquivo: arq, fichas });
      }
      if (req.method === 'PUT' && url === '/api/estado') {
        const e = (await corpo(req)) as Estado;
        if (!e || typeof e !== 'object' || !e.situacao || !e.notas) return json(res, 400, { erro: 'Estado inválido.' });
        gravar(P.estado, { ...estadoVazio(), ...e, versao: 1 });
        return json(res, 200, { ok: true });
      }
      if (url.startsWith('/api/dzh/')) {
        const q = new URL(req.url || '', 'http://x').searchParams;
        if (req.method === 'GET' && url === '/api/dzh/arquivos') return json(res, 200, dzh.arquivos());
        if (req.method === 'GET' && url === '/api/dzh/ler') return json(res, 200, dzh.lerDaPasta(q.get('arquivo') || ''));
        if (req.method === 'POST' && url === '/api/dzh/ler') { const c = await corpo(req); return json(res, 200, dzh.lerEnviado(String(c?.nome || ''), String(c?.base64 || ''))); }
        if (req.method === 'POST' && url === '/api/dzh/backup') { const r = dzh.guardarBackup(String((await corpo(req))?.base64 || '')); return json(res, r.ok ? 200 : 400, r); }
        if (req.method === 'GET' && url === '/api/dzh/previa') return json(res, 200, { presets: dzh.previa() });
        const md = url.match(/^\/api\/dzh\/preset\/(\d{1,3})$/);
        if (req.method === 'GET' && md) { const r = dzh.baixarPreset(res, +md[1]); if (r) return json(res, r.codigo, r); return; }
        if (req.method === 'POST' && url === '/api/dzh/lote') { const r = dzh.lote(await corpo(req)); return json(res, r.ok ? 200 : 409, r); }
        if (req.method === 'GET' && url === '/api/dzh/baixar') return dzh.baixar(res, q.get('arquivo') || '');
      }
      if (req.method === 'GET' && url === '/api/historico') {
        const l = fs.existsSync(P.historico) ? fs.readdirSync(P.historico).filter((f) => f.endsWith('.json')).sort().reverse() : [];
        return json(res, 200, { arquivos: l });
      }
      return json(res, 404, { erro: 'Rota não encontrada.' });
    } catch (e) {
      return json(res, 500, { erro: 'Falha no servidor local: ' + (e as Error).message });
    }
  };

  return {
    name: 'mk300-api',
    configureServer(server) { server.middlewares.use(handler); },
    configurePreviewServer(server) { server.middlewares.use(handler); },
  };
}
