// API da aba Escutar: trechos das referências e da bancada, e as suas notas.
//   GET /api/escuta/manifesto          referencias/medidas/escuta.json (gerado por referencias/varrer.py), com temAudio: o .wav está neste PC?
//   GET /api/escuta/audio?arquivo=     um .wav de referencias/audio/ (pasta/arquivo.wav; o áudio fica fora do git)
//   GET /api/escuta/avaliacoes?dia=    meus-timbres/avaliacoes/AAAA-MM-DD-escuta.json (sem dia: notas de hoje + duelos de todos os dias)
//   PUT /api/escuta/avaliacao          { alvo, real, ... } → grava no arquivo do dia (substitui a nota da mesma versão)
//   PUT /api/escuta/duelo              { alvo, lado1, lado2, escolha } → campo `duelos` do arquivo do dia (substitui o mesmo par)
import fs from 'node:fs';
import path from 'node:path';
import type { Connect } from 'vite';
import type { Avaliacao, Duelo, Manifesto } from '../shared/escuta.ts';


const ARQUIVO_AUDIO = /^[\w.-]+\/[\w.-]+\.wav$/;
const DIA = /^\d{4}-\d{2}-\d{2}$/;
const REAL = /^(ref:[\w.-]+\/[\w.-]+|slot:\d{1,3}(\/[\w-]+\/[\w-]+)?|atual:\d{1,3})$/;
const NIVEIS = ['pouco', 'certo', 'muito'];
const MARCAS = ['embolado', 'abafado', 'chiado', 'estridente', 'sem ganho', 'ganho demais', 'fino', 'parece a música'];

export function hoje(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Confere e limpa uma avaliação vinda do navegador; devolve a mensagem de erro ou a avaliação limpa. */
export function limparAvaliacao(a: unknown): string | Avaliacao {
  const x = a as Partial<Avaliacao> | null;
  if (!x || typeof x !== 'object') return 'Avaliação vazia.';
  if (!Number.isInteger(x.alvo) || x.alvo! < 1 || x.alvo! > 160) return 'Alvo inválido.';
  if (typeof x.real !== 'string' || !REAL.test(x.real)) return 'Versão escutada inválida.';
  if (x.nota !== null && x.nota !== undefined && !(Number.isInteger(x.nota) && x.nota >= 0 && x.nota <= 10)) return 'A nota vai de 0 a 10.';
  const nivel = (v: unknown) => (typeof v === 'string' && NIVEIS.includes(v) ? (v as Avaliacao['ganho']) : null);
  return {
    alvo: x.alvo!, real: x.real, rotulo: String(x.rotulo ?? '').slice(0, 20), cego: !!x.cego,
    nota: x.nota ?? null, ganho: nivel(x.ganho), grave: nivel(x.grave), medio: nivel(x.medio), agudo: nivel(x.agudo),
    marcas: Array.isArray(x.marcas) ? x.marcas.filter((m) => MARCAS.includes(m)) : [],
    texto: String(x.texto ?? '').slice(0, 2000), quando: new Date().toISOString(),
  };
}

/** Confere um duelo vindo do navegador; devolve a mensagem de erro ou o duelo limpo. */
export function limparDuelo(a: unknown): string | Duelo {
  const x = a as Partial<Duelo> | null;
  if (!x || typeof x !== 'object') return 'Resposta vazia.';
  if (!Number.isInteger(x.alvo) || x.alvo! < 1 || x.alvo! > 160) return 'Alvo inválido.';
  for (const l of [x.lado1, x.lado2]) if (typeof l !== 'string' || !REAL.test(l)) return 'Versão escutada inválida.';
  if (x.lado1 === x.lado2) return 'O duelo precisa de duas versões diferentes.';
  if (x.escolha !== '1' && x.escolha !== '2' && x.escolha !== 'nao-sei') return 'A resposta é 1, 2 ou não sei.';
  return { alvo: x.alvo!, lado1: x.lado1!, lado2: x.lado2!, escolha: x.escolha, quando: new Date().toISOString() };
}

export function criarEscuta(raiz: string) {
  const AUDIO = path.join(raiz, 'referencias', 'audio');
  const MANIFESTO = path.join(raiz, 'referencias', 'medidas', 'escuta.json');
  const AVAL = path.join(raiz, 'meus-timbres', 'avaliacoes');
  const arquivoDia = (dia: string) => path.join(AVAL, `${dia}-escuta.json`);

  /** O áudio fica fora do git: cada PC tem só o que baixou ou gravou. */
  function marcarAudio(m: Manifesto): Manifesto {
    const tem = (f: string) => fs.existsSync(path.join(AUDIO, f));
    for (const a of m.alvos) {
      for (const r of a.referencias) r.temAudio = tem(r.guitarra);
      for (const v of a.versoes) v.temAudio = tem(v.arquivo);
      if (a.atual) a.atual.temAudio = tem(a.atual.arquivo);
    }
    return m;
  }

  function lerDia(dia: string): { data: string; avaliacoes: Avaliacao[]; duelos?: Duelo[] } {
    if (!fs.existsSync(arquivoDia(dia))) return { data: dia, avaliacoes: [] };
    return JSON.parse(fs.readFileSync(arquivoDia(dia), 'utf8')); // arquivo estragado dá erro: nunca é trocado por um vazio
  }

  function todosOsDuelos(): Duelo[] {
    if (!fs.existsSync(AVAL)) return [];
    return fs.readdirSync(AVAL).filter((f) => /^\d{4}-\d{2}-\d{2}-escuta\.json$/.test(f)).sort().flatMap((f) => lerDia(f.slice(0, 10)).duelos ?? []);
  }

  function gravarDia(dia: string, d: ReturnType<typeof lerDia>) {
    fs.mkdirSync(AVAL, { recursive: true });
    const f = arquivoDia(dia);
    fs.writeFileSync(f + '.tmp', JSON.stringify(d, null, 1) + '\n');
    fs.renameSync(f + '.tmp', f);
  }

  function corpo(req: Connect.IncomingMessage): Promise<unknown> {
    return new Promise((ok, falha) => {
      let s = '';
      req.on('data', (d: Buffer | string) => { s += d; if (s.length > 100_000) { falha(new Error('corpo grande demais')); req.destroy(); } });
      req.on('end', () => { try { ok(s ? JSON.parse(s) : null); } catch { falha(new Error('JSON inválido')); } });
      req.on('error', falha);
    });
  }

  return async function handler(req: Connect.IncomingMessage, res: any, url: string, json: (res: any, c: number, d: unknown) => void): Promise<boolean> {
    if (!url.startsWith('/api/escuta/')) return false;
    const q = new URL(req.url || '', 'http://x').searchParams;
    try {
      if (req.method === 'GET' && url === '/api/escuta/manifesto') {
        if (!fs.existsSync(MANIFESTO)) json(res, 200, { gerado: null, alvos: [] });
        else json(res, 200, marcarAudio(JSON.parse(fs.readFileSync(MANIFESTO, 'utf8'))));
        return true;
      }
      if (req.method === 'GET' && url === '/api/escuta/audio') {
        const rel = q.get('arquivo') || '';
        if (!ARQUIVO_AUDIO.test(rel)) { json(res, 400, { erro: 'Arquivo não permitido.' }); return true; }
        const f = path.resolve(AUDIO, rel);
        if (!f.startsWith(AUDIO + path.sep)) { json(res, 400, { erro: 'Arquivo fora de referencias/audio.' }); return true; }
        if (!fs.existsSync(f)) { json(res, 404, { erro: 'Esse trecho ainda não foi gravado.' }); return true; }
        res.statusCode = 200;
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'no-store');
        fs.createReadStream(f).pipe(res);
        return true;
      }
      if (req.method === 'GET' && url === '/api/escuta/avaliacoes') {
        const dia = q.get('dia') || hoje();
        if (!DIA.test(dia)) { json(res, 400, { erro: 'Dia inválido.' }); return true; }
        // sem dia pedido: as notas de hoje e os duelos de todos os dias (pergunta respondida ontem não volta hoje)
        json(res, 200, q.get('dia') ? lerDia(dia) : { ...lerDia(dia), duelos: todosOsDuelos() });
        return true;
      }
      if (req.method === 'PUT' && url === '/api/escuta/avaliacao') {
        const a = limparAvaliacao(await corpo(req));
        if (typeof a === 'string') { json(res, 400, { erro: a }); return true; }
        const dia = hoje();
        const d = lerDia(dia);
        d.avaliacoes = d.avaliacoes.filter((x) => !(x.alvo === a.alvo && x.real === a.real));
        d.avaliacoes.push(a);
        gravarDia(dia, d);
        json(res, 200, { ok: true, arquivo: `meus-timbres/avaliacoes/${dia}-escuta.json`, total: d.avaliacoes.length });
        return true;
      }
      if (req.method === 'PUT' && url === '/api/escuta/duelo') {
        const a = limparDuelo(await corpo(req));
        if (typeof a === 'string') { json(res, 400, { erro: a }); return true; }
        const dia = hoje();
        const d = lerDia(dia);
        const par = [a.lado1, a.lado2].sort().join('|');
        d.duelos = (d.duelos ?? []).filter((x) => !(x.alvo === a.alvo && [x.lado1, x.lado2].sort().join('|') === par));
        d.duelos.push(a);
        gravarDia(dia, d);
        json(res, 200, { ok: true, arquivo: `meus-timbres/avaliacoes/${dia}-escuta.json`, total: d.duelos.length, duelo: a });
        return true;
      }
      json(res, 404, { erro: 'Rota da escuta não encontrada.' });
    } catch (e) {
      json(res, 500, { erro: (e as Error).message });
    }
    return true;
  };
}
