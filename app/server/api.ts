// API local do app (só existe no servidor do Vite, na sua máquina).
//   GET    /api/dados             presets + estado
//   PUT    /api/presets/:slot     grava um preset (cria se não existir). Valida antes; anota no diário.
//   DELETE /api/presets/:slot     apaga um preset (anota no diário)
//   POST   /api/presets/volumes   muda o Preset Vol (e o AMP Level) de vários presets (uma linha só no diário)
//   PUT    /api/estado            grava situação, passos, anotações e pendências
//   GET    /api/historico         as últimas mudanças do diário (presets/historico/mudancas.jsonl)
//   POST   /api/historico/desfazer  volta a última mudança
// O diário guarda só os presets que mudaram (antes e depois), não uma cópia do arquivo inteiro.
//   /api/dzh/…                    arquivos da pedaleira (ver dzh-api.ts)
//   /api/medicao/…                gravações e resultados da aba Medir (ver medicao-api.ts)
//   /api/escuta/…                 trechos e notas da aba Escutar (ver escuta-api.ts)
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, Connect } from 'vite';
import type { ArquivoPresets, BaseDB, Estado, Preset } from '../shared/tipos.ts';
import { validarPreset, temErro } from '../shared/validar.ts';
import { gerarFichas } from './fichas.ts';
import { criarDzh } from './dzh-api.ts';
import { criarMedicao } from './medicao-api.ts';
import { criarEscuta } from './escuta-api.ts';

/** Uma linha do diário de mudanças dos presets. */
export interface Mudanca {
  quando: string;
  acao: 'gravar' | 'apagar' | 'volumes';
  itens: { slot: number; antes: Preset | null; depois: Preset | null }[];
}
const DIARIO_MAX = 300;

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
  // Diário: uma linha JSON por ação, com o preset antes e depois (null = não existia). Ficam as 300 mais novas.
  const diario = path.join(P.historico, 'mudancas.jsonl');
  const lerDiario = (): Mudanca[] =>
    fs.existsSync(diario) ? fs.readFileSync(diario, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as Mudanca) : [];
  const gravarDiario = (l: Mudanca[]) => {
    fs.mkdirSync(P.historico, { recursive: true });
    const tmp = diario + '.tmp';
    fs.writeFileSync(tmp, l.slice(-DIARIO_MAX).map((m) => JSON.stringify(m)).join('\n') + (l.length ? '\n' : ''));
    fs.renameSync(tmp, diario);
  };
  const registrar = (acao: Mudanca['acao'], itens: Mudanca['itens']) =>
    gravarDiario([...lerDiario(), { quando: new Date().toISOString(), acao, itens }]);
  const copia = <T,>(x: T): T => JSON.parse(JSON.stringify(x));
  const dzh = criarDzh(raiz, ler, P);
  const medicao = criarMedicao(raiz);
  const escuta = criarEscuta(raiz);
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
    if (await escuta(req, res, url, json)) return;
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
        const i = arq.presets.findIndex((p) => p.slot === slot);
        registrar('gravar', [{ slot, antes: i >= 0 ? copia(arq.presets[i]) : null, depois: preset }]);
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
        const antes = arq.presets.find((p) => p.slot === slot);
        if (!antes) return json(res, 404, { erro: 'Esse slot não tem preset.' });
        registrar('apagar', [{ slot, antes, depois: null }]);
        arq.presets = arq.presets.filter((p) => p.slot !== slot);
        arq.atualizado = new Date().toISOString();
        gravar(P.presets, arq);
        gerarFichas(raiz, arq, ler<BaseDB>(P.base));
        return json(res, 200, { ok: true, arquivo: arq });
      }
      if (req.method === 'POST' && url === '/api/presets/volumes') {
        // vários Preset Vol de uma vez (aba Medir): uma linha só no diário
        // cada item: Preset Vol e, se o Preset Vol não alcançar, o Level do bloco AMP
        const l = (await corpo(req))?.mudancas as { slot: number; vol: number; ampLevel?: number }[] | undefined;
        if (!Array.isArray(l) || !l.length) return json(res, 400, { erro: 'Nenhuma mudança enviada.' });
        const arq = ler<ArquivoPresets>(P.presets);
        for (const { slot, vol, ampLevel } of l) {
          if (!Number.isInteger(slot) || slot <= 8) return json(res, 400, { erro: `O slot ${slot} não pode ser mudado aqui (1–8 são de fábrica).` });
          if (!Number.isInteger(vol) || vol < 0 || vol > 100) return json(res, 400, { erro: `Preset Vol inválido no slot ${slot}.` });
          const p = arq.presets.find((x) => x.slot === slot);
          if (!p) return json(res, 404, { erro: `O slot ${slot} não tem preset.` });
          if (ampLevel !== undefined) {
            if (!Number.isInteger(ampLevel) || ampLevel < 0 || ampLevel > 100) return json(res, 400, { erro: `AMP Level inválido no slot ${slot}.` });
            if (!p.modulos.AMP?.on || typeof p.modulos.AMP.p?.Level !== 'number') return json(res, 400, { erro: `O slot ${slot} não tem o AMP ligado com Level.` });
          }
        }
        const antes = l.map(({ slot }) => copia(arq.presets.find((p) => p.slot === slot)!));
        for (const { slot, vol, ampLevel } of l) {
          const p = arq.presets.find((x) => x.slot === slot)!;
          p.vol = vol;
          if (ampLevel !== undefined) p.modulos.AMP.p!.Level = ampLevel;
        }
        registrar('volumes', antes.map((a) => ({ slot: a.slot, antes: a, depois: arq.presets.find((p) => p.slot === a.slot)! })));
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
        if (req.method === 'GET' && url === '/api/dzh/fabrica') return dzh.baixarFabrica(res);
        if (req.method === 'POST' && url === '/api/dzh/lote') { const r = dzh.lote(await corpo(req)); return json(res, r.ok ? 200 : 409, r); }
        if (req.method === 'GET' && url === '/api/dzh/baixar') return dzh.baixar(res, q.get('arquivo') || '');
      }
      if (req.method === 'GET' && url === '/api/historico') {
        const mudancas = lerDiario().reverse().slice(0, 50).map((m) => ({
          quando: m.quando, acao: m.acao,
          presets: m.itens.map((i) => ({ slot: i.slot, nome: (i.depois ?? i.antes)?.nome ?? '' })),
        }));
        return json(res, 200, { mudancas });
      }
      if (req.method === 'POST' && url === '/api/historico/desfazer') {
        // volta a última mudança (que não seja ela mesma um "desfazer" já desfeito): grava os "antes" de novo
        const l = lerDiario();
        const ultima = l[l.length - 1];
        if (!ultima) return json(res, 409, { erro: 'Não há mudança para desfazer.' });
        const arq = ler<ArquivoPresets>(P.presets);
        const base = ler<BaseDB>(P.base);
        for (const it of ultima.itens) {
          const atual = arq.presets.find((p) => p.slot === it.slot) ?? null;
          if (JSON.stringify(atual) !== JSON.stringify(it.depois))
            return json(res, 409, { erro: `O slot ${it.slot} mudou depois disso (fora do app?). Não desfiz nada, para não perder essa mudança.` });
          if (it.antes && temErro(validarPreset(base, it.antes))) return json(res, 409, { erro: `A versão antiga do slot ${it.slot} não passa na validação. Não desfiz nada.` });
        }
        for (const it of ultima.itens) {
          arq.presets = arq.presets.filter((p) => p.slot !== it.slot);
          if (it.antes) arq.presets.push(it.antes);
        }
        arq.presets.sort((a, b) => a.slot - b.slot);
        arq.atualizado = new Date().toISOString();
        gravar(P.presets, arq);
        // o desfazer tira a linha do diário: desfazer de novo volta a mudança anterior
        gravarDiario(l.slice(0, -1));
        const fichas = gerarFichas(raiz, arq, base);
        return json(res, 200, { ok: true, arquivo: arq, fichas, desfeito: { quando: ultima.quando, acao: ultima.acao, slots: ultima.itens.map((i) => i.slot) } });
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
