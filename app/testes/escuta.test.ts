// Aba Escutar: volume igualado, modo às cegas, limpeza das notas e a API (numa pasta temporária).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { audio, lufs, pico } from '../shared/analise-audio.ts';
import { candidatos, eliminatoria, embaralhar, emPalavras, faltam, ganhoIgualado, montarDuelos, placar, proximoAlvo, realDe, respondidos, temDuelos, LUFS_ESCUTA, pronto, type AlvoEscuta, type Duelo } from '../shared/escuta.ts';
import { criarEscuta, limparAvaliacao, limparDuelo } from '../server/escuta-api.ts';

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

describe('frase e ajuste', () => {
  const comFrase: AlvoEscuta = { ...ALVO, atual: null, versoes: [{ ...ALVO.versoes[0], slot: 99, ajuste: 'g65-t50', frase: 'solo-cantado' }] };
  it('a nota guarda a versão, a frase e o ajuste ouvidos', () => {
    const [c] = candidatos(comFrase, false, 1);
    expect(c.real).toBe('slot:99/solo-cantado/g65-t50');
    expect(typeof limparAvaliacao({ alvo: 42, real: c.real, nota: 8 })).toBe('object');
    expect(limparAvaliacao({ alvo: 42, real: 'slot:99/../x', nota: 8 })).toMatch(/inválida/);
  });
  it('só está pronto com a música e uma versão neste PC', () => {
    const ref = { chave: 'x', musica: '', versao: '', trecho: 'solo', crest: 1, guitarra: 'x/g.wav', mix: '', resto: '' };
    expect(pronto({ ...comFrase, referencias: [{ ...ref, temAudio: true }] })).toBe(true);
    expect(pronto({ ...comFrase, referencias: [{ ...ref, temAudio: false }] })).toBe(false);
  });
});

describe('duelos', () => {
  const reais = ['slot:99', 'slot:126', 'slot:127', 'slot:128'];
  it('4 versões dão 6 pares, sem repetir, e os lados variam', () => {
    for (const semente of [1, 42, 987654321]) {
      const pares = montarDuelos(reais, semente);
      expect(new Set(pares.map((p) => [p.lado1, p.lado2].sort().join('|'))).size).toBe(6);
      expect(pares.every((p) => p.lado1 !== p.lado2)).toBe(true);
    }
    const primeiros = new Set(Array.from({ length: 30 }, (_, i) => montarDuelos(reais, i * 7777 + 1)[0].lado1));
    expect(primeiros.size).toBe(4);
  });
  it('continua de onde parou e soma os pontos', () => {
    const pares = montarDuelos(reais, 5);
    const feitos: Duelo[] = [
      { alvo: 42, lado1: 'slot:99', lado2: 'slot:126', escolha: '2' },
      { alvo: 42, lado1: 'slot:127', lado2: 'slot:126', escolha: 'nao-sei' },
      { alvo: 17, lado1: 'slot:99', lado2: 'slot:128', escolha: '1' },
    ];
    const meus = respondidos(feitos, 42, reais);
    expect(meus).toHaveLength(2);
    expect(faltam(pares, meus)).toHaveLength(4);
    expect(placar(reais, meus)[0]).toEqual({ real: 'slot:126', pontos: 1.5 });
  });
  it('recusa resposta, lado ou par inválido', () => {
    const ok = { alvo: 42, lado1: 'slot:99/solo-cantado/salvo', lado2: 'slot:126/solo-cantado/salvo', escolha: '1' };
    expect(typeof limparDuelo(ok)).toBe('object');
    expect(limparDuelo({ ...ok, escolha: '3' })).toMatch(/1, 2 ou não sei/);
    expect(limparDuelo({ ...ok, lado2: ok.lado1 })).toMatch(/diferentes/);
    expect(limparDuelo({ ...ok, lado1: '../x' })).toMatch(/inválida/);
  });
  it('explica a diferença em palavras simples', () => {
    expect(emPalavras([-8, -2, -1, 4.5, 9, 3])).toBe('sobra agudo (som ardido); falta corpo (som fino); sobra médio-agudo (som estridente)');
    expect(emPalavras([0, 1, -1, 2, 0, 3])).toMatch(/bem perto/);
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
  it('o manifesto diz qual áudio está neste PC', async () => {
    const medidas = path.join(tmp, 'referencias/medidas'), audioDir = path.join(tmp, 'referencias/audio/_bancada');
    fs.mkdirSync(medidas, { recursive: true });
    fs.mkdirSync(audioDir, { recursive: true });
    fs.writeFileSync(path.join(medidas, 'escuta.json'), JSON.stringify({ gerado: 'x', alvos: [ALVO] }));
    fs.writeFileSync(path.join(audioDir, '075-g90-t50.wav'), '');
    const { alvos } = (await chamar('GET', '/api/escuta/manifesto')).json;
    expect(alvos[0].versoes.map((v: { temAudio: boolean }) => v.temAudio)).toEqual([true, false]);
    expect(alvos[0].atual.temAudio).toBe(false);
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
  it('grava o duelo junto das notas e substitui o mesmo par, mesmo com os lados trocados', async () => {
    const d = { alvo: 26, lado1: 'slot:75', lado2: 'slot:76', escolha: '1' };
    expect((await chamar('PUT', '/api/escuta/duelo', { ...d, escolha: 'x' })).status).toBe(400);
    expect((await chamar('PUT', '/api/escuta/duelo', d)).json.total).toBe(1);
    expect((await chamar('PUT', '/api/escuta/duelo', { ...d, lado1: 'slot:76', lado2: 'slot:75' })).json.total).toBe(1);
    const dia = (await chamar('GET', '/api/escuta/avaliacoes')).json;
    expect(dia.duelos).toHaveLength(1);
    expect(dia.avaliacoes).toHaveLength(1);
  });
  it('sem dia pedido, traz os duelos de ontem também; com dia, só os dele', async () => {
    const ontem = { alvo: 9, lado1: 'slot:9/simulado/A-1', lado2: 'slot:9/simulado/B-1', escolha: '2' };
    fs.writeFileSync(path.join(tmp, 'meus-timbres/avaliacoes/2020-01-01-escuta.json'), JSON.stringify({ data: '2020-01-01', avaliacoes: [], duelos: [ontem] }));
    expect((await chamar('GET', '/api/escuta/avaliacoes')).json.duelos[0]).toEqual(ontem);
    expect((await chamar('GET', '/api/escuta/avaliacoes?dia=2020-01-01')).json.duelos).toEqual([ontem]);
  });
});

describe('pergunta de gosto e próximo alvo', () => {
  const v = (letra: string) => ({ slot: 9, nome: letra, letra, ajuste: `${letra}-1`, distancia: null, crest: 0, arquivo: `_simulado/${letra}.wav`, frase: 'simulado' });
  const gosto: AlvoEscuta = { slot: 9, nome: 'Limpo', alvoCrest: null, gosto: true, referencias: [], versoes: [v('A'), v('B')], atual: null };
  it('não precisa de música, mas precisa do áudio', () => {
    expect([temDuelos(gosto), pronto(gosto), temDuelos({ ...gosto, gosto: false })]).toEqual([true, true, false]);
    expect(temDuelos({ ...gosto, versoes: [v('A'), { ...v('B'), temAudio: false }] })).toBe(false);
  });
  it('vai para o próximo com pergunta em aberto e para quando acaba', () => {
    const outro = { ...gosto, slot: 13 };
    const [a, b] = gosto.versoes.map(realDe);
    const feito = (alvo: number): Duelo => ({ alvo, lado1: a, lado2: b, escolha: '1' });
    expect(proximoAlvo([gosto, outro], [feito(9)], 9)?.slot).toBe(13);
    expect(proximoAlvo([gosto, outro], [feito(13)], 13)?.slot).toBe(9);
    expect(proximoAlvo([gosto, outro], [feito(9), feito(13)], 13)).toBeNull();
  });
  it('eliminatória: 3 sons, 2 perguntas; o vencedor segue, e no empate fica o preset de hoje', () => {
    const alvo: AlvoEscuta = { ...gosto, eliminatoria: true, versoes: [v('A'), v('B'), { ...v('C'), hoje: true }] };
    const jogar = (escolher: (par: { lado1: string; lado2: string }) => Duelo['escolha']) => {
      const feitos: Duelo[] = [];
      for (let e = eliminatoria(alvo, feitos); e.par; e = eliminatoria(alvo, feitos)) feitos.push({ alvo: 9, ...e.par, escolha: escolher(e.par) });
      return { n: feitos.length, campeao: eliminatoria(alvo, feitos).campeao };
    };
    for (const x of alvo.versoes.map(realDe)) {
      expect(jogar((p) => (p.lado1 === x ? '1' : p.lado2 === x ? '2' : 'nao-sei'))).toEqual({ n: 2, campeao: x });
    }
    expect(jogar(() => 'nao-sei').campeao).toBe(realDe(alvo.versoes[2]));
  });
});
