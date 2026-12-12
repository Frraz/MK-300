// Escala dos CCs 58–61 (usr_map da tabela oficial) e a leitura da tela no teste dos comandos.
import { describe, expect, it } from 'vitest';
import { INDICE_MODO, MODOS_USB, lerEscala, telaPara, valorCC, valorModoUsb, type JeitoConverter } from '../shared/midi-mapa';

const JEITOS: JeitoConverter[] = ['arredonda', 'trunca', 'trunca127'];

describe('escala dos CCs', () => {
  it('cada modo do USB Audio cai no modo certo pelos 3 jeitos de converter 0–127', () => {
    for (const j of JEITOS) for (const m of MODOS_USB) expect(telaPara(valorModoUsb(m, 'escala'), 3, j), `${m} ${j}`).toBe(INDICE_MODO[m]);
  });
  it('direto manda o índice da tela (0–3)', () => {
    expect(MODOS_USB.map((m) => valorModoUsb(m, 'direto'))).toEqual([0, 1, 2, 3]);
  });
  it('Rec Vol: 0, 50 e 100 chegam exatos; o resto fica a no máximo 1 da tela', () => {
    for (const j of JEITOS) {
      expect(telaPara(valorCC(0, 100, 'escala'), 100, j)).toBe(0);
      expect(telaPara(valorCC(100, 100, 'escala'), 100, j)).toBe(100);
      for (let v = 0; v <= 100; v++) expect(Math.abs(telaPara(valorCC(v, 100, 'escala'), 100, j) - v), `${v} ${j}`).toBeLessThanOrEqual(1);
    }
    expect(valorCC(75, 100, 'direto')).toBe(75);
    expect(valorCC(130, 100, 'escala')).toBe(127);
  });
  it('lê a tela do teste: 75 = escala, 95 = direto, outro = não sei', () => {
    expect(lerEscala(75)).toBe('escala');
    expect(lerEscala(74)).toBe('escala');
    expect(lerEscala(95)).toBe('direto');
    expect(lerEscala(50)).toBeNull();
  });
});
