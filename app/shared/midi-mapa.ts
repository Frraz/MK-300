// Valores dos CCs de sistema da MK300 (CC 58–61).
// A tabela oficial ("MK300 MIDI Control Mapping Table") diz: "Continuous values 0–127 are mapped via usr_map
// to the target parameter range". Ou seja, o CC59 (USB Audio, 0–3) e o CC61 (Rec Vol, 0–100) esperam 0–127.
// ❓ Até 11/12/2026 isso não tinha sido provado na unidade: o "teste dos comandos" (aba Medir, etapa 1)
// pergunta o que a tela mostra e decide entre 'escala' (0–127) e 'direto' (o valor da tela).

export type EscalaCC = 'escala' | 'direto';
export type ModoUsb = 'nor' | 'no' | 'resample' | 'dry';
export const MODOS_USB: ModoUsb[] = ['nor', 'no', 'resample', 'dry'];
export const NOME_MODO: Record<ModoUsb, string> = { nor: 'Nor', no: 'No', resample: 'Resample', dry: 'Dry' };
export const INDICE_MODO: Record<ModoUsb, number> = { nor: 0, no: 1, resample: 2, dry: 3 };

/** Na escala 0–127, um valor que cai no modo certo pelos 3 jeitos comuns de converter
 *  (arredondar v·3/127, truncar v·4/128, truncar v·3/127). */
const MODO_ESCALA: Record<ModoUsb, number> = { nor: 0, no: 53, resample: 90, dry: 127 };

export function valorModoUsb(m: ModoUsb, escala: EscalaCC): number {
  return escala === 'escala' ? MODO_ESCALA[m] : INDICE_MODO[m];
}

/** Valor do CC para mostrar `alvo` (0–max) na tela. */
export function valorCC(alvo: number, max: number, escala: EscalaCC): number {
  const a = Math.max(0, Math.min(max, alvo));
  return escala === 'escala' ? Math.round((a * 127) / max) : Math.round(a);
}

/** O que a tela mostraria para o valor `v` (0–127) numa faixa 0–max, por cada jeito de converter (para os testes). */
export type JeitoConverter = 'arredonda' | 'trunca' | 'trunca127';
export function telaPara(v: number, max: number, jeito: JeitoConverter): number {
  if (jeito === 'arredonda') return Math.round((v * max) / 127);
  if (jeito === 'trunca') return Math.min(max, Math.floor((v * (max + 1)) / 128));
  return Math.floor((v * max) / 127);
}

/** Teste da escala: o app manda o Rec Vol `alvo` já convertido para 0–127 e pergunta o número da tela.
 *  Mostra ~alvo → 'escala'; mostra o valor cru (≈ alvo·127/100) → 'direto'; outro → null (anotar e seguir com 'escala'). */
export function lerEscala(mostrado: number, alvo = 75): EscalaCC | null {
  const cru = valorCC(alvo, 100, 'escala');
  if (Math.abs(mostrado - alvo) <= 1) return 'escala';
  if (Math.abs(mostrado - Math.min(100, cru)) <= 1) return 'direto';
  return null;
}
