// MIDI para a MK300 (USB-MIDI). A pedaleira só recebe. Tabela oficial: docs/10 § MIDI.
import { pcDoSlot } from '../../shared/medicao';
import { espera } from './audio';

export type ModoUsb = 'nor' | 'no' | 'resample' | 'dry';
const MODO: Record<ModoUsb, number> = { nor: 0, no: 1, resample: 2, dry: 3 };
export const NOME_MODO: Record<ModoUsb, string> = { nor: 'Nor', no: 'No', resample: 'Resample', dry: 'Dry' };

export class Midi {
  private constructor(private saida: MIDIOutput) {}
  /** estado que o app mandou por último (a pedaleira não responde, então é o que sabemos) */
  modo: ModoUsb | null = null;
  recVol: number | null = null;

  get nome() { return this.saida.name ?? 'MK300'; }

  static async abrir(): Promise<Midi> {
    if (!navigator.requestMIDIAccess) throw new Error('Este navegador não tem MIDI. Use o Brave, Chrome ou Edge.');
    let acesso: MIDIAccess;
    try { acesso = await navigator.requestMIDIAccess({ sysex: false }); }
    catch { throw new Error('O navegador bloqueou o MIDI. No Brave: clique no ícone do cadeado ao lado do endereço → Dispositivos MIDI → Permitir, e recarregue.'); }
    const saida = [...acesso.outputs.values()].find((o) => /mk[\s-]?300/i.test(o.name ?? ''));
    if (!saida) throw new Error('A porta MIDI da MK300 não apareceu. Confira o cabo USB e recarregue a página.');
    await saida.open();
    return new Midi(saida);
  }

  async cc(n: number, v: number) {
    this.saida.send([0xb0, n & 0x7f, Math.max(0, Math.min(127, Math.round(v)))]);
    await espera(40);
  }

  /** CC59: Nor / No / Resample / Dry. Espera a pedaleira trocar. */
  async usbAudio(m: ModoUsb, esperaMs = 350) {
    await this.cc(59, MODO[m]);
    this.modo = m;
    await espera(esperaMs);
  }

  /** CC61: USB Rec Vol (0–100, 50 = 0 dB). */
  async usbRecVol(v: number, esperaMs = 200) {
    await this.cc(61, v);
    this.recVol = v;
    await espera(esperaMs);
  }

  /** CC60: volume do BT e da USB (0–100). */
  async btUsbVol(v: number) { await this.cc(60, v); }

  /** CC0 (banco) + Program Change. */
  async preset(slot: number, desloc: 0 | 1 = 0, esperaMs = 1200) {
    const { banco, pc } = pcDoSlot(slot, desloc);
    await this.cc(0, banco);
    this.saida.send([0xc0, pc & 0x7f]);
    await espera(esperaMs);
  }
}
