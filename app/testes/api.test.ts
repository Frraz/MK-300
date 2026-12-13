// Testa a API de arquivos numa cópia temporária da pasta (não mexe nos seus presets).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { apiMk300 } from '../server/api.ts';

const real = path.resolve(__dirname, '..', '..');
let tmp = '';
let handler: (req: unknown, res: unknown, next: () => void) => Promise<void>;

async function chamar(method: string, url: string, corpo?: unknown) {
  const req = Readable.from(corpo === undefined ? [] : [JSON.stringify(corpo)]) as Readable & { method: string; url: string };
  req.method = method;
  req.url = url;
  let status = 0, texto = '';
  await new Promise<void>((ok) => {
    const res = { statusCode: 200, setHeader() {}, end(s: string) { status = this.statusCode; texto = s; ok(); } };
    handler(req, res, () => { status = -1; ok(); });
  });
  return { status, json: texto ? JSON.parse(texto) : null };
}

beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mk300-teste-'));
  for (const d of ['presets', 'docs/base-de-dados', 'meus-timbres']) fs.mkdirSync(path.join(tmp, d), { recursive: true });
  fs.copyFileSync(path.join(real, 'presets/presets.json'), path.join(tmp, 'presets/presets.json'));
  fs.copyFileSync(path.join(real, 'docs/base-de-dados/mk300-v076.json'), path.join(tmp, 'docs/base-de-dados/mk300-v076.json'));
  const plugin = apiMk300(tmp) as { configureServer: (s: unknown) => void };
  plugin.configureServer({ middlewares: { use: (h: typeof handler) => { handler = h; } } });
});
afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

const lerDiario = () => fs.readFileSync(path.join(tmp, 'presets/historico/mudancas.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const lerArq = () => JSON.parse(fs.readFileSync(path.join(tmp, 'presets/presets.json'), 'utf8'));

describe('API local', () => {
  it('GET /api/dados devolve presets e estado vazio', async () => {
    const r = await chamar('GET', '/api/dados');
    expect(r.status).toBe(200);
    expect(r.json.presets.presets.filter((p: { categoria: string }) => p.categoria !== 'bancada').length).toBe(43);
    expect(r.json.estado.notas).toEqual({});
  });

  it('PUT com erro devolve 400 e não grava nada', async () => {
    const antes = fs.readFileSync(path.join(tmp, 'presets/presets.json'), 'utf8');
    const p = structuredClone(lerArq().presets.find((x: { slot: number }) => x.slot === 9));
    p.modulos.REV.p = { 'Wet Level': 30 };
    const r = await chamar('PUT', '/api/presets/' + p.slot, p);
    expect(r.status).toBe(400);
    expect(r.json.problemas.length).toBeGreaterThan(0);
    expect(fs.readFileSync(path.join(tmp, 'presets/presets.json'), 'utf8')).toBe(antes);
    expect(fs.existsSync(path.join(tmp, 'presets/historico'))).toBe(false);
  });

  it('PUT com slot diferente do endereço é recusado', async () => {
    const p = lerArq().presets.find((x: { slot: number }) => x.slot === 9);
    const r = await chamar('PUT', '/api/presets/99', p);
    expect(r.status).toBe(400);
  });

  it('PUT válido grava, anota no diário (só o preset que mudou) e gera as fichas', async () => {
    const p = structuredClone(lerArq().presets.find((x: { slot: number }) => x.slot === 9));
    p.modulos.AMP.p.Gain = 33;
    const r = await chamar('PUT', '/api/presets/' + p.slot, p);
    expect(r.status).toBe(200);
    expect(lerArq().presets.find((x: { slot: number }) => x.slot === 9).modulos.AMP.p.Gain).toBe(33);
    expect(fs.readdirSync(path.join(tmp, 'presets/historico'))).toEqual(['mudancas.jsonl']);
    const linhas = lerDiario();
    expect(linhas.length).toBe(1);
    expect(linhas[0].acao).toBe('gravar');
    expect(linhas[0].itens.map((i: { slot: number }) => i.slot)).toEqual([9]);
    expect(linhas[0].itens[0].antes.modulos.AMP.p.Gain).not.toBe(33);
    expect(linhas[0].itens[0].depois.modulos.AMP.p.Gain).toBe(33);
    const fichas = fs.readdirSync(path.join(tmp, 'meus-timbres')).filter((f) => f.startsWith('banco-'));
    expect(fichas.length).toBe(12 + 17); // 12 bancos de verdade + 17 da bancada de teste (16–32)
    expect(fs.readFileSync(path.join(tmp, 'meus-timbres', fichas.find((f) => f.startsWith('banco-03'))!), 'utf8')).toContain('Gain 33');
  });

  it('novo preset num slot livre e depois apagar', async () => {
    const p = { ...structuredClone(lerArq().presets.find((x: { slot: number }) => x.slot === 9)), slot: 150, nome: 'TESTE' };
    expect((await chamar('PUT', '/api/presets/150', p)).status).toBe(200);
    expect(lerArq().presets.some((x: { slot: number }) => x.slot === 150)).toBe(true);
    expect(fs.existsSync(path.join(tmp, 'meus-timbres/banco-38-banco-38.md'))).toBe(true);
    expect((await chamar('DELETE', '/api/presets/150')).status).toBe(200);
    expect(lerArq().presets.some((x: { slot: number }) => x.slot === 150)).toBe(false);
    expect(fs.existsSync(path.join(tmp, 'meus-timbres/banco-10-banco-10.md'))).toBe(false);
  });

  it('PUT /api/estado grava anotações', async () => {
    const e = { versao: 1, situacao: { 9: 'montado' }, passos: {}, notas: { 9: [{ id: 'a', data: '2026-12-07', texto: 'ok' }] }, pendencias: {} };
    expect((await chamar('PUT', '/api/estado', e)).status).toBe(200);
    const r = await chamar('GET', '/api/dados');
    expect(r.json.estado.notas['9'][0].texto).toBe('ok');
  });

  it('rotas fora de /api passam adiante', async () => {
    expect((await chamar('GET', '/presets')).status).toBe(-1);
  });
});

describe('API da aba Medir', () => {
  it('estado vazio sem medicao/', async () => {
    const r = await chamar('GET', '/api/medicao/estado');
    expect(r.status).toBe(200);
    expect(r.json).toEqual({ dis: [], sessoes: [], calibracao: null, perfil: null, pedaleira: null, diagnosticos: [] });
  });
  it('grava a calibração e uma sessão; o estado lista', async () => {
    expect((await chamar('PUT', '/api/medicao/arquivo?caminho=calibracao.json', { T: -3 })).status).toBe(200);
    expect((await chamar('PUT', '/api/medicao/arquivo?caminho=sessoes/2026-12-12-10h00/medidas.json', { medidas: {} })).status).toBe(200);
    const r = await chamar('GET', '/api/medicao/estado');
    expect(r.json.calibracao).toEqual({ T: -3 });
    expect(r.json.sessoes).toEqual([{ nome: '2026-12-12-10h00', medidas: true, wavs: 0 }]);
  });
  it('diário de diagnóstico: aceita .jsonl e os áudios; guarda só os 10 mais novos', async () => {
    const put = (c: string, corpo: unknown = { x: 1 }) => chamar('PUT', '/api/medicao/arquivo?caminho=' + encodeURIComponent(c), corpo);
    for (let i = 1; i <= 12; i++) {
      const nome = `2026-12-11-10h${String(i).padStart(2, '0')}m00s`;
      expect((await put(`diagnostico/${nome}.jsonl`)).status).toBe(200);
      if (i <= 2) expect((await put(`diagnostico/${nome}/01-modo-nor.wav`)).status).toBe(200);
    }
    const r = await chamar('GET', '/api/medicao/estado');
    expect(r.json.diagnosticos.length).toBe(10);
    expect(r.json.diagnosticos[0]).toBe('2026-12-11-10h12m00s');
    const dir = path.join(tmp, 'medicao/diagnostico');
    expect(fs.existsSync(path.join(dir, '2026-12-11-10h01m00s.jsonl'))).toBe(false);
    expect(fs.existsSync(path.join(dir, '2026-12-11-10h01m00s'))).toBe(false);
    expect(fs.readdirSync(path.join(dir, '.lixeira')).sort()).toEqual(['2026-12-11-10h01m00s', '2026-12-11-10h01m00s.jsonl', '2026-12-11-10h02m00s', '2026-12-11-10h02m00s.jsonl']);
    expect((await put('pedaleira-midi.json', { escala: 'escala' })).status).toBe(200);
    expect((await chamar('GET', '/api/medicao/estado')).json.pedaleira).toEqual({ escala: 'escala' });
  });
  it('recusa caminhos fora da lista (sem "..", sem outras pastas)', async () => {
    for (const c of ['../presets/presets.json', 'sessoes/../../x.json', 'di/a.json', 'outra/x.wav', 'sessoes/a/b/c.json']) {
      const r = await chamar('PUT', '/api/medicao/arquivo?caminho=' + encodeURIComponent(c), {});
      expect(r.status, c).toBe(400);
    }
    expect(fs.existsSync(path.join(tmp, 'x.json'))).toBe(false);
  });
  it('POST /api/presets/volumes muda vários Preset Vol numa linha só do diário e recusa a fábrica', async () => {
    const n = lerDiario().length;
    expect((await chamar('POST', '/api/presets/volumes', { mudancas: [{ slot: 5, vol: 70 }] })).status).toBe(400);
    const r = await chamar('POST', '/api/presets/volumes', { mudancas: [{ slot: 9, vol: 77 }, { slot: 13, vol: 66 }] });
    expect(r.status).toBe(200);
    const a = lerArq();
    expect(a.presets.find((p: { slot: number }) => p.slot === 9).vol).toBe(77);
    expect(a.presets.find((p: { slot: number }) => p.slot === 13).vol).toBe(66);
    const l = lerDiario();
    expect(l.length).toBe(n + 1);
    expect(l[l.length - 1].acao).toBe('volumes');
    expect(l[l.length - 1].itens.map((i: { slot: number; depois: { vol: number } }) => [i.slot, i.depois.vol])).toEqual([[9, 77], [13, 66]]);
  });
  it('POST /api/presets/volumes também muda o AMP Level e recusa valor inválido', async () => {
    expect((await chamar('POST', '/api/presets/volumes', { mudancas: [{ slot: 9, vol: 85, ampLevel: 101 }] })).status).toBe(400);
    const r = await chamar('POST', '/api/presets/volumes', { mudancas: [{ slot: 9, vol: 85, ampLevel: 80 }] });
    expect(r.status).toBe(200);
    const p9 = lerArq().presets.find((p: { slot: number }) => p.slot === 9);
    expect(p9.vol).toBe(85);
    expect(p9.modulos.AMP.p.Level).toBe(80);
    const d = lerDiario();
    expect(d[d.length - 1].itens[0].depois.modulos.AMP.p.Level).toBe(80);
  });
});

describe('Diário e desfazer', () => {
  it('desfazer volta o presets.json exatamente como estava, um passo por vez', async () => {
    const f = path.join(tmp, 'presets/presets.json');
    const semAtualizado = (t: string) => { const j = JSON.parse(t); delete j.atualizado; return JSON.stringify(j); };
    const antes1 = fs.readFileSync(f, 'utf8');
    const p = structuredClone(lerArq().presets.find((x: { slot: number }) => x.slot === 10));
    p.modulos.AMP.p.Gain = 41;
    expect((await chamar('PUT', '/api/presets/10', p)).status).toBe(200);
    const antes2 = fs.readFileSync(f, 'utf8');
    const novo = { ...structuredClone(p), slot: 151, nome: 'TESTE2' };
    expect((await chamar('PUT', '/api/presets/151', novo)).status).toBe(200);

    const h = await chamar('GET', '/api/historico');
    expect(h.json.mudancas[0]).toMatchObject({ acao: 'gravar', presets: [{ slot: 151, nome: 'TESTE2' }] });

    const d1 = await chamar('POST', '/api/historico/desfazer');
    expect(d1.status).toBe(200);
    expect(d1.json.desfeito.slots).toEqual([151]);
    expect(semAtualizado(fs.readFileSync(f, 'utf8'))).toBe(semAtualizado(antes2));
    expect((await chamar('POST', '/api/historico/desfazer')).status).toBe(200);
    expect(semAtualizado(fs.readFileSync(f, 'utf8'))).toBe(semAtualizado(antes1));
  });
  it('não desfaz se o preset mudou fora do app depois', async () => {
    const p = structuredClone(lerArq().presets.find((x: { slot: number }) => x.slot === 11));
    p.vol = p.vol === 50 ? 51 : 50;
    expect((await chamar('PUT', '/api/presets/11', p)).status).toBe(200);
    const a = lerArq();
    a.presets.find((x: { slot: number }) => x.slot === 11).nome = 'MEXIDO';
    fs.writeFileSync(path.join(tmp, 'presets/presets.json'), JSON.stringify(a, null, 2));
    const r = await chamar('POST', '/api/historico/desfazer');
    expect(r.status).toBe(409);
    expect(lerArq().presets.find((x: { slot: number }) => x.slot === 11).nome).toBe('MEXIDO');
  });
  it('o diário guarda no máximo 300 linhas', async () => {
    const p = structuredClone(lerArq().presets.find((x: { slot: number }) => x.slot === 12));
    const linha = JSON.stringify({ quando: '2026-12-11T00:00:00.000Z', acao: 'gravar', itens: [{ slot: 12, antes: p, depois: p }] });
    fs.writeFileSync(path.join(tmp, 'presets/historico/mudancas.jsonl'), (linha + '\n').repeat(305));
    expect((await chamar('PUT', '/api/presets/12', p)).status).toBe(200);
    expect(lerDiario().length).toBe(300);
  });
});

describe('Arquivos da pedaleira: só o atual fica', () => {
  const fab = () => fs.readFileSync(path.join(real, 'dzh/referencia/fabrica-mk300-am4.bin'));
  const pasta = (d: string) => (fs.existsSync(path.join(tmp, d)) ? fs.readdirSync(path.join(tmp, d)).filter((f) => !f.startsWith('.')) : []);
  beforeAll(() => {
    for (const d of ['dzh/referencia', 'dzh/amostras']) {
      fs.mkdirSync(path.join(tmp, d), { recursive: true });
      for (const f of fs.readdirSync(path.join(real, d))) if (fs.statSync(path.join(real, d, f)).isFile()) fs.copyFileSync(path.join(real, d, f), path.join(tmp, d, f));
    }
  });
  it('guardar um Share all novo manda o anterior para a lixeira (.lixeira no teste)', async () => {
    const a = fab();
    const b = Buffer.from(a); b[100] ^= 1; // outro conteúdo, mesmo formato
    // um backup antigo solto à mão na pasta
    fs.mkdirSync(path.join(tmp, 'dzh/backup'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'dzh/backup/2026-12-01 10h00 MK300_AllPresets.adzh'), a);
    expect((await chamar('GET', '/api/dzh/arquivos')).json.sobrando).toBe(0);
    const r1 = await chamar('POST', '/api/dzh/backup', { base64: b.toString('base64') });
    expect(r1.status).toBe(200);
    expect(pasta('dzh/backup')).toEqual([r1.json.arquivo.replace('backup/', '')]);
    expect(pasta('dzh/.lixeira')).toEqual(['2026-12-01 10h00 MK300_AllPresets.adzh']);
    // o mesmo arquivo de novo: nada muda
    const r2 = await chamar('POST', '/api/dzh/backup', { base64: b.toString('base64') });
    expect(r2.json.jaExistia).toBe(true);
    expect(pasta('dzh/backup')).toEqual([r1.json.arquivo.replace('backup/', '')]);
  });
  it('montar um lote substitui o anterior e não grava .dzh avulsos', async () => {
    const bk = (await chamar('GET', '/api/dzh/arquivos')).json.backups[0].arquivo;
    const r1 = await chamar('POST', '/api/dzh/lote', { backup: bk, slots: [9] });
    expect(r1.status).toBe(200);
    await new Promise((ok) => setTimeout(ok, 1100)); // carimbo diferente
    const r2 = await chamar('POST', '/api/dzh/lote', { backup: bk, slots: [9, 10] });
    expect(r2.status).toBe(200);
    expect(pasta('dzh/gerados')).toEqual([r2.json.arquivo.replace('gerados/', '')]);
  });
  it('GET /api/dzh/fabrica baixa os 160 presets de fábrica', async () => {
    let tamanho = 0, nome = '';
    await new Promise<void>((ok) => {
      const req = Object.assign(Readable.from([]), { method: 'GET', url: '/api/dzh/fabrica' });
      const res = { statusCode: 0, setHeader(k: string, v: string) { if (k === 'Content-Disposition') nome = v; }, end(b: Buffer) { tamanho = b.length; ok(); } };
      handler(req, res, () => ok());
    });
    expect(tamanho).toBe(71688);
    expect(nome).toContain('MK300-fabrica-AM4.adzh');
  });
});
