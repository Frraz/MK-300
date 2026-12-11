// Tradução entre o formato .dzh (bytes da pedaleira) e a ficha do app (Preset).
// Regra de ouro: só escrevemos o que está CONFIRMADO. O que é provável sai com aviso "confira na tela";
// o que é desconhecido BLOQUEIA a geração com uma mensagem dizendo o que falta.
// O mapa completo, com a prova de cada item, está em docs/19-formato-dzh.md.
import type { BaseDB, Modulo, ModeloDB, Preset, Valor } from './tipos.ts';
import { MODULOS_DZH, OFS, TAM, lerPreset, gravarPreset, lerVarios, type PresetDzh } from './dzh.ts';
import { FIGURAS } from './formato.ts';

export type Certeza = 'ok' | 'confira' | 'falta';
export interface Aviso { nivel: Certeza; onde: string; texto: string }

const idDe = (m: Modulo) => MODULOS_DZH.indexOf(m as (typeof MODULOS_DZH)[number]);
const MODS = MODULOS_DZH as readonly Modulo[];

// ---------------------------------------------------------------- modelos
// Índice do modelo na pedaleira = posição na lista da base V076, EXCETO no DS:
// na base os 12 MW vêm primeiro (como na tela); na memória vêm as 40 capturas (0–39) e depois os MW.
const DS_MW = 12;
const DS_CAPTURAS = 40;

/** Modelos cuja disposição dos knobs foi conferida com exportações reais. */
const CONFIRMADOS: Partial<Record<Modulo, string[] | 'todos'>> = {
  AMP: 'todos', CAB: 'todos', VOL: 'todos',
  GATE: ['AI Gate'],
  FX: ['Compress', 'Pitch shifter'],
  EQ: ['Guitar EQ 6'],
  MOD: ['Chorus'],
  REV: ['Room', 'Hall', 'Spring', 'Hall stereo', 'Plate', 'Shimmer'], // Plate e Shimmer: Testes A/B (08/12/2026)
  DLY: ['Analog Stereo', 'Duck Stereo', 'Dtype Stereo'], // Duck/Dtype Stereo: Testes A/C e amostra 18
};
/** Modelos cuja disposição ainda não foi vista (alguns knobs extras podem estar em outra ordem). */
const DESCONHECIDOS: Partial<Record<Modulo, string[]>> = {
  DLY: ['Duck', 'Dtype', 'Tremolo', 'Tremolo Stereo', 'Filter', 'Filter Stereo',
    'Dual', 'Dual Stereo', 'Lofi', 'Lofi Stereo', 'Pattern', 'Pattern Stereo', 'Ice', 'Ice Stereo', 'Reverse', 'Reverse Stereo'],
  REV: ['Shimmer stereo', 'Bloom', 'Bloom stereo', 'Cloud', 'Cloud stereo', 'Swell', 'Swell stereo'],
  EQ: ['Bass EQ 7', 'Normal EQ 10'],
};
/** Knobs extras cuja ORDEM entre si ainda não foi conferida na tela: se a ficha definir, sai "confira".
 *  (Se a ficha não definir, o valor vem do preset real usado como molde, então está certo.) */
const EXTRAS_INCERTOS: Partial<Record<Modulo, Record<string, string[]>>> = {
  DLY: { 'Duck Stereo': ['Release', 'Speed', 'Depth'], 'Dtype Stereo': ['Grit', 'Speed', 'Depth'] },
  REV: { Shimmer: ['Tone', 'Pitch'] },
};

export function certezaModelo(mod: Modulo, tela: string): Certeza {
  // Drives MW: o índice está confirmado (MW-808 = 40, MW-GOLD = 41); a ordem dos knobs (Gain, Tone, Level…) é provável.
  if (mod === 'DS' && /^MW-/.test(tela)) return 'confira';
  if (DESCONHECIDOS[mod]?.includes(tela)) return 'falta';
  const c = CONFIRMADOS[mod];
  if (c === 'todos' || c?.includes(tela)) return 'ok';
  if (mod === 'DS') return 'ok'; // capturas numeradas: todas na mesma disposição (Gain…Bright)
  return 'confira';
}

export function indiceDoModelo(db: BaseDB, mod: Modulo, tela: string): number | null {
  const lista = db.modulos[mod]?.modelos ?? [];
  const i = lista.findIndex((m) => m.tela === tela);
  if (i < 0) return null;
  if (mod === 'DS') return i >= DS_MW ? i - DS_MW : DS_CAPTURAS + i; // MW = 40 + posição na tela (Testes A/B)
  return i;
}

export function modeloDoIndice(db: BaseDB, mod: Modulo, idx: number): ModeloDB | null {
  const lista = db.modulos[mod]?.modelos ?? [];
  if (mod === 'DS') return (idx < DS_CAPTURAS ? lista[idx + DS_MW] : lista[idx - DS_CAPTURAS]) ?? null;
  return lista[idx] ?? null;
}

// ---------------------------------------------------------------- LED
// 0x14–0x16 = cor do LED em RGB com os bytes na ordem Azul, Verde, Vermelho.
// Confirmado: o padrão (30,144,255) aparece azul na pedaleira (preset 040 importado), e as cores de
// todas as exportações batem com as fichas (azuis 9–12, verdes 13–16, vermelhos 17–18).
// As cores ✔ usam exatamente o valor visto nas exportações; as outras são aproximadas.
export const LED_RGB: Record<string, { rgb: [number, number, number]; certeza: Certeza }> = {
  azul: { rgb: [30, 144, 255], certeza: 'ok' },
  verde: { rgb: [30, 255, 32], certeza: 'ok' },
  vermelho: { rgb: [255, 30, 38], certeza: 'ok' },
  roxo: { rgb: [158, 30, 255], certeza: 'ok' }, // Teste A (08/12/2026)
  laranja: { rgb: [255, 120, 0], certeza: 'confira' },
  ciano: { rgb: [0, 220, 255], certeza: 'confira' },
};
const LED_OFS = OFS.cabecalho; // B, G, R

/** Nome da cor mais próxima (pelo matiz) */
export function nomeDaCor([r, g, b]: number[]): string {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max - min < 40) return max < 60 ? 'apagado' : 'branco';
  let h = 0;
  if (max === r) h = ((g - b) / (max - min)) * 60;
  else if (max === g) h = (2 + (b - r) / (max - min)) * 60;
  else h = (4 + (r - g) / (max - min)) * 60;
  if (h < 0) h += 360;
  if (h < 20 || h >= 330) return 'vermelho';
  if (h < 50) return 'laranja';
  if (h < 75) return 'amarelo';
  if (h < 165) return 'verde';
  if (h < 195) return 'ciano';
  if (h < 250) return 'azul';
  return 'roxo';
}

// ---------------------------------------------------------------- Pan (0x1c, int16: −100 = L100, 0 = C, +100 = R100)
// Confirmado com os Testes A (L = −100), B (R = +100) e C (C = 0).
export function codificarPan(pan: string | undefined): { raw: number; certeza: Certeza } | null {
  const m = String(pan ?? 'C').trim().match(/^(C|([LR])(\d{1,3}))$/);
  if (!m) return null;
  if (m[1] === 'C') return { raw: 0, certeza: 'ok' };
  const n = Math.min(100, +m[3]);
  return { raw: m[2] === 'L' ? -n : n, certeza: n === 100 ? 'ok' : 'confira' };
}
export function decodificarPan(raw: number): string {
  return raw === 0 ? 'C' : raw < 0 ? `L${-raw}` : `R${raw}`;
}

// ---------------------------------------------------------------- notas do Time (Sync On)
/** Índice gravado no Time com Sync On = posição da figura na lista da tela (FIGURAS).
 *  Provado no arquivo: 1/4 = 0 (vários) e 1/8 = 3 (Teste B). As outras seguem a ordem da tela. */
const NOTAS: Record<string, number> = Object.fromEntries(FIGURAS.map((f, i) => [f, i]));
const NOTA_DE = Object.fromEntries(Object.entries(NOTAS).map(([k, v]) => [v, k]));
const NOTAS_PROVADAS = ['1/4', '1/8'];

/** Ordem dos parâmetros NO ARQUIVO. É a ordem da tela, mas o Sync vem sempre depois dos knobs visíveis
 *  (Dtype/Duck Stereo: Time, Fb, Mix, 3 extras, Sync; provado nos Testes A/C e na amostra 18). */
export function disposicao(modelo: ModeloDB): string[] {
  const i = modelo.params.indexOf('Sync');
  if (i < 0) return modelo.params;
  return [...modelo.params.filter((p) => p !== 'Sync'), 'Sync'];
}

// ---------------------------------------------------------------- valores
interface Cod { raw: number; certeza: Certeza; motivo?: string }

export function codificar(mod: Modulo, modelo: string, param: string, v: Valor, sync: boolean): Cod {
  const n = typeof v === 'number' ? v : Number(v);
  if (param === 'Sync') return { raw: v === 'On' ? 1 : 0, certeza: 'ok' };
  if (param === 'Detect') return v === 'Input' ? { raw: 0, certeza: 'ok' } : { raw: 1, certeza: 'confira', motivo: 'PreGate = 1 é provável' };
  if (param === 'Time') {
    if (sync && typeof v === 'string' && v in NOTAS)
      return NOTAS_PROVADAS.includes(v) ? { raw: NOTAS[v], certeza: 'ok' } : { raw: NOTAS[v], certeza: 'confira', motivo: `${v}: posição ${NOTAS[v]} pela ordem da tela, confira` };
    if (sync) return { raw: 0, certeza: 'falta', motivo: `a figura ${v} não existe na V076 (use ${FIGURAS.join(', ')})` };
    // Sync Off: tempo em ms (a tela mostra 0,000–2,000 s; a amostra 18 grava 500 para 0,500 s)
    if (Number.isFinite(n) && n >= 0 && n <= 2000) return { raw: Math.round(n), certeza: 'confira', motivo: 'Time em ms (Sync Off): confira na tela' };
    return { raw: 0, certeza: 'falta', motivo: `com Sync Off, o Time é em ms (0 a 2000); "${v}" não serve` };
  }
  if (mod === 'EQ') return modelo === 'Guitar EQ 6' ? { raw: Math.round(n * 2), certeza: 'ok' } : { raw: 0, certeza: 'falta', motivo: 'escala deste EQ não confirmada' };
  if (mod === 'CAB' && param === 'High Cut') {
    const k = parseFloat(String(v));
    return Number.isFinite(k) ? { raw: Math.round(k * 10), certeza: 'ok' } : { raw: 0, certeza: 'falta', motivo: 'High Cut inválido' };
  }
  if (mod === 'MOD' && param === 'Speed') return { raw: Math.round(n * 10), certeza: modelo === 'Chorus' ? 'ok' : 'confira' };
  if (!Number.isFinite(n)) return { raw: 0, certeza: 'falta', motivo: `valor "${v}" não é número` };
  return { raw: Math.round(n), certeza: 'ok' };
}

export function decodificar(mod: Modulo, modelo: string, param: string, raw: number, sync: boolean): Valor {
  if (param === 'Sync') return raw ? 'On' : 'Off';
  if (param === 'Detect') return raw === 0 ? 'Input' : raw === 1 ? 'PreGate' : `?${raw}`;
  if (param === 'Time') return sync ? (NOTA_DE[raw] ?? `nota ${raw}?`) : raw;
  if (mod === 'EQ' && modelo === 'Guitar EQ 6') return raw / 2;
  if (mod === 'CAB' && param === 'High Cut') return (raw / 10).toFixed(1) + 'K';
  if (mod === 'MOD' && param === 'Speed') return raw / 10;
  return raw;
}

/** Posição do BPM escondido nos blocos com Sync (MOD e DLY): logo depois dos parâmetros. */
function slotBpm(modelo: ModeloDB): number | null {
  return modelo.params.includes('Sync') ? modelo.params.length : null; // depois do Sync, que é o último (disposicao)
}

// ---------------------------------------------------------------- controles (pedais e knobs)
// Registros em OFS.controles: 0 = Pedal 1 A, 4/5/6 = KNOB1/2/3 (confirmados na pedaleira).
// 2 = Pedal 1 B (amostra 9: WAH Cry-Wah Value 0–100, como na ficha; ainda não visto na tela → confira).
// 1 e 3 = provavelmente o Pedal 2 (nenhuma ficha usa).
const REG_CONTROLE: Record<string, number> = { 'Pedal 1 A': 0, 'Pedal 1 B': 2, KNOB1: 4, KNOB2: 5, KNOB3: 6 };
const REG_CONFIRA = new Set(['Pedal 1 B']);
const NENHUM = 11; // "módulo 11" = sem atribuição

interface ControleLido { mod: Modulo; modelo?: string; param: string; min: number; max: number }

/** Lê textos como "AMP · Gain", "VOL · 0 → 100", "VOL (pise na ponta…)", "WAH · Cry-Wah · Value 0 → 100 (…)". */
export function lerTextoControle(t: string): ControleLido | null {
  const partes = t.replace(/\(.*?\)/g, '').split('·').map((s) => s.trim()).filter(Boolean);
  if (!partes.length || !MODS.includes(partes[0] as Modulo)) return null;
  const mod = partes[0] as Modulo;
  if (partes.length === 1) return mod === 'VOL' ? { mod, param: 'VOL', min: 0, max: 100 } : null;
  let ultimo = partes[partes.length - 1];
  let min = 0, max = 100;
  const faixa = ultimo.match(/(-?\d+(?:\.\d+)?)\s*→\s*(-?\d+(?:\.\d+)?)/);
  if (faixa) { min = +faixa[1]; max = +faixa[2]; ultimo = ultimo.replace(faixa[0], '').trim(); }
  const param = ultimo || (mod === 'VOL' ? 'VOL' : '');
  if (!param || /liga|desliga|livre/i.test(param)) return null;
  return { mod, modelo: partes.length >= 3 ? partes[1] : undefined, param, min, max };
}

/** Texto do que está gravado num registro de controle, ex.: "AMP · Middle 0 → 100". */
function descreverControle(db: BaseDB, bytes: Uint8Array, reg: number): string {
  const o = OFS.controles + reg * OFS.controleTam;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const m = bytes[o];
  if (m === NENHUM || m >= MODS.length) return '(nenhum)';
  const mod = MODS[m];
  const modelo = modeloDoIndice(db, mod, bytes[o + 1]);
  const k = dv.getUint16(o + 2, true);
  const param = modelo ? disposicao(modelo)[k] : undefined;
  return `${mod} · ${param ?? 'parâmetro ' + k} ${dv.getUint16(o + 4, true)} → ${dv.getUint16(o + 6, true)}`;
}

// ---------------------------------------------------------------- footswitches (0x14a)
// 4 registros × 6 bytes: FS1, FS2, CtrlA, CtrlB.
//   byte 0 = função do clique, byte 1 = função do segurar,
//   bytes 2–3 = máscara dos blocos que o clique liga/desliga (u16, bit = id do bloco: MOD = 0x80, DLY = 0x100),
//   bytes 4–5 = ❓ (provavelmente a máscara do segurar).
// Provado com o preset 12 (CtrlA = MOD, CtrlB = DLY, como o usuário viu na tela) e os padrões da pedaleira.
// A máscara só vale quando a função é 0; nas outras funções sobra lixo de configurações antigas.
export const REG_BOTAO: Record<string, number> = { FS1: 0, FS2: 1, CtrlA: 2, CtrlB: 3 };
export const FUNCOES_BOTAO: Record<number, string> = {
  0: 'liga/desliga blocos', 7: 'Save', 8: 'Preset+1', 9: 'Preset-1', 10: 'Preset+4', 11: 'Preset-4',
  12: 'Preset Vol+5', 13: 'Preset Vol-5', 18: 'Pedal 1 A/B',
};
const FUNCAO_BLOCOS = 0;

/** "MOD (Chorus) liga/desliga", "DS + DLY liga/desliga" → ['MOD'] / ['DS', 'DLY']; "livre" → []; não entendeu → null */
export function lerTextoBotao(t: string): Modulo[] | null {
  if (/^\s*livre/i.test(t)) return [];
  const limpo = t.replace(/\(.*?\)/g, ' ');
  const m = limpo.match(/^(.*?)\bliga\s*\/\s*desliga/i);
  if (!m) return null;
  const mods = m[1].split(/\+|,|\be\b/).map((s) => s.trim().split(/\s+/)[0]).filter(Boolean);
  if (!mods.length || !mods.every((x) => MODS.includes(x as Modulo))) return null;
  return mods as Modulo[];
}

function descreverBotao(bytes: Uint8Array, reg: number): string {
  const o = OFS.botoes + reg * OFS.botaoTam;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const clique = bytes[o], segurar = bytes[o + 1], mask = dv.getUint16(o + 2, true);
  const nome = (f: number) => FUNCOES_BOTAO[f] ?? `função ${f}?`;
  const c = clique === FUNCAO_BLOCOS
    ? (MODS.filter((_, i) => mask & (1 << i)).join(' + ') || 'nada') + ' liga/desliga'
    : nome(clique);
  return `${c} · segurar: ${segurar === FUNCAO_BLOCOS ? 'blocos' : nome(segurar)}`;
}

// ---------------------------------------------------------------- controles efetivos
/** O que a pedaleira faz quando o preset não define o controle (lido dos presets 1–18 e da tela, 08/12/2026). */
export const PADRAO_PEDALEIRA: Record<string, string> = {
  'Pedal 1 A': 'VOL · 0 → 100',
  'Pedal 1 B': '(nenhum)',
  KNOB1: 'AMP · Level',
  KNOB2: 'AMP · Gain',
  KNOB3: 'AMP · Middle',
  CtrlA: 'Preset Vol-5 (segurar: Pedal 1 A/B)',
  CtrlB: 'Preset Vol+5 (segurar: Save)',
};
export type OrigemControle = 'ficha' | 'padrao' | 'pedaleira';
export interface ControleEfetivo { texto: string; origem: OrigemControle; nota?: string }

/** Blocos de que um texto de controle depende (vazio = não depende de bloco). */
function blocosDoControle(nome: string, texto: string): { mods: Modulo[]; temModelo: boolean } {
  if (nome in REG_BOTAO || /^Ctrl/.test(nome)) return { mods: lerTextoBotao(texto) ?? [], temModelo: false };
  const c = lerTextoControle(texto);
  return c ? { mods: [c.mod], temModelo: !!c.modelo } : { mods: [], temModelo: false };
}

/** Controles como vão ficar na pedaleira. Um controle que vem do PADRÃO DAS FICHAS e aponta para um bloco que o preset
 *  não tem vira o padrão da pedaleira (ex.: KNOB3 "DLY · Mix" num preset sem DLY → AMP · Middle). Decisão do usuário, 08/12/2026.
 *  O que a própria ficha define fica como está (e o gerador avisa se o bloco faltar). */
export function controlesEfetivos(preset: Preset, padrao: Record<string, string>): Record<string, ControleEfetivo> {
  const out: Record<string, ControleEfetivo> = {};
  const nomes = new Set([...Object.keys(padrao), ...Object.keys(preset.controles ?? {})]);
  for (const nome of nomes) {
    const daFicha = preset.controles?.[nome];
    if (daFicha !== undefined && daFicha !== '') { out[nome] = { texto: daFicha, origem: 'ficha' }; continue; }
    const texto = padrao[nome];
    if (!texto) continue;
    const { mods, temModelo } = blocosDoControle(nome, texto);
    const faltam = temModelo ? [] : mods.filter((m) => !preset.modulos[m]?.modelo);
    if (mods.length && faltam.length === mods.length && PADRAO_PEDALEIRA[nome]) {
      out[nome] = { texto: PADRAO_PEDALEIRA[nome], origem: 'pedaleira', nota: `padrão da pedaleira: este preset não tem ${faltam.join(' + ')}` };
    } else out[nome] = { texto, origem: 'padrao' };
  }
  return out;
}

/** Só os textos (para mostrar), com a nota entre parênteses. */
export function controlesParaMostrar(preset: Preset, padrao: Record<string, string>): Record<string, string> {
  return Object.fromEntries(Object.entries(controlesEfetivos(preset, padrao)).map(([k, c]) => [k, c.nota ? `${c.texto} (${c.nota})` : c.texto]));
}

// ---------------------------------------------------------------- moldes
/** Módulos que nunca têm valor escondido além dos knobs da tela (visto em 320 presets de fábrica + os do usuário). */
const SEM_ESCONDIDOS: Modulo[] = ['AMP', 'DS', 'CAB', 'EQ', 'GATE', 'VOL'];

/** Bloco real com o mesmo modelo, para copiar os valores escondidos e os padrões.
 *  Prioridade: a ordem da lista (as exportações do usuário vêm antes dos presets de fábrica). */
export function acharMolde(moldes: PresetDzh[], mod: Modulo, idx: number): number[] | null {
  const id = idDe(mod);
  for (const m of moldes) if (m.modelo[id] === idx) return m.params[id].slice();
  return null;
}

/** Sem molde do mesmo modelo: usa um "irmão" do mesmo módulo com exatamente os mesmos parâmetros (ex.: Plate ← Hall). */
function acharMoldeIrmao(db: BaseDB, moldes: PresetDzh[], mod: Modulo, modelo: ModeloDB): { bloco: number[]; de: string } | null {
  const id = idDe(mod);
  const mesmos = (m: ModeloDB) => m.params.length === modelo.params.length && m.params.every((x, i) => x === modelo.params[i]);
  for (const pr of moldes) {
    const irmao = modeloDoIndice(db, mod, pr.modelo[id]);
    if (irmao && irmao.tela !== modelo.tela && mesmos(irmao)) return { bloco: pr.params[id].slice(), de: irmao.tela };
  }
  return null;
}

// ---------------------------------------------------------------- ficha → .dzh
export interface Gerado { bytes: Uint8Array; avisos: Aviso[]; bloqueado: boolean }

export function presetParaDzh(db: BaseDB, preset: Preset, base: Uint8Array, moldes: PresetDzh[], controlesPadrao: Record<string, string> = {}): Gerado {
  const avisos: Aviso[] = [];
  const add = (nivel: Certeza, onde: string, texto: string) => avisos.push({ nivel, onde, texto });
  const p = lerPreset(base);

  // nome
  const nome = preset.nome.trim();
  if (!/^[\x20-\x7e]{1,20}$/.test(nome)) add('falta', 'Nome', 'use até 20 letras sem acento');
  else p.nome = nome;

  // cabeçalho: volume e BPM confirmados
  p.cabecalho[OFS.vol - OFS.cabecalho] = Math.max(0, Math.min(100, Math.round(preset.vol)));
  p.cabecalho[OFS.vol - OFS.cabecalho + 1] = 0;
  const bpm = Math.round(preset.bpm || 120);
  p.cabecalho[OFS.bpm - OFS.cabecalho] = bpm & 0xff;
  p.cabecalho[OFS.bpm - OFS.cabecalho + 1] = (bpm >> 8) & 0xff;
  // LED (B, G, R)
  const led = LED_RGB[preset.led];
  if (led) {
    const [r, g, b] = led.rgb;
    p.cabecalho[LED_OFS - OFS.cabecalho] = b;
    p.cabecalho[LED_OFS - OFS.cabecalho + 1] = g;
    p.cabecalho[LED_OFS - OFS.cabecalho + 2] = r;
    if (led.certeza !== 'ok') add('confira', 'LED', `${preset.led}: tom aproximado (ainda não visto numa exportação); se não gostar, ajuste na pedaleira`);
  } else add('confira', 'LED', `cor "${preset.led}" desconhecida: fica a do arquivo-base (azul)`);
  // Pan (0x1c, int16)
  const pan = codificarPan(preset.pan);
  if (!pan) add('falta', 'Pan', `Pan "${preset.pan}": use C, L50, R30…`);
  else {
    const o = OFS.pan - OFS.cabecalho;
    p.cabecalho[o] = pan.raw & 0xff;
    p.cabecalho[o + 1] = (pan.raw >> 8) & 0xff;
    if (pan.certeza !== 'ok') add('confira', 'Pan', `${preset.pan}: só L100, C e R100 foram vistos num arquivo; confira na tela`);
  }

  // blocos que algum footswitch liga/desliga
  const ligadosPorBotao = new Set<Modulo>();
  for (const [nome, c] of Object.entries(controlesEfetivos(preset, controlesPadrao))) {
    if (nome in REG_BOTAO) for (const m of lerTextoBotao(c.texto) ?? []) ligadosPorBotao.add(m);
  }

  // blocos
  for (const mod of MODS) {
    const id = idDe(mod);
    const b = preset.modulos[mod];
    if (!b) continue;
    p.ligado[id] = !!b.on;
    if (!b.modelo) {
      if (b.on) add('falta', mod, 'ligado sem modelo');
      continue; // desligado e sem modelo: o bloco fica como no arquivo-base
    }
    const modelo = db.modulos[mod].modelos.find((m) => m.tela === b.modelo);
    const idx = indiceDoModelo(db, mod, b.modelo);
    if (!modelo || idx === null) { add('falta', mod, `modelo "${b.modelo}" não existe na base`); continue; }
    const cm = certezaModelo(mod, b.modelo);
    // Bloco desligado com modelo incerto: não vale a pena bloquear, só grava ligado = 0 e mantém a base.
    // Exceção: se um footswitch liga o bloco, o modelo tem de ir para o arquivo; senão o botão liga o modelo da base
    // (o 041 ligava um "Boost" no lugar do "E Boost", 11/12/2026).
    if (!b.on && cm !== 'ok' && !ligadosPorBotao.has(mod)) { p.ligado[id] = false; continue; }
    if (cm === 'falta') add('falta', mod, `${b.modelo}: disposição dos knobs ainda não decifrada${mod === 'DS' ? ' (drives MW)' : ''}`);
    else if (cm === 'confira') add('confira', mod, mod === 'DS' && /^MW-/.test(b.modelo)
      ? `${b.modelo}: modelo certo; confira na tela se os knobs ficaram ${modelo.params.map((x) => `${x} ${b.p?.[x] ?? '(padrão)'}`).join(', ')}`
      : `${b.modelo}: disposição provável (igual à da base), confira na tela`);
    p.modelo[id] = idx;
    let molde = acharMolde(moldes, mod, idx);
    if (!molde && !SEM_ESCONDIDOS.includes(mod)) {
      const irmao = acharMoldeIrmao(db, moldes, mod, modelo);
      if (irmao) { molde = irmao.bloco; add('confira', mod, `${b.modelo}: valores escondidos copiados do ${irmao.de} (mesmos knobs)`); }
      else add('confira', mod, `${b.modelo}: nenhum preset real com este modelo; valores escondidos ficam 0`);
    }
    const bloco = molde ?? new Array(OFS.porBloco).fill(0);
    const sync = b.p?.Sync === 'On';
    const extrasIncertos = EXTRAS_INCERTOS[mod]?.[b.modelo] ?? [];
    disposicao(modelo).forEach((param, k) => {
      const v = b.p?.[param];
      if (v === undefined) {
        if (!molde) add(SEM_ESCONDIDOS.includes(mod) ? 'falta' : 'confira', `${mod} ${param}`, 'sem valor na ficha e sem preset real para copiar o padrão');
        return; // padrão: mantém o valor do molde
      }
      const c = codificar(mod, b.modelo!, param, v, sync);
      if (c.certeza === 'falta') add('falta', `${mod} ${param}`, c.motivo ?? 'não decifrado');
      else if (c.certeza === 'confira') add('confira', `${mod} ${param}`, c.motivo ?? 'confira na tela');
      else if (extrasIncertos.includes(param)) add('confira', `${mod} ${param}`, `${b.modelo}: a ordem dos knobs extras ainda não foi vista na tela, confira`);
      bloco[k] = c.raw;
    });
    const sb = slotBpm(modelo);
    if (sb !== null && sb < OFS.porBloco) bloco[sb] = bpm;
    p.params[id] = bloco;
  }

  const bytes = gravarPreset(p);

  // controles: pedais, knobs e footswitches
  const efetivos = controlesEfetivos(preset, controlesPadrao);
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (const [nome, { texto, origem }] of Object.entries(efetivos)) {
    if (origem === 'pedaleira') continue; // fica o registro do arquivo-base (= padrão da pedaleira)
    // footswitches CtrlA / CtrlB: só o clique "liga/desliga blocos"; o segurar fica o da pedaleira
    const rb = REG_BOTAO[nome];
    if (rb !== undefined) {
      const mods = lerTextoBotao(texto);
      const o = OFS.botoes + rb * OFS.botaoTam;
      if (mods === null) { add('confira', nome, `não entendi "${texto}": fica ${descreverBotao(bytes, rb)}`); continue; }
      if (!mods.length) continue; // "livre": fica o padrão da pedaleira
      // Só blocos que existem neste preset; se nenhum existe, o botão fica com o padrão da pedaleira (melhor que um botão morto).
      const usar = mods.filter((m) => preset.modulos[m]?.modelo);
      const semModelo = mods.filter((m) => !usar.includes(m));
      if (!usar.length) { add('confira', nome, `"${texto}": este preset não tem ${semModelo.join(' + ')}; fica ${descreverBotao(bytes, rb)}`); continue; }
      if (semModelo.length) add('confira', nome, `"${texto}": este preset não tem ${semModelo.join(' + ')}; o botão liga/desliga só ${usar.join(' + ')}`);
      bytes[o] = FUNCAO_BLOCOS;
      dv.setUint16(o + 2, usar.reduce((acc, m) => acc | (1 << idDe(m)), 0), true);
      continue;
    }
    const reg = REG_CONTROLE[nome];
    if (reg === undefined) {
      if (!/livre/i.test(texto)) add('confira', nome, `"${texto}": configure na pedaleira (este controle ainda não é gerado)`);
      continue;
    }
    const o = OFS.controles + reg * OFS.controleTam;
    const c = lerTextoControle(texto);
    if (!c) { if (!/livre/i.test(texto)) add('confira', nome, `não entendi "${texto}": fica ${descreverControle(db, bytes, reg)}`); continue; }
    const bloco = preset.modulos[c.mod];
    const telaModelo = bloco?.modelo ?? c.modelo;
    const modelo = telaModelo ? db.modulos[c.mod].modelos.find((m) => m.tela === telaModelo) : null;
    const k = modelo ? disposicao(modelo).indexOf(c.param) : -1;
    if (!modelo) { add('confira', nome, `"${texto}": este preset não tem ${c.mod}; fica ${descreverControle(db, bytes, reg)}`); continue; }
    if (k < 0) { add('confira', nome, `"${texto}": o ${modelo.tela} não tem ${c.param}; fica ${descreverControle(db, bytes, reg)}`); continue; }
    bytes[o] = idDe(c.mod);
    bytes[o + 1] = indiceDoModelo(db, c.mod, modelo.tela) ?? 0;
    dv.setUint16(o + 2, k, true);
    dv.setUint16(o + 4, c.min, true);
    dv.setUint16(o + 6, c.max, true);
    if (REG_CONFIRA.has(nome)) add('confira', nome, `${nome}: posição provável (vista só numa exportação), confira na tela`);
    else if (k !== modelo.params.indexOf(c.param)) add('confira', nome, `${c.param} vem depois do Sync no arquivo; confira na tela se o ${nome} controla ${c.param}`);
  }

  return { bytes, avisos, bloqueado: avisos.some((a) => a.nivel === 'falta') };
}

// ---------------------------------------------------------------- .dzh → ficha (para comparar)
export interface BlocoLido { on: boolean; modelo?: string; idx: number; p: Record<string, Valor> }
export interface PresetLido {
  nome: string; vol: number; bpm: number; pan: string;
  led: string; // nome da cor mais próxima
  ledRgb: number[];
  modulos: Record<Modulo, BlocoLido>;
  controles: Record<string, string>;
}

export function dzhParaPreset(db: BaseDB, bytes: Uint8Array): PresetLido {
  const p = lerPreset(bytes);
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const modulos = {} as Record<Modulo, BlocoLido>;
  for (const mod of MODS) {
    const id = idDe(mod);
    const modelo = modeloDoIndice(db, mod, p.modelo[id]);
    const bl: BlocoLido = { on: p.ligado[id], modelo: modelo?.tela, idx: p.modelo[id], p: {} };
    if (modelo) {
      const ordem = disposicao(modelo);
      const sync = ordem.includes('Sync') ? p.params[id][ordem.indexOf('Sync')] === 1 : false;
      ordem.forEach((param, k) => { bl.p[param] = decodificar(mod, modelo.tela, param, p.params[id][k], sync); });
    }
    modulos[mod] = bl;
  }
  const controles: Record<string, string> = {};
  for (const [nome, reg] of Object.entries(REG_CONTROLE)) controles[nome] = descreverControle(db, bytes, reg);
  for (const [nome, reg] of Object.entries(REG_BOTAO)) controles[nome] = descreverBotao(bytes, reg);
  return {
    nome: p.nome,
    vol: bytes[OFS.vol],
    bpm: dv.getInt16(OFS.bpm, true),
    pan: decodificarPan(dv.getInt16(OFS.pan, true)),
    led: nomeDaCor([bytes[LED_OFS + 2], bytes[LED_OFS + 1], bytes[LED_OFS]]),
    ledRgb: [bytes[LED_OFS + 2], bytes[LED_OFS + 1], bytes[LED_OFS]],
    modulos,
    controles,
  };
}

// ---------------------------------------------------------------- comparação com a ficha
export interface Diferenca {
  chave: string; // 'nome' | 'vol' | 'bpm' | 'MOD:on' | 'MOD:modelo' | 'MOD:p:Param'
  onde: string;
  pedaleira: string;
  ficha: string;
  /** o valor lido tem parte ainda não decifrada (não dá para trazer para a ficha) */
  incerto?: boolean;
}
const incerto = (v: unknown) => /\?/.test(String(v));

export function compararComFicha(lido: PresetLido, ficha: Preset): Diferenca[] {
  const out: Diferenca[] = [];
  const d = (chave: string, onde: string, a: unknown, b: unknown) => {
    if (String(a) !== String(b)) out.push({ chave, onde, pedaleira: a === undefined ? '–' : String(a), ficha: b === undefined ? 'padrão' : String(b), incerto: incerto(a) || a === undefined });
  };
  d('nome', 'Nome', lido.nome, ficha.nome);
  d('vol', 'Preset Vol', lido.vol, ficha.vol);
  d('bpm', 'BPM', lido.bpm, ficha.bpm);
  d('pan', 'Pan', lido.pan, ficha.pan ?? 'C');
  d('led', 'LED', lido.led, ficha.led);
  for (const mod of MODS) {
    const a = lido.modulos[mod], b = ficha.modulos[mod];
    if (!b) continue;
    d(`${mod}:on`, `${mod} ligado`, a.on ? 'sim' : 'não', b.on ? 'sim' : 'não');
    if (!b.on && !a.on) continue;
    if (a.modelo !== b.modelo) { d(`${mod}:modelo`, `${mod} modelo`, a.modelo ?? `? (#${a.idx})`, b.modelo ?? '–'); continue; }
    // só os knobs que a ficha define (os outros a ficha deixa "no padrão", qualquer valor serve)
    for (const [param, v] of Object.entries(b.p ?? {})) d(`${mod}:p:${param}`, `${mod} ${param}`, a.p[param], v);
  }
  return out;
}

/** Aplica na ficha as diferenças escolhidas, com os valores lidos da pedaleira. Retorna uma cópia. */
export function aplicarDiferencas(ficha: Preset, lido: PresetLido, chaves: string[]): Preset {
  const p: Preset = structuredClone(ficha);
  for (const chave of chaves) {
    if (chave === 'nome') p.nome = lido.nome;
    else if (chave === 'vol') p.vol = lido.vol;
    else if (chave === 'bpm') p.bpm = lido.bpm;
    else if (chave === 'pan') p.pan = lido.pan;
    else if (chave === 'led') { if (lido.led in LED_RGB) p.led = lido.led; }
    else {
      const [mod, tipo, param] = chave.split(':') as [Modulo, string, string?];
      const a = lido.modulos[mod];
      const b = (p.modulos[mod] ??= { on: false });
      if (tipo === 'on') {
        b.on = a.on;
        if (a.on && !b.modelo && a.modelo) { b.modelo = a.modelo; b.p = semIncertos(a.p); }
      } else if (tipo === 'modelo' && a.modelo) {
        b.modelo = a.modelo;
        b.p = semIncertos(a.p);
      } else if (tipo === 'p' && param && !incerto(a.p[param])) {
        b.p = { ...(b.p ?? {}), [param]: a.p[param] };
      }
    }
  }
  return p;
}
function semIncertos(p: Record<string, Valor>): Record<string, Valor> {
  return Object.fromEntries(Object.entries(p).filter(([, v]) => !incerto(v)));
}

// ---------------------------------------------------------------- lote (backup completo)
export const SLOTS = 160;
export interface Lote { bytes: Uint8Array; mudam: number[]; iguais: number }

/** Copia o backup e troca SÓ os slots pedidos. Confere que todo o resto ficou idêntico. */
export function montarLote(backup: Uint8Array, novos: { slot: number; bytes: Uint8Array }[]): Lote {
  const { presets, sobra } = lerVarios(backup);
  if (presets.length !== SLOTS || new TextDecoder().decode(sobra) !== 'PATCHEND')
    throw new Error(`Este arquivo não parece um backup completo da MK-300 (esperado ${SLOTS} presets + PATCHEND).`);
  const saida = backup.slice();
  const slots = new Set<number>();
  for (const n of novos) {
    if (!Number.isInteger(n.slot) || n.slot < 1 || n.slot > SLOTS) throw new Error(`Slot inválido: ${n.slot}`);
    if (n.bytes.length !== TAM) throw new Error(`O preset do slot ${n.slot} não tem ${TAM} bytes.`);
    if (slots.has(n.slot)) throw new Error(`Slot ${n.slot} repetido.`);
    slots.add(n.slot);
    saida.set(n.bytes, (n.slot - 1) * TAM);
  }
  // conferência: o que não foi pedido continua byte a byte igual
  let iguais = 0;
  for (let s = 1; s <= SLOTS; s++) {
    if (slots.has(s)) continue;
    const a = backup.subarray((s - 1) * TAM, s * TAM), b = saida.subarray((s - 1) * TAM, s * TAM);
    for (let i = 0; i < TAM; i++) if (a[i] !== b[i]) throw new Error(`Conferência falhou: o slot ${s} mudou sem ter sido pedido.`);
    iguais++;
  }
  for (let i = SLOTS * TAM; i < backup.length; i++) if (backup[i] !== saida[i]) throw new Error('Conferência falhou: o final do arquivo mudou.');
  return { bytes: saida, mudam: [...slots].sort((a, b) => a - b), iguais };
}
