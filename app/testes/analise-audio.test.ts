import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  alinhar, audio, diCurto, espectro, ganhar, juntar, lerWav, lufs, nivelRms, pareceProcessado, partesDoDi, pico,
  ruidoRosa, transferencia, wavFloat32, afinacaoMedia, fft,
} from '../shared/analise-audio';
import { analisar, curva, foraDaCurva, ganhoReamp, inclinacaoDe, inversa, lufsComFolga, problemaNaCurva, sugerirVolume, lerTela, pcDoSlot, type MedidaPreset } from '../shared/medicao';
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

describe('som seco × processado (corte brusco do agudo da caixa)', () => {
  // acorde seco suave: agudo cai devagar, mas o "ar" fica abaixo de −48 (a regra antiga errava aqui)
  const SECO: Record<number, number> = { 1250: -2, 1600: -4, 2000: -6, 2500: -8, 3150: -10, 4000: -16, 5000: -22, 6300: -28, 8000: -40, 10000: -50, 12500: -52 };
  const CAB: Record<number, number> = { ...SECO, 5000: -40, 6300: -60, 8000: -75, 10000: -85, 12500: -90 };
  const sinal = (curva: Record<number, number>) => {
    const fs = [100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500];
    const x = new Float32Array(2 * SR);
    for (const f of fs) { const s = seno(f, 2, 0.02 * 10 ** ((curva[f] ?? 0) / 20)); for (let i = 0; i < x.length; i++) x[i] += s[i]; }
    return audio(SR, x, x.slice());
  };
  it('o acorde seco suave (pouco "ar") não parece processado', () => {
    const a = sinal(SECO);
    expect(espectro(a).faixas.ar).toBeLessThan(-48);
    expect(pareceProcessado(a)).toBe(false);
  });
  it('o mesmo sinal com o corte da caixa parece processado', () => {
    expect(pareceProcessado(sinal(CAB))).toBe(true);
  });
});

const DI = 'medicao/di/2026-12-11-02h35.wav';
const PROC = 'medicao/sessoes/2026-12-11-nivel/vivo.wav';
describe.skipIf(!fs.existsSync(path.join(raiz, DI)) || !fs.existsSync(path.join(raiz, PROC)))('gravações reais (iguais ao medir.py)', () => {
  it('LUFS do DI seco bate com o Python (−59,20) e ele não parece processado', () => {
    const a = ler(DI);
    expect(Math.abs(lufs(a) - -59.202)).toBeLessThan(0.1);
    expect(pareceProcessado(a)).toBe(false);
  }, 30000); // arquivo de 61 MB: lento com a máquina ocupada
  it('a gravação pelo preset (com CAB) é reconhecida como processada', () => {
    expect(pareceProcessado(ler(PROC))).toBe(true);
  }, 30000);
});

describe('regras da medição', () => {
  it('curva interpola e a inversa acha o valor', () => {
    const c = { 30: -20, 50: 0, 100: 50 };
    expect(curva(c, 75)).toBe(25);
    expect(curva(c, 10)).toBe(-40); // abaixo do primeiro ponto segue a inclinação do primeiro trecho
    expect(curva(c, 120)).toBe(50);
    expect(inversa(c, 26)).toBe(76);
    expect(foraDaCurva(c, 15)).toBe(true);
    expect(foraDaCurva(c, 30)).toBe(false);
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
  it('lê o número da tela: certo, errado por 1, banco ignorado (o 160 abrindo o 32 ou o 33)', () => {
    expect(lerTela(160, 0, 160)).toEqual({ tipo: 'ok' });
    expect(lerTela(160, 0, 159)).toEqual({ tipo: 'desloc', desloc: 1 });
    expect(lerTela(160, 1, 161)).toEqual({ tipo: 'desloc', desloc: 0 });
    // a pedaleira ignora o CC0: o PC 31 abre o 32 (ou o PC 32 abre o 33, depois do "número errado")
    expect(lerTela(160, 0, 32)).toEqual({ tipo: 'bancoIgnorado', desloc: 0 });
    expect(lerTela(160, 1, 33)).toEqual({ tipo: 'bancoIgnorado', desloc: 0 });
    expect(lerTela(160, 0, 31)).toEqual({ tipo: 'bancoIgnorado', desloc: 1 });
    expect(lerTela(160, 0, 77)).toEqual({ tipo: 'bancoIgnorado', desloc: null });
    expect(lerTela(9, 0, 8)).toEqual({ tipo: 'desloc', desloc: 1 });
    expect(lerTela(9, 0, 40)).toEqual({ tipo: 'estranho' });
  });
  it('régua = mediana dos seus presets (sem solos e sem a fábrica); solo mira +2', () => {
    const faixas = { grave: -10, lama: -8, caixa: -6, medio: -5, presenca: -8, aspereza: -12, fizz: -20, ar: -35 };
    const m = (slot: number, l: number): MedidaPreset => ({ slot, nome: 'X' + slot, lufs: l, lufsNorm: l, pico: -6, recVol: 50, faixas, tercos: {} });
    const pr = (slot: number, tags: string[], vol = 60) => ({ slot, nome: 'P' + slot, tags, categoria: 'clean', vol } as unknown as Preset);
    // a fábrica alta (−10) não puxa a régua; o solo (17) também não entra
    const an = analisar([m(1, -10), m(9, -26), m(10, -24), m(11, -22), m(17, -21)],
      [pr(1, []), pr(9, ['clean'], 70), pr(10, ['clean'], 60), pr(11, ['clean'], 60), pr(17, ['solo'], 60)], 0.5);
    expect(an.alvo).toBe(-24);
    const l9 = an.linhas.find((l) => l.slot === 9)!;
    expect(l9.dif).toBe(-2);
    expect(l9.sugestaoVol).toBe(74);
    const l17 = an.linhas.find((l) => l.slot === 17)!;
    expect(l17.alvo).toBe(-22);
    expect(l17.sugestaoVol).toBeUndefined(); // −21 contra −22: dentro de ±1 dB
  });
  it('nenhum preset muda mais de 4 dB por rodada', () => {
    const faixas = { grave: -10, lama: -8, caixa: -6, medio: -5, presenca: -8, aspereza: -12, fizz: -20, ar: -35 };
    const m = (slot: number, l: number): MedidaPreset => ({ slot, nome: 'X' + slot, lufs: l, lufsNorm: l, pico: -6, recVol: 50, faixas, tercos: {} });
    const pr = (slot: number, vol: number) => ({ slot, nome: 'P' + slot, tags: ['clean'], categoria: 'clean', vol } as unknown as Preset);
    const an = analisar([m(9, -40), m(10, -24), m(11, -24)], [pr(9, 40), pr(10, 60), pr(11, 60)], 0.5);
    const l9 = an.linhas.find((l) => l.slot === 9)!;
    expect(l9.dif).toBe(-16);
    expect(l9.sugestaoVol).toBe(48); // +4 dB = 8 passos de 0,5 dB, não +16
    expect(l9.sugestao).toContain('limitado a +4 dB');
  });
  it('a régua do Preset Vol de 11/12 (sobe e desce) é recusada', () => {
    expect(problemaNaCurva({ 20: -27.16, 40: -22.31, 60: -26.06, 80: -23.57, 100: -21.64 })).toMatch(/caiu/);
    expect(problemaNaCurva({ 20: -10, 40: -9.5, 60: -9 })).toMatch(/varia só/);
    expect(problemaNaCurva({ 40: -33.4, 60: -29.72, 80: -27.28, 100: -25.35 })).toBeNull();
    const an = analisar([], [], { curvaPresetVol: { 20: -27.16, 40: -22.31, 60: -26.06, 80: -23.57, 100: -21.64 } });
    expect(an.temRegua).toBe(false);
    expect(an.problemaRegua).toMatch(/caiu/);
  });
  // régua dos controles: Preset Vol 0,25 dB por passo; AMP Level 0,3 dB por passo
  const regua = { curvaPresetVol: { 20: -10, 40: -5, 60: 0, 80: 5, 100: 10 }, curvaAmpLevel: { 40: -6, 60: 0, 80: 6, 100: 12 } };
  it('sugestão só pelo Preset Vol quando cabe entre 20 e 85', () => {
    expect(sugerirVolume({ vol: 60, ampLevel: 60 }, 3, regua)).toEqual({ vol: 72, texto: 'Preset Vol 60 → 72' });
  });
  it('o que não cabe no Preset Vol vai para o AMP Level', () => {
    const s = sugerirVolume({ vol: 80, ampLevel: 60 }, 8, regua); // 80 → 85 dá +1,25; faltam 6,75 dB → AMP 60 → 82 (82,5: empate fica no menor)
    expect(s.vol).toBe(85);
    expect(s.ampLevel).toBe(82);
    expect(s.falta).toBeUndefined();
  });
  it('quando nem o AMP Level alcança, diz quanto falta', () => {
    const s = sugerirVolume({ vol: 85, ampLevel: 90 }, 20, regua);
    expect(s.vol).toBe(85);
    expect(s.ampLevel).toBe(100);
    expect(s.falta).toBeCloseTo(17, 0);
  });
  it('sem régua a sugestão sai em dB e não é aplicável', () => {
    expect(sugerirVolume({ vol: 60 }, -2.5)).toEqual({ texto: 'baixar 2.5 dB' });
    const an = analisar([], []);
    expect(an.temRegua).toBe(false);
  });
  it('inclinação e correção da folga: clean sobe tudo, pesado sobe pouco', () => {
    expect(inclinacaoDe(-30, -36)).toBe(1);
    expect(inclinacaoDe(-30, -31.2)).toBe(0.2);
    expect(inclinacaoDe(-30, -20)).toBe(0);
    expect(lufsComFolga({ lufsNorm: -50, inclinacao: 1 }, 5)).toBe(-45);
    expect(lufsComFolga({ lufsNorm: -35, inclinacao: 0.2 }, 5)).toBe(-34);
    expect(lufsComFolga({ lufsNorm: -35 }, 5)).toBe(-35);
  });
  it('a análise usa o LUFS corrigido e a sugestão leva o AMP Level', () => {
    const faixas = { grave: -10, lama: -8, caixa: -6, medio: -5, presenca: -8, aspereza: -12, fizz: -20, ar: -35 };
    const m = (slot: number, l: number, c?: number): MedidaPreset => ({ slot, nome: 'X' + slot, lufs: l, lufsNorm: l, lufsCorrigido: c, pico: -6, recVol: 50, faixas, tercos: {} });
    const amp = (Level: number) => ({ AMP: { on: true, modelo: 'X', p: { Level } } });
    const pr = (slot: number, vol: number) => ({ slot, nome: 'P' + slot, tags: ['clean'], categoria: 'clean', vol, modulos: amp(60) } as unknown as Preset);
    // régua = mediana de 10, 11 e 12 (corrigidos: −20); o 9 corrigido fica em −24 → precisa de +4 dB
    const an = analisar([m(9, -30, -24), m(10, -25, -20), m(11, -25, -20), m(12, -25, -20)], [pr(9, 80), pr(10, 60), pr(11, 60), pr(12, 60)], regua);
    expect(an.alvo).toBe(-20);
    const l9 = an.linhas.find((l) => l.slot === 9)!;
    expect(l9.lufs).toBe(-24);
    expect(l9.lufsMedido).toBe(-30);
    expect(l9.sugestaoVol).toBe(85); // 80 → 85 dá +1,25; o resto (2,75 dB) vai para o AMP Level
    expect(l9.sugestaoAmpLevel).toBe(69);
  });
});
