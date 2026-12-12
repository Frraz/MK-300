// garantirModo: confere o USB Audio pelo som e cai para "à mão" quando não bate. Pedaleira e áudio de mentira.
import { beforeAll, describe, expect, it } from 'vitest';
import type { Audio } from '../shared/analise-audio';
import { capacidadesVazias, type CapacidadesMidi } from '../shared/medicao';
import type { ModoUsb } from '../shared/midi-mapa';
import { energiaDaSonda, garantirModo, garantirRecVol, type Ctx } from '../src/medir/passos';
import { registro } from '../src/medir/registro';

beforeAll(() => { registro.gravarNoDisco = false; });

const SR = 44100;
/** áudio de mentira: devolve o que tocou (com 10 ms de atraso) quando `volta()` é verdade, senão um chiado baixo qualquer */
function motorFalso(volta: () => boolean) {
  return {
    ctx: { sampleRate: SR },
    async tocarEGravar(a: Audio, extra = 1) {
      const n = a.canais[0].length + Math.round(extra * SR), atraso = Math.round(0.01 * SR);
      const out = new Float32Array(n);
      if (volta()) out.set(a.canais[0], atraso);
      else for (let i = 0; i < n; i++) out[i] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 1e-4;
      return { sr: SR, canais: [out, out.slice()] };
    },
  };
}
function midiFalso() {
  return { modo: null as ModoUsb | null, recVol: null as number | null, enviados: [] as string[],
    async usbAudio(m: ModoUsb) { this.modo = m; this.enviados.push(m); },
    async usbRecVol(v: number) { this.recVol = v; this.enviados.push('rv' + v); } };
}
const ref = (volta: boolean) => ({ volta, forca: volta ? 0.9 : 0.05, nivel: -3, atrasoMs: 10 });
const capCom = (p: Partial<CapacidadesMidi>): CapacidadesMidi => ({ ...capacidadesVazias(), usbAudio: 'sim', retorno: { nor: ref(true), no: ref(false), resample: ref(true), dry: ref(false) }, ...p });

describe('garantirModo', () => {
  it('quando o som bate com a referência, não pede nada', async () => {
    const midi = midiFalso(), pedidos: string[] = [];
    const c = { motor: motorFalso(() => midi.modo === 'nor' || midi.modo === 'resample'), midi, desloc: 0, cap: capCom({}), pedirMao: async (t: string) => { pedidos.push(t); } } as unknown as Ctx;
    await garantirModo(c, 'dry', 0);
    expect(midi.enviados).toEqual(['dry']);
    expect(pedidos).toEqual([]);
  });
  it('o MIDI não trocou (o som continua voltando): pede para pôr em Dry à mão e confere de novo', async () => {
    const midi = midiFalso(), pedidos: string[] = [];
    let feitoAMao = false;
    const c = { motor: motorFalso(() => !feitoAMao), midi, desloc: 0, cap: capCom({}), pedirMao: async (t: string) => { pedidos.push(t); feitoAMao = true; } } as unknown as Ctx;
    await garantirModo(c, 'dry', 0);
    expect(pedidos).toEqual(['A pedaleira não está em Dry']);
  });
  it('sem como pedir e sem bater, dá erro claro', async () => {
    const midi = midiFalso();
    const c = { motor: motorFalso(() => true), midi, desloc: 0, cap: capCom({}) } as unknown as Ctx;
    await expect(garantirModo(c, 'dry', 0)).rejects.toThrow(/Dry/);
  });
  it('com o USB Audio "à mão", não manda MIDI: só pede uma vez por modo', async () => {
    const midi = midiFalso(), pedidos: string[] = [];
    const c = { motor: motorFalso(() => false), midi, desloc: 0, cap: capCom({ usbAudio: 'nao', retorno: undefined }), pedirMao: async (t: string) => { pedidos.push(t); } } as unknown as Ctx;
    await garantirModo(c, 'resample', 0);
    await garantirModo(c, 'resample', 0);
    expect(midi.enviados).toEqual([]);
    expect(pedidos).toEqual(['Coloque o USB Audio em Resample']);
    expect(midi.modo).toBe('resample');
  });
  it('Rec Vol "à mão" pede o valor; pelo MIDI só manda', async () => {
    const midi = midiFalso(), pedidos: string[] = [];
    const base = { motor: motorFalso(() => false), midi, desloc: 0, pedirMao: async (t: string) => { pedidos.push(t); } };
    await garantirRecVol({ ...base, cap: capCom({ recVol: 'nao' }) } as unknown as Ctx, 70);
    await garantirRecVol({ ...base, cap: capCom({ recVol: 'sim' }) } as unknown as Ctx, 60, 0);
    expect(pedidos).toEqual(['Coloque o USB Rec Vol em 70']);
    expect(midi.enviados).toEqual(['rv60']);
  });
});

describe('energiaDaSonda (o chiado voltou, mesmo transformado pelo preset?)', () => {
  const SR = 44100;
  // gravação de 1,3 s: [0, ini) antes do chiado chegar, [ini, fim) chiado, depois a cauda
  const gravacao = (fundo: number, chiado: number, cauda: number, ini = 0.3, durS = 0.4) => {
    const n = Math.round(1.3 * SR), x = new Float32Array(n);
    let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;
    for (let i = 0; i < n; i++) {
      const t = i / SR, a = t < ini ? fundo : t < ini + durS ? chiado : cauda;
      x[i] = a * rnd();
    }
    return { sr: SR, canais: [x, x.slice()] } as Audio;
  };
  const amp = (db: number) => (db <= -200 ? 0 : 10 ** (db / 20) * Math.sqrt(3));
  it('preset com caixa e efeitos: silêncio digital, chiado forte, cauda baixa → voltou', () => {
    expect(energiaDaSonda(gravacao(0, amp(-35), amp(-58)), 0.4).volta).toBe(true);
  });
  it('preset com reverb longo, mas partindo do silêncio digital → voltou', () => {
    expect(energiaDaSonda(gravacao(0, amp(-35), amp(-40)), 0.4).volta).toBe(true);
  });
  it('Dry com a guitarra tocando o tempo todo → não voltou', () => {
    expect(energiaDaSonda(gravacao(amp(-59), amp(-8), amp(-8)), 0.4).volta).toBe(false);
  });
  it('Dry quieto (só o chiado da guitarra) → não voltou', () => {
    expect(energiaDaSonda(gravacao(amp(-72), amp(-72), amp(-72)), 0.4).volta).toBe(false);
  });
});
