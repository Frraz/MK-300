// Como cada parâmetro é mostrado e editado (faixa, passo, unidade, lista de opções).
// Mesma lógica da tela do app: números 0–100 na maioria; exceções abaixo.
import type { Modulo, Valor } from './tipos.ts';

export type Controle =
  | { tipo: 'num'; min: number; max: number; passo: number; bipolar?: boolean; log?: boolean; casas?: number; unidade?: string }
  | { tipo: 'lista'; opcoes: string[]; unidade?: string };

/** Figuras do Time com Sync On, na ordem da tela da V076 (conferido na pedaleira em 08/12/2026).
 *  Não existem 1/1, 1/2 nem 1/4D. A posição na lista é o número gravado no arquivo .dzh. */
export const FIGURAS = ['1/4', '1/8D', '1/4T', '1/8', '1/16D', '1/8T', '1/16', '1/32D'];
/** Só 5.0K a 18.0K: fora disso a pedaleira cai em 5.0K (medido em 13/12/2026, docs/25). */
export const HIGH_CUTS = (() => {
  const l: string[] = [];
  for (let k = 5; k <= 18; k += 0.5) l.push(k.toFixed(1) + 'K');
  return l;
})();

export function controleDe(mod: Modulo, param: string): Controle {
  if (param === 'Detect') return { tipo: 'lista', opcoes: ['Input', 'PreGate'] };
  if (param === 'Sync') return { tipo: 'lista', opcoes: ['Off', 'On'] };
  if (param === 'Time') return { tipo: 'lista', opcoes: FIGURAS };
  if (param === 'Mode' && mod === 'FX') return { tipo: 'lista', opcoes: ['Oct1', 'Oct2', 'MBody'] };
  if (param === 'Semi') return { tipo: 'num', min: -24, max: 24, passo: 1, bipolar: true, unidade: 'semitons' };
  if (mod === 'CAB' && param === 'Low Cut') return { tipo: 'num', min: 20, max: 1000, passo: 5, log: true, unidade: 'Hz' };
  if (mod === 'CAB' && param === 'High Cut') return { tipo: 'lista', opcoes: HIGH_CUTS };
  if (mod === 'EQ') return { tipo: 'num', min: -12, max: 12, passo: 0.5, bipolar: true, casas: 1, unidade: 'dB' };
  if (mod === 'MOD' && param === 'Speed') return { tipo: 'num', min: 0.1, max: 10, passo: 0.1, casas: 1 };
  return { tipo: 'num', min: 0, max: 100, passo: 1 };
}

/** valor inicial ao "definir" um parâmetro que estava no padrão */
export function valorInicial(mod: Modulo, param: string): Valor {
  const c = controleDe(mod, param);
  if (c.tipo === 'lista') return param === 'Time' ? '1/4' : param === 'High Cut' ? '7.0K' : c.opcoes[0];
  if (c.bipolar) return 0;
  if (mod === 'CAB' && param === 'Low Cut') return 90;
  if (mod === 'MOD' && param === 'Speed') return 1;
  return 50;
}

export function mostrar(mod: Modulo, param: string, v: Valor): string {
  const c = controleDe(mod, param);
  if (typeof v === 'string') return v;
  if (c.tipo === 'num') {
    const s = c.casas ? v.toFixed(c.casas) : String(Math.round(v * 100) / 100);
    return c.bipolar && v > 0 ? '+' + s : s;
  }
  return String(v);
}

/** posição do knob de 0 a 1 (ou null quando é texto sem escala) */
export function fracao(mod: Modulo, param: string, v: Valor): number | null {
  const c = controleDe(mod, param);
  if (c.tipo === 'lista') {
    const i = c.opcoes.indexOf(String(v));
    return i < 0 || c.opcoes.length < 2 ? null : i / (c.opcoes.length - 1);
  }
  if (typeof v !== 'number') return null;
  const x = Math.min(c.max, Math.max(c.min, v));
  if (c.log) return (Math.log(x) - Math.log(c.min)) / (Math.log(c.max) - Math.log(c.min));
  return (x - c.min) / (c.max - c.min);
}

export function ajustar(mod: Modulo, param: string, v: Valor, passos: number): Valor {
  const c = controleDe(mod, param);
  if (c.tipo === 'lista') {
    const i = Math.max(0, c.opcoes.indexOf(String(v)));
    return c.opcoes[Math.min(c.opcoes.length - 1, Math.max(0, i + passos))];
  }
  const atual = typeof v === 'number' ? v : Number(v) || c.min;
  return limitar(c, atual + passos * c.passo);
}

/** encaixa um número na faixa e no passo do controle */
export function limitar(c: Controle, v: number): number {
  if (c.tipo !== 'num') return v;
  const x = Math.min(c.max, Math.max(c.min, v));
  return +(Math.round(x / c.passo) * c.passo).toFixed(2);
}

export const pad3 = (n: number) => String(n).padStart(3, '0');
export const bancoDe = (slot: number) => Math.ceil(slot / 4);
export const letraDe = (slot: number) => 'ABCD'[(slot - 1) % 4];
export const faixaBanco = (b: number) => `${pad3((b - 1) * 4 + 1)}–${pad3((b - 1) * 4 + 4)}`;
/** Os 4 slots de um banco (A, B, C, D). */
export const slotsDoBanco = (b: number) => [1, 2, 3, 4].map((k) => (b - 1) * 4 + k);
/** Preset de fábrica: só consulta no app (não edita, não gera .dzh). */
export const ehFabrica = (p: { categoria?: string } | null | undefined) => p?.categoria === 'fabrica';
/** "1 preset" / "3 presets" (plural regular em -s, ou o plural dado). */
export const plural = (n: number, um: string, varios = um + 's') => `${n} ${n === 1 ? um : varios}`;
/** Slots em faixas: [9,10,11,13] → "9–11, 13". */
export function faixaSlots(nums: number[]) {
  const s = [...new Set(nums)].sort((a, b) => a - b);
  const out: string[] = [];
  for (let i = 0; i < s.length; i++) {
    let j = i;
    while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
    out.push(j > i ? `${s[i]}–${s[j]}` : String(s[i]));
    i = j;
  }
  return out.join(', ');
}
