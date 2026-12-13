// Motor de áudio da aba Medir: grava a entrada USB da MK300 e toca na saída USB dela, no mesmo relógio.
// Nada da guitarra vai para a saída (em Resample isso viraria realimentação).
import { acharSom } from '../../shared/aparelho';
import type { Audio } from '../../shared/analise-audio';
import { registro, resumoAudio } from './registro';

const SR = 44100;

// AudioWorklet que entrega as amostras em blocos de 2048 e o pico/RMS para o medidor.
const WORKLET = `
class Gravador extends AudioWorkletProcessor {
  constructor() { super(); this.buf = [[], []]; this.n = 0; this.pk = 0; this.sq = 0; this.cnt = 0; }
  process(inputs) {
    const ent = inputs[0];
    if (ent && ent.length) {
      for (let c = 0; c < 2; c++) {
        const x = ent[Math.min(c, ent.length - 1)];
        this.buf[c].push(new Float32Array(x));
        for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > this.pk) this.pk = v; this.sq += x[i] * x[i]; }
      }
      this.n += ent[0].length; this.cnt += ent[0].length * 2;
      if (this.n >= 2048) {
        const out = this.buf.map((l) => { const o = new Float32Array(this.n); let p = 0; for (const b of l) { o.set(b, p); p += b.length; } return o; });
        this.port.postMessage({ canais: out, pico: this.pk, rms: Math.sqrt(this.sq / this.cnt), frame: currentFrame }, out.map((o) => o.buffer));
        this.buf = [[], []]; this.n = 0; this.pk = 0; this.sq = 0; this.cnt = 0;
      }
    }
    return true;
  }
}
registerProcessor('gravador-mk300', Gravador);
`;

export interface Nivel { pico: number; rms: number }
export interface Dispositivos { entrada: MediaDeviceInfo | null; saida: MediaDeviceInfo | null; entradas: MediaDeviceInfo[]; saidas: MediaDeviceInfo[] }
export interface Diagnostico { taxa: number; canais: number; ec: boolean; ns: boolean; agc: boolean; saidaMk300: boolean }

export const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

// 'default' e 'communications' são atalhos do navegador para outro aparelho da lista
const daMk300 = (l: MediaDeviceInfo[]) => acharSom(l.filter((d) => d.deviceId !== 'default' && d.deviceId !== 'communications'), (d) => d.label);

export async function acharDispositivos(): Promise<Dispositivos> {
  const l = await navigator.mediaDevices.enumerateDevices();
  const entradas = l.filter((d) => d.kind === 'audioinput'), saidas = l.filter((d) => d.kind === 'audiooutput');
  return {
    entradas, saidas,
    entrada: daMk300(entradas),
    saida: daMk300(saidas),
  };
}

export class Motor {
  private gravacao: Float32Array[][] | null = null;
  private ouvintes = new Set<(n: Nivel) => void>();
  nivel: Nivel = { pico: 0, rms: 0 };
  diag!: Diagnostico;

  private constructor(readonly ctx: AudioContext, private stream: MediaStream, private node: AudioWorkletNode) {}

  /** Abre a MK300 (pede permissão do microfone na primeira vez). */
  static async abrir(entradaId?: string, saidaId?: string): Promise<Motor> {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('Este navegador não grava áudio. Use o Brave, Chrome ou Edge.');
    // 1ª vez: permissão genérica para os nomes dos aparelhos aparecerem
    if (!entradaId) {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true });
      s.getTracks().forEach((t) => t.stop());
      const d = await acharDispositivos();
      registro.evento('audio', 'Aparelhos de áudio', { entradas: d.entradas.map((x) => x.label), saidas: d.saidas.map((x) => x.label), escolhida: { entrada: d.entrada?.label ?? null, saida: d.saida?.label ?? null } });
      if (!d.entrada) throw new Error('A MK300 não aparece como entrada de áudio. Ligue o cabo USB e recarregue a página.');
      entradaId = d.entrada.deviceId;
      saidaId = d.saida?.deviceId;
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        deviceId: { exact: entradaId }, channelCount: { ideal: 2 }, sampleRate: { ideal: SR },
        echoCancellation: false, noiseSuppression: false, autoGainControl: false,
      },
    });
    const ctx = new AudioContext({ sampleRate: SR, latencyHint: 'interactive' });
    let saidaMk300 = false;
    const comSink = ctx as AudioContext & { setSinkId?: (id: string) => Promise<void> };
    if (saidaId && comSink.setSinkId) { await comSink.setSinkId(saidaId); saidaMk300 = true; }
    const url = URL.createObjectURL(new Blob([WORKLET], { type: 'text/javascript' }));
    await ctx.audioWorklet.addModule(url);
    URL.revokeObjectURL(url);
    const node = new AudioWorkletNode(ctx, 'gravador-mk300', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 2, channelCountMode: 'explicit' });
    const fonte = ctx.createMediaStreamSource(stream);
    fonte.connect(node);
    const mudo = ctx.createGain(); mudo.gain.value = 0;
    node.connect(mudo).connect(ctx.destination); // mantém o worklet rodando sem soltar som
    const m = new Motor(ctx, stream, node);
    const st = stream.getAudioTracks()[0].getSettings();
    m.diag = { taxa: ctx.sampleRate, canais: st.channelCount ?? 0, ec: !!st.echoCancellation, ns: !!st.noiseSuppression, agc: !!st.autoGainControl, saidaMk300 };
    node.port.onmessage = (e) => {
      const { canais, pico, rms } = e.data as { canais: Float32Array[]; pico: number; rms: number };
      m.nivel = { pico, rms };
      m.gravacao?.push(canais);
      m.ouvintes.forEach((f) => f(m.nivel));
    };
    if (ctx.state === 'suspended') await ctx.resume();
    const lat = ctx as AudioContext & { outputLatency?: number };
    registro.evento('audio', `Áudio aberto: ${m.diag.taxa} Hz, ${m.diag.canais} canais, saída na MK300: ${saidaMk300 ? 'sim' : 'não'}`, {
      ...m.diag, estado: ctx.state, latenciaBase: ctx.baseLatency, latenciaSaida: lat.outputLatency, ajustes: st,
    });
    return m;
  }

  ouvir(f: (n: Nivel) => void) { this.ouvintes.add(f); return () => { this.ouvintes.delete(f); }; }

  iniciar() { this.gravacao = []; }

  parar(): Audio {
    const blocos = this.gravacao ?? [];
    this.gravacao = null;
    const n = blocos.reduce((t, b) => t + b[0].length, 0);
    const canais = [new Float32Array(n), new Float32Array(n)];
    let p = 0;
    for (const b of blocos) { canais[0].set(b[0], p); canais[1].set(b[1] ?? b[0], p); p += b[0].length; }
    return { sr: this.ctx.sampleRate, canais };
  }

  get gravando() { return this.gravacao !== null; }

  /** Segundos já gravados na gravação em andamento. */
  get segundos() { return (this.gravacao ?? []).reduce((t, b) => t + b[0].length, 0) / this.ctx.sampleRate; }

  /** Grava por um tempo fixo. `aoLongo` recebe o tempo decorrido (0–1). */
  async gravarPor(segundos: number, aoLongo?: (f: number) => void, cancelar?: () => boolean): Promise<Audio> {
    this.iniciar();
    const t0 = performance.now();
    while (performance.now() - t0 < segundos * 1000) {
      if (cancelar?.()) break;
      aoLongo?.((performance.now() - t0) / (segundos * 1000));
      await espera(100);
    }
    const a = this.parar();
    registro.evento('audio', `Gravou ${(a.canais[0].length / a.sr).toFixed(1)} s`, resumoAudio(a));
    return a;
  }

  /** Toca o áudio na MK300 e grava o que volta, com `extra` segundos a mais no fim (cauda e atraso). */
  async tocarEGravar(a: Audio, extra = 1.2, aoLongo?: (f: number) => void, cancelar?: () => boolean): Promise<Audio> {
    // sem a saída na MK300 o chiado de teste iria para o alto-falante do PC
    if (!this.diag.saidaMk300) throw new Error('O som do app não está indo para a MK300 (o navegador não deixou escolher a saída). Use o Brave, Chrome ou Edge atualizado.');
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    const n = a.canais[0].length;
    const buf = this.ctx.createBuffer(2, n, a.sr);
    buf.copyToChannel(a.canais[0] as Float32Array<ArrayBuffer>, 0);
    buf.copyToChannel((a.canais[1] ?? a.canais[0]) as Float32Array<ArrayBuffer>, 1);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(this.ctx.destination);
    this.iniciar();
    await espera(150);
    src.start();
    const total = n / a.sr + extra, t0 = performance.now();
    let cancelado = false;
    while (performance.now() - t0 < total * 1000) {
      if (cancelar?.()) { cancelado = true; break; }
      aoLongo?.((performance.now() - t0) / (total * 1000));
      await espera(100);
    }
    if (cancelado) try { src.stop(); } catch { /* já parou */ }
    src.disconnect();
    const rec = this.parar();
    registro.evento('audio', `Tocou ${(n / a.sr).toFixed(1)} s na MK300 e gravou ${(rec.canais[0].length / rec.sr).toFixed(1)} s${cancelado ? ' (cancelado)' : ''}`, { tocado: resumoAudio(a), gravado: resumoAudio(rec) });
    return rec;
  }

  async fechar() {
    registro.evento('audio', 'Áudio fechado');
    this.node.port.onmessage = null;
    this.stream.getTracks().forEach((t) => t.stop());
    await this.ctx.close();
  }
}
