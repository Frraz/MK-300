import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { TAM, MARCA_FIM, MODULOS_DZH, lerPreset, gravarPreset, lerVarios, diferencas } from '../shared/dzh.ts';

const raiz = path.resolve(__dirname, '..', '..');
const ler = (rel: string) => new Uint8Array(fs.readFileSync(path.join(raiz, rel)));
const amostras = fs.readdirSync(path.join(raiz, 'dzh/amostras')).filter((f) => f.toLowerCase().endsWith('.dzh'));
const fabrica = ['dzh/referencia/fabrica-mk300-am4.bin', 'dzh/referencia/fabrica-mk300-am3.bin'];

describe('dzh: ida e volta byte a byte', () => {
  for (const f of fabrica) {
    it(`${path.basename(f)}: 160 presets + PATCHEND, regravados idênticos`, () => {
      const { presets, sobra } = lerVarios(ler(f));
      expect(presets.length).toBe(160);
      expect(new TextDecoder().decode(sobra)).toBe('PATCHEND');
      for (const p of presets) expect(diferencas(gravarPreset(p), p.bruto)).toEqual([]);
    });
  }
  for (const f of amostras) {
    it(`amostra ${f}`, () => {
      const b = ler(path.join('dzh/amostras', f));
      if (b.length !== TAM) return; // backup completo: coberto por lerVarios
      expect(diferencas(gravarPreset(lerPreset(b)), b)).toEqual([]);
    });
  }
});

describe('dzh: campos confirmados no LD SHRED (slot 18, exportado da pedaleira)', () => {
  const p = lerPreset(ler('dzh/amostras/' + amostras.find((f) => f.includes('LD SHRED'))!));
  const id = (m: (typeof MODULOS_DZH)[number]) => MODULOS_DZH.indexOf(m);
  it('nome, cadeia e marca de fim', () => {
    expect(p.nome).toBe('LD SHRED');
    expect(p.cadeia).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 9, 8, 10]);
    expect(p.bruto[TAM - 1]).toBe(MARCA_FIM);
  });
  it('blocos ligados', () => {
    const on = MODULOS_DZH.filter((_, i) => p.ligado[i]);
    expect(on).toEqual(['FX', 'GATE', 'DS', 'AMP', 'CAB', 'EQ', 'DLY', 'REV', 'VOL']);
  });
  it('modelos: Compress 8, AI Gate 0, 2TS8 1, 88BOG_SOLO 87, 32BGN412V30 31, Duck Stereo 18, Hall 1', () => {
    expect([id('FX'), id('GATE'), id('DS'), id('AMP'), id('CAB'), id('DLY'), id('REV')].map((i) => p.modelo[i]))
      .toEqual([8, 0, 1, 87, 31, 18, 1]);
  });
  it('knobs do DS, AMP e CAB', () => {
    expect(p.params[id('DS')].slice(0, 8)).toEqual([10, 90, 40, 60, 45, 0, 50, 100]);
    expect(p.params[id('AMP')].slice(0, 8)).toEqual([50, 55, 50, 62, 50, 10, 45, 70]);
    expect(p.params[id('CAB')].slice(0, 3)).toEqual([80, 100, 65]);
  });
});

describe('dzh: gravação', () => {
  const base = ler('dzh/referencia/fabrica-mk300-am4.bin').slice(0, TAM);
  it('muda só os bytes do campo alterado', () => {
    const p = lerPreset(base);
    p.nome = 'TESTE';
    p.params[4][0] = 77;
    const d = diferencas(base, gravarPreset(p));
    expect(d.every((x) => x.ofs < 0x14 || x.ofs === 0x42 + 4 * 24)).toBe(true);
  });
  it('recusa nome com acento ou longo demais', () => {
    const p = lerPreset(base);
    p.nome = 'LOUVOR AÇÃO';
    expect(() => gravarPreset(p)).toThrow();
    p.nome = 'X'.repeat(21);
    expect(() => gravarPreset(p)).toThrow();
  });
});
