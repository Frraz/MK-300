// Regras da medição: tipos salvos em medicao/, ganho do re-amp, régua de volume, famílias e sugestões.
// Porte de medicao/medir.py (cmd_analisar), mais a calibração automática da aba Medir.
import type { Preset } from './tipos.ts';
import { FAIXA_LISTA, NOMES_FAIXAS, mediana, type Faixa } from './analise-audio.ts';

/** Slot do preset de calibração (todos os blocos desligados). */
export const SLOT_CALIBRA = 160;

export interface Calibracao {
  data: string;
  sr: number;
  /** atraso PC → pedaleira → PC, em ms */
  latenciaMs: number;
  /** ganho (dB) do som do PC que entra no CALIBRA em Resample e volta, com o Rec Vol recVolReamp */
  T: number;
  recVolReamp: number;
  /** USB Rec Vol (CC61) → dB, relativo ao valor 50 */
  curvaRecVol: Record<string, number>;
  /** BT&USB VOL (CC60) → dB, relativo a 100 */
  curvaBtUsb?: Record<string, number>;
  /** resposta (dB por terço) do CALIBRA em Resample: deve ser quase plana */
  respostaCalibra?: Record<string, number>;
  /** deslocamento do Program Change confirmado na tela (0 = PC 0 é o preset 1) */
  pcDeslocamento: 0 | 1;
  /** dB por passo de Preset Vol (opcional, medido no preset 013) */
  passoPresetVol?: number;
}

export interface PerfilGuitarra {
  data: string;
  /** nome do arquivo em medicao/di/ */
  di: string;
  recVolDi: number;
  picoDi: number;
  nivelDi: number;
  /** ganho do caminho do CALIBRA (Nor − Dry, dB), medido tocando */
  B: number;
  /** quanto aplicar no DI para a pedaleira recebê-lo no nível da guitarra (dB) */
  ganhoReamp: number;
  /** quanto do ganho coube sem estourar (dB, ≤ ganhoReamp) */
  ganhoAplicado: number;
  centroideHz: number;
  afinacaoCents: number | null;
  faixas: Record<Faixa, number>;
}

export interface MedidaPreset {
  slot: number;
  nome: string;
  lufs: number;
  /** LUFS como se o Rec Vol estivesse em 50 */
  lufsNorm: number;
  pico: number;
  recVol: number;
  faixas: Record<Faixa, number>;
  tercos: Record<string, number>;
  aviso?: string;
}

export interface Sessao {
  data: string;
  di: string;
  ganhoAplicado: number;
  /** o re-amp chegou no nível da guitarra? (se não, os pesados ficam aproximados) */
  nivelCompleto: boolean;
  medidas: Record<string, MedidaPreset>;
}

/** Interpola uma curva valor → dB (chaves numéricas). */
export function curva(c: Record<string, number> | undefined, v: number): number {
  if (!c) return 0;
  const pts = Object.entries(c).map(([k, d]) => [+k, d] as const).sort((a, b) => a[0] - b[0]);
  if (!pts.length) return 0;
  if (v <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (v <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + (y1 - y0) * (v - x0) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
}

/** Menor valor da curva que dá pelo menos `alvo` dB (para escolher o Rec Vol). */
export function inversa(c: Record<string, number>, alvo: number, min = 0, max = 100): number {
  for (let v = min; v <= max; v++) if (curva(c, v) >= alvo) return v;
  return max;
}

/**
 * Ganho (dB) a aplicar no DI para a pedaleira recebê-lo no mesmo nível da guitarra.
 * DI = g·r(X); retorno do re-amp = p·u·B·r(Y) = p·T(Y) → p·u = g quando p = DI · B·r(Y) / (r(X)·T(Y)).
 */
export function ganhoReamp(cal: Pick<Calibracao, 'T' | 'recVolReamp' | 'curvaRecVol'>, B: number, recVolDi: number): number {
  return B + curva(cal.curvaRecVol, cal.recVolReamp) - curva(cal.curvaRecVol, recVolDi) - cal.T;
}

// ------------------------------------------------------------------ régua e famílias
export function papel(p: Pick<Preset, 'slot' | 'tags'>): 'solo' | 'base' {
  const tags = (p.tags ?? []).map((t) => t.toLowerCase());
  if ([4, 7, 8].includes(p.slot)) return 'solo';
  if ((tags.includes('solo') || tags.includes('lead')) && !tags.includes('base')) return 'solo';
  return 'base';
}

export function familia(p: Pick<Preset, 'slot' | 'tags' | 'categoria'>): string {
  const tags = (p.tags ?? []).map((t) => t.toLowerCase());
  if (p.categoria === 'acustico') return 'violão';
  if ([1, 5].includes(p.slot) || tags.includes('clean') || tags.includes('pad')) return 'clean';
  if (papel(p) === 'solo') return 'solo';
  if (tags.includes('crunch') || p.slot === 2) return 'crunch';
  return 'drive';
}

export const REGUA = [1, 5];
export const SOLO_DB = 2;
export const TOLERANCIA = 1;

export interface Linha {
  slot: number;
  nome: string;
  familia: string;
  papel: 'solo' | 'base';
  lufs: number;
  pico: number;
  alvo: number;
  dif: number;
  vol?: number;
  sugestaoVol?: number;
  sugestao: string;
  delta: Record<Faixa, number>;
  atencao: string[];
}

export interface Analise { alvo: number; linhas: Linha[]; medianas: Record<string, Record<Faixa, number>> }

export function analisar(medidas: MedidaPreset[], presets: Preset[], passoPresetVol?: number): Analise {
  const porSlot = new Map(presets.map((p) => [p.slot, p]));
  const pp = (m: MedidaPreset): Preset => porSlot.get(m.slot) ?? ({ slot: m.slot, nome: m.nome, categoria: '', tags: [] } as unknown as Preset);
  const validas = medidas.filter((m) => Number.isFinite(m.lufsNorm));
  const regua = validas.filter((m) => REGUA.includes(m.slot)).map((m) => m.lufsNorm);
  const alvo = regua.length ? mediana(regua) : mediana(validas.map((m) => m.lufsNorm));
  const grupos: Record<string, MedidaPreset[]> = {};
  for (const m of validas) (grupos[familia(pp(m))] ??= []).push(m);
  const medianas: Analise['medianas'] = {};
  for (const [k, l] of Object.entries(grupos)) {
    medianas[k] = {} as Record<Faixa, number>;
    for (const b of FAIXA_LISTA) medianas[k][b] = mediana(l.map((m) => m.faixas[b]));
  }
  const linhas = validas.sort((a, b) => a.slot - b.slot).map((m): Linha => {
    const p = pp(m), fam = familia(p), pap = papel(p), a = alvo + (pap === 'solo' ? SOLO_DB : 0), dif = m.lufsNorm - a;
    let sugestao = '', sugestaoVol: number | undefined;
    if (m.slot > 8 && Math.abs(dif) > TOLERANCIA) {
      if (passoPresetVol && p.vol !== undefined) {
        const novo = Math.round(p.vol - dif / passoPresetVol);
        if (novo > 85) sugestao = `Preset Vol passaria de 85 (${novo}): subir o AMP Level e deixar o Preset Vol perto de 70`;
        else if (novo < 20) sugestao = `Preset Vol cairia para ${novo}: baixar o AMP Level ou o Level do DS`;
        else { sugestaoVol = novo; sugestao = `Preset Vol ${p.vol} → ${novo}`; }
      } else sugestao = `${dif > 0 ? 'baixar' : 'subir'} ${Math.abs(dif).toFixed(1)} dB`;
    }
    const delta = {} as Record<Faixa, number>;
    for (const b of FAIXA_LISTA) delta[b] = m.faixas[b] - medianas[fam][b];
    const atencao: string[] = [];
    if (delta.aspereza > 2 || delta.fizz > 2) atencao.push('áspero/estridente');
    if (delta.caixa > 2 || delta.lama > 2) atencao.push('caixa/lama');
    if (delta.presenca < -2 && delta.aspereza < -2) atencao.push('abafado');
    return { slot: m.slot, nome: p.nome ?? m.nome, familia: fam, papel: pap, lufs: m.lufsNorm, pico: m.pico, alvo: a, dif, vol: p.vol, sugestaoVol, sugestao, delta, atencao };
  });
  return { alvo, linhas, medianas };
}

const f1 = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : '—');
const s1 = (x: number) => (Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(1) : '—');
const p3 = (n: number) => String(n).padStart(3, '0');

export function relatorio(s: Sessao, an: Analise, cal: Calibracao | null, perfil: PerfilGuitarra | null): string {
  const o = [
    `# Medição dos presets · ${s.data}`, '',
    `- Feito na aba **Medir** do app. Gravação seca: \`${s.di}\`, correção de nível aplicada ${s1(s.ganhoAplicado)} dB.`,
    s.nivelCompleto ? '- O re-amp chegou no nível da guitarra: os presets com ganho estão medidos como você toca.'
      : '- ⚠ O re-amp **não** chegou no nível da guitarra (faltou folga no som do PC). Volume dos cleans vale; dos pesados é aproximado.',
    `- Régua de volume: mediana dos cleans de fábrica ${REGUA.join(' e ')} = **${f1(an.alvo)} LUFS**. Solos: alvo + ${SOLO_DB} dB. Tolerância ±${TOLERANCIA} LU.`,
    cal?.passoPresetVol ? `- Preset Vol: ${cal.passoPresetVol.toFixed(3)} dB por passo (medido).` : '- Preset Vol: sem calibração (a sugestão sai em dB).',
    perfil ? `- Guitarra: brilho (centróide) ${Math.round(perfil.centroideHz)} Hz · afinação média ${perfil.afinacaoCents === null ? '—' : s1(perfil.afinacaoCents) + ' cents'}.` : '',
    '- Faixas: dB relativos à energia total do preset. "Δ família" = diferença para a mediana da família (clean, crunch, drive, solo, violão).',
    '', '## Volume', '',
    '| Slot | Nome | Família | LUFS | Pico | Alvo | Diferença | Preset Vol | Sugestão |', '|---|---|---|---|---|---|---|---|---|',
  ];
  for (const l of an.linhas) o.push(`| ${p3(l.slot)} | ${l.nome} | ${l.familia} | ${f1(l.lufs)} | ${f1(l.pico)} | ${f1(l.alvo)} | ${s1(l.dif)} | ${l.vol ?? ''} | ${l.sugestao} |`);
  o.push('', '## Equilíbrio tonal (Δ família, dB)', '',
    '| Slot | Nome | Família | ' + FAIXA_LISTA.map((b) => NOMES_FAIXAS[b]).join(' | ') + ' | Atenção |',
    '|---|---|---|' + '---|'.repeat(FAIXA_LISTA.length + 1));
  for (const l of an.linhas) o.push(`| ${p3(l.slot)} | ${l.nome} | ${l.familia} | ` + FAIXA_LISTA.map((b) => s1(l.delta[b])).join(' | ') + ` | ${l.atencao.join(', ')} |`);
  o.push('', '## Espectro absoluto por faixa (dB da energia total)', '', '| Slot | ' + FAIXA_LISTA.map((b) => NOMES_FAIXAS[b]).join(' | ') + ' |', '|---|' + '---|'.repeat(FAIXA_LISTA.length));
  for (const l of an.linhas) { const m = s.medidas[l.slot]; o.push(`| ${p3(l.slot)} | ` + FAIXA_LISTA.map((b) => f1(m.faixas[b])).join(' | ') + ' |'); }
  const avisos = Object.values(s.medidas).filter((m) => m.aviso);
  if (avisos.length) { o.push('', '## Avisos', ''); for (const m of avisos) o.push(`- ${p3(m.slot)} ${m.nome}: ${m.aviso}`); }
  return o.filter((x, i, a) => !(x === '' && a[i - 1] === '' )).join('\n') + '\n';
}

/** Valor do Program Change (e banco) para um slot de 1 a 160. */
export function pcDoSlot(slot: number, desloc: 0 | 1 = 0): { banco: number; pc: number } {
  if (slot <= 128) return { banco: 0, pc: slot - 1 + desloc };
  return { banco: 1, pc: slot - 129 + desloc };
}
