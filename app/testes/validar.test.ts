import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { ArquivoPresets, BaseDB, Preset } from '../shared/tipos.ts';
import { validarPreset, validarTodos, temErro } from '../shared/validar.ts';
import { ajustar, limitar, controleDe, mostrar } from '../shared/formato.ts';

const raiz = path.resolve(__dirname, '..', '..');
const base: BaseDB = JSON.parse(fs.readFileSync(path.join(raiz, 'docs/base-de-dados/mk300-v076.json'), 'utf8'));
const arq: ArquivoPresets = JSON.parse(fs.readFileSync(path.join(raiz, 'presets/presets.json'), 'utf8'));
const copia = (slot: number): Preset => structuredClone(arq.presets.find((p) => p.slot === slot)!);

describe('presets atuais', () => {
  it('nenhum preset tem erro contra a base V076', () => {
    const erros = validarTodos(base, arq.presets).filter((x) => x.nivel === 'erro');
    expect(erros).toEqual([]);
  });
  it('são 42 presets de verdade (1–41 e o 160 CALIBRA) mais a bancada de teste, sem slot repetido', () => {
    const deVerdade = arq.presets.filter((p) => p.categoria !== 'bancada');
    expect(deVerdade.length).toBe(42);
    expect(arq.presets.filter((p) => p.categoria === 'bancada').every((p) => p.slot >= 61 && p.slot <= 128)).toBe(true);
    expect(new Set(arq.presets.map((p) => p.slot)).size).toBe(arq.presets.length);
  });
  it('o 160 CALIBRA tem todos os blocos desligados (a aba Medir depende disso)', () => {
    const c = arq.presets.find((p) => p.slot === 160)!;
    expect(c.nome).toBe('CALIBRA');
    expect(Object.values(c.modulos).every((m) => !m.on)).toBe(true);
  });
});

describe('erros plantados são pegos', () => {
  const casos: [string, (p: Preset) => void, RegExp][] = [
    ['"Wet Level" no reverb', (p) => { p.modulos.REV.p = { ...p.modulos.REV.p, 'Wet Level': 30 }; }, /Level/],
    ['REV High Pass em Hz', (p) => { p.modulos.REV.p = { ...p.modulos.REV.p, 'High Pass': '6000 Hz' }; }, /0 a 100/],
    ['Tail como parâmetro', (p) => { p.modulos.DLY.on = true; p.modulos.DLY.modelo = 'Analog Stereo'; p.modulos.DLY.p = { Tail: 50 }; }, /global/],
    ['modelo que não existe', (p) => { p.modulos.AMP.modelo = 'Gen2 Plexi'; }, /não existe/],
    ['parâmetro de outro modelo', (p) => { p.modulos.AMP.p = { ...p.modulos.AMP.p, Tone: 50 }; }, /não existe neste modelo/],
    ['CAB com IR Mix', (p) => { p.modulos.CAB.p = { ...p.modulos.CAB.p, 'IR Mix': 100 }; }, /IR Mix/],
    ['High Cut fora do formato da tela', (p) => { p.modulos.CAB.p = { ...p.modulos.CAB.p, 'High Cut': 7000 }; }, /7\.0K/],
    ['valor acima de 100', (p) => { p.modulos.AMP.p = { ...p.modulos.AMP.p, Gain: 140 }; }, /faixa/],
    ['bloco ligado sem modelo', (p) => { p.modulos.MOD = { on: true }; }, /sem modelo/],
    ['Pan inválido', (p) => { p.pan = 'esquerda'; }, /Pan/],
  ];
  for (const [nome, estraga, msg] of casos) {
    it(nome, () => {
      const p = copia(9);
      estraga(p);
      const probs = validarPreset(base, p);
      expect(temErro(probs)).toBe(true);
      expect(probs.map((x) => x.msg).join('\n')).toMatch(msg);
    });
  }
  it('modelo ❓ ligado dá só aviso', () => {
    const p = copia(9);
    p.modulos.GATE = { on: true, modelo: 'F Compress' };
    const probs = validarPreset(base, p);
    expect(temErro(probs)).toBe(false);
    expect(probs.some((x) => x.nivel === 'aviso' && x.mod === 'GATE')).toBe(true);
  });
});

describe('formato dos controles', () => {
  it('EQ anda de 0.5 dB e para em ±12', () => {
    expect(ajustar('EQ', '100Hz', 0, 1)).toBe(0.5);
    expect(ajustar('EQ', '100Hz', 11.5, 5)).toBe(12);
    expect(mostrar('EQ', '100Hz', 2)).toBe('+2.0');
  });
  it('Time do delay é uma lista de figuras', () => {
    expect(ajustar('DLY', 'Time', '1/4', 1)).toBe('1/8D'); // ordem da tela da V076: 1/4, 1/8D, 1/4T, 1/8…
    expect(controleDe('DLY', 'Time')).toMatchObject({ opcoes: ['1/4', '1/8D', '1/4T', '1/8', '1/16D', '1/8T', '1/16', '1/32D'] });
    expect(controleDe('DLY', 'Time').tipo).toBe('lista');
  });
  it('limitar encaixa no passo e na faixa', () => {
    expect(limitar(controleDe('AMP', 'Gain'), 250)).toBe(100);
    expect(limitar(controleDe('MOD', 'Speed'), 1.234)).toBe(1.2);
    expect(limitar(controleDe('CAB', 'Low Cut'), 82)).toBe(80);
  });
});
