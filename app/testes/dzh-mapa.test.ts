import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import type { ArquivoPresets, BaseDB, Preset } from '../shared/tipos.ts';
import { TAM, lerPreset, lerVarios, diferencas } from '../shared/dzh.ts';
import { presetParaDzh, dzhParaPreset, compararComFicha, aplicarDiferencas, montarLote, indiceDoModelo, modeloDoIndice, lerTextoControle, lerTextoBotao, controlesEfetivos } from '../shared/dzh-mapa.ts';

const raiz = path.resolve(__dirname, '..', '..');
const ler = (rel: string) => new Uint8Array(fs.readFileSync(path.join(raiz, rel)));
const db: BaseDB = JSON.parse(fs.readFileSync(path.join(raiz, 'docs/base-de-dados/mk300-v076.json'), 'utf8'));
const arq: ArquivoPresets = JSON.parse(fs.readFileSync(path.join(raiz, 'presets/presets.json'), 'utf8'));
const ficha = (slot: number): Preset => structuredClone(arq.presets.find((p) => p.slot === slot)!);
const amostra = (n: number) => ler('dzh/amostras/' + fs.readdirSync(path.join(raiz, 'dzh/amostras')).find((f) => parseInt(f) === n)!);
const moldes = [
  ...fs.readdirSync(path.join(raiz, 'dzh/amostras')).filter((f) => f.endsWith('.dzh')).map((f) => lerPreset(ler('dzh/amostras/' + f))),
  ...lerVarios(ler('dzh/referencia/fabrica-mk300-am4.bin')).presets,
];
const base = ler('dzh/referencia/molde-base.dzh');
// O backup mais novo (Share all) em dzh/backup/, pela data e hora do nome ("2026-12-08 00h29 …");
// sem backup, a fábrica serve para o teste do lote.
const pastaBackup = path.join(raiz, 'dzh/backup');
const chaveNome = (f: string) => { const m = f.match(/(\d{4}-\d{2}-\d{2})(?:[ _]+(\d{1,2})h(\d{2}))?/); return m ? `${m[1]} ${(m[2] ?? '00').padStart(2, '0')}${m[3] ?? '00'}` : ''; };
const backupMaisNovo = fs.existsSync(pastaBackup)
  ? fs.readdirSync(pastaBackup).filter((f) => /\.adzh$/i.test(f)).sort((a, b) => (chaveNome(a) < chaveNome(b) ? 1 : -1))[0]
  : undefined;
const backupRel = backupMaisNovo ? 'dzh/backup/' + backupMaisNovo : 'dzh/referencia/fabrica-mk300-am4.bin';
const teste = (l: 'A' | 'B' | 'C') => ler('dzh/amostras/' + fs.readdirSync(path.join(raiz, 'dzh/amostras')).find((f) => f.endsWith(`TESTE ${l}.dzh`))!);

describe('modelos', () => {
  it('DS: capturas numeradas são 0–39 na pedaleira', () => {
    expect(indiceDoModelo(db, 'DS', '2TS8')).toBe(1);
    expect(indiceDoModelo(db, 'DS', '22TS-9')).toBe(21);
    expect(modeloDoIndice(db, 'DS', 21)?.tela).toBe('22TS-9');
  });
  it('AMP e CAB seguem a ordem da base', () => {
    expect(indiceDoModelo(db, 'AMP', '88BOG_SOLO')).toBe(87);
    expect(indiceDoModelo(db, 'CAB', '32BGN412V30')).toBe(31);
  });
});

describe('ler as exportações da pedaleira', () => {
  it('17 LD MELODIC: Vol 66, BPM 120, EQ em dB, Analog Stereo 1/4 Sync On', () => {
    const l = dzhParaPreset(db, amostra(17));
    expect([l.nome, l.vol, l.bpm]).toEqual(['LD MELODIC', 66, 120]);
    expect(l.modulos.EQ.p).toMatchObject({ '100Hz': -1, '800Hz': 2, '3.2kHz': -1 });
    expect(l.modulos.DLY).toMatchObject({ on: true, modelo: 'Analog Stereo', p: { Time: '1/4', Fb: 30, Mix: 22, Sync: 'On' } });
    expect(l.modulos.CAB.p['High Cut']).toBe('7.0K');
    expect(l.modulos.DS.modelo).toBe('2TS8');
  });
  it('18 LD SHRED: o volume abaixado na pedaleira (37) aparece como diferença da ficha', () => {
    const d = compararComFicha(dzhParaPreset(db, amostra(18)), ficha(18));
    expect(d.find((x) => x.chave === 'vol')).toMatchObject({ pedaleira: '37', ficha: String(ficha(18).vol) });
  });
  it('12 CL AMBIENT: KNOB1 = AMP Gain e KNOB3 = DLY Mix, como na ficha', () => {
    const l = dzhParaPreset(db, amostra(12));
    expect(l.controles.KNOB1).toMatch(/^AMP · Gain 0 → 100$/);
    expect(l.controles.KNOB3).toMatch(/^DLY · Mix 0 → 100$/);
    expect(l.controles['Pedal 1 A']).toMatch(/^VOL · VOL 0 → 100$/);
  });
});

describe('gerar a partir da ficha', () => {
  // fábrica (1–8) só se mostra no app: não gera .dzh
  for (const p of arq.presets.filter((x) => x.categoria !== 'fabrica')) {
    it(`${p.slot} ${p.nome}: ficha → .dzh → ficha não perde nada (ou está bloqueado)`, () => {
      const g = presetParaDzh(db, p, base, moldes, arq.controlesPadrao);
      expect(g.bytes.length).toBe(TAM);
      if (g.bloqueado) {
        expect(g.avisos.some((a) => a.nivel === 'falta')).toBe(true);
        return;
      }
      expect(compararComFicha(dzhParaPreset(db, g.bytes), p)).toEqual([]);
    });
  }
  it('17 gerado = exportação da pedaleira nos blocos montados fielmente (DS, AMP, CAB, EQ, DLY, REV)', () => {
    const f = ficha(17);
    // a amostra é de 08/12/2026; em 13/12 o 017 ganhou corpo no EQ. Aqui vale o EQ da época
    f.modulos.EQ.p = Object.assign({}, f.modulos.EQ.p, { '100Hz': -1, '200Hz': 0, '400Hz': 0 });
    const g = presetParaDzh(db, f, base, moldes, arq.controlesPadrao);
    const a = lerPreset(g.bytes), b = lerPreset(amostra(17));
    for (const id of [3, 4, 5, 6, 8, 9]) {
      expect(a.modelo[id]).toBe(b.modelo[id]);
      expect(a.params[id]).toEqual(b.params[id]);
    }
    expect(g.bytes[0x18]).toBe(ficha(17).vol);
  });
  it('19 RF THRASH gerado: o que a tela mostrou ao importar no slot 040 (08/12/2026)', () => {
    const l = dzhParaPreset(db, presetParaDzh(db, ficha(19), base, moldes, arq.controlesPadrao).bytes);
    expect([l.nome, l.vol, l.bpm]).toEqual(['RF THRASH', ficha(19).vol, 120]);
    expect(['WAH', 'FX', 'MOD', 'DLY'].map((m) => l.modulos[m as 'WAH'].on)).toEqual([false, false, false, false]);
    expect(l.modulos.GATE.p).toEqual({ Gate: 35, Bias: 0, Detect: 'Input' });
    expect(l.modulos.DS).toMatchObject({ modelo: '22TS-9', p: { Gain: 0, Level: 100, Bass: 40, Middle: 60, Treble: 50, Reso: 0, Pres: 50, Bright: 90 } });
    expect(l.modulos.AMP).toMatchObject({ modelo: '24J800_DS', p: { Gain: 55, Level: 55, Bass: 50, Middle: 60, Treble: 58, Reso: 10, Pres: 50, Bright: 55 } });
    expect(l.modulos.CAB).toMatchObject({ modelo: '10MAR1960_412', p: { Level: 80, 'Low Cut': 100, 'High Cut': '7.0K' } });
    expect(l.modulos.EQ.p).toEqual({ '100Hz': 0, '200Hz': -1, '400Hz': -1, '800Hz': 2, '1.6kHz': 1, '3.2kHz': -1 });
    expect(l.modulos.REV).toMatchObject({ modelo: 'Room', p: { Decay: 20, Mix: 6, 'High Pass': 80, 'Low Pass': 80, 'Mod Depth': 40 } });
    expect(l.modulos.VOL.p.VOL).toBe(100);
    expect(l.led).toBe('vermelho');
  });
  it('LED: as cores das exportações batem com as fichas (azul 9–12, verde 13–16, vermelho 17–18)', () => {
    for (const s of [9, 10, 11, 12, 13, 14, 15, 16, 17, 18]) expect(dzhParaPreset(db, amostra(s)).led).toBe(ficha(s).led);
    expect(dzhParaPreset(db, amostra(1)).led).toBe('azul'); // padrão de fábrica (30,144,255): azul na tela
  });
  it('depois dos Testes A/B/C: 18, 21–24 e 29 liberados; o 25 (MW-808) sai com "confira"', () => {
    for (const s of [18, 21, 22, 23, 24, 29, 37, 38, 39, 40, 41]) expect(presetParaDzh(db, ficha(s), base, moldes, arq.controlesPadrao).bloqueado, `slot ${s}`).toBe(false);
    const g160 = presetParaDzh(db, ficha(160), base, moldes, arq.controlesPadrao);
    expect(g160.bloqueado).toBe(false);
    const lido160 = dzhParaPreset(db, g160.bytes);
    expect(Object.values(lido160.modulos).every((m) => !m.on), 'CALIBRA com tudo desligado').toBe(true);
    const g25 = presetParaDzh(db, ficha(25), base, moldes, arq.controlesPadrao);
    expect(g25.bloqueado).toBe(false);
    expect(g25.avisos.some((a) => a.nivel === 'confira' && a.onde === 'DS' && /MW-808/.test(a.texto))).toBe(true);
  });
  it('bloqueia figura que não existe na V076 (1/4D)', () => {
    const p = ficha(21);
    p.modulos.DLY!.p!.Time = '1/4D';
    const g = presetParaDzh(db, p, base, moldes, arq.controlesPadrao);
    expect(g.bloqueado).toBe(true);
    expect(g.avisos.find((a) => a.nivel === 'falta')?.texto).toMatch(/não existe na V076/);
  });
  it('entende os textos dos controles', () => {
    expect(lerTextoControle('AMP · Gain')).toEqual({ mod: 'AMP', param: 'Gain', min: 0, max: 100 });
    expect(lerTextoControle('VOL · 0 → 100')).toEqual({ mod: 'VOL', param: 'VOL', min: 0, max: 100 });
    expect(lerTextoControle('VOL (pise na ponta para trocar)')).toEqual({ mod: 'VOL', param: 'VOL', min: 0, max: 100 });
    expect(lerTextoControle('WAH · Cry-Wah · Value 0 → 100 (pise na ponta)')).toMatchObject({ mod: 'WAH', modelo: 'Cry-Wah', param: 'Value' });
    expect(lerTextoControle('DS liga/desliga')).toBeNull();
    expect(lerTextoBotao('MOD (Chorus) liga/desliga')).toEqual(['MOD']);
    expect(lerTextoBotao('WAH liga/desliga (para as partes sem wah)')).toEqual(['WAH']);
    expect(lerTextoBotao('DS + DLY liga/desliga')).toEqual(['DS', 'DLY']);
    expect(lerTextoBotao('livre (sem DS neste preset)')).toEqual([]);
    expect(lerTextoBotao('qualquer coisa')).toBeNull();
  });
});

describe('Testes A/B/C e preset 12 (08/12/2026)', () => {
  it('Pan em 0x1c: A = L100, B = R100, C = centro', () => {
    expect(['A', 'B', 'C'].map((t) => dzhParaPreset(db, teste(t as 'A')).pan)).toEqual(['L100', 'R100', 'C']);
  });
  it('LED: A roxo, B vermelho', () => {
    expect(dzhParaPreset(db, teste('A')).led).toBe('roxo');
    expect(dzhParaPreset(db, teste('B')).led).toBe('vermelho');
  });
  it('DS MW: MW-808 = 40, MW-GOLD = 41', () => {
    expect(dzhParaPreset(db, teste('A')).modulos.DS.modelo).toBe('MW-808');
    expect(dzhParaPreset(db, teste('B')).modulos.DS.modelo).toBe('MW-GOLD');
    expect(indiceDoModelo(db, 'DS', 'MW-808')).toBe(40);
  });
  it('delays e reverbs dos testes', () => {
    const a = dzhParaPreset(db, teste('A')), b = dzhParaPreset(db, teste('B')), c = dzhParaPreset(db, teste('C'));
    expect(a.modulos.DLY).toMatchObject({ modelo: 'Dtype Stereo', p: { Time: '1/4', Sync: 'On' } });
    expect(b.modulos.DLY).toMatchObject({ modelo: 'Analog Stereo', p: { Time: '1/8', Sync: 'On' } });
    expect(c.modulos.DLY).toMatchObject({ modelo: 'Duck Stereo', p: { Time: '1/4', Sync: 'On' } });
    expect([a.modulos.REV.modelo, b.modulos.REV.modelo]).toEqual(['Shimmer', 'Plate']);
  });
  it('Duck Stereo com Sync Off (amostra 18): Time em ms e Sync depois dos extras', () => {
    expect(dzhParaPreset(db, amostra(18)).modulos.DLY).toMatchObject({ modelo: 'Duck Stereo', p: { Time: 500, Fb: 30, Mix: 25, Sync: 'Off' } });
  });
  it('preset 12: CtrlA = MOD e CtrlB = DLY (o que a tela mostrou), segurar = Pedal 1 A/B e Save', () => {
    const l = dzhParaPreset(db, amostra(12));
    expect(l.controles.CtrlA).toBe('MOD liga/desliga · segurar: Pedal 1 A/B');
    expect(l.controles.CtrlB).toBe('DLY liga/desliga · segurar: Save');
    expect(dzhParaPreset(db, amostra(11)).controles.CtrlA).toBe('Preset Vol-5 · segurar: Pedal 1 A/B');
  });
  it('gerar o 12 grava CtrlA/CtrlB como na exportação (função e máscara)', () => {
    const g = presetParaDzh(db, ficha(12), base, moldes, arq.controlesPadrao).bytes, s = amostra(12);
    for (const r of [2, 3]) {
      const o = 0x14a + r * 6;
      expect([g[o], g[o + 1], g[o + 2], g[o + 3]], `registro ${r}`).toEqual([s[o], s[o + 1], s[o + 2], s[o + 3]]);
    }
  });
  it('Pedal 1 B (registro 2): a amostra 9 tem WAH Cry-Wah Value 0–100, como na ficha', () => {
    expect(dzhParaPreset(db, amostra(9)).controles['Pedal 1 B']).toBe('WAH · Value 0 → 100');
  });
  it('gerar Duck/Dtype Stereo: Sync na 7ª posição e extras copiados do teste real', () => {
    const g = lerPreset(presetParaDzh(db, ficha(21), base, moldes, arq.controlesPadrao).bytes);
    const t = lerPreset(teste('A'));
    expect(g.modelo[8]).toBe(19);
    expect(g.params[8].slice(0, 7)).toEqual([1, 25, 18, ...t.params[8].slice(3, 6), 1]); // 1/8D, Fb 25, Mix 18, extras, Sync On
  });
});

// Guardados em dzh/referencia/prova-lote/: o lote 009–017 montado pelo app e o Share all feito na pedaleira
// depois do Import all dele (08/12/2026). Provam que a pedaleira grava byte a byte o que o app gera.
describe('prova do lote na pedaleira (backup 00h29, depois do Import all)', () => {
  it('os slots 9, 13, 15 e 17 na pedaleira são idênticos aos gerados', () => {
    const bk = ler('dzh/referencia/prova-lote/2026-12-08 00h29 MK300_AllPresets (depois do Import all).adzh');
    const lote = ler('dzh/referencia/prova-lote/MK300_AllPresets-20261208-061507-slots-009-017.adzh');
    expect(diferencas(lote, bk)).toEqual([]);
  });
});

describe('trazer da pedaleira para a ficha', () => {
  it('aplica só as diferenças escolhidas', () => {
    const lido = dzhParaPreset(db, amostra(18));
    const novo = aplicarDiferencas(ficha(18), lido, ['vol']);
    expect(novo.vol).toBe(37);
    expect(novo.modulos.AMP).toEqual(ficha(18).modulos.AMP);
  });
});

describe('arquivo completo (vários presets de uma vez)', () => {
  const backup = ler(backupRel);
  it('troca só os slots pedidos; o resto fica idêntico byte a byte', () => {
    const novos = [19, 20].map((slot) => ({ slot, bytes: presetParaDzh(db, ficha(slot), base, moldes, arq.controlesPadrao).bytes }));
    const l = montarLote(backup, novos);
    expect(l.mudam).toEqual([19, 20]);
    expect(l.iguais).toBe(158);
    expect(l.bytes.length).toBe(backup.length);
    const d = diferencas(backup, l.bytes);
    expect(d.every((x) => x.ofs >= 18 * TAM && x.ofs < 20 * TAM)).toBe(true);
    expect(dzhParaPreset(db, l.bytes.subarray(18 * TAM, 19 * TAM)).nome).toBe('RF THRASH');
  });
  it('recusa arquivo que não é backup completo e slot repetido', () => {
    expect(() => montarLote(backup.slice(0, TAM * 10), [])).toThrow();
    const b = presetParaDzh(db, ficha(19), base, moldes, arq.controlesPadrao).bytes;
    expect(() => montarLote(backup, [{ slot: 19, bytes: b }, { slot: 19, bytes: b }])).toThrow();
  });
});

describe('controles efetivos (padrão da pedaleira quando o bloco não existe)', () => {
  it('9 CL CLASSIC (sem DLY): KNOB3 = AMP Middle e CtrlB = Preset Vol+5, vindos da pedaleira', () => {
    const c = controlesEfetivos(ficha(9), arq.controlesPadrao);
    expect(c.KNOB3).toMatchObject({ texto: 'AMP · Middle', origem: 'pedaleira' });
    expect(c.CtrlB).toMatchObject({ texto: 'Preset Vol+5 (segurar: Save)', origem: 'pedaleira' });
  });
  it('36 VL LOUVOR (com DLY): KNOB3 = DLY Mix da ficha e CtrlB = DLY liga/desliga', () => {
    const c = controlesEfetivos(ficha(36), arq.controlesPadrao);
    expect(c.KNOB3).toMatchObject({ texto: 'DLY · Mix', origem: 'ficha' });
    expect(c.CtrlB.texto).toBe('DLY liga/desliga');
  });
});

describe('fábrica 1–8 no app = o que está na pedaleira', () => {
  for (let n = 1; n <= 8; n++) {
    it(`${n}: ficha de fábrica = amostra exportada`, () => {
      expect(ficha(n).categoria).toBe('fabrica');
      expect(compararComFicha(dzhParaPreset(db, amostra(n)), ficha(n))).toEqual([]);
    });
  }
});

describe('presets novos 30–36', () => {
  for (let n = 30; n <= 36; n++) {
    it(`${n}: gera sem bloqueio e sem "falta"`, () => {
      const g = presetParaDzh(db, ficha(n), base, moldes, arq.controlesPadrao);
      expect(g.bloqueado).toBe(false);
      expect(g.avisos.filter((a) => a.nivel === 'falta')).toEqual([]);
    });
  }
  it('30 SNUFF: Pitch shifter −3 ligado e CtrlA liga/desliga o FX', () => {
    const l = dzhParaPreset(db, presetParaDzh(db, ficha(30), base, moldes, arq.controlesPadrao).bytes);
    expect(l.modulos.FX).toMatchObject({ on: true, modelo: 'Pitch shifter', p: { Semi: -3 } });
    expect(l.controles.CtrlA).toMatch(/^FX liga\/desliga/);
  });
  it('banco 9 = violão: CAB desligado em todos', () => {
    for (let n = 33; n <= 36; n++) expect(ficha(n).modulos.CAB.on).toBe(false);
    expect(arq.bancos['9'].categoria).toBe('acustico');
  });
});

describe('bloco desligado que um footswitch liga', () => {
  it('grava o modelo mesmo incerto (041: CtrlA liga o E Boost, não o Boost da base)', () => {
    const p = ficha(41);
    expect(p.modulos.FX.on).toBe(false);
    const g = presetParaDzh(db, p, base, moldes, arq.controlesPadrao);
    expect(dzhParaPreset(db, g.bytes).modulos.FX.modelo).toBe('E Boost');
    expect(g.avisos.some((a) => a.onde === 'FX' && a.nivel === 'confira')).toBe(true);
  });
  it('sem footswitch, o bloco desligado incerto continua como na base', () => {
    const p = ficha(41);
    p.controles = { ...p.controles, CtrlA: 'DS liga/desliga' };
    const g = presetParaDzh(db, p, base, moldes, arq.controlesPadrao);
    expect(dzhParaPreset(db, g.bytes).modulos.FX.modelo).not.toBe('E Boost');
  });
});
