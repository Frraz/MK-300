// Regras da medição: tipos salvos em medicao/, ganho do re-amp, régua de volume, famílias e sugestões.
// Porte de medicao/medir.py (cmd_analisar), mais a calibração automática da aba Medir.
import type { Preset } from './tipos.ts';
import { FAIXA_LISTA, NOMES_FAIXAS, mediana, type Faixa } from './analise-audio.ts';

/** Slot do preset de calibração (todos os blocos desligados). */
export const SLOT_CALIBRA = 160;

/** O que o "teste dos comandos" (aba Medir, etapa 1) descobriu sobre o MIDI desta pedaleira.
 *  Fica em medicao/pedaleira-midi.json. null = ainda não testado. */
export interface CapacidadesMidi {
  data: string;
  /** deslocamento do Program Change (0 = PC 0 é o preset 1) */
  desloc: 0 | 1 | null;
  /** o banco (CC0) abre 129–160? 'nao' = o 160 é escolhido à mão */
  banco: 'sim' | 'nao' | null;
  pausaBanco: number;
  /** como os CCs 58–61 são convertidos (ver shared/midi-mapa.ts); 'duvida' = a tela mostrou outra coisa */
  escala: 'escala' | 'direto' | null;
  escalaDuvida?: number;
  /** o CC59 troca o USB Audio? 'nao' = o app pede para trocar à mão */
  usbAudio: 'sim' | 'nao' | null;
  /** o que voltou em cada modo, tocando um chiado no CALIBRA: é a referência do garantirModo */
  retorno?: Partial<Record<'nor' | 'no' | 'resample' | 'dry', { volta: boolean; forca: number; nivel: number; atrasoMs: number }>>;
  /** o CC61 muda o nível que volta? (diferença em dB entre Rec Vol 60 e 40) */
  recVol: 'sim' | 'nao' | null;
  recVolDb?: number;
}

export const capacidadesVazias = (): CapacidadesMidi => ({ data: '', desloc: null, banco: null, pausaBanco: 300, escala: null, usbAudio: null, recVol: null });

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
  /** escala dos CCs usada na calibração; sem ela, a calibração é de antes da correção (11/12/2026) e deve ser refeita */
  escalaCC?: 'escala' | 'direto';
  /** o Rec Vol foi trocado à mão (sem a curva medida) */
  recVolMao?: boolean;
  /** resposta (dB por terço) do CALIBRA em Resample: deve ser quase plana */
  respostaCalibra?: Record<string, number>;
  /** deslocamento do Program Change confirmado na tela (0 = PC 0 é o preset 1) */
  pcDeslocamento: 0 | 1;
  /** dB por passo de Preset Vol (antigo: um só número, medido no 013 com 40 e 60) */
  passoPresetVol?: number;
  /** Preset Vol → LUFS medido no 013 (régua dos controles). Só as diferenças importam. */
  curvaPresetVol?: Record<string, number>;
  /** AMP Level → LUFS medido no 009 (Twin limpo). ❓ Pode variar de um modelo de amp para outro. */
  curvaAmpLevel?: Record<string, number>;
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
  /** quanto o LUFS muda por dB de entrada (1 = clean/linear; pesado comprime, ~0,2–0,5). Medido em G e G − 6 dB. */
  inclinacao?: number;
  /** LUFS (Rec Vol 50) como se o re-amp tivesse chegado no nível da guitarra: lufsNorm + inclinação × falta */
  lufsCorrigido?: number;
}

/** Inclinação entre o trecho em G e em G − 6 dB, limitada a 0…1,2. */
export function inclinacaoDe(lG: number, lMenos6: number): number {
  if (!Number.isFinite(lG) || !Number.isFinite(lMenos6)) return 1;
  return +Math.max(0, Math.min(1.2, (lG - lMenos6) / 6)).toFixed(3);
}

/** O LUFS que cada preset teria se o re-amp chegasse no nível da guitarra (falta = ganho que não coube, dB). */
export function lufsComFolga(m: Pick<MedidaPreset, 'lufsNorm' | 'inclinacao'>, falta: number): number {
  return m.inclinacao === undefined || falta <= 0 ? m.lufsNorm : +(m.lufsNorm + m.inclinacao * falta).toFixed(2);
}

/** LUFS que a análise usa: o corrigido, se houver. */
export const lufsDaMedida = (m: Pick<MedidaPreset, 'lufsNorm' | 'lufsCorrigido'>) => m.lufsCorrigido ?? m.lufsNorm;

export interface Sessao {
  data: string;
  di: string;
  ganhoAplicado: number;
  /** o re-amp chegou no nível da guitarra? (se não, os pesados ficam aproximados) */
  nivelCompleto: boolean;
  /** quando o volume desta sessão foi aplicado: depois disso é preciso medir de novo antes de aplicar outra vez */
  aplicadoEm?: string;
  medidas: Record<string, MedidaPreset>;
}

/**
 * Interpola uma curva valor → dB (chaves numéricas). Abaixo do primeiro ponto segue a inclinação do primeiro
 * trecho (o Rec Vol da guitarra pode ficar abaixo do menor valor medido); acima do último fica no último.
 */
export function curva(c: Record<string, number> | undefined, v: number): number {
  if (!c) return 0;
  const pts = Object.entries(c).map(([k, d]) => [+k, d] as const).sort((a, b) => a[0] - b[0]);
  if (!pts.length) return 0;
  if (v <= pts[0][0]) {
    if (pts.length < 2) return pts[0][1];
    const [[x0, y0], [x1, y1]] = pts;
    return y0 - (y1 - y0) * (x0 - v) / (x1 - x0);
  }
  for (let i = 1; i < pts.length; i++) if (v <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + (y1 - y0) * (v - x0) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
}

/** O valor está fora dos pontos medidos na calibração (o dB dele é estimado)? */
export function foraDaCurva(c: Record<string, number> | undefined, v: number): boolean {
  const ks = Object.keys(c ?? {}).map(Number);
  return ks.length > 0 && (v < Math.min(...ks) || v > Math.max(...ks));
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

/** Régua antiga (até 11/12/2026): os cleans de fábrica 1 e 5. Alta demais: levou tudo a Preset Vol 85 e AMP Level 100. */
export const REGUA_FABRICA = [1, 5];
export const SOLO_DB = 2;
export const TOLERANCIA = 1;
/** Quanto um preset pode mudar numa rodada (dB). Depois mede de novo. */
export const MAX_POR_RODADA = 4;

/** Entra na régua: seus presets (9 em diante), sem os solos, a bancada de teste e o CALIBRA. */
export const entraNaRegua = (p: Pick<Preset, 'slot' | 'tags' | 'categoria'>) =>
  p.slot > 8 && p.slot !== SLOT_CALIBRA && p.categoria !== 'bancada' && p.categoria !== 'ferramenta' && papel(p) !== 'solo';

/**
 * Uma curva da régua dos controles serve? Tem que crescer com o valor (folga de 0,5 dB para o ruído da medida)
 * e variar pelo menos 3 dB. A de 11/12/2026 subia e descia (−27, −22, −26, −24, −22) e foi aceita: não pode mais.
 */
export function problemaNaCurva(c: Record<string, number> | undefined): string | null {
  if (!c) return 'não medida';
  const pts = Object.entries(c).map(([k, d]) => [+k, d] as const).sort((a, b) => a[0] - b[0]);
  if (pts.length < 3) return `só ${pts.length} ponto(s) medido(s)`;
  for (let i = 1; i < pts.length; i++) if (pts[i][1] < pts[i - 1][1] - 0.5) return `o volume caiu de ${pts[i - 1][0]} para ${pts[i][0]} (${pts[i - 1][1].toFixed(1)} → ${pts[i][1].toFixed(1)} dB): a medida não é confiável`;
  const faixa = pts[pts.length - 1][1] - pts[0][1];
  if (faixa < 3) return `varia só ${faixa.toFixed(1)} dB de ${pts[0][0]} a ${pts[pts.length - 1][0]}: parece que o valor não mudou na pedaleira`;
  return null;
}

export interface Linha {
  slot: number;
  nome: string;
  familia: string;
  papel: 'solo' | 'base';
  lufs: number;
  pico: number;
  alvo: number;
  dif: number;
  /** LUFS medido (sem a correção da folga) */
  lufsMedido: number;
  vol?: number;
  ampLevel?: number;
  sugestaoVol?: number;
  sugestaoAmpLevel?: number;
  /** dB que ainda faltam depois da sugestão (o Preset Vol e o AMP Level não alcançam) */
  falta?: number;
  sugestao: string;
  delta: Record<Faixa, number>;
  atencao: string[];
}

export interface Analise {
  alvo: number; linhas: Linha[]; medianas: Record<string, Record<Faixa, number>>; temRegua: boolean;
  /** por que a régua dos controles não vale (quando não vale) */
  problemaRegua?: string;
}

/** O que o app sabe sobre os controles de volume (régua dos controles, etapa 4). */
export type ReguaControles = Pick<Calibracao, 'passoPresetVol' | 'curvaPresetVol' | 'curvaAmpLevel'>;

const PV_MIN = 20, PV_MAX = 85;

/** AMP Level do preset (só se o AMP estiver ligado e tiver Level numérico). */
export function ampLevelDe(p: Pick<Preset, 'modulos'> | undefined): number | undefined {
  const a = p?.modulos?.AMP;
  return a?.on && typeof a.p?.Level === 'number' ? a.p.Level : undefined;
}

/** Valor inteiro de 0 a 100 cujo dB fica mais perto de `alvo`. */
function valorPara(f: (v: number) => number, alvo: number): number {
  let melhor = 0, erro = Infinity;
  for (let v = 0; v <= 100; v++) { const e = Math.abs(f(v) - alvo); if (e < erro - 1e-9) { erro = e; melhor = v; } }
  return melhor;
}

export interface SugestaoVolume { vol?: number; ampLevel?: number; falta?: number; texto: string }

/**
 * Como somar `ganho` dB ao preset: primeiro o Preset Vol (de 20 a 85); o que não couber vai para o AMP Level.
 * Sem régua, a sugestão sai só em dB.
 */
export function sugerirVolume(p: { vol?: number; ampLevel?: number }, ganho: number, r: ReguaControles = {}): SugestaoVolume {
  const emDb = `${ganho > 0 ? 'subir' : 'baixar'} ${Math.abs(ganho).toFixed(1)} dB`;
  const pv = r.curvaPresetVol && !problemaNaCurva(r.curvaPresetVol) ? (v: number) => curva(r.curvaPresetVol, v)
    : r.passoPresetVol ? (v: number) => v * r.passoPresetVol! : null;
  if (!pv || p.vol === undefined) return { texto: emDb };
  const alvoPv = pv(p.vol) + ganho, novo = valorPara(pv, alvoPv);
  if (novo >= PV_MIN && novo <= PV_MAX && Math.abs(pv(novo) - alvoPv) <= TOLERANCIA) return { vol: novo, texto: `Preset Vol ${p.vol} → ${novo}` };
  const vol = Math.max(PV_MIN, Math.min(PV_MAX, novo)), resto = alvoPv - pv(vol);
  const ca = r.curvaAmpLevel && !problemaNaCurva(r.curvaAmpLevel) ? r.curvaAmpLevel : null;
  if (!ca || p.ampLevel === undefined) {
    return { texto: `${emDb}: o Preset Vol ${resto > 0 ? 'passaria de ' + PV_MAX : 'cairia abaixo de ' + PV_MIN}${ca ? ' e o preset não tem AMP ligado' : '; falta a régua do AMP Level'}` };
  }
  const alvoAmp = curva(ca, p.ampLevel) + resto, amp = valorPara((v) => curva(ca, v), alvoAmp);
  const falta = +(alvoAmp - curva(ca, amp)).toFixed(1);
  const partes = [vol !== p.vol && `Preset Vol ${p.vol} → ${vol}`, amp !== p.ampLevel && `AMP Level ${p.ampLevel} → ${amp}`].filter(Boolean).join(' e ');
  if (Math.abs(falta) <= TOLERANCIA) return { vol, ampLevel: amp, texto: partes };
  return { vol, ampLevel: amp, falta, texto: `${partes || 'nada a mudar'}: ainda ${falta > 0 ? 'faltam' : 'sobram'} ${Math.abs(falta).toFixed(1)} dB (${falta > 0 ? 'subir' : 'baixar'} o Level da CAB ou do DS)` };
}

export function analisar(medidas: MedidaPreset[], presets: Preset[], regua?: number | ReguaControles): Analise {
  const r: ReguaControles = typeof regua === 'number' ? { passoPresetVol: regua } : regua ?? {};
  const probPv = r.passoPresetVol ? null : problemaNaCurva(r.curvaPresetVol);
  const temRegua = !probPv;
  const porSlot = new Map(presets.map((p) => [p.slot, p]));
  const pp = (m: MedidaPreset): Preset => porSlot.get(m.slot) ?? ({ slot: m.slot, nome: m.nome, categoria: '', tags: [] } as unknown as Preset);
  const validas = medidas.filter((m) => Number.isFinite(lufsDaMedida(m)));
  // régua = mediana dos seus presets (o volume geral fica onde você deixou de ouvido)
  const regua0 = validas.filter((m) => entraNaRegua(pp(m))).map(lufsDaMedida);
  const alvo = regua0.length ? mediana(regua0) : mediana(validas.map(lufsDaMedida));
  const grupos: Record<string, MedidaPreset[]> = {};
  for (const m of validas) (grupos[familia(pp(m))] ??= []).push(m);
  const medianas: Analise['medianas'] = {};
  for (const [k, l] of Object.entries(grupos)) {
    medianas[k] = {} as Record<Faixa, number>;
    for (const b of FAIXA_LISTA) medianas[k][b] = mediana(l.map((m) => m.faixas[b]));
  }
  const linhas = validas.sort((a, b) => a.slot - b.slot).map((m): Linha => {
    const lv = lufsDaMedida(m), p = pp(m), fam = familia(p), pap = papel(p), a = alvo + (pap === 'solo' ? SOLO_DB : 0), dif = lv - a;
    const ampLevel = ampLevelDe(p);
    let sugestao = '', sugestaoVol: number | undefined, sugestaoAmpLevel: number | undefined, falta: number | undefined;
    if (m.slot > 8 && Math.abs(dif) > TOLERANCIA) {
      const ganho = Math.max(-MAX_POR_RODADA, Math.min(MAX_POR_RODADA, -dif));
      const sg = sugerirVolume({ vol: p.vol, ampLevel }, ganho, r);
      sugestao = sg.texto + (ganho !== -dif ? ` (limitado a ${ganho > 0 ? '+' : ''}${ganho} dB nesta rodada; depois meça de novo)` : '');
      falta = sg.falta;
      if (sg.vol !== undefined && sg.vol !== p.vol) sugestaoVol = sg.vol;
      if (sg.ampLevel !== undefined && sg.ampLevel !== ampLevel) sugestaoAmpLevel = sg.ampLevel;
    }
    const delta = {} as Record<Faixa, number>;
    for (const b of FAIXA_LISTA) delta[b] = m.faixas[b] - medianas[fam][b];
    const atencao: string[] = [];
    if (delta.aspereza > 2 || delta.fizz > 2) atencao.push('áspero/estridente');
    if (delta.caixa > 2 || delta.lama > 2) atencao.push('caixa/lama');
    if (delta.presenca < -2 && delta.aspereza < -2) atencao.push('abafado');
    return { slot: m.slot, nome: p.nome ?? m.nome, familia: fam, papel: pap, lufs: lv, lufsMedido: m.lufsNorm, pico: m.pico, alvo: a, dif, vol: p.vol, ampLevel, sugestaoVol, sugestaoAmpLevel, falta, sugestao, delta, atencao };
  });
  return { alvo, linhas, medianas, temRegua, problemaRegua: probPv ?? undefined };
}

const f1 = (x: number) => (Number.isFinite(x) ? x.toFixed(1) : '—');
const s1 = (x: number) => (Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(1) : '—');
const p3 = (n: number) => String(n).padStart(3, '0');

export function relatorio(s: Sessao, an: Analise, cal: Calibracao | null, perfil: PerfilGuitarra | null): string {
  const o = [
    `# Medição dos presets · ${s.data}`, '',
    `- Feito na aba **Medir** do app. Gravação seca: \`${s.di}\`, correção de nível aplicada ${s1(s.ganhoAplicado)} dB.`,
    s.nivelCompleto ? '- O re-amp chegou no nível da guitarra: os presets com ganho estão medidos como você toca.'
      : Object.values(s.medidas).every((m) => m.lufsCorrigido !== undefined)
        ? `- O re-amp ficou ${f1((perfil?.ganhoReamp ?? s.ganhoAplicado) - s.ganhoAplicado)} dB abaixo da guitarra. **Corrigido** pela inclinação de cada preset (medida em G e G − 6 dB): coluna "LUFS"; o medido fica em "Medido".`
        : '- ⚠ O re-amp **não** chegou no nível da guitarra (faltou folga no som do PC). Volume dos cleans vale; dos pesados é aproximado. Use **Completar a sessão** na etapa 4.',
    `- Régua de volume: mediana dos seus presets (9 em diante, sem solos) = **${f1(an.alvo)} LUFS**. Solos: alvo + ${SOLO_DB} dB. Tolerância ±${TOLERANCIA} LU. No máximo ±${MAX_POR_RODADA} dB por rodada.`,
    an.temRegua ? `- Régua dos controles: Preset Vol ${cal?.curvaPresetVol ? 'medido em ' + Object.keys(cal.curvaPresetVol).join(', ') : (cal?.passoPresetVol ?? 0).toFixed(3) + ' dB por passo'}; AMP Level ${cal?.curvaAmpLevel ? 'medido em ' + Object.keys(cal.curvaAmpLevel).join(', ') + ' (no 009) ❓' : 'não medido'}.`
      : `- Régua dos controles: ${an.problemaRegua ?? 'não medida'} (a sugestão sai em dB).`,
    perfil ? `- Guitarra: brilho (centróide) ${Math.round(perfil.centroideHz)} Hz · afinação média ${perfil.afinacaoCents === null ? '—' : s1(perfil.afinacaoCents) + ' cents'}.` : '',
    '- Faixas: dB relativos à energia total do preset. "Δ família" = diferença para a mediana da família (clean, crunch, drive, solo, violão).',
    '', '## Volume', '',
    '| Slot | Nome | Família | LUFS | Medido | Inclinação | Pico | Alvo | Diferença | Preset Vol | AMP Level | Sugestão |', '|---|---|---|---|---|---|---|---|---|---|---|---|',
  ];
  for (const l of an.linhas) {
    const inc = s.medidas[l.slot]?.inclinacao;
    o.push(`| ${p3(l.slot)} | ${l.nome} | ${l.familia} | ${f1(l.lufs)} | ${f1(l.lufsMedido)} | ${inc === undefined ? '' : inc.toFixed(2)} | ${f1(l.pico)} | ${f1(l.alvo)} | ${s1(l.dif)} | ${l.vol ?? ''} | ${l.ampLevel ?? ''} | ${l.sugestao} |`);
  }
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

/** O que a tela mostrou depois de o app mandar abrir `slot` (com o deslocamento `desloc`):
 *  - ok: abriu o certo;
 *  - desloc: errou por 1, e `desloc` é o deslocamento certo;
 *  - bancoIgnorado: era um preset 129–160 e abriu um de 1–128, então a pedaleira ignorou o banco (CC0).
 *    `desloc` vem junto quando dá para deduzir (a tela mostra o PC na faixa 1–128);
 *  - estranho: nenhum dos casos acima. */
export type RespostaTela =
  | { tipo: 'ok' }
  | { tipo: 'desloc'; desloc: 0 | 1 }
  | { tipo: 'bancoIgnorado'; desloc: 0 | 1 | null }
  | { tipo: 'estranho' };

export function lerTela(slot: number, desloc: 0 | 1, mostrado: number): RespostaTela {
  if (mostrado === slot) return { tipo: 'ok' };
  const { banco, pc } = pcDoSlot(slot, desloc);
  // a pedaleira mostra (pc + k) na faixa do banco que ela usou; o deslocamento certo é 1 − k
  const certo = (k: number): 0 | 1 | null => (k === 0 || k === 1 ? ((1 - k) as 0 | 1) : null);
  if (banco === 1 && mostrado >= 1 && mostrado <= 128) return { tipo: 'bancoIgnorado', desloc: certo(mostrado - pc) };
  const d = certo(mostrado - (banco === 1 ? 128 : 0) - pc);
  return d !== null && d !== desloc ? { tipo: 'desloc', desloc: d } : { tipo: 'estranho' };
}
