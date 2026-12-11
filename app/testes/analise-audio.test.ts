import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  alinhar, audio, diCurto, espectro, ganhar, juntar, lerWav, lufs, nivelRms, pareceProcessado, partesDoDi, pico,
  ruidoRosa, transferencia, wavFloat32, afinacaoMedia, fft,
} from '../shared/analise-audio';
import { analisar, curva, ganhoReamp, inversa, pcDoSlot, type MedidaPreset } from '../shared/medicao';
import type { Preset } from '../shared/tipos';

const SR = 44100;
const raiz = path.resolve(__dirname, '../..');
const seno = (f: number, s: number, amp: number, sr = SR) => Float32Array.from({ length: Math.round(s * sr) }, (_, i) => amp * Math.sin(2 * Math.PI * f * i / sr));
const ler = (rel: string) => { const b = fs.readFileSync(path.join(raiz, rel)); return lerWav(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };

describe('LUFS (BS.1770)', () => {
  it('seno de 1 kHz a 0,1 nos dois canais dá −20,0 LUFS (igual ao medir.py teste)', () => {
    const s = seno(1000, 10, 0.1);
    expect(lufs(audio(SR, s, s.slice()))).toBeCloseTo(-20.0, 0);
    expect(Math.abs(lufs(audio(SR, s, s.slice())) + 20)).toBeLessThan(0.25);
  });
  it('−6 dB no sinal = −6 LU, em 44,1 e 48 kHz', () => {
    for (const sr of [44100, 48000]) {
      const s = seno(1000, 6, 0.1, sr), a = audio(sr, s, s.slice());
      expect(lufs(ganhar(a, -6)) - lufs(a)).toBeCloseTo(-6, 1);
    }
  });
  it('o gate ignora o silêncio em volta', () => {
    const s = seno(1000, 10, 0.1), a = audio(SR, s, s.slice());
    const sil = audio(SR, new Float32Array(5 * SR), new Float32Array(5 * SR));
    expect(Math.abs(lufs(juntar([sil, a, sil])) - lufs(a))).toBeLessThan(0.2);
  });
  it('silêncio dá −Infinity', () => {
    expect(lufs(audio(SR, new Float32Array(SR * 2)))).toBe(-Infinity);
  });
});

describe('FFT, espectro e transferência', () => {
  it('FFT ida e volta devolve o sinal', () => {
    const re = Float64Array.from({ length: 64 }, (_, i) => Math.sin(i) + i / 10), im = new Float64Array(64), orig = re.slice();
    fft(re, im); fft(re, im, true);
    for (let i = 0; i < 64; i++) expect(re[i]).toBeCloseTo(orig[i], 9);
  });
  it('um seno de 1 kHz cai na faixa "médio"', () => {
    const s = seno(1000, 3, 0.3), e = espectro(audio(SR, s));
    expect(e.faixas.medio).toBeGreaterThan(-0.5);
    expect(e.faixas.grave).toBeLessThan(-30);
  });
  it('sinal × 0,5 dá −6 dB de transferência, plana', () => {
    const r = ruidoRosa(4, SR, -20), a = audio(SR, r), b = ganhar(a, -6.02);
    const t = transferencia(a, b);
    expect(t.total).toBeCloseTo(-6, 1);
    for (const fc of ['125', '1000', '4000']) expect(t.tercos[fc]).toBeCloseTo(-6, 0);
  });
  it('ruído rosa sai no RMS pedido', () => {
    expect(nivelRms(audio(SR, ruidoRosa(3, SR, -20)))).toBeCloseTo(-20, 0);
  });
  it('alinhar acha um atraso conhecido', () => {
    const r = ruidoRosa(1, SR, -20), atraso = 1234;
    const rec = new Float32Array(r.length + 5000); rec.set(r.map((v) => v * 0.3), atraso);
    const a = alinhar(r, rec, 4000);
    expect(a.atraso).toBe(atraso);
    expect(a.forca).toBeGreaterThan(0.9);
  });
  it('alinhar dá força baixa quando o sinal não voltou', () => {
    const r = ruidoRosa(1, SR, -20, 1), outro = ruidoRosa(1.2, SR, -20, 99);
    expect(alinhar(r, outro, 4000).forca).toBeLessThan(0.2);
  });
});

describe('gravação seca', () => {
  it('partesDoDi separa pelo silêncio digital e diCurto junta mono nos 2 canais', () => {
    const p1 = audio(SR, seno(220, 3, 0.2), seno(220, 3, 0.2)), p2 = audio(SR, seno(330, 2, 0.2), seno(330, 2, 0.2));
    const di = juntar([p1, p2], 1);
    expect(partesDoDi(di).length).toBe(2);
    const c = diCurto(di);
    expect(c.canais.length).toBe(2);
    expect(pico(c)).toBeCloseTo(pico(di), 1);
  });
  it('WAV float32 ida e volta', () => {
    const a = audio(SR, seno(440, 0.2, 0.5), seno(440, 0.2, -0.25));
    const b = lerWav(wavFloat32(a));
    expect(b.sr).toBe(SR);
    expect(b.canais[1][100]).toBeCloseTo(a.canais[1][100], 6);
  });
  it('afinação: Lá 440 dá ~0 cents e Lá 435 dá ~−20', () => {
    expect(Math.abs(afinacaoMedia(audio(SR, seno(440, 2, 0.3)))!)).toBeLessThan(5);
    expect(afinacaoMedia(audio(SR, seno(435, 2, 0.3)))!).toBeCloseTo(-19.8, -1);
  });
});

const DI = 'medicao/di/2026-12-11-02h35.wav';
const PROC = 'medicao/di/descartados/2026-12-11-02h43-processado-nao-seco.wav';
describe.skipIf(!fs.existsSync(path.join(raiz, DI)) || !fs.existsSync(path.join(raiz, PROC)))('gravações reais (iguais ao medir.py)', () => {
  it('LUFS do DI seco bate com o Python (−59,20) e ele não parece processado', () => {
    const a = ler(DI);
    expect(Math.abs(lufs(a) - -59.202)).toBeLessThan(0.1);
    expect(pareceProcessado(a)).toBe(false);
  }, 30000); // arquivo de 61 MB: lento com a máquina ocupada
  it('a gravação com CAB é reconhecida como processada (ar −54,5)', () => {
    const a = ler(PROC);
    expect(Math.abs(lufs(a) - -16.191)).toBeLessThan(0.1);
    expect(pareceProcessado(a)).toBe(true);
  }, 30000);
});

describe('regras da medição', () => {
  it('curva interpola e a inversa acha o valor', () => {
    const c = { 30: -20, 50: 0, 100: 50 };
    expect(curva(c, 75)).toBe(25);
    expect(curva(c, 10)).toBe(-20);
    expect(inversa(c, 26)).toBe(76);
  });
  it('ganho do re-amp: B + r(Y) − r(X) − T', () => {
    const cal = { T: -45, recVolReamp: 50, curvaRecVol: { 50: 0, 75: 25 } };
    expect(ganhoReamp(cal, 0, 50)).toBe(45);
    expect(ganhoReamp(cal, 2, 75)).toBe(22);
  });
  it('program change: 1 → PC 0 banco 0; 160 → PC 31 banco 1', () => {
    expect(pcDoSlot(1)).toEqual({ banco: 0, pc: 0 });
    expect(pcDoSlot(128)).toEqual({ banco: 0, pc: 127 });
    expect(pcDoSlot(160)).toEqual({ banco: 1, pc: 31 });
  });
  it('régua = cleans 1 e 5; solo mira +2; sugestão de Preset Vol pela calibração', () => {
    const faixas = { grave: -10, lama: -8, caixa: -6, medio: -5, presenca: -8, aspereza: -12, fizz: -20, ar: -35 };
    const m = (slot: number, l: number): MedidaPreset => ({ slot, nome: 'X' + slot, lufs: l, lufsNorm: l, pico: -6, recVol: 50, faixas, tercos: {} });
    const pr = (slot: number, tags: string[], vol = 60) => ({ slot, nome: 'P' + slot, tags, categoria: 'clean', vol } as unknown as Preset);
    const an = analisar([m(1, -20), m(5, -22), m(9, -26), m(17, -21)], [pr(1, []), pr(5, []), pr(9, ['clean'], 70), pr(17, ['solo'], 60)], 0.5);
    expect(an.alvo).toBe(-21);
    const l9 = an.linhas.find((l) => l.slot === 9)!;
    expect(l9.dif).toBe(-5);
    expect(l9.sugestaoVol).toBe(80);
    const l17 = an.linhas.find((l) => l.slot === 17)!;
    expect(l17.alvo).toBe(-19);
    expect(l17.sugestaoVol).toBe(64);
  });
});
