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

const lerArq = () => JSON.parse(fs.readFileSync(path.join(tmp, 'presets/presets.json'), 'utf8'));

describe('API local', () => {
  it('GET /api/dados devolve presets e estado vazio', async () => {
    const r = await chamar('GET', '/api/dados');
    expect(r.status).toBe(200);
    expect(r.json.presets.presets.length).toBe(42);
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

  it('PUT válido grava, faz backup e gera as fichas', async () => {
    const p = structuredClone(lerArq().presets.find((x: { slot: number }) => x.slot === 9));
    p.modulos.AMP.p.Gain = 33;
    const r = await chamar('PUT', '/api/presets/' + p.slot, p);
    expect(r.status).toBe(200);
    expect(lerArq().presets.find((x: { slot: number }) => x.slot === 9).modulos.AMP.p.Gain).toBe(33);
    expect(fs.readdirSync(path.join(tmp, 'presets/historico')).length).toBe(1);
    const fichas = fs.readdirSync(path.join(tmp, 'meus-timbres')).filter((f) => f.startsWith('banco-'));
    expect(fichas.length).toBe(12);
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
    expect(r.json).toEqual({ dis: [], sessoes: [], calibracao: null, perfil: null });
  });
  it('grava a calibração e uma sessão; o estado lista', async () => {
    expect((await chamar('PUT', '/api/medicao/arquivo?caminho=calibracao.json', { T: -3 })).status).toBe(200);
    expect((await chamar('PUT', '/api/medicao/arquivo?caminho=sessoes/2026-12-12-10h00/medidas.json', { medidas: {} })).status).toBe(200);
    const r = await chamar('GET', '/api/medicao/estado');
    expect(r.json.calibracao).toEqual({ T: -3 });
    expect(r.json.sessoes).toEqual([{ nome: '2026-12-12-10h00', medidas: true, wavs: 0 }]);
  });
  it('recusa caminhos fora da lista (sem "..", sem outras pastas)', async () => {
    for (const c of ['../presets/presets.json', 'sessoes/../../x.json', 'di/a.json', 'outra/x.wav', 'sessoes/a/b/c.json']) {
      const r = await chamar('PUT', '/api/medicao/arquivo?caminho=' + encodeURIComponent(c), {});
      expect(r.status, c).toBe(400);
    }
    expect(fs.existsSync(path.join(tmp, 'x.json'))).toBe(false);
  });
  it('POST /api/presets/volumes muda vários Preset Vol com backup, recusa a fábrica e não apaga backup manual', async () => {
    const hist = path.join(tmp, 'presets/historico');
    fs.mkdirSync(hist, { recursive: true });
    fs.writeFileSync(path.join(hist, 'presets-2026-12-11-antes-banco10.json'), '{}');
    expect((await chamar('POST', '/api/presets/volumes', { mudancas: [{ slot: 5, vol: 70 }] })).status).toBe(400);
    const r = await chamar('POST', '/api/presets/volumes', { mudancas: [{ slot: 9, vol: 77 }, { slot: 13, vol: 66 }] });
    expect(r.status).toBe(200);
    const a = lerArq();
    expect(a.presets.find((p: { slot: number }) => p.slot === 9).vol).toBe(77);
    expect(a.presets.find((p: { slot: number }) => p.slot === 13).vol).toBe(66);
    expect(fs.readdirSync(hist).some((f) => /^presets-\d{8}-\d{6}\.json$/.test(f))).toBe(true);
    expect(fs.existsSync(path.join(hist, 'presets-2026-12-11-antes-banco10.json'))).toBe(true);
  });
});
