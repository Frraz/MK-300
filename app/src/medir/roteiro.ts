// Roteiro da gravação seca (o mesmo para todos os presets). Igual ao PARTES de medicao/medir.py.
// Acordes: casas da 6ª corda (Mi grave) até a 1ª (mi agudo); -1 = não toca, 0 = solta. Dedos: 1 indicador … 4 mindinho.
export interface Acorde { nome: string; casas: number[]; dedos: number[] }
export interface Parte { id: string; titulo: string; dica: string; acordes: Acorde[]; tab?: string[] }

const A = (nome: string, casas: number[], dedos: number[]): Acorde => ({ nome, casas, dedos });

export const PARTES: Parte[] = [
  {
    id: 'acordes', titulo: '1. Acordes abertos',
    dica: 'Toque cada acorde uma vez e deixe soar até quase sumir. Troque com calma: o silêncio entre eles não atrapalha. Se der, faça a sequência duas vezes.',
    acordes: [A('Em', [0, 2, 2, 0, 0, 0], [0, 2, 3, 0, 0, 0]), A('G', [3, 2, 0, 0, 0, 3], [2, 1, 0, 0, 0, 3]),
      A('C', [-1, 3, 2, 0, 1, 0], [0, 3, 2, 0, 1, 0]), A('D', [-1, -1, 0, 2, 3, 2], [0, 0, 0, 1, 3, 2])],
  },
  {
    id: 'power', titulo: '2. Power chords',
    dica: 'Só as cordas graves. Toque cada um 4 vezes com palm mute (a lateral da mão direita encostada nas cordas, perto da ponte: som abafado, "tchug") e depois 1 vez aberto, deixando soar.',
    acordes: [A('E5', [0, 2, -1, -1, -1, -1], [0, 1, 0, 0, 0, 0]), A('A5', [-1, 0, 2, -1, -1, -1], [0, 0, 1, 0, 0, 0]),
      A('G5', [3, 5, -1, -1, -1, -1], [1, 3, 0, 0, 0, 0])],
  },
  {
    id: 'solo', titulo: '3. Notas soltas (solo)',
    dica: 'Uma nota de cada vez, devagar, deixando cada uma soar. Repita a sequência 2 ou 3 vezes. Se quiser, balance a última nota (vibrato).',
    acordes: [],
    tab: ['e|---------------0---3---|', 'B|-------0---3-----------|', 'G|-0---2-----------------|'],
  },
];
