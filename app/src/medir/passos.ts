// Os procedimentos automáticos da aba Medir. Cada um conversa com a pedaleira por MIDI e mede pela USB.
import {
  alinhar, canalForte, centroide, db, diCurto, espectro, fatiar, ganhar, juntar, lufs, nivelAtivo,
  pareceProcessado, pico, ruidoRosa, transferencia, afinacaoMedia, type Audio,
} from '../../shared/analise-audio';
import { SLOT_CALIBRA, curva, inclinacaoDe, inversa, lufsComFolga, type Calibracao, type CapacidadesMidi, type MedidaPreset } from '../../shared/medicao';
import { MODOS_USB, NOME_MODO, type ModoUsb } from '../../shared/midi-mapa';
import { espera, type Motor } from './audio';
import type { Midi } from './midi';
import { registro } from './registro';

export interface Ctx {
  motor: Motor;
  midi: Midi;
  desloc: 0 | 1;
  /** o que o teste dos comandos descobriu (etapa 1) */
  cap?: CapacidadesMidi;
  /** mostra um pedido ("faça isto na pedaleira") e espera o Pronto; rejeita com Cancelado se você parar */
  pedirMao?: (titulo: string, texto: string, sim?: string) => Promise<void>;
  progresso?: (f: number, txt?: string) => void;
  cancelar?: () => boolean;
}

export class Cancelado extends Error { constructor() { super('Cancelado.'); } }
const checar = (c: Ctx) => { if (c.cancelar?.()) throw new Cancelado(); };

/** Nível (dB) do canal mais forte numa janela [ini, fim) em segundos. */
function nivelJanela(a: Audio, ini: number, fim: number): { rms: number; pico: number } {
  const t = fatiar(a, Math.round(ini * a.sr), Math.round(fim * a.sr));
  const x = canalForte(t);
  let s = 0, p = 0; for (let i = 0; i < x.length; i++) { s += x[i] * x[i]; p = Math.max(p, Math.abs(x[i])); }
  return { rms: db(s / (x.length || 1)), pico: 20 * Math.log10(p + 1e-15) };
}

// ------------------------------------------------------------------ ajudantes: à mão e conferência
async function pedirMao(c: Ctx, titulo: string, texto: string, sim = 'Pronto') {
  registro.evento('mensagem', `Pedido à mão: ${titulo}. ${texto}`);
  if (!c.pedirMao) throw new Error(`${titulo}. ${texto}`);
  await c.pedirMao(titulo, texto, sim);
  registro.evento('usuario', `Fez à mão: ${titulo}`);
}

export interface Retorno { volta: boolean; forca: number; nivel: number; atrasoMs: number }

/** Toca um chiado curto na MK300 e diz se ele voltou pela USB (semelhança, nível e atraso). */
export async function sondar(c: Ctx, descricao: string, nivel = -25, dur = 0.8, semente = 3): Promise<Retorno> {
  const { motor } = c, sr = motor.ctx.sampleRate;
  const sinal = { sr, canais: [ruidoRosa(dur, sr, nivel, semente)] };
  sinal.canais.push(sinal.canais[0].slice());
  const rec = await motor.tocarEGravar(sinal, 0.7);
  const al = alinhar(sinal.canais[0], canalForte(rec), Math.round(0.8 * sr));
  const ini = al.atraso / sr, en = energiaDaSonda(rec, dur), pelaForma = al.forca > 0.3;
  const r: Retorno = {
    volta: pelaForma || en.volta, forca: +al.forca.toFixed(3),
    nivel: +((pelaForma ? nivelJanela(rec, ini + 0.05, ini + dur - 0.05).rms : en.meio) - nivel).toFixed(1),
    atrasoMs: Math.round(Math.max(0, ini * 1000 - 150)),
  };
  registro.audio(descricao, rec, { retorno: r, energia: en });
  return r;
}

/**
 * O chiado voltou, mesmo transformado? Num preset com caixa e efeitos ele volta forte, mas com outra forma
 * (semelhança 0,2), e a conferência pela forma falhava (11/12/2026, etapa 4). Pela energia: o som sobe
 * ≥ 25 dB quando o chiado chega (~0,3 s depois de começar a gravar) e cai ≥ 10 dB quando ele acaba, ou parte
 * do silêncio digital, que só o Resample tem. Guitarra tocada durante o teste não passa: ela não sobe junto
 * com o chiado, ou não cai depois.
 */
export function energiaDaSonda(rec: Audio, dur: number): { base: number; meio: number; cauda: number; volta: boolean } {
  const fim = rec.canais[0].length / rec.sr;
  const lv = (i: number, f: number) => Math.max(-120, nivelJanela(rec, i, f).rms);
  const base = lv(0.02, 0.13), meio = lv(0.35, 0.3 + dur - 0.05), cauda = lv(Math.min(0.3 + dur + 0.2, fim - 0.1), fim - 0.02);
  const volta = meio - base >= 25 && (meio - cauda >= 10 || base <= -100);
  return { base: +base.toFixed(1), meio: +meio.toFixed(1), cauda: +cauda.toFixed(1), volta };
}

/** Põe o USB Audio no modo e confere pelo som (comparando com o que o teste dos comandos mediu).
 *  Se não bater, pede para trocar à mão e confere de novo. Com o CC59 "à mão", só pede. */
export async function garantirModo(c: Ctx, modo: ModoUsb, esperaMs = 350) {
  const { midi } = c, nome = NOME_MODO[modo];
  const menu = `Na pedaleira: GLOB › Other › USB Audio = ${nome}. Depois volte para a tela do preset e clique em Pronto.`;
  if (c.cap?.usbAudio === 'nao') {
    if (midi.modo !== modo) { await pedirMao(c, `Coloque o USB Audio em ${nome}`, menu); midi.modo = modo; }
  } else await midi.usbAudio(modo, esperaMs);
  const ref = c.cap?.retorno?.[modo];
  // só dá para conferir pelo som se este modo soa diferente de algum outro na referência
  const separa = !!ref && Object.entries(c.cap?.retorno ?? {}).some(([k, r]) => k !== modo && r && r.volta !== ref.volta);
  if (!ref || !separa) { registro.evento('teste', `USB Audio ${nome}: sem como conferir pelo som (a referência não separa este modo)`); return; }
  for (let tentativa = 0; tentativa < 2; tentativa++) {
    checar(c);
    const p = await sondar(c, `conferir ${nome}`, -32, 0.4, 7);
    if (p.volta === ref.volta) { registro.evento('teste', `USB Audio ${nome}: conferido pelo som`, p); return; }
    registro.evento('teste', `USB Audio ${nome}: NÃO bate (esperado ${ref.volta ? 'voltar' : 'não voltar'}, ${p.volta ? 'voltou' : 'não voltou'})`, { esperado: ref, medido: p });
    await pedirMao(c, `A pedaleira não está em ${nome}`, `O app mandou ${nome} pelo MIDI, mas o som de teste ${p.volta ? 'voltou' : 'não voltou'}, diferente do esperado. ${menu}`);
    midi.modo = modo;
  }
  throw new Error(`Não consegui confirmar o USB Audio em ${nome}. Veja o Diagnóstico no fim da página e me passe o arquivo.`);
}

/** USB Rec Vol pelo MIDI, ou à mão se o CC61 não funciona nesta pedaleira. */
export async function garantirRecVol(c: Ctx, v: number, esperaMs = 200) {
  const { midi } = c;
  if (c.cap?.recVol === 'nao') {
    if (midi.recVol !== v) { await pedirMao(c, `Coloque o USB Rec Vol em ${v}`, `Na pedaleira: GLOB › Other › USB Rec Vol = ${v}. Depois volte para a tela do preset e clique em Pronto.`); midi.recVol = v; }
    return;
  }
  await midi.usbRecVol(v, esperaMs);
}

// ------------------------------------------------------------------ 1. teste dos comandos
export interface TesteModos { retorno: Record<ModoUsb, Retorno>; recVolDb: number | null; avisos: string[] }

/** No CALIBRA, toca um chiado em cada modo do USB Audio e anota o que volta; depois mede o Rec Vol 40 × 60.
 *  Termina em Dry, para a pergunta "a tela mostra Dry?". */
export async function testarModos(c: Ctx): Promise<TesteModos> {
  const { midi } = c, avisos: string[] = [];
  await midi.preset(SLOT_CALIBRA, c.desloc);
  await midi.btUsbVol(100);
  await midi.usbRecVol(50);
  const retorno = {} as Record<ModoUsb, Retorno>;
  for (let i = 0; i < MODOS_USB.length; i++) {
    checar(c);
    const m = MODOS_USB[i];
    c.progresso?.(i / 6, `USB Audio ${NOME_MODO[m]}: tocando um chiado curto`);
    await midi.usbAudio(m, 600);
    retorno[m] = await sondar(c, `modo ${NOME_MODO[m]}`);
    registro.evento('teste', `USB Audio ${NOME_MODO[m]}: o chiado ${retorno[m].volta ? 'voltou' : 'não voltou'} (semelhança ${retorno[m].forca}, ${retorno[m].nivel} dB, ${retorno[m].atrasoMs} ms)`, retorno[m]);
  }
  checar(c);
  c.progresso?.(4 / 6, 'Rec Vol 40 × 60 (em Resample)');
  await midi.usbAudio('resample', 600);
  await midi.usbRecVol(40, 400);
  const a = await sondar(c, 'rec vol 40');
  await midi.usbRecVol(60, 400);
  const b = await sondar(c, 'rec vol 60');
  await midi.usbRecVol(50, 200);
  const recVolDb = a.volta && b.volta ? +(b.nivel - a.nivel).toFixed(1) : null;
  registro.evento('teste', `Rec Vol 40 → 60: ${recVolDb === null ? 'o chiado não voltou em Resample' : `${recVolDb > 0 ? '+' : ''}${recVolDb} dB`}`, { a, b });
  const voltas = MODOS_USB.map((m) => retorno[m].volta);
  if (voltas.every((v) => v === voltas[0])) avisos.push(`Nos 4 modos o chiado ${voltas[0] ? 'voltou' : 'não voltou'}: pelo som, o CC59 não mudou nada.`);
  if (!retorno.resample.volta) avisos.push('Em Resample o chiado não voltou: o re-amp não vai funcionar assim.');
  c.progresso?.(5 / 6, 'Pondo em Dry para você conferir na tela');
  await midi.usbAudio('dry', 400);
  c.progresso?.(1);
  return { retorno, recVolDb, avisos };
}

// ------------------------------------------------------------------ 2. calibração (sem tocar)
/** Toca ruído contínuo e muda um CC a cada `passo` segundos; devolve o nível que voltou em cada valor. */
async function varrerCC(c: Ctx, cc: (v: number) => Promise<void>, valores: number[], nivelRuido: number, passo = 1.3) {
  const { motor } = c, sr = motor.ctx.sampleRate;
  const total = valores.length * passo + 0.6;
  const r = ruidoRosa(total, sr, nivelRuido, 11);
  await cc(valores[0]);
  const marcas: number[] = [];
  const gravando = motor.tocarEGravar({ sr, canais: [r, r.slice()] }, 0.6);
  for (let i = 0; i < valores.length; i++) {
    if (i > 0) await cc(valores[i]);
    marcas.push(motor.segundos);
    c.progresso?.(i / valores.length);
    const alvo = performance.now() + passo * 1000;
    while (performance.now() < alvo) await espera(50);
  }
  const rec = await gravando;
  const out: Record<string, { rms: number; pico: number }> = {};
  valores.forEach((v, i) => { out[v] = nivelJanela(rec, marcas[i] + 0.5, marcas[i] + passo - 0.1); });
  registro.audio(`varredura ${valores.join('-')}`, rec, { niveis: out });
  return out;
}

export interface ResultadoCalibracao { cal: Omit<Calibracao, 'pcDeslocamento' | 'passoPresetVol'>; avisos: string[] }

export async function calibrar(c: Ctx, latenciaMs: number): Promise<ResultadoCalibracao> {
  const { motor, midi } = c, sr = motor.ctx.sampleRate, avisos: string[] = [];
  await midi.preset(SLOT_CALIBRA, c.desloc);
  await midi.btUsbVol(100);
  await garantirRecVol(c, 50);
  await garantirModo(c, 'resample');
  checar(c);
  // T no Rec Vol 50
  c.progresso?.(0.05, 'Ganho do caminho PC → pedaleira → PC');
  const sinal = { sr, canais: [ruidoRosa(3, sr, -20, 5)] }; sinal.canais.push(sinal.canais[0].slice());
  const rec = await motor.tocarEGravar(sinal, 0.8);
  const t = transferencia(sinal, rec);
  registro.audio('calibra resample rec vol 50', rec, { T: +t.total.toFixed(2) });
  checar(c);
  const curvaRecVol: Record<string, number> = { 50: 0 };
  if (c.cap?.recVol === 'nao') {
    // aproximação: ~0,25 dB por passo, como mediu a calibração de 11/12/2026
    Object.assign(curvaRecVol, { 20: -7.5, 80: 7.5, 100: 12.5 });
    avisos.push('O USB Rec Vol é trocado à mão nesta pedaleira: a curva dele não foi medida (o app usa 0,25 dB por passo, aproximado).');
  } else {
    // curva do Rec Vol, com ruído baixo o bastante para não estourar no 100
    const L50 = -20 + t.total;
    const nivelRuido = Math.max(-70, -20 - Math.max(0, L50 + 62));
    const valores = [10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 100]; // 10 e 15: guitarras fortes ficam aí (11/12/2026)
    c.progresso?.(0.2, 'Curva do USB Rec Vol');
    const rv = await varrerCC({ ...c, progresso: (f) => c.progresso?.(0.2 + f * 0.5, 'Curva do USB Rec Vol') }, (v) => midi.usbRecVol(v, 0), valores, nivelRuido);
    const base = rv[50].rms;
    for (const v of valores) if (rv[v].pico < -0.5 && rv[v].rms > -110) curvaRecVol[v] = +(rv[v].rms - base).toFixed(2);
    const faixa = Math.max(...Object.values(curvaRecVol)) - Math.min(...Object.values(curvaRecVol));
    if (faixa < 3) avisos.push('O USB Rec Vol (CC61) quase não mudou o som que volta do Resample. O app vai pedir para você conferir o nível tocando.');
    checar(c);
    await midi.usbRecVol(50);
  }
  // curva do BT&USB VOL
  c.progresso?.(0.72, 'Curva do BT&USB VOL');
  const bt = await varrerCC({ ...c, progresso: (f) => c.progresso?.(0.72 + f * 0.25, 'Curva do BT&USB VOL') }, (v) => midi.btUsbVol(v), [100, 75, 50, 25], -20);
  const curvaBtUsb: Record<string, number> = {};
  for (const v of [100, 75, 50, 25]) curvaBtUsb[v] = +(bt[v].rms - bt[100].rms).toFixed(2);
  await midi.btUsbVol(100);
  if (Math.abs(curvaBtUsb[50] ?? 0) < 1) avisos.push('Nota: o BT&USB VOL não muda o som que entra no re-amp (ele só mexe no que você ouve). Normal: a medição não depende dele.');
  // resposta do CALIBRA: deve ser quase plana (todos os blocos desligados)
  const vals = ['125', '250', '500', '1000', '2000', '4000'].map((k) => t.tercos[k]);
  if (Math.max(...vals) - Math.min(...vals) > 6) avisos.push('O CALIBRA não está plano (variação > 6 dB entre 125 Hz e 4 kHz). Confira na tela se é o 160 CALIBRA com tudo desligado.');
  c.progresso?.(1);
  const cal = {
    data: new Date().toISOString(), sr, latenciaMs, T: +t.total.toFixed(2), recVolReamp: 50, curvaRecVol, curvaBtUsb, respostaCalibra: t.tercos,
    escalaCC: midi.escala, recVolMao: c.cap?.recVol === 'nao' || undefined,
  };
  registro.evento('teste', `Calibração: T ${cal.T} dB, Rec Vol ${JSON.stringify(curvaRecVol)}, BT ${JSON.stringify(curvaBtUsb)}`, { cal, avisos });
  return { cal, avisos };
}

// ------------------------------------------------------------------ 3. guitarra
export interface TesteNivel { pico: number; nivel: number; processado: boolean; segundos: number }

export function avaliarNivel(a: Audio): TesteNivel {
  return { pico: pico(a), nivel: nivelAtivo(a), processado: a.canais[0].length > a.sr ? pareceProcessado(a) : false, segundos: a.canais[0].length / a.sr };
}

/**
 * Pico que a guitarra teria sem estourar. Estourada, o pico medido fica em 0 e não diz quanto passou:
 * estima pelo nível (na guitarra seca o pico fica ~14 dB acima do nível; testes de 11/12/2026: 12 a 16 dB).
 */
export function picoProvavel(t: Pick<TesteNivel, 'pico' | 'nivel'>): number {
  return t.pico > -1 ? Math.max(t.pico, t.nivel + 14) : t.pico;
}

/** Rec Vol para o pico da gravação seca ficar em `alvo` dBFS, a partir de um teste feito em `atual`. */
export function sugerirRecVol(cal: Calibracao | null, atual: number, picoMedido: number, alvo = -10): number {
  if (!cal || Object.keys(cal.curvaRecVol).length < 3) return Math.max(0, Math.min(100, Math.round(atual + (alvo - picoMedido))));
  return Math.max(0, Math.min(100, inversa(cal.curvaRecVol, curva(cal.curvaRecVol, atual) + (alvo - picoMedido))));
}

export interface ResultadoB { B: number; pares: number; espalhamento: number; valido: boolean; manual?: boolean }

/** Com o USB Audio "à mão": 8 s em Dry e 8 s em Nor, com o mesmo Em. Menos preciso que alternar a cada 2 s. */
async function medirBMao(c: Ctx, recVol: number, bloco = 8): Promise<ResultadoB> {
  const { motor, midi } = c;
  await midi.preset(SLOT_CALIBRA, c.desloc, 600);
  await garantirRecVol(c, recVol);
  await garantirModo(c, 'dry');
  await pedirMao(c, 'Toque o Em sem parar (8 s)', 'Clique em Pronto e comece a tocar o Em sem parar, batendo sempre com a mesma força.', 'Pronto, vou tocar');
  const seco = await motor.gravarPor(bloco, (f) => c.progresso?.(f / 2, 'Seco: toque o Em sem parar'), c.cancelar);
  checar(c);
  await garantirModo(c, 'nor');
  await pedirMao(c, 'De novo: o mesmo Em (8 s)', 'Clique em Pronto e toque o Em de novo, com a mesma força de antes.', 'Pronto, vou tocar');
  const comCalibra = await motor.gravarPor(bloco, (f) => c.progresso?.(0.5 + f / 2, 'Com o CALIBRA: o mesmo Em'), c.cancelar);
  registro.audio('B a mao seco', seco); registro.audio('B a mao nor', comCalibra);
  const a = nivelJanela(seco, 1, bloco - 0.5).rms, b = nivelJanela(comCalibra, 1, bloco - 0.5).rms;
  const B = b - a;
  registro.evento('teste', `B à mão: seco ${a.toFixed(1)} dB, com o CALIBRA ${b.toFixed(1)} dB, B = ${B.toFixed(1)} dB`);
  return { B, pares: 1, espalhamento: 0, valido: a > -75 && b > -75, manual: true };
}

/** Ganho do caminho do CALIBRA (Nor − Dry), com o usuário tocando sem parar e o app alternando o modo a cada 2 s. */
export async function medirB(c: Ctx, recVol: number, segundos = 20): Promise<ResultadoB> {
  if (c.cap?.usbAudio === 'nao') return medirBMao(c, recVol);
  const { motor, midi } = c, passo = 2;
  await midi.preset(SLOT_CALIBRA, c.desloc, 600);
  await garantirRecVol(c, recVol, 0);
  await garantirModo(c, 'dry', 600);
  const marcas: { modo: 'dry' | 'nor'; t: number }[] = [];
  let gravado: Audio;
  motor.iniciar();
  const n = Math.round(segundos / passo);
  try {
    for (let k = 0; k < n; k++) {
      checar(c);
      const modo = k % 2 ? 'nor' : 'dry';
      if (k > 0) await midi.usbAudio(modo, 0);
      marcas.push({ modo, t: motor.segundos });
      c.progresso?.(k / n, modo === 'dry' ? 'Seco' : 'Com o CALIBRA');
      const alvo = performance.now() + passo * 1000;
      while (performance.now() < alvo) await espera(50);
    }
  } finally {
    gravado = motor.parar();
    await midi.usbAudio('dry', 0);
  }
  const L = marcas.map((m) => nivelJanela(gravado, m.t + 0.5, m.t + passo - 0.15).rms);
  const bs: number[] = [];
  for (let k = 1; k < marcas.length - 1; k += 2) {
    if (marcas[k].modo !== 'nor') continue;
    const viz = (L[k - 1] + L[k + 1]) / 2;
    if (L[k] > -75 && L[k - 1] > -75 && L[k + 1] > -75) bs.push(L[k] - viz);
  }
  bs.sort((a, b) => a - b);
  const B = bs.length ? bs[Math.floor(bs.length / 2)] : NaN;
  const esp = bs.length ? bs[bs.length - 1] - bs[0] : NaN;
  registro.audio('B alternando dry nor', gravado, { marcas, niveis: L.map((x) => +x.toFixed(1)), diferencas: bs.map((x) => +x.toFixed(2)) });
  registro.evento('teste', `B = ${Number.isFinite(B) ? B.toFixed(2) : '—'} dB (${bs.length} trechos, variação ${Number.isFinite(esp) ? esp.toFixed(1) : '—'} dB)`);
  c.progresso?.(1);
  return { B, pares: bs.length, espalhamento: esp, valido: bs.length >= 3 && esp < 6 };
}

/** T (dB) no Rec Vol da gravação seca, no CALIBRA em Resample. */
export async function medirT(c: Ctx, recVol: number, cal: Calibracao): Promise<number> {
  const { motor, midi } = c, sr = motor.ctx.sampleRate;
  await midi.preset(SLOT_CALIBRA, c.desloc, 600);
  await garantirRecVol(c, recVol);
  await garantirModo(c, 'resample');
  // nível do ruído para o retorno ficar perto de −15 dBFS, pela calibração
  const previsto = cal.T + curva(cal.curvaRecVol, recVol) - curva(cal.curvaRecVol, cal.recVolReamp);
  const nivel = Math.max(-80, Math.min(-20, -15 - previsto));
  const sinal = { sr, canais: [ruidoRosa(3, sr, nivel, 5)] }; sinal.canais.push(sinal.canais[0].slice());
  const rec = await motor.tocarEGravar(sinal, 0.8);
  const T = transferencia(sinal, rec).total;
  registro.audio(`T rec vol ${recVol}`, rec, { T: +T.toFixed(2), previsto: +previsto.toFixed(2) });
  if (pico(rec) > -0.5) throw new Error('O teste estourou no Rec Vol ' + recVol + '. Baixe o Rec Vol da gravação seca.');
  return T;
}

/** Grava `segundos` a partir do momento em que a guitarra soa (espera até `maxEspera` s).
 *  Os primeiros 0,5 s medem o ruído; a gravação começa quando o pico passa 4× o ruído (e −50 dBFS). */
/** Pico acima disto no "silêncio" do começo (−30 dBFS) não é ruído: a pessoa já está tocando. */
const JA_TOCANDO = 0.03;

export async function gravarQuandoTocar(c: Ctx, segundos: number, maxEspera = 20): Promise<Audio> {
  const { motor } = c;
  motor.iniciar();
  const t0 = performance.now();
  let ruido = 0, inicio: number | null = null;
  try {
    for (;;) {
      checar(c);
      const t = (performance.now() - t0) / 1000, pk = motor.nivel.pico;
      if (t < 0.5) { ruido = Math.max(ruido, pk); c.progresso?.(0, 'Medindo o silêncio: não toque ainda'); }
      else if (inicio === null) {
        c.progresso?.(0, 'Pode tocar: a gravação começa quando o app ouvir a guitarra');
        if (ruido > JA_TOCANDO) {
          // o "silêncio" já veio alto (> −30 dBFS): é a guitarra tocando, não ruído. Grava desde já.
          inicio = 0;
          registro.evento('audio', `O silêncio já veio com a guitarra (pico ${db(ruido * ruido).toFixed(1)} dBFS): gravando desde o começo`);
        } else if (pk > Math.min(Math.max(ruido * 4, 0.003), 0.1)) {
          inicio = motor.segundos;
          registro.evento('audio', `Ouviu a guitarra depois de ${t.toFixed(1)} s (pico ${db(pk * pk).toFixed(1)} dBFS; ruído ${db(ruido * ruido).toFixed(1)} dBFS)`);
        } else if (t > maxEspera + 0.5) {
          throw new Error(`Não ouvi a guitarra em ${maxEspera} s (o ruído ficou em ${db(ruido * ruido).toFixed(0)} dBFS). Confira o cabo, o volume da guitarra no máximo e se a pedaleira está em Dry.`);
        }
      } else {
        const g = motor.segundos - inicio;
        c.progresso?.(g / segundos, `Gravando: faltam ${Math.max(0, Math.ceil(segundos - g))} s`);
        if (g >= segundos) break;
      }
      await espera(50);
    }
  } catch (e) {
    if (motor.gravando) motor.parar();
    throw e;
  }
  const a = motor.parar();
  return fatiar(a, Math.max(0, Math.round((inicio! - 0.2) * a.sr)), a.canais[0].length);
}

/** Corta o silêncio do começo de uma gravação feita com Gravar/Parar (fica 0,2 s antes da primeira nota). */
export function cortarInicio(a: Audio): Audio {
  const x = canalForte(a), jan = Math.round(0.05 * a.sr);
  const picoJan = (i: number) => { let p = 0; for (let k = i; k < Math.min(x.length, i + jan); k++) p = Math.max(p, Math.abs(x[k])); return p; };
  let ruido = 0;
  for (let i = 0; i < Math.min(x.length, Math.round(0.3 * a.sr)); i += jan) ruido = Math.max(ruido, picoJan(i));
  const limiar = Math.max(ruido * 4, 0.003);
  for (let i = 0; i < x.length; i += jan) if (picoJan(i) > limiar) return fatiar(a, Math.max(0, i - Math.round(0.2 * a.sr)), x.length);
  return a;
}

export function perfilDoDi(di: Audio) {
  const e = espectro(di);
  return { picoDi: pico(di), nivelDi: nivelAtivo(di), centroideHz: centroide(di), afinacaoCents: afinacaoMedia(di), faixas: e.faixas };
}

/** Versão curta do DI com o ganho do re-amp, limitada a −1 dBFS de pico. */
export function prepararReamp(di: Audio, ganho: number): { audio: Audio; aplicado: number } {
  const curto = diCurto(di, 10);
  const folga = -1 - pico(curto);
  const aplicado = Math.min(ganho, folga);
  return { audio: ganhar(curto, aplicado), aplicado };
}

// ------------------------------------------------------------------ 4. presets
/** Re-amp de um preset. `selecionar = false` mede o preset que já está na tela (ex.: com o Preset Vol mudado sem salvar). */
/** Trecho curto do re-amp para medir a inclinação: até 2 s de cada parte do DI (~7 s), no ganho aplicado. */
export function trechoInclinacao(di: Audio, aplicado: number): Audio {
  return ganhar(diCurto(di, 2), aplicado);
}

/**
 * Inclinação do preset que está na tela: toca o trecho em G e em G − 6 dB (com 1,5 s de silêncio em volta)
 * e compara o LUFS dos dois. Clean ≈ 1 (linear); pesado comprime (~0,2–0,5). Serve para corrigir o volume
 * quando o re-amp não chega no nível da guitarra (falta de folga no som do PC).
 */
export async function medirInclinacao(c: Ctx, slot: number, trecho: Audio, cal: Calibracao, recVol: number): Promise<number> {
  const { motor, midi } = c, sr = trecho.sr, d = trecho.canais[0].length / sr, sil = 1.5;
  if (midi.recVol !== recVol) await garantirRecVol(c, recVol);
  if (midi.modo !== 'resample') await garantirModo(c, 'resample');
  const rec = await motor.tocarEGravar(juntar([trecho, ganhar(trecho, -6)], sil), 1, (f) => c.progresso?.(f), c.cancelar);
  checar(c);
  const o = 0.15 + cal.latenciaMs / 1000 + sil;
  const lG = lufs(fatiar(rec, Math.round(o * sr), Math.round((o + d) * sr)));
  const l6 = lufs(fatiar(rec, Math.round((o + d + sil) * sr), Math.round((o + 2 * d + sil) * sr)));
  const s = inclinacaoDe(lG, l6);
  registro.audio(`inclinacao ${slot}`, rec, { lG, l6, inclinacao: s });
  registro.evento('teste', `Preset ${slot}: inclinação ${s} (G ${lG.toFixed(1)} LUFS, G − 6 dB ${l6.toFixed(1)} LUFS)`);
  return s;
}

export async function medirPreset(c: Ctx, slot: number, nome: string, reamp: Audio, cal: Calibracao, recVol: number, selecionar = true,
  inclinar?: { trecho: Audio; falta: number }): Promise<{ medida: MedidaPreset; audio: Audio; recVol: number }> {
  const { motor, midi } = c;
  let rv = recVol, aviso: string | undefined;
  if (selecionar) await midi.preset(slot, c.desloc, 1500);
  for (let tentativa = 0; tentativa < 4; tentativa++) {
    checar(c);
    if (midi.recVol !== rv) await garantirRecVol(c, rv);
    if (midi.modo !== 'resample') await garantirModo(c, 'resample');
    const rec = await motor.tocarEGravar(reamp, 1.5, (f) => c.progresso?.(f), c.cancelar);
    checar(c);
    const p = pico(rec);
    if (p > -0.3 && rv > 10) { registro.evento('teste', `Preset ${slot}: estourou no Rec Vol ${rv}; tentando com ${rv - 10}`); rv -= 10; aviso = `estourou no Rec Vol ${rv + 10}; medido em ${rv}`; continue; }
    const l = lufs(rec);
    if (!Number.isFinite(l) || nivelAtivo(rec) < -95) {
      if (tentativa === 0) { registro.evento('teste', `Preset ${slot}: voltou silêncio; conferindo o Resample`); midi.modo = null; await garantirModo(c, 'resample'); continue; }
      aviso = 'voltou silêncio: confira se o preset tem volume (pedal de volume no calcanhar?)';
    }
    const e = espectro(rec);
    registro.evento('teste', `Preset ${slot} ${nome}: ${l.toFixed(1)} LUFS, pico ${p.toFixed(1)} dBFS, Rec Vol ${rv}${aviso ? ' · ' + aviso : ''}`);
    const lufsNorm = l - curva(cal.curvaRecVol, rv) + curva(cal.curvaRecVol, 50);
    const medida: MedidaPreset = { slot, nome, lufs: l, lufsNorm, pico: p, recVol: rv, faixas: e.faixas, tercos: e.tercos, aviso };
    if (inclinar && inclinar.falta > 0.5 && Number.isFinite(lufsNorm)) {
      medida.inclinacao = await medirInclinacao(c, slot, inclinar.trecho, cal, rv);
      medida.lufsCorrigido = lufsComFolga(medida, inclinar.falta);
    }
    return { medida, audio: rec, recVol: rv };
  }
  throw new Error(`O preset ${slot} estourou mesmo com o Rec Vol baixo.`);
}

