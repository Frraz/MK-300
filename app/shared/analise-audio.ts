// Análise de áudio da aba Medir (porte de medicao/medir.py, sem dependências).
// Roda igual no navegador e nos testes (Node). Tudo em Float32/Float64, amostras em ±1.

export interface Audio { sr: number; canais: Float32Array[] }

const EPS = 1e-20;
export const db = (x: number) => 10 * Math.log10(x + EPS);
export const dbAmp = (x: number) => 20 * Math.log10(x + 1e-15);
export const deDb = (d: number) => 10 ** (d / 20);

export function audio(sr: number, ...canais: Float32Array[]): Audio { return { sr, canais }; }
export function duracao(a: Audio) { return a.canais[0]?.length ? a.canais[0].length / a.sr : 0; }

export function mono(a: Audio): Float32Array {
  const n = a.canais[0].length, k = a.canais.length, out = new Float32Array(n);
  for (const c of a.canais) for (let i = 0; i < n; i++) out[i] += c[i] / k;
  return out;
}

/** Canal com mais energia (a USB em Dry pode mandar a guitarra só num lado). */
export function canalForte(a: Audio): Float32Array {
  let melhor = a.canais[0], e = -1;
  for (const c of a.canais) { let s = 0; for (let i = 0; i < c.length; i++) s += c[i] * c[i]; if (s > e) { e = s; melhor = c; } }
  return melhor;
}

export function pico(a: Audio): number {
  let m = 0;
  for (const c of a.canais) for (let i = 0; i < c.length; i++) { const v = Math.abs(c[i]); if (v > m) m = v; }
  return dbAmp(m);
}

/** Fração de amostras cortadas (|x| ≥ 0,999). */
export function fracaoCortada(a: Audio): number {
  let n = 0, t = 0;
  for (const c of a.canais) { t += c.length; for (let i = 0; i < c.length; i++) if (Math.abs(c[i]) >= 0.999) n++; }
  return t ? n / t : 0;
}

export function rmsBlocos(x: Float32Array, j: number): number[] {
  const out: number[] = [];
  for (let i = 0; i + j <= x.length; i += j) { let s = 0; for (let k = i; k < i + j; k++) s += x[k] * x[k]; out.push(Math.sqrt(s / j)); }
  if (!out.length && x.length) { let s = 0; for (let k = 0; k < x.length; k++) s += x[k] * x[k]; out.push(Math.sqrt(s / x.length)); }
  return out;
}

export function percentil(v: number[], p: number): number {
  if (!v.length) return 0;
  const s = [...v].sort((a, b) => a - b), pos = (s.length - 1) * p / 100, i = Math.floor(pos), f = pos - i;
  return i + 1 < s.length ? s[i] * (1 - f) + s[i + 1] * f : s[i];
}
export const mediana = (v: number[]) => percentil(v, 50);

/** Nível dos trechos tocados (percentil 90 do RMS em blocos de 400 ms), sem gate. Usa o canal mais forte. */
export function nivelAtivo(a: Audio): number {
  return dbAmp(percentil(rmsBlocos(canalForte(a), Math.round(0.4 * a.sr)), 90));
}

// ------------------------------------------------------------------ loudness (ITU-R BS.1770-4)
type Coef = { b: number[]; a: number[] };
function kWeight(sr: number): Coef[] {
  const shelf = (G: number, Q: number, fc: number): Coef => {
    const A = 10 ** (G / 40), w0 = 2 * Math.PI * fc / sr, al = Math.sin(w0) / (2 * Q), c = Math.cos(w0), r = 2 * Math.sqrt(A) * al;
    const b = [A * ((A + 1) + (A - 1) * c + r), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - r)];
    const a = [(A + 1) - (A - 1) * c + r, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - r];
    return { b: b.map((x) => x / a[0]), a: a.map((x) => x / a[0]) };
  };
  const hp = (Q: number, fc: number): Coef => {
    const w0 = 2 * Math.PI * fc / sr, al = Math.sin(w0) / (2 * Q), c = Math.cos(w0);
    const b = [(1 + c) / 2, -(1 + c), (1 + c) / 2], a = [1 + al, -2 * c, 1 - al];
    return { b: b.map((x) => x / a[0]), a: a.map((x) => x / a[0]) };
  };
  return [shelf(4.0, 1 / Math.SQRT2, 1500), hp(0.5, 38)];
}

function biquad(x: ArrayLike<number>, { b, a }: Coef): Float64Array {
  const y = new Float64Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}

/** Loudness integrado em LUFS (gates de −70 LUFS e −10 LU). −Infinity se tudo estiver abaixo de −70. */
export function lufs(a: Audio): number {
  const coefs = kWeight(a.sr);
  const filtrados = a.canais.map((c) => coefs.reduce<ArrayLike<number>>((x, k) => biquad(x, k), c) as Float64Array);
  const bloco = Math.round(0.4 * a.sr), passo = Math.round(0.1 * a.sr), n = filtrados[0].length;
  if (n < bloco) return -Infinity;
  // soma acumulada dos quadrados por canal: cada bloco sai em O(1)
  const acum = filtrados.map((y) => { const s = new Float64Array(n + 1); for (let i = 0; i < n; i++) s[i + 1] = s[i] + y[i] * y[i]; return s; });
  const z: number[] = [];
  for (let i = 0; i + bloco <= n; i += passo) z.push(acum.reduce((t, s) => t + (s[i + bloco] - s[i]) / bloco, 0));
  const l = z.map((v) => -0.691 + db(v));
  const z1 = z.filter((_, i) => l[i] > -70);
  if (!z1.length) return -Infinity;
  const rel = -0.691 + db(z1.reduce((s, v) => s + v, 0) / z1.length) - 10;
  const z2 = z.filter((_, i) => l[i] > -70 && l[i] > rel);
  return -0.691 + db(z2.reduce((s, v) => s + v, 0) / z2.length);
}

// ------------------------------------------------------------------ FFT e espectro
/** FFT complexa in-place, radix-2 (n potência de 2). */
export function fft(re: Float64Array, im: Float64Array, inversa = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (inversa ? 2 : -2) * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const a = i + k, b = a + len / 2;
        const tr = re[b] * cr - im[b] * ci, ti = re[b] * ci + im[b] * cr;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
        const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
      }
    }
  }
  if (inversa) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}

/** Densidade espectral de Welch (janela de Hann, 50% de sobreposição). Escala relativa: só importa a forma. */
export function welch(x: Float32Array, sr: number, nperseg = 8192): { f: Float64Array; P: Float64Array } {
  const n = Math.min(nperseg, 1 << Math.floor(Math.log2(Math.max(2, x.length))));
  const win = new Float64Array(n); for (let i = 0; i < n; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / n);
  const P = new Float64Array(n / 2 + 1), re = new Float64Array(n), im = new Float64Array(n);
  let segs = 0;
  for (let ini = 0; ini + n <= x.length; ini += n / 2) {
    let m = 0; for (let i = 0; i < n; i++) m += x[ini + i]; m /= n;
    for (let i = 0; i < n; i++) { re[i] = (x[ini + i] - m) * win[i]; im[i] = 0; }
    fft(re, im);
    for (let k = 0; k <= n / 2; k++) P[k] += re[k] * re[k] + im[k] * im[k];
    segs++;
  }
  if (segs) for (let k = 0; k <= n / 2; k++) P[k] /= segs;
  const f = new Float64Array(n / 2 + 1); for (let k = 0; k <= n / 2; k++) f[k] = k * sr / n;
  return { f, P };
}

export const TERCOS = [63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500,
  3150, 4000, 5000, 6300, 8000, 10000, 12500];
export const FAIXAS = {
  grave: [80, 150], lama: [150, 300], caixa: [300, 600], medio: [600, 1200],
  presenca: [1200, 2500], aspereza: [2500, 5000], fizz: [5000, 8000], ar: [8000, 14000],
} as const;
export type Faixa = keyof typeof FAIXAS;
export const NOMES_FAIXAS: Record<Faixa, string> = {
  grave: 'Grave', lama: 'Lama', caixa: 'Caixa', medio: 'Médio', presenca: 'Presença', aspereza: 'Aspereza', fizz: 'Fizz', ar: 'Ar',
};
export const FAIXA_LISTA = Object.keys(FAIXAS) as Faixa[];

/** Junta só os trechos tocados (janelas de 100 ms acima de −45 dB do maior RMS). */
export function trechosTocados(x: Float32Array, sr: number, abaixo = 45): Float32Array {
  const j = Math.round(0.1 * sr), rms = rmsBlocos(x, j);
  const lim = Math.max(...rms, 0) * deDb(-abaixo);
  const sel = rms.map((r, i) => (r > lim ? i : -1)).filter((i) => i >= 0);
  if (!sel.length) return x;
  const out = new Float32Array(sel.length * j);
  sel.forEach((b, k) => out.set(x.subarray(b * j, b * j + j), k * j));
  return out;
}

export interface Espectro { tercos: Record<string, number>; faixas: Record<Faixa, number> }

/** Energia por terço de oitava e por faixa, em dB relativos à energia total (0 dB = tudo). */
export function espectro(a: Audio): Espectro {
  const { f, P } = welch(trechosTocados(mono(a), a.sr), a.sr);
  let total = 0; for (let k = 0; k < P.length; k++) total += P[k];
  const banda = (lo: number, hi: number) => { let s = 0; for (let k = 0; k < P.length; k++) if (f[k] >= lo && f[k] < hi) s += P[k]; return db(s / (total || 1)); };
  const tercos: Record<string, number> = {};
  for (const fc of TERCOS) tercos[fc] = banda(fc / 2 ** (1 / 6), fc * 2 ** (1 / 6));
  const faixas = {} as Record<Faixa, number>;
  for (const k of FAIXA_LISTA) faixas[k] = banda(FAIXAS[k][0], FAIXAS[k][1]);
  return { tercos, faixas };
}

/**
 * Quanto o agudo cai de 4 kHz para 6,3 kHz e de 3,15 kHz para 8 kHz (dB).
 * A caixa (CAB) corta o agudo de repente acima de ~5 kHz: pelo preset a queda 4k→6,3k foi de 41 dB.
 * A guitarra seca cai devagar: 5 a 20 dB nas gravações de 11/12/2026, mesmo em acordes suaves.
 */
export function quedaDoAgudo(e: Espectro): { q46: number; q38: number } {
  return { q46: e.tercos['4000'] - e.tercos['6300'], q38: e.tercos['3150'] - e.tercos['8000'] };
}

/**
 * Parece ter passado por uma caixa (CAB)? Olha o corte brusco do agudo, não o nível do "ar":
 * acorde suave seco também fica com pouco "ar" (−57 dB), e a regra antiga (ar < −48) confundia os dois.
 */
export function pareceProcessado(a: Audio): boolean {
  const { q46, q38 } = quedaDoAgudo(espectro(a));
  return q46 > 28 || q38 > 48;
}

/** Centróide espectral (Hz) dos trechos tocados: o "brilho" do captador. */
export function centroide(a: Audio): number {
  const { f, P } = welch(trechosTocados(mono(a), a.sr), a.sr);
  let s = 0, w = 0; for (let k = 0; k < P.length; k++) if (f[k] >= 60 && f[k] <= 12000) { s += f[k] * P[k]; w += P[k]; }
  return w ? s / w : 0;
}

// ------------------------------------------------------------------ gravação seca (DI)
export function fatiar(a: Audio, ini: number, fim: number): Audio {
  return { sr: a.sr, canais: a.canais.map((c) => c.slice(Math.max(0, ini), Math.min(c.length, fim))) };
}

export function juntar(lista: Audio[], silencioS = 0): Audio {
  const sr = lista[0].sr, k = Math.max(...lista.map((a) => a.canais.length)), sil = Math.round(silencioS * sr);
  const total = lista.reduce((t, a) => t + a.canais[0].length + sil, sil);
  const canais = Array.from({ length: k }, () => new Float32Array(total));
  let pos = sil;
  for (const a of lista) {
    for (let c = 0; c < k; c++) canais[c].set(a.canais[Math.min(c, a.canais.length - 1)], pos);
    pos += a.canais[0].length + sil;
  }
  return { sr, canais };
}

/** Separa as partes pelos ≥0,5 s de silêncio digital (zeros) que a gravação põe entre elas. */
export function partesDoDi(a: Audio): Audio[] {
  const j = Math.round(0.1 * a.sr), n = a.canais[0].length, zero: boolean[] = [];
  for (let i = 0; i < n; i += j) {
    let z = true;
    for (const c of a.canais) { for (let k = i; k < Math.min(n, i + j); k++) if (c[k] !== 0) { z = false; break; } if (!z) break; }
    zero.push(z);
  }
  const partes: Audio[] = [];
  let ini: number | null = null, k = 0;
  while (k < zero.length) {
    if (!zero[k] && ini === null) ini = k;
    if (zero[k] && ini !== null) {
      const fim = k;
      while (k < zero.length && zero[k]) k++;
      if (k - fim >= 5 || k === zero.length) { partes.push(fatiar(a, ini * j, fim * j)); ini = null; }
      continue;
    }
    k++;
  }
  if (ini !== null) partes.push(fatiar(a, ini * j, n));
  return partes;
}

/** Tira os vazios longos (trocas de acorde: fica até 0,3 s de cada) e limita a parte a maxS segundos. */
export function encurtar(parte: Audio, maxS = 12): Audio {
  const m = mono(parte), j = Math.round(0.1 * parte.sr), rms = rmsBlocos(m, j);
  const lim = Math.max(...rms, 0) * deDb(-35);
  const blocos: number[] = [];
  let vazio = 0;
  rms.forEach((r, k) => { vazio = r < lim ? vazio + 1 : 0; if (vazio <= 3) blocos.push(k); });
  const max = Math.round(maxS * parte.sr), n = Math.min(max, blocos.length * j);
  const canais = parte.canais.map((c) => {
    const o = new Float32Array(n);
    let pos = 0;
    for (const b of blocos) { if (pos >= n) break; const t = c.subarray(b * j, b * j + Math.min(j, n - pos)); o.set(t, pos); pos += t.length; }
    return o;
  });
  return { sr: parte.sr, canais };
}

/** Versão curta do DI para o re-amp: partes encurtadas com 0,5 s de silêncio entre elas, mono nos 2 canais. */
export function diCurto(di: Audio, maxS = 12): Audio {
  const partes = partesDoDi(di);
  const curtas = (partes.length ? partes : [di]).map((p) => encurtar(p, maxS));
  const j = juntar(curtas, 0.5), m = canalForte(j);
  return { sr: j.sr, canais: [m, m.slice()] };
}

export function ganhar(a: Audio, dB: number): Audio {
  const g = deDb(dB);
  return { sr: a.sr, canais: a.canais.map((c) => c.map((v) => v * g)) };
}

// ------------------------------------------------------------------ sinais de teste e transferência
/** Gerador pseudoaleatório determinístico (mulberry32). */
export function aleatorio(semente = 1) {
  let s = semente >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Ruído rosa (filtro de Paul Kellet) com RMS em dBFS, com entrada e saída suaves de 20 ms. */
export function ruidoRosa(segundos: number, sr: number, rmsDb = -20, semente = 7): Float32Array {
  const n = Math.round(segundos * sr), x = new Float32Array(n), r = aleatorio(semente);
  let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
  for (let i = 0; i < n; i++) {
    const w = r() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
    x[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362; b6 = w * 0.115926;
  }
  let s = 0; for (let i = 0; i < n; i++) s += x[i] * x[i];
  const g = deDb(rmsDb) / Math.sqrt(s / n || 1), rampa = Math.round(0.02 * sr);
  for (let i = 0; i < n; i++) x[i] *= g * Math.min(1, i / rampa, (n - 1 - i) / rampa);
  return x;
}

/** Atraso (em amostras) de `rec` em relação a `ref`, por correlação cruzada via FFT, e a força do pico (0–1). */
export function alinhar(ref: Float32Array, rec: Float32Array, maxAtraso: number): { atraso: number; forca: number } {
  let n = 1; while (n < ref.length + maxAtraso) n <<= 1;
  const ar = new Float64Array(n), ai = new Float64Array(n), br = new Float64Array(n), bi = new Float64Array(n);
  ar.set(ref.subarray(0, Math.min(ref.length, n)));
  br.set(rec.subarray(0, Math.min(rec.length, n)));
  fft(ar, ai); fft(br, bi);
  for (let k = 0; k < n; k++) { const r = br[k] * ar[k] + bi[k] * ai[k], i = bi[k] * ar[k] - br[k] * ai[k]; br[k] = r; bi[k] = i; }
  fft(br, bi, true);
  let melhor = 0, m = -Infinity;
  for (let k = 0; k <= Math.min(maxAtraso, n - 1); k++) if (br[k] > m) { m = br[k]; melhor = k; }
  let ea = 0, eb = 0;
  for (let i = 0; i < ref.length; i++) ea += ref[i] * ref[i];
  for (let i = melhor; i < Math.min(rec.length, melhor + ref.length); i++) eb += rec[i] * rec[i];
  return { atraso: melhor, forca: m / (Math.sqrt(ea * eb) || 1) };
}

/** Ganho (dB) de cada terço de oitava e o ganho total entre o que foi enviado e o que voltou. */
export function transferencia(enviado: Audio, recebido: Audio): { total: number; tercos: Record<string, number> } {
  const a = espectroAbsoluto(canalForte(enviado), enviado.sr), b = espectroAbsoluto(canalForte(recebido), recebido.sr);
  const tercos: Record<string, number> = {};
  for (const fc of TERCOS) tercos[fc] = b[fc] - a[fc];
  return { total: nivelRms(recebido) - nivelRms(enviado), tercos };
}

function espectroAbsoluto(x: Float32Array, sr: number): Record<string, number> {
  const { f, P } = welch(trechosTocados(x, sr, 30), sr);
  const out: Record<string, number> = {};
  for (const fc of TERCOS) { let s = 0; for (let k = 0; k < P.length; k++) if (f[k] >= fc / 2 ** (1 / 6) && f[k] < fc * 2 ** (1 / 6)) s += P[k]; out[fc] = db(s); }
  return out;
}

/** RMS (dBFS) dos trechos tocados do canal mais forte. */
export function nivelRms(a: Audio): number {
  const x = trechosTocados(canalForte(a), a.sr, 30);
  let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i];
  return db(s / (x.length || 1));
}

/** Afinação média (cents em relação ao Lá 440) das notas sustentadas, por autocorrelação. null se não achar notas. */
export function afinacaoMedia(a: Audio): number | null {
  const x = canalForte(a), sr = a.sr, j = 4096, cents: number[] = [];
  const lim = Math.max(...rmsBlocos(x, j), 0) * deDb(-20);
  for (let i = 0; i + j <= x.length; i += j) {
    const b = x.subarray(i, i + j);
    let e = 0; for (let k = 0; k < j; k++) e += b[k] * b[k];
    if (Math.sqrt(e / j) < lim) continue;
    const minL = Math.floor(sr / 700), maxL = Math.floor(sr / 75);
    const ac = new Float64Array(maxL + 2);
    for (let L = minL - 1; L <= maxL + 1; L++) { let s = 0; for (let k = 0; k + L < j; k++) s += b[k] * b[k + L]; ac[L] = s; }
    // primeiro pico forte (evita pular para a oitava de baixo)
    const teto = Math.max(...ac.subarray(minL, maxL + 1));
    let melhor = 0;
    for (let L = minL; L <= maxL; L++) if (ac[L] >= 0.9 * teto && ac[L] >= ac[L - 1] && ac[L] >= ac[L + 1]) { melhor = L; break; }
    if (!melhor || ac[melhor] / e < 0.6) continue;
    // interpolação parabólica para sair do lag inteiro
    const y0 = ac[melhor - 1], y1 = ac[melhor], y2 = ac[melhor + 1], den = y0 - 2 * y1 + y2;
    const lag = melhor + (den ? 0.5 * (y0 - y2) / den : 0);
    const f0 = sr / lag, c = 1200 * Math.log2(f0 / 440);
    cents.push(((c % 100) + 150) % 100 - 50);
  }
  return cents.length >= 3 ? mediana(cents) : null;
}

// ------------------------------------------------------------------ WAV (float32)
export function wavFloat32(a: Audio): ArrayBuffer {
  const k = a.canais.length, n = a.canais[0].length, buf = new ArrayBuffer(44 + n * k * 4), v = new DataView(buf);
  const txt = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  txt(0, 'RIFF'); v.setUint32(4, 36 + n * k * 4, true); txt(8, 'WAVE'); txt(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 3, true); v.setUint16(22, k, true); v.setUint32(24, a.sr, true);
  v.setUint32(28, a.sr * k * 4, true); v.setUint16(32, k * 4, true); v.setUint16(34, 32, true);
  txt(36, 'data'); v.setUint32(40, n * k * 4, true);
  let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) { v.setFloat32(o, a.canais[c][i], true); o += 4; }
  return buf;
}

/** Lê WAV PCM 16/24/32 bits ou float32. */
export function lerWav(buf: ArrayBuffer): Audio {
  const v = new DataView(buf), u8 = new Uint8Array(buf);
  const txt = (o: number) => String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]);
  if (txt(0) !== 'RIFF' || txt(8) !== 'WAVE') throw new Error('não é um arquivo WAV');
  let o = 12, fmt = 1, k = 2, sr = 44100, bits = 16, dados = -1, tam = 0;
  while (o + 8 <= buf.byteLength) {
    const id = txt(o), t = v.getUint32(o + 4, true);
    if (id === 'fmt ') { fmt = v.getUint16(o + 8, true); k = v.getUint16(o + 10, true); sr = v.getUint32(o + 12, true); bits = v.getUint16(o + 22, true); if (fmt === 0xfffe) fmt = v.getUint16(o + 32, true); }
    if (id === 'data') { dados = o + 8; tam = Math.min(t, buf.byteLength - dados); break; }
    o += 8 + t + (t & 1);
  }
  if (dados < 0) throw new Error('WAV sem dados');
  const bpa = bits / 8, n = Math.floor(tam / (bpa * k));
  const canais = Array.from({ length: k }, () => new Float32Array(n));
  for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) {
    const p = dados + (i * k + c) * bpa;
    canais[c][i] = fmt === 3 ? v.getFloat32(p, true)
      : bits === 16 ? v.getInt16(p, true) / 32767
      : bits === 24 ? (((u8[p + 2] << 24) | (u8[p + 1] << 16) | (u8[p] << 8)) >> 8) / 8388607
      : bits === 32 ? v.getInt32(p, true) / 2147483647 : (u8[p] - 128) / 127;
  }
  return { sr, canais };
}

/** WAV PCM 16 bits (para guardar os re-amps sem ocupar muito espaço). */
export function wavPcm16(a: Audio): ArrayBuffer {
  const k = a.canais.length, n = a.canais[0].length, buf = new ArrayBuffer(44 + n * k * 2), v = new DataView(buf);
  const txt = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  txt(0, 'RIFF'); v.setUint32(4, 36 + n * k * 2, true); txt(8, 'WAVE'); txt(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, k, true); v.setUint32(24, a.sr, true);
  v.setUint32(28, a.sr * k * 2, true); v.setUint16(32, k * 2, true); v.setUint16(34, 16, true);
  txt(36, 'data'); v.setUint32(40, n * k * 2, true);
  let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) { v.setInt16(o, Math.max(-32767, Math.min(32767, Math.round(a.canais[c][i] * 32767))), true); o += 2; }
  return buf;
}
