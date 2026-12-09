// Utilidades de interface: nomes, cores e textos que várias telas usam.
import type { ArquivoPresets, BaseDB, Estado, Modulo, Preset, Situacao, StatusParam } from '../shared/tipos';
import { ORDEM, ORDEM_CONTROLES } from '../shared/tipos';
import { bancoDe, letraDe, mostrar, controleDe, pad3, ehFabrica } from '../shared/formato';
import { controlesParaMostrar, type Diferenca, type PresetLido } from '../shared/dzh-mapa';

export const MODNOME: Record<Modulo, string> = {
  WAH: 'Wah', FX: 'Efeitos', GATE: 'Gate', DS: 'Drive', AMP: 'Amplificador', CAB: 'Gabinete',
  EQ: 'Equalizador', MOD: 'Modulação', REV: 'Reverb', DLY: 'Delay', VOL: 'Volume',
};

export const LEDCOR: Record<string, string> = {
  azul: 'var(--led-blue)', verde: 'var(--led-green)', vermelho: 'var(--led-red)',
  roxo: 'var(--led-purple)', laranja: 'var(--led-orange)', ciano: 'var(--led-cyan)',
};
export const corLed = (led: string) => LEDCOR[led] ?? 'var(--ink-3)';

const CATCOR: Record<string, string> = { ...LEDCOR, cinza: 'var(--ink-3)', vazio: 'var(--line)' };
export function corCategoria(arq: ArquivoPresets | null, cat?: string) {
  const c = cat && arq?.categorias[cat];
  return c ? CATCOR[c.cor] ?? 'var(--line)' : 'var(--line)';
}

export const SITUACAO: Record<Situacao, string> = { montar: 'A montar', montado: 'Montado na pedaleira', aprovado: 'Aprovado ao vivo' };
export const SITUACAO_CURTA: Record<Situacao, string> = { montar: 'a montar', montado: 'montado', aprovado: 'aprovado' };

/** Situação de um preset seu (a montar / montado / aprovado). Fábrica não tem situação: devolve null. */
export function situacaoDe(estado: Estado, p: Pick<Preset, 'slot' | 'categoria'>): Situacao | null {
  if (ehFabrica(p)) return null;
  return estado.situacao[p.slot] ?? 'montar';
}

/** O que está gravado num slot da pedaleira (lido de um backup), comparado com a ficha do app. */
export type NaPedaleira =
  | { tipo: 'igual' }
  | { tipo: 'diferente'; n: number; diferencas: Diferenca[] }
  | { tipo: 'outro'; nome: string };
export function naPedaleira(ficha: Preset, lido: PresetLido, diferencas: Diferenca[] | null): NaPedaleira {
  const difs = diferencas ?? [];
  // nome diferente E amp diferente = ainda está outro preset (ex.: o de fábrica); só o nome diferente = renomeado
  if (lido.nome !== ficha.nome && difs.some((d) => d.chave === 'AMP:modelo')) return { tipo: 'outro', nome: lido.nome };
  return difs.length ? { tipo: 'diferente', n: difs.length, diferencas: difs } : { tipo: 'igual' };
}

/** "hoje", "ontem", "há 3 dias" (pela data do calendário). */
export function haQuanto(iso: string, agora = new Date()) {
  const d = new Date(iso);
  const dia = (x: Date) => Date.UTC(x.getFullYear(), x.getMonth(), x.getDate());
  const n = Math.round((dia(agora) - dia(d)) / 86400000);
  return n <= 0 ? 'hoje' : n === 1 ? 'ontem' : `há ${n} dias`;
}

export const PS: Record<StatusParam, { cls: string; txt: string; curto: string }> = {
  tela: { cls: 'ok', txt: 'Conferido na tela do app', curto: 'tela' },
  aparelho: { cls: 'ok', txt: 'Conferido no aparelho', curto: 'aparelho' },
  oficial: { cls: 'doc', txt: 'Parâmetros do manual oficial; ainda não vistos na tela', curto: 'manual' },
  duvida: { cls: 'warn', txt: 'A confirmar na tela', curto: 'a confirmar' },
};

export function normalizar(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}
export function casa(texto: string, busca: string) {
  const t = normalizar(texto);
  return normalizar(busca).split(/\s+/).filter(Boolean).every((w) => t.includes(w));
}

/** Texto em que a busca procura um preset (a página Presets e a busca global usam o mesmo). */
export function textoBusca(p: Preset) {
  return [p.nome, p.resumo, p.tags?.join(' '), p.musica?.titulo, p.musica?.artista, p.referencia, ehFabrica(p) ? 'fábrica' : '',
    ...ORDEM.map((m) => (p.modulos[m]?.on ? p.modulos[m].modelo : ''))].join(' ');
}

export function unidadeCurta(mod: Modulo, param: string) {
  const u = controleDe(mod, param).unidade;
  return u === 'Hz' || u === 'dB' ? ' ' + u : '';
}

export function modeloDe(base: BaseDB, mod: Modulo, tela?: string) {
  return tela ? base.modulos[mod]?.modelos.find((m) => m.tela === tela) ?? null : null;
}

/** os passos do modo montagem, na ordem em que se faz na pedaleira */
export function passosMontagem(p: Preset, ctrlPadrao: Record<string, string>): string[] {
  const s: string[] = [];
  s.push(`Na pedaleira ou no app, vá para o banco ${bancoDe(p.slot)} e escolha o preset ${letraDe(p.slot)} (${pad3(p.slot)}).`);
  s.push(`Preset Vol ${p.vol}, Pan ${p.pan}, BPM ${p.bpm}.`);
  const off: Modulo[] = [];
  for (const mod of ORDEM) {
    const m = p.modulos[mod];
    if (!m?.on) { off.push(mod); continue; }
    const vals = Object.entries(m.p ?? {}).map(([k, v]) => `${k} ${mostrar(mod, k, v)}${unidadeCurta(mod, k)}`).join(', ');
    s.push(`${mod}: escolha ${m.modelo}, ligue o bloco e ajuste ${vals || 'nada (deixe no padrão)'}. O que não estiver na lista fica no padrão.`);
  }
  if (off.length) {
    const w = p.modulos.WAH;
    s.push(`Desligue: ${off.join(', ')}.` + (w?.modelo && !w.on ? ` No WAH, deixe o modelo ${w.modelo} escolhido (o pedal liga quando precisar).` : ''));
  }
  const c = controlesParaMostrar(p, ctrlPadrao);
  s.push('Controles (tela CTRL): ' + ORDEM_CONTROLES.filter((k) => c[k]).map((k) => `${k} = ${c[k]}`).join('; ') + '.');
  s.push(`Nome ${p.nome} e LED ${p.led}. Toque em Save.`);
  s.push('Toque no volume real e compare com a descrição. Anote o que mudou.');
  return s;
}

export function panFracao(pan: string) {
  const m = String(pan).match(/^([LR])(\d+)$/);
  if (!m) return 0.5;
  return m[1] === 'L' ? 0.5 - +m[2] / 100 : 0.5 + +m[2] / 100;
}

export const hoje = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
export const dataBR = (iso: string) => {
  const m = iso.match(/^(\d{4})-(\d\d)-(\d\d)/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
};

export const clonar = <T,>(x: T): T => structuredClone(x);
