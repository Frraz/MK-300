// Aba Escutar: volume igualado, modo às cegas, limpeza das notas e a API (numa pasta temporária).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { audio, lufs, pico } from '../shared/analise-audio.ts';
import { candidatos, embaralhar, ganhoIgualado, LUFS_ESCUTA, type AlvoEscuta } from '../shared/escuta.ts';
import { criarEscuta, limparAvaliacao } from '../server/escuta-api.ts';

const seno = (amp: number, seg = 3, sr = 44100) => {
  const x = new Float32Array(seg * sr);
  for (let i = 0; i < x.length; i++) x[i] = amp * Math.sin((2 * Math.PI * 440 * i) / sr);
  return audio(sr, x);
};

const ALVO: AlvoEscuta = {
  slot: 26, nome: 'SYMPHONY', alvoCrest: 11,
  referencias: [],
  versoes: [
    { slot: 75, nome: '026A J800', letra: 'A', ajuste: 'g90-t50', distancia: 2, crest: 11, arquivo: '_bancada/075-g90-t50.wav' },
    { slot: 76, nome: '026B MAR_', letra: 'B', ajuste: 'g65-t50', distancia: 3, crest: 12, arquivo: '_bancada/076-g65-t50.wav' },
  ],
  atual: { slot: 26, arquivo: '_bancada/026.wav', crest: 14, distancia: 5 },
};

describe('volume igualado', () => {
  it('leva trechos de volumes diferentes ao mesmo LUFS', () => {
    for (const amp of [0.02, 0.1]) {
      const a = seno(amp);
      expect(lufs(a) + ganhoIgualado(a)).toBeCloseTo(LUFS_ESCUTA, 1);
    }
  });
  it('não deixa passar do pico de −1 dBFS', () => {
    const a = seno(0.9);
    const g = ganhoIgualado(a, 0);
    expect(pico(a) + g).toBeLessThanOrEqual(-1 + 1e-9);
  });
  it('silêncio não ganha nada', () => {
    expect(ganhoIgualado(audio(44100, new Float32Array(44100)))).toBe(0);
  });
});

describe('modo às cegas', () => {
  it('embaralhar é repetível e não perde ninguém', () => {
    const l = [1, 2, 3, 4, 5, 6];
    expect(embaralhar(l, 42)).toEqual(embaralhar(l, 42));
    expect([...embaralhar(l, 42)].sort()).toEqual(l);
  });
  it('às claras mostra os nomes; às cegas troca por X1, X2… e inclui o preset atual', () => {
    const claro = candidatos(ALVO, false, 1);
    expect(claro.map((c) => c.rotulo)).toEqual(['A · 026A J800', 'B · 026B MAR_', 'Seu preset atual (026)']);
    const cego = candidatos(ALVO, true, 1);
    expect(cego.map((c) => c.rotulo)).toEqual(['X1', 'X2', 'X3']);
    expect(cego.map((c) => c.real).sort()).toEqual(['atual:26', 'slot:75', 'slot:76']);
  });
});

describe('notas', () => {
  it('recusa versão, alvo ou nota inválidos', () => {
    expect(limparAvaliacao({ alvo: 26, real: '../../etc', nota: 5 })).toMatch(/inválida/);
    expect(limparAvaliacao({ alvo: 999, real: 'slot:75', nota: 5 })).toMatch(/Alvo/);
    expect(limparAvaliacao({ alvo: 26, real: 'slot:75', nota: 11 })).toMatch(/0 a 10/);
  });
  it('limpa marcas e níveis desconhecidos', () => {
    const a = limparAvaliacao({ alvo: 26, real: 'slot:75', nota: 7, ganho: 'muito', grave: 'xyz', marcas: ['abafado', 'hack'] });
    expect(typeof a).toBe('object');
    if (typeof a === 'object') {
      expect(a.ganho).toBe('muito');
      expect(a.grave).toBeNull();
      expect(a.marcas).toEqual(['abafado']);
    }
  });
});

describe('API da escuta', () => {
  let tmp = '';
  let handler: ReturnType<typeof criarEscuta>;
  async function chamar(method: string, url: string, corpo?: unknown) {
    const req = Readable.from(corpo === undefined ? [] : [JSON.stringify(corpo)]) as Readable & { method: string; url: string };
    req.method = method;
    req.url = url;
    let status = 0, texto = '';
    const json = (res: { statusCode: number; end: (s: string) => void }, c: number, d: unknown) => { res.statusCode = c; res.end(JSON.stringify(d)); };
    await new Promise<void>((ok) => {
      const res = { statusCode: 200, setHeader() {}, end(s: string) { status = this.statusCode; texto = s; ok(); } };
      void handler(req as never, res, url.split('?')[0], json as never);
    });
    return { status, json: texto ? JSON.parse(texto) : null };
  }
  beforeAll(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mk300-escuta-'));
    handler = criarEscuta(tmp);
  });
  afterAll(() => fs.rmSync(tmp, { recursive: true, force: true }));

  it('sem manifesto: lista vazia', async () => {
    const r = await chamar('GET', '/api/escuta/manifesto');
    expect(r.json.alvos).toEqual([]);
  });
  it('recusa áudio fora da pasta das referências', async () => {
    expect((await chamar('GET', '/api/escuta/audio?arquivo=' + encodeURIComponent('../presets/x.wav'))).status).toBe(400);
    expect((await chamar('GET', '/api/escuta/audio?arquivo=a/b.json')).status).toBe(400);
    expect((await chamar('GET', '/api/escuta/audio?arquivo=a/nao-existe.wav')).status).toBe(404);
  });
  it('grava a nota no arquivo do dia e substitui a da mesma versão', async () => {
    expect((await chamar('PUT', '/api/escuta/avaliacao', { alvo: 26, real: 'slot:75', rotulo: 'X1', cego: true, nota: 4 })).status).toBe(200);
    const r = await chamar('PUT', '/api/escuta/avaliacao', { alvo: 26, real: 'slot:75', rotulo: 'X1', cego: true, nota: 8 });
    expect(r.json.total).toBe(1);
    const dia = await chamar('GET', '/api/escuta/avaliacoes');
    expect(dia.json.avaliacoes[0].nota).toBe(8);
    expect(fs.existsSync(path.join(tmp, 'meus-timbres/avaliacoes', r.json.arquivo.split('/').pop()))).toBe(true);
  });
});
