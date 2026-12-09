// Funções de apoio da interface: rótulos dos arquivos da pedaleira, fábrica, situação e "na pedaleira".
import { describe, expect, it } from 'vitest';
import { rotuloArquivo } from '../server/dzh-api.ts';
import { ehFabrica, faixaSlots, plural, slotsDoBanco } from '../shared/formato.ts';
import { haQuanto, naPedaleira, situacaoDe } from '../src/util.ts';
import type { Estado, Preset } from '../shared/tipos.ts';
import type { PresetLido } from '../shared/dzh-mapa.ts';

describe('rótulos dos arquivos da pasta dzh', () => {
  it('preset exportado da pedaleira', () => {
    expect(rotuloArquivo('amostras/9_CL CLASSIC.dzh')).toBe('009 CL CLASSIC (exportado da pedaleira)');
    expect(rotuloArquivo('amostras/40_TESTE A.dzh')).toBe('040 TESTE A (exportado da pedaleira)');
  });
  it('preset gerado pelo app', () => {
    expect(rotuloArquivo('gerados/019-RF-THRASH.dzh')).toBe('019 RF THRASH (gerado pelo app)');
  });
  it('arquivo completo gerado: data, hora e slots', () => {
    const r = rotuloArquivo('gerados/MK300_AllPresets-20261208-061507-slots-009-017.adzh');
    expect(r).toMatch(/^Arquivo completo de \d{2}\/\d{2}\/\d{4} às \d{2}:\d{2} \(slots 009–017\)$/);
    expect(rotuloArquivo('gerados/MK300_AllPresets-20261208-061507-slots-021.adzh')).toMatch(/\(slot 021\)$/);
  });
  it('nome desconhecido fica como está', () => {
    expect(rotuloArquivo('backup/qualquer.bin')).toBe('qualquer.bin');
  });
});

describe('formato', () => {
  it('slots do banco, faixas e plural', () => {
    expect(slotsDoBanco(9)).toEqual([33, 34, 35, 36]);
    expect(faixaSlots([13, 9, 10, 11, 20])).toBe('9–11, 13, 20');
    expect(plural(1, 'preset')).toBe('1 preset');
    expect(plural(3, 'item', 'itens')).toBe('3 itens');
  });
  it('fábrica', () => {
    expect(ehFabrica({ categoria: 'fabrica' })).toBe(true);
    expect(ehFabrica({ categoria: 'igreja' })).toBe(false);
    expect(ehFabrica(null)).toBe(false);
  });
});

describe('situação e pedaleira', () => {
  const estado: Estado = { versao: 1, situacao: { 9: 'montado' }, passos: {}, notas: {}, pendencias: {} };
  it('fábrica não tem situação; o resto começa "a montar"', () => {
    expect(situacaoDe(estado, { slot: 1, categoria: 'fabrica' })).toBeNull();
    expect(situacaoDe(estado, { slot: 9, categoria: 'clean' })).toBe('montado');
    expect(situacaoDe(estado, { slot: 10, categoria: 'clean' })).toBe('montar');
  });
  it('na pedaleira: igual, diferente ou outro preset', () => {
    const ficha = { nome: 'RF THRASH' } as Preset;
    const lido = (nome: string) => ({ nome } as PresetLido);
    expect(naPedaleira(ficha, lido('RF THRASH'), [])).toEqual({ tipo: 'igual' });
    expect(naPedaleira(ficha, lido('RF THRASH'), [{ chave: 'vol', onde: 'Preset Vol', pedaleira: '55', ficha: '62' }]).tipo).toBe('diferente');
    expect(naPedaleira(ficha, lido('J900-CL'), [{ chave: 'AMP:modelo', onde: 'AMP', pedaleira: 'x', ficha: 'y' }])).toEqual({ tipo: 'outro', nome: 'J900-CL' });
    // só renomeado na pedaleira (mesmo amp) = diferente, não "outro"
    expect(naPedaleira(ficha, lido('THRASH 2'), [{ chave: 'nome', onde: 'Nome', pedaleira: 'THRASH 2', ficha: 'RF THRASH' }]).tipo).toBe('diferente');
  });
  it('há quanto tempo', () => {
    const agora = new Date(2026, 11, 8, 10, 0);
    expect(haQuanto(new Date(2026, 11, 8, 0, 29).toISOString(), agora)).toBe('hoje');
    expect(haQuanto(new Date(2026, 11, 7, 23, 0).toISOString(), agora)).toBe('ontem');
    expect(haQuanto(new Date(2026, 11, 5).toISOString(), agora)).toBe('há 3 dias');
  });
});
