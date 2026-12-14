// Validação de presets contra a base V076. Usada no editor (ao vivo) e no servidor (antes de gravar).
// Nasceu do antigo docs/base-de-dados/validar-presets.js (removido em 11/12/2026).
import type { BaseDB, Modulo, ModeloDB, Preset, Valor } from './tipos.ts';
import { ORDEM } from './tipos.ts';
import { FIGURAS } from './formato.ts';

export interface Problema { nivel: 'erro' | 'aviso'; msg: string; mod?: Modulo; param?: string }

const PROIBIDOS: Record<string, string> = {
  'wet level': 'o knob se chama "Level" na tela da V076',
  tail: 'Tail é global (Glob → TAIL → Delay/Reverb), não é parâmetro do preset',
  'ir mix': 'o app não tem IR Mix no CAB',
  mid: 'na tela o nome é "Middle"',
  presence: 'na tela o nome é "Pres"',
};

export function acharModelo(base: BaseDB, mod: Modulo, tela: string): ModeloDB | null {
  return base.modulos[mod]?.modelos.find((m) => m.tela === tela) ?? null;
}

function checarValor(mod: Modulo, param: string, v: Valor): string | null {
  const num = typeof v === 'number' && Number.isFinite(v);
  if (param === 'Detect') return /^(Input|PreGate)$/.test(String(v)) ? null : 'use "Input" ou "PreGate"';
  if (param === 'Sync') return /^(On|Off)$/.test(String(v)) ? null : 'use "On" ou "Off"';
  if (param === 'Time') return (typeof v === 'string' && FIGURAS.includes(v)) || (num && (v as number) >= 0 && (v as number) <= 2000) ? null : `use uma figura da tela (${FIGURAS.join(', ')}) ou, com Sync Off, o tempo em ms (0 a 2000)`;
  if (param === 'Semi') return Number.isInteger(v) && (v as number) >= -24 && (v as number) <= 24 ? null : 'semitons inteiros de −24 a +24';
  if (param === 'Mode') return null;
  if (mod === 'CAB' && param === 'Low Cut') return num && (v as number) >= 20 && (v as number) <= 1000 ? null : 'Low Cut em Hz (20 a 1000)';
  if (mod === 'CAB' && param === 'High Cut') return typeof v === 'string' && /^\d{1,2}\.\dK$/.test(v) ? null : 'High Cut como na tela, ex.: "7.0K"';
  if (mod === 'EQ') return num && (v as number) >= -20 && (v as number) <= 20 ? null : 'dB de −20 a +20 (0 = neutro)';
  if (mod === 'MOD' && param === 'Speed') return num ? null : 'Speed é número (a tela mostra 1.0)';
  if (mod === 'REV' && /Pass$/.test(param)) return num && (v as number) >= 0 && (v as number) <= 100 ? null : 'High/Low Pass vão de 0 a 100 na tela (sem Hz)';
  if (!num) return 'deveria ser um número de 0 a 100';
  if ((v as number) < 0 || (v as number) > 100) return 'fora da faixa 0–100';
  return null;
}

export function validarPreset(base: BaseDB, p: Preset): Problema[] {
  const out: Problema[] = [];
  const E = (msg: string, mod?: Modulo, param?: string) => out.push({ nivel: 'erro', msg, mod, param });
  const A = (msg: string, mod?: Modulo, param?: string) => out.push({ nivel: 'aviso', msg, mod, param });

  if (!Number.isInteger(p.slot) || p.slot < 1 || p.slot > 160) E('O slot precisa ser de 1 a 160.');
  if (!p.nome?.trim()) E('Falta o nome do preset.');
  else if (p.nome.length > 10) A(`Nome com ${p.nome.length} caracteres. O limite do visor não foi confirmado: prefira até 10.`);
  if (!(p.vol >= 0 && p.vol <= 100)) E('Preset Vol precisa ser de 0 a 100.');
  if (p.pan !== undefined && !/^(C|L\d{1,2}|R\d{1,2})$/.test(String(p.pan))) E('Pan: use C, L10, R10…');
  if (p.bpm !== undefined && !(p.bpm >= 40 && p.bpm <= 300)) E('BPM fora da faixa (40 a 300).');
  if (!p.resumo?.trim()) A('Escreva um resumo de uma linha: ajuda a achar o preset depois.');

  const mods = p.modulos || ({} as Preset['modulos']);
  for (const k of Object.keys(mods)) if (!ORDEM.includes(k as Modulo)) E(`O módulo "${k}" não existe.`);
  for (const mod of ORDEM) {
    const m = mods[mod];
    if (!m) { E(`Falta o módulo ${mod}.`, mod); continue; }
    if (!m.modelo) { if (m.on) E(`${mod} está ligado sem modelo escolhido.`, mod); continue; }
    const modelo = acharModelo(base, mod, m.modelo);
    if (!modelo) { E(`${mod}: o modelo "${m.modelo}" não existe na V076.`, mod); continue; }
    if (m.on && modelo.ps === 'duvida') A(`${mod} ${modelo.tela}: parâmetros ainda não confirmados na tela.`, mod);
    const high = parseFloat(String(m.p?.['High Cut']));
    if (mod === 'CAB' && p.categoria !== 'bancada' && (high < 5 || high > 18))
      A('High Cut só funciona de 5.0K a 18.0K: fora disso a pedaleira corta como se fosse 5.0K (medido em 13/12/2026).', mod, 'High Cut');
    for (const [param, v] of Object.entries(m.p || {})) {
      const pl = param.toLowerCase();
      // ex.: "Mid" é erro no AMP/DS, mas é o nome da base nos FX A/E/B Boost
      if (PROIBIDOS[pl] && !modelo.params.includes(param)) { E(`${mod} ${modelo.tela}: "${param}": ${PROIBIDOS[pl]}.`, mod, param); continue; }
      if (!modelo.params.includes(param)) { E(`${mod} ${modelo.tela}: o parâmetro "${param}" não existe neste modelo.`, mod, param); continue; }
      const prob = checarValor(mod, param, v);
      if (prob) E(`${mod} ${modelo.tela} · ${param} = ${JSON.stringify(v)}: ${prob}.`, mod, param);
    }
  }
  return out;
}

export function validarTodos(base: BaseDB, lista: Preset[]): Problema[] {
  const out: Problema[] = [];
  const vistos = new Map<number, string>();
  for (const p of lista) {
    if (vistos.has(p.slot)) out.push({ nivel: 'erro', msg: `O slot ${p.slot} está em dois presets (${vistos.get(p.slot)} e ${p.nome}).` });
    vistos.set(p.slot, p.nome);
    out.push(...validarPreset(base, p).map((x) => ({ ...x, msg: `[${String(p.slot).padStart(3, '0')}] ${x.msg}` })));
  }
  return out;
}

export const temErro = (l: Problema[]) => l.some((x) => x.nivel === 'erro');
