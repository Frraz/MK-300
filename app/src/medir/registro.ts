// Diário de diagnóstico da aba Medir: tudo o que o app manda, recebe, mostra e o que você responde.
// Vai para medicao/diagnostico/<sessão>.jsonl (uma linha JSON por evento) e os áudios curtos dos testes
// para medicao/diagnostico/<sessão>/NN-descricao.wav. O servidor guarda as 10 sessões mais novas.
import { fatiar, wavPcm16, type Audio } from '../../shared/analise-audio';
import { guardar } from './servidor';

export type TipoEvento = 'app' | 'usuario' | 'midi' | 'audio' | 'passo' | 'mensagem' | 'erro' | 'teste';
export interface Evento { t: number; quando: string; tipo: TipoEvento; texto: string; dados?: unknown }

const MAX_WAV_S = 20;
const db = (x: number) => (x > 0 ? 20 * Math.log10(x) : -Infinity);
const r1 = (x: number) => (Number.isFinite(x) ? Math.round(x * 10) / 10 : null);

/** Duração e, por canal, pico e RMS (dBFS) de uma gravação. */
export function resumoAudio(a: Audio) {
  const canais = a.canais.map((x) => {
    let p = 0, s = 0;
    for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > p) p = v; s += x[i] * x[i]; }
    return { pico: r1(db(p)), rms: r1(db(Math.sqrt(s / (x.length || 1)))) };
  });
  return { segundos: r1(a.canais[0].length / a.sr), canais };
}

function carimboSessao(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}-${p(d.getHours())}h${p(d.getMinutes())}m${p(d.getSeconds())}`;
}

class Registro {
  id = '';
  eventos: Evento[] = [];
  private t0 = 0;
  private nAudio = 0;
  private timer: number | undefined;
  private salvando: Promise<unknown> = Promise.resolve();
  private ouvintes = new Set<() => void>();
  /** false nos testes automáticos: não grava nada no disco */
  gravarNoDisco = typeof window !== 'undefined';

  constructor() { this.novaSessao(); }

  /** Começa uma sessão nova (ao abrir a aba Medir). */
  novaSessao() {
    this.id = carimboSessao();
    this.eventos = []; this.t0 = performance.now(); this.nAudio = 0;
    this.evento('app', 'Aba Medir aberta', typeof navigator !== 'undefined' ? { navegador: navigator.userAgent, idioma: navigator.language } : undefined);
  }

  get arquivo() { return `medicao/diagnostico/${this.id}.jsonl`; }

  evento(tipo: TipoEvento, texto: string, dados?: unknown) {
    const e: Evento = { t: Math.round(performance.now() - this.t0), quando: new Date().toISOString(), tipo, texto };
    if (dados !== undefined) e.dados = dados;
    this.eventos.push(e);
    this.ouvintes.forEach((f) => f());
    this.agendar();
  }

  /** Erro com a pilha (para eu ver onde aconteceu). */
  erro(onde: string, e: unknown) {
    const err = e as Error;
    this.evento('erro', `${onde}: ${err?.message ?? String(e)}`, err?.stack ? { pilha: err.stack.split('\n').slice(0, 6) } : undefined);
  }

  /** Guarda o áudio de um teste (até 20 s) e anota o resumo. Não atrapalha o teste se falhar. */
  audio(descricao: string, a: Audio, dados?: Record<string, unknown>) {
    const r = resumoAudio(a);
    this.nAudio++;
    const nome = `${String(this.nAudio).padStart(2, '0')}-${descricao.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}.wav`;
    const caminho = `diagnostico/${this.id}/${nome}`;
    this.evento('audio', `${descricao}: ${r.segundos} s, pico ${r.canais.map((c) => c.pico).join(' / ')} dBFS, RMS ${r.canais.map((c) => c.rms).join(' / ')} dBFS`, { ...r, ...dados, wav: this.gravarNoDisco ? 'medicao/' + caminho : undefined });
    if (!this.gravarNoDisco) return;
    const max = Math.round(MAX_WAV_S * a.sr);
    const curto = a.canais[0].length > max ? fatiar(a, 0, max) : a;
    guardar(caminho, wavPcm16(curto)).catch((e) => this.erro('guardar o áudio do teste', e));
  }

  /** Grava o diário agora (o normal é 2 s depois do último evento). */
  salvar(): Promise<unknown> {
    window.clearTimeout(this.timer);
    if (!this.gravarNoDisco) return Promise.resolve();
    const texto = this.eventos.map((e) => JSON.stringify(e)).join('\n') + '\n';
    this.salvando = this.salvando.then(() => guardar(`diagnostico/${this.id}.jsonl`, texto)).catch(() => { /* tenta de novo no próximo evento */ });
    return this.salvando;
  }

  private agendar() {
    if (!this.gravarNoDisco) return;
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.salvar(), 2000);
  }

  ouvir(f: () => void) { this.ouvintes.add(f); return () => { this.ouvintes.delete(f); }; }

  /** Uma linha legível por evento: "02:15.3 [midi] CC59 = 127 → USB Audio Dry". */
  linha(e: Evento) {
    const s = e.t / 1000, m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${(s - m * 60).toFixed(1).padStart(4, '0')} [${e.tipo}] ${e.texto}`;
  }

  /** Texto curto para colar no chat: as últimas `n` linhas. */
  resumo(n = 80) {
    return [`Diagnóstico ${this.id} (${this.arquivo})`, ...this.eventos.slice(-n).map((e) => this.linha(e))].join('\n');
  }
}

export const registro = new Registro();
