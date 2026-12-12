// Toca os trechos da aba Escutar, de preferência pela saída USB da MK300 (assim você ouve no mesmo fone de sempre).
import { lerWav, type Audio } from '../../shared/analise-audio';
import { ganhoIgualado } from '../../shared/escuta';
import { acharDispositivos } from '../medir/audio';

const cache = new Map<string, Audio>();

export async function carregarTrecho(arquivo: string): Promise<Audio> {
  const c = cache.get(arquivo);
  if (c) return c;
  const r = await fetch('/api/escuta/audio?arquivo=' + encodeURIComponent(arquivo));
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    throw new Error(j.erro || `Não consegui abrir ${arquivo}.`);
  }
  const a = lerWav(await r.arrayBuffer());
  cache.set(arquivo, a);
  return a;
}

export class Tocador {
  private ctx: AudioContext | null = null;
  private fonte: AudioBufferSourceNode | null = null;
  saida = 'padrão do sistema';
  aoParar: (() => void) | null = null;

  private async contexto(): Promise<AudioContext> {
    if (this.ctx) return this.ctx;
    const ctx = new AudioContext({ sampleRate: 44100 });
    try {
      const { saida } = await acharDispositivos();
      const comSink = ctx as AudioContext & { setSinkId?: (id: string) => Promise<void> };
      if (saida && comSink.setSinkId) {
        await comSink.setSinkId(saida.deviceId);
        this.saida = saida.label || 'MK300';
      }
    } catch { /* fica na saída padrão */ }
    this.ctx = ctx;
    return ctx;
  }

  /** Toca um trecho com o volume igualado (LUFS). Para o anterior. */
  async tocar(a: Audio, opcoes: { loop?: boolean; extraDb?: number } = {}) {
    const ctx = await this.contexto();
    if (ctx.state === 'suspended') await ctx.resume();
    this.parar();
    const buf = ctx.createBuffer(a.canais.length, a.canais[0].length, a.sr);
    a.canais.forEach((c, i) => buf.copyToChannel(new Float32Array(c), i));
    const g = ctx.createGain();
    g.gain.value = 10 ** ((ganhoIgualado(a) + (opcoes.extraDb ?? 0)) / 20);
    const f = ctx.createBufferSource();
    f.buffer = buf;
    f.loop = !!opcoes.loop;
    f.connect(g).connect(ctx.destination);
    f.onended = () => { if (this.fonte === f) { this.fonte = null; this.aoParar?.(); } };
    f.start();
    this.fonte = f;
  }

  parar() {
    const f = this.fonte;
    this.fonte = null;
    if (f) { try { f.stop(); } catch { /* já parou */ } }
  }

  fechar() {
    this.parar();
    void this.ctx?.close();
    this.ctx = null;
  }
}
