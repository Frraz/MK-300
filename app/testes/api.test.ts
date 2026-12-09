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
    expect(r.json.presets.presets.length).toBe(36);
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
    expect(fichas.length).toBe(9);
    expect(fs.readFileSync(path.join(tmp, 'meus-timbres', fichas.find((f) => f.startsWith('banco-03'))!), 'utf8')).toContain('Gain 33');
  });

  it('novo preset num slot livre e depois apagar', async () => {
    const p = { ...structuredClone(lerArq().presets.find((x: { slot: number }) => x.slot === 9)), slot: 37, nome: 'TESTE' };
    expect((await chamar('PUT', '/api/presets/37', p)).status).toBe(200);
    expect(lerArq().presets.some((x: { slot: number }) => x.slot === 37)).toBe(true);
    expect(fs.existsSync(path.join(tmp, 'meus-timbres/banco-10-banco-10.md'))).toBe(true);
    expect((await chamar('DELETE', '/api/presets/37')).status).toBe(200);
    expect(lerArq().presets.some((x: { slot: number }) => x.slot === 37)).toBe(false);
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
