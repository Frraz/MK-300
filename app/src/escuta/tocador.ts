// Toca os trechos da aba Escutar no fone que você escolher: ligado no PC (saída padrão) ou na pedaleira (saída USB da MK300).
import { audio, lerWav, type Audio } from '../../shared/analise-audio';
import { ganhoIgualado } from '../../shared/escuta';
import { acharDispositivos } from '../medir/audio';

export type Saida = 'pc' | 'pedaleira';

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
  aoParar: (() => void) | null = null;

  constructor(private saida: Saida = 'pc') {}

  /** Troca o fone: o próximo trecho já sai no outro. */
  usarSaida(saida: Saida) {
    this.fechar();
    this.saida = saida;
  }

  private async contexto(): Promise<AudioContext> {
    if (this.ctx) return this.ctx;
    const ctx = new AudioContext({ sampleRate: 44100 }) as AudioContext & { setSinkId?: (id: string) => Promise<void> };
    if (this.saida === 'pedaleira') {
      const achada = await acharDispositivos().then((d) => d.saida, () => null);
      if (!achada || !ctx.setSinkId) {
        void ctx.close();
        throw new Error('Não achei a saída da pedaleira. Confira o cabo USB e abra a aba Medir uma vez (o navegador só mostra os aparelhos depois da permissão), ou escolha "Fone no PC".');
      }
      await ctx.setSinkId(achada.deviceId);
    }
    this.ctx = ctx;
    return ctx;
  }

  /** Toca um trecho com o volume igualado (LUFS). Para o anterior. */
  async tocar(a: Audio, opcoes: { loop?: boolean; extraDb?: number; curto?: { inicio: number; duracao: number } } = {}) {
    const ctx = await this.contexto();
    if (ctx.state === 'suspended') await ctx.resume();
    this.parar();
    if (opcoes.curto) {
      const de = Math.round(opcoes.curto.inicio * a.sr), ate = de + Math.round(opcoes.curto.duracao * a.sr);
      a = audio(a.sr, ...a.canais.map((c) => c.slice(de, ate)));
    }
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
