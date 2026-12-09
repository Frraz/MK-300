// Formato .dzh da M-VAVE MK-300 (arquivo do "Share current preset" do M-EFCS).
// Camada BRUTA: só posições e números, sem interpretar unidades (isso fica em dzh-mapa.ts).
// Mapa e origem de cada campo: docs/19-formato-dzh.md.
//
// Um preset = 448 bytes:
//   0x000  nome (ASCII, completado com zeros)              ✔
//   0x014  cabeçalho, 12 bytes: LED B,G,R (0x14) · Vol (0x18) · BPM (0x1a) · Pan int16 (0x1c)  ✔
//   0x020  ordem da cadeia: 11 ids de módulo                ✔
//   0x02b  liga/desliga por id (0/1)                        ✔
//   0x036  índice do modelo por id                          ✔
//   0x041  1 byte desconhecido (sempre 0 até agora)
//   0x042  parâmetros: 11 blocos × 12 int16 LE (ordem de tela) ✔
//   0x14a  footswitches FS1, FS2, CtrlA, CtrlB: 4 × 6 bytes  ✔ (clique/segurar/máscara)
//   0x162  pedais e knobs: 7 × 8 bytes                      ✔ (P1 A, P1 B, KNOB1–3; Pedal 2 ❓)
//   0x1bf  0x45 ('E') nos arquivos AM4 e no da pedaleira V076; 0 nos AM3 antigos. Mantido do arquivo-base.
// Ids internos dos módulos: WAH0 FX1 GATE2 DS3 AMP4 CAB5 EQ6 MOD7 DLY8 REV9 VOL10.

export const TAM = 448;
export const MODULOS_DZH = ['WAH', 'FX', 'GATE', 'DS', 'AMP', 'CAB', 'EQ', 'MOD', 'DLY', 'REV', 'VOL'] as const;
export type ModDzh = (typeof MODULOS_DZH)[number];

export const OFS = {
  nome: 0x00, nomeTam: 0x14,
  cabecalho: 0x14, cabecalhoTam: 12,
  cadeia: 0x20, ligado: 0x2b, modelo: 0x36, x41: 0x41,
  params: 0x42, bloco: 24, porBloco: 12,
  resto: 0x14a, fim: 0x1bf,
  // dentro do cabeçalho (confirmados com as exportações dos presets 1–18, ver docs/19-formato-dzh.md)
  vol: 0x18, bpm: 0x1a, pan: 0x1c,
  // footswitches FS1, FS2, CtrlA, CtrlB: 4 registros × 6 bytes =
  //   função do clique u8, função do segurar u8, máscara de blocos do clique u16 (1 << id), u16 (❓ do segurar)
  botoes: 0x14a, botaoTam: 6,
  // pedais e knobs: 7 registros × 8 bytes = módulo u8, modelo u8, parâmetro u16, mín. u16, máx. u16
  controles: 0x162, controleTam: 8,
} as const;
export const MARCA_FIM = 0x45;
const N = MODULOS_DZH.length;

export interface PresetDzh {
  nome: string;
  /** bytes 0x14–0x1f, crus */
  cabecalho: number[];
  /** ids de módulo na ordem da cadeia */
  cadeia: number[];
  ligado: boolean[];
  modelo: number[];
  /** params[id][0..11], int16 com sinal */
  params: number[][];
  /** os 448 bytes originais: base para regravar sem perder o que ainda não entendemos */
  bruto: Uint8Array;
}

function dv(b: Uint8Array) { return new DataView(b.buffer, b.byteOffset, b.byteLength); }

export function lerPreset(bytes: Uint8Array): PresetDzh {
  if (bytes.length !== TAM) throw new Error(`Um preset .dzh tem ${TAM} bytes; este tem ${bytes.length}.`);
  const v = dv(bytes);
  let nome = '';
  for (let i = 0; i < OFS.nomeTam && bytes[i]; i++) nome += String.fromCharCode(bytes[i]);
  const params: number[][] = [];
  for (let m = 0; m < N; m++) {
    const linha: number[] = [];
    for (let k = 0; k < OFS.porBloco; k++) linha.push(v.getInt16(OFS.params + m * OFS.bloco + k * 2, true));
    params.push(linha);
  }
  return {
    nome,
    cabecalho: [...bytes.subarray(OFS.cabecalho, OFS.cabecalho + OFS.cabecalhoTam)],
    cadeia: [...bytes.subarray(OFS.cadeia, OFS.cadeia + N)],
    ligado: [...bytes.subarray(OFS.ligado, OFS.ligado + N)].map((x) => x !== 0),
    modelo: [...bytes.subarray(OFS.modelo, OFS.modelo + N)],
    params,
    bruto: bytes.slice(),
  };
}

/** Grava os campos conhecidos por cima de `p.bruto` (ou de `base`). Tudo o que não é campo conhecido fica igual. */
export function gravarPreset(p: PresetDzh, base: Uint8Array = p.bruto): Uint8Array {
  if (base.length !== TAM) throw new Error('Arquivo-base inválido.');
  const b = base.slice();
  const v = dv(b);
  if (!/^[\x20-\x7e]*$/.test(p.nome)) throw new Error('O nome só pode ter letras sem acento, números e símbolos simples.');
  if (p.nome.length > OFS.nomeTam) throw new Error(`Nome com mais de ${OFS.nomeTam} caracteres.`);
  // O nome é reescrito inteiro (zeros depois do texto), como nos arquivos da pedaleira.
  for (let i = 0; i < OFS.nomeTam; i++) b[OFS.nome + i] = i < p.nome.length ? p.nome.charCodeAt(i) : 0;
  b.set(p.cabecalho, OFS.cabecalho);
  b.set(p.cadeia, OFS.cadeia);
  b.set(p.ligado.map((x) => (x ? 1 : 0)), OFS.ligado);
  b.set(p.modelo, OFS.modelo);
  for (let m = 0; m < N; m++)
    for (let k = 0; k < OFS.porBloco; k++) v.setInt16(OFS.params + m * OFS.bloco + k * 2, p.params[m][k], true);
  return b;
}

/** Arquivo com vários presets (backup "Share all presets" ou os de fábrica): N × 448 bytes, às vezes + "PATCHEND". */
export function lerVarios(bytes: Uint8Array): { presets: PresetDzh[]; sobra: Uint8Array } {
  const n = Math.floor(bytes.length / TAM);
  if (!n) throw new Error('Arquivo pequeno demais para conter um preset.');
  const presets: PresetDzh[] = [];
  for (let i = 0; i < n; i++) presets.push(lerPreset(bytes.subarray(i * TAM, (i + 1) * TAM)));
  return { presets, sobra: bytes.slice(n * TAM) };
}

/** Diferenças byte a byte entre dois presets (para descobrir posições comparando exportações). */
export function diferencas(a: Uint8Array, b: Uint8Array): { ofs: number; a: number; b: number }[] {
  const r: { ofs: number; a: number; b: number }[] = [];
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] !== b[i]) r.push({ ofs: i, a: a[i], b: b[i] });
  return r;
}
