// Os procedimentos automáticos da aba Medir. Cada um conversa com a pedaleira por MIDI e mede pela USB.
import {
  alinhar, canalForte, centroide, db, diCurto, espectro, fatiar, ganhar, lufs, nivelAtivo, nivelRms,
  pareceProcessado, pico, ruidoRosa, transferencia, afinacaoMedia, type Audio,
} from '../../shared/analise-audio';
import { SLOT_CALIBRA, curva, inversa, type Calibracao, type MedidaPreset } from '../../shared/medicao';
import { espera, type Motor } from './audio';
import type { Midi } from './midi';

export interface Ctx {
  motor: Motor;
  midi: Midi;
  desloc: 0 | 1;
  progresso?: (f: number, txt?: string) => void;
  cancelar?: () => boolean;
}

export class Cancelado extends Error { constructor() { super('Cancelado.'); } }
const checar = (c: Ctx) => { if (c.cancelar?.()) throw new Cancelado(); };

/** Nível (dB) do canal mais forte numa janela [ini, fim) em segundos. */
function nivelJanela(a: Audio, ini: number, fim: number): { rms: number; pico: number } {
  const t = fatiar(a, Math.round(ini * a.sr), Math.round(fim * a.sr));
  const x = canalForte(t);
  let s = 0, p = 0; for (let i = 0; i < x.length; i++) { s += x[i] * x[i]; p = Math.max(p, Math.abs(x[i])); }
  return { rms: db(s / (x.length || 1)), pico: 20 * Math.log10(p + 1e-15) };
}

// ------------------------------------------------------------------ 1. conexão
export interface TesteUsb { voltaResample: boolean; voltaNo: boolean; forcaResample: number; forcaNo: number; latenciaMs: number; ganhoDb: number }

/**
 * Prova que o MIDI muda o USB Audio: em "No" o som do PC não volta; em "Resample" volta (processado pelo CALIBRA).
 * (Em "Nor" ele também voltaria, pelo loopback, por isso o teste usa No × Resample.)
 */
export async function testarUsbAudio(c: Ctx): Promise<TesteUsb> {
  const { motor, midi } = c, sr = motor.ctx.sampleRate;
  await midi.preset(SLOT_CALIBRA, c.desloc);
  await midi.btUsbVol(100);
  await midi.usbRecVol(50);
  const sinal = { sr, canais: [ruidoRosa(1.2, sr, -20, 3)] };
  sinal.canais.push(sinal.canais[0].slice());
  c.progresso?.(0.1, 'Modo No: o chiado não deve voltar');
  await midi.usbAudio('no');
  const r1 = await motor.tocarEGravar(sinal, 0.8);
  checar(c);
  c.progresso?.(0.55, 'Modo Resample: o chiado deve voltar');
  await midi.usbAudio('resample');
  const r2 = await motor.tocarEGravar(sinal, 0.8);
  const a1 = alinhar(sinal.canais[0], canalForte(r1), Math.round(0.8 * sr));
  const a2 = alinhar(sinal.canais[0], canalForte(r2), Math.round(0.8 * sr));
  c.progresso?.(1);
  return {
    voltaNo: a1.forca > 0.3, voltaResample: a2.forca > 0.3, forcaNo: a1.forca, forcaResample: a2.forca,
    latenciaMs: Math.max(0, a2.atraso / sr * 1000 - 150),
    ganhoDb: nivelRms(r2) - nivelRms(sinal),
  };
}

// ------------------------------------------------------------------ 2. calibração (sem tocar)
/** Toca ruído contínuo e muda um CC a cada `passo` segundos; devolve o nível que voltou em cada valor. */
async function varrerCC(c: Ctx, cc: (v: number) => Promise<void>, valores: number[], nivelRuido: number, passo = 1.3) {
  const { motor } = c, sr = motor.ctx.sampleRate;
  const total = valores.length * passo + 0.6;
  const r = ruidoRosa(total, sr, nivelRuido, 11);
  await cc(valores[0]);
  const marcas: number[] = [];
  const gravando = motor.tocarEGravar({ sr, canais: [r, r.slice()] }, 0.6);
  for (let i = 0; i < valores.length; i++) {
    if (i > 0) await cc(valores[i]);
    marcas.push(motor.segundos);
    c.progresso?.(i / valores.length);
    const alvo = performance.now() + passo * 1000;
    while (performance.now() < alvo) await espera(50);
  }
  const rec = await gravando;
  const out: Record<string, { rms: number; pico: number }> = {};
  valores.forEach((v, i) => { out[v] = nivelJanela(rec, marcas[i] + 0.5, marcas[i] + passo - 0.1); });
  return out;
}

export interface ResultadoCalibracao { cal: Omit<Calibracao, 'pcDeslocamento' | 'passoPresetVol'>; avisos: string[] }

export async function calibrar(c: Ctx, latenciaMs: number): Promise<ResultadoCalibracao> {
  const { motor, midi } = c, sr = motor.ctx.sampleRate, avisos: string[] = [];
  await midi.preset(SLOT_CALIBRA, c.desloc);
  await midi.btUsbVol(100);
  await midi.usbRecVol(50);
  await midi.usbAudio('resample');
  checar(c);
  // T no Rec Vol 50
  c.progresso?.(0.05, 'Ganho do caminho PC → pedaleira → PC');
  const sinal = { sr, canais: [ruidoRosa(3, sr, -20, 5)] }; sinal.canais.push(sinal.canais[0].slice());
  const rec = await motor.tocarEGravar(sinal, 0.8);
  const t = transferencia(sinal, rec);
  checar(c);
  // curva do Rec Vol, com ruído baixo o bastante para não estourar no 100
  const L50 = -20 + t.total;
  const nivelRuido = Math.max(-70, -20 - Math.max(0, L50 + 62));
  const valores = [20, 30, 40, 50, 60, 70, 80, 90, 100];
  c.progresso?.(0.2, 'Curva do USB Rec Vol');
  const rv = await varrerCC({ ...c, progresso: (f) => c.progresso?.(0.2 + f * 0.5, 'Curva do USB Rec Vol') }, (v) => midi.usbRecVol(v, 0), valores, nivelRuido);
  const curvaRecVol: Record<string, number> = {};
  const base = rv[50].rms;
  for (const v of valores) if (rv[v].pico < -0.5 && rv[v].rms > -110) curvaRecVol[v] = +(rv[v].rms - base).toFixed(2);
  const faixa = Math.max(...Object.values(curvaRecVol)) - Math.min(...Object.values(curvaRecVol));
  if (faixa < 3) avisos.push('O USB Rec Vol (CC61) quase não mudou o som que volta do Resample. O app vai pedir para você conferir o nível tocando.');
  checar(c);
  // curva do BT&USB VOL
  await midi.usbRecVol(50);
  c.progresso?.(0.72, 'Curva do BT&USB VOL');
  const bt = await varrerCC({ ...c, progresso: (f) => c.progresso?.(0.72 + f * 0.25, 'Curva do BT&USB VOL') }, (v) => midi.btUsbVol(v), [100, 75, 50, 25], -20);
  const curvaBtUsb: Record<string, number> = {};
  for (const v of [100, 75, 50, 25]) curvaBtUsb[v] = +(bt[v].rms - bt[100].rms).toFixed(2);
  await midi.btUsbVol(100);
  if (Math.abs(curvaBtUsb[50] ?? 0) < 1) avisos.push('O BT&USB VOL (CC60) não mudou o som do Resample: ele não entra no re-amp.');
  // resposta do CALIBRA: deve ser quase plana (todos os blocos desligados)
  const vals = ['125', '250', '500', '1000', '2000', '4000'].map((k) => t.tercos[k]);
  if (Math.max(...vals) - Math.min(...vals) > 6) avisos.push('O CALIBRA não está plano (variação > 6 dB entre 125 Hz e 4 kHz). Confira na tela se é o 160 CALIBRA com tudo desligado.');
  c.progresso?.(1);
  return {
    cal: { data: new Date().toISOString(), sr, latenciaMs, T: +t.total.toFixed(2), recVolReamp: 50, curvaRecVol, curvaBtUsb, respostaCalibra: t.tercos },
    avisos,
  };
}

// ------------------------------------------------------------------ 3. guitarra
export interface TesteNivel { pico: number; nivel: number; processado: boolean; segundos: number }

export function avaliarNivel(a: Audio): TesteNivel {
  return { pico: pico(a), nivel: nivelAtivo(a), processado: a.canais[0].length > a.sr ? pareceProcessado(a) : false, segundos: a.canais[0].length / a.sr };
}

/** Rec Vol para o pico da gravação seca ficar em `alvo` dBFS, a partir de um teste feito em `atual`. */
export function sugerirRecVol(cal: Calibracao | null, atual: number, picoMedido: number, alvo = -10): number {
  if (!cal || Object.keys(cal.curvaRecVol).length < 3) return Math.max(0, Math.min(100, Math.round(atual + (alvo - picoMedido))));
  return Math.max(0, Math.min(100, inversa(cal.curvaRecVol, curva(cal.curvaRecVol, atual) + (alvo - picoMedido))));
}

export interface ResultadoB { B: number; pares: number; espalhamento: number; valido: boolean }

/** Ganho do caminho do CALIBRA (Nor − Dry), com o usuário tocando sem parar e o app alternando o modo a cada 2 s. */
export async function medirB(c: Ctx, recVol: number, segundos = 20): Promise<ResultadoB> {
  const { motor, midi } = c, passo = 2;
  await midi.preset(SLOT_CALIBRA, c.desloc, 600);
  await midi.usbRecVol(recVol, 0);
  await midi.usbAudio('dry', 600);
  const marcas: { modo: 'dry' | 'nor'; t: number }[] = [];
  let gravado: Audio;
  motor.iniciar();
  const n = Math.round(segundos / passo);
  try {
    for (let k = 0; k < n; k++) {
      checar(c);
      const modo = k % 2 ? 'nor' : 'dry';
      if (k > 0) await midi.usbAudio(modo, 0);
      marcas.push({ modo, t: motor.segundos });
      c.progresso?.(k / n, modo === 'dry' ? 'Seco' : 'Com o CALIBRA');
      const alvo = performance.now() + passo * 1000;
      while (performance.now() < alvo) await espera(50);
    }
  } finally {
    gravado = motor.parar();
    await midi.usbAudio('dry', 0);
  }
  const L = marcas.map((m) => nivelJanela(gravado, m.t + 0.5, m.t + passo - 0.15).rms);
  const bs: number[] = [];
  for (let k = 1; k < marcas.length - 1; k += 2) {
    if (marcas[k].modo !== 'nor') continue;
    const viz = (L[k - 1] + L[k + 1]) / 2;
    if (L[k] > -75 && L[k - 1] > -75 && L[k + 1] > -75) bs.push(L[k] - viz);
  }
  bs.sort((a, b) => a - b);
  const B = bs.length ? bs[Math.floor(bs.length / 2)] : NaN;
  const esp = bs.length ? bs[bs.length - 1] - bs[0] : NaN;
  c.progresso?.(1);
  return { B, pares: bs.length, espalhamento: esp, valido: bs.length >= 3 && esp < 6 };
}

/** T (dB) no Rec Vol da gravação seca, no CALIBRA em Resample. */
export async function medirT(c: Ctx, recVol: number, cal: Calibracao): Promise<number> {
  const { motor, midi } = c, sr = motor.ctx.sampleRate;
  await midi.preset(SLOT_CALIBRA, c.desloc, 600);
  await midi.usbRecVol(recVol);
  await midi.usbAudio('resample');
  // nível do ruído para o retorno ficar perto de −15 dBFS, pela calibração
  const previsto = cal.T + curva(cal.curvaRecVol, recVol) - curva(cal.curvaRecVol, cal.recVolReamp);
  const nivel = Math.max(-80, Math.min(-20, -15 - previsto));
  const sinal = { sr, canais: [ruidoRosa(3, sr, nivel, 5)] }; sinal.canais.push(sinal.canais[0].slice());
  const rec = await motor.tocarEGravar(sinal, 0.8);
  if (pico(rec) > -0.5) throw new Error('O teste estourou no Rec Vol ' + recVol + '. Baixe o Rec Vol da gravação seca.');
  return transferencia(sinal, rec).total;
}

export function perfilDoDi(di: Audio) {
  const e = espectro(di);
  return { picoDi: pico(di), nivelDi: nivelAtivo(di), centroideHz: centroide(di), afinacaoCents: afinacaoMedia(di), faixas: e.faixas };
}

/** Versão curta do DI com o ganho do re-amp, limitada a −1 dBFS de pico. */
export function prepararReamp(di: Audio, ganho: number): { audio: Audio; aplicado: number } {
  const curto = diCurto(di, 10);
  const folga = -1 - pico(curto);
  const aplicado = Math.min(ganho, folga);
  return { audio: ganhar(curto, aplicado), aplicado };
}

// ------------------------------------------------------------------ 4. presets
/** Re-amp de um preset. `selecionar = false` mede o preset que já está na tela (ex.: com o Preset Vol mudado sem salvar). */
export async function medirPreset(c: Ctx, slot: number, nome: string, reamp: Audio, cal: Calibracao, recVol: number, selecionar = true):
  Promise<{ medida: MedidaPreset; audio: Audio; recVol: number }> {
  const { motor, midi } = c;
  let rv = recVol, aviso: string | undefined;
  if (selecionar) await midi.preset(slot, c.desloc, 1500);
  for (let tentativa = 0; tentativa < 4; tentativa++) {
    checar(c);
    if (midi.recVol !== rv) await midi.usbRecVol(rv);
    if (midi.modo !== 'resample') await midi.usbAudio('resample');
    const rec = await motor.tocarEGravar(reamp, 1.5, (f) => c.progresso?.(f), c.cancelar);
    checar(c);
    const p = pico(rec);
    if (p > -0.3 && rv > 10) { rv -= 10; aviso = `estourou no Rec Vol ${rv + 10}; medido em ${rv}`; continue; }
    const l = lufs(rec);
    if (!Number.isFinite(l) || nivelAtivo(rec) < -95) {
      if (tentativa === 0) { await midi.usbAudio('resample'); continue; }
      aviso = 'voltou silêncio: confira se o preset tem volume (pedal de volume no calcanhar?)';
    }
    const e = espectro(rec);
    const lufsNorm = l - curva(cal.curvaRecVol, rv) + curva(cal.curvaRecVol, 50);
    return { medida: { slot, nome, lufs: l, lufsNorm, pico: p, recVol: rv, faixas: e.faixas, tercos: e.tercos, aviso }, audio: rec, recVol: rv };
  }
  throw new Error(`O preset ${slot} estourou mesmo com o Rec Vol baixo.`);
}

