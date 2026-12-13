// MIDI para a MK300 (USB-MIDI). A pedaleira só recebe. Tabela oficial: docs/10 § MIDI.
// Toda mensagem enviada vai para o diário de diagnóstico (registro.ts), com o significado.
import { acharMidi } from '../../shared/aparelho';
import { pcDoSlot } from '../../shared/medicao';
import { NOME_MODO, valorCC, valorModoUsb, type EscalaCC, type ModoUsb } from '../../shared/midi-mapa';
import { espera } from './audio';
import { registro } from './registro';

export { NOME_MODO, type ModoUsb };
const hex = (b: number[]) => b.map((x) => x.toString(16).toUpperCase().padStart(2, '0')).join(' ');

export class Midi {
  private constructor(private saida: MIDIOutput) {}
  /** estado que o app mandou por último (a pedaleira não responde, então é o que sabemos) */
  modo: ModoUsb | null = null;
  recVol: number | null = null;
  /** como converter os CCs 58–61 (o teste dos comandos decide; sem teste, a escala 0–127 da tabela oficial) */
  escala: EscalaCC = 'escala';
  /** último preset que o app mandou abrir (ou que você confirmou ter escolhido à mão) */
  atual: number | null = null;
  /** pausa entre o banco (CC0) e o Program Change; a etapa 1 aumenta se a pedaleira ignorar o banco */
  pausaBanco = 300;
  /** false = a pedaleira ignora o banco (CC0) e os presets 129–160 só abrem à mão. null = ainda não testado */
  bancoFunciona: boolean | null = null;
  /** chamado quando um preset de 129–160 precisa ser escolhido à mão; rejeita se você cancelar */
  aoPedirMao?: (slot: number) => Promise<void>;

  get nome() { return this.saida.name ?? 'MK300'; }

  static async abrir(): Promise<Midi> {
    if (!navigator.requestMIDIAccess) throw new Error('Este navegador não tem MIDI. Use o Brave, Chrome ou Edge.');
    let acesso: MIDIAccess;
    try { acesso = await navigator.requestMIDIAccess({ sysex: false }); }
    catch { throw new Error('O navegador bloqueou o MIDI. No Brave: clique no ícone do cadeado ao lado do endereço → Dispositivos MIDI → Permitir, e recarregue.'); }
    const saidas = [...acesso.outputs.values()];
    registro.evento('midi', 'Portas MIDI de saída: ' + (saidas.map((o) => o.name).join(', ') || 'nenhuma'));
    const saida = acharMidi(saidas, (o) => o.name ?? '');
    if (!saida) throw new Error('A porta MIDI da MK300 não apareceu. Confira o cabo USB e recarregue a página.');
    await saida.open();
    registro.evento('midi', `Porta aberta: ${saida.name} (estado ${saida.state}, conexão ${saida.connection})`);
    return new Midi(saida);
  }

  private enviar(bytes: number[], significado: string) {
    this.saida.send(bytes);
    registro.evento('midi', `${hex(bytes)} → ${significado}`);
  }

  /** CC cru (0–127). */
  async cc(n: number, v: number, significado = `CC${n} = ${v}`) {
    const val = Math.max(0, Math.min(127, Math.round(v)));
    this.enviar([0xb0, n & 0x7f, val], significado);
    await espera(40);
  }

  /** CC59: Nor / No / Resample / Dry. Espera a pedaleira trocar. */
  async usbAudio(m: ModoUsb, esperaMs = 350) {
    const v = valorModoUsb(m, this.escala);
    await this.cc(59, v, `CC59 = ${v} → USB Audio ${NOME_MODO[m]} (${this.escala})`);
    this.modo = m;
    await espera(esperaMs);
  }

  /** CC61: USB Rec Vol (0–100 na tela, 50 = 0 dB). */
  async usbRecVol(alvo: number, esperaMs = 200) {
    const v = valorCC(alvo, 100, this.escala);
    await this.cc(61, v, `CC61 = ${v} → USB Rec Vol ${alvo} (${this.escala})`);
    this.recVol = alvo;
    await espera(esperaMs);
  }

  /** CC60: volume do BT e da USB (0–100 na tela). */
  async btUsbVol(alvo: number) {
    const v = valorCC(alvo, 100, this.escala);
    await this.cc(60, v, `CC60 = ${v} → BT&USB VOL ${alvo} (${this.escala})`);
  }

  /** CC0 (banco) + Program Change. Para 129–160 com o banco ignorado, pede para escolher à mão (se já não estiver nele). */
  async preset(slot: number, desloc: 0 | 1 = 0, esperaMs = 1200) {
    if (slot > 128 && this.bancoFunciona === false) {
      if (this.atual === slot) { registro.evento('midi', `Preset ${slot}: já está nele (escolhido à mão), nada enviado`); return; }
      if (!this.aoPedirMao) throw new Error(`Escolha o preset ${slot} na pedaleira: ela não aceita trocar de banco pelo MIDI.`);
      registro.evento('midi', `Preset ${slot}: a pedaleira ignora o banco; pedindo para escolher à mão`);
      await this.aoPedirMao(slot);
      this.atual = slot;
      return;
    }
    await this.enviarPreset(slot, desloc);
    await espera(esperaMs);
  }

  /** Só manda o CC0 + PC, sem as regras de "à mão" (usado no teste da etapa 1). */
  async enviarPreset(slot: number, desloc: 0 | 1 = 0) {
    const { banco, pc } = pcDoSlot(slot, desloc);
    await this.cc(0, banco, `CC0 = ${banco} → banco ${banco} (presets ${banco ? '129–160' : '1–128'})`);
    await espera(Math.max(0, this.pausaBanco - 40));
    this.enviar([0xc0, pc & 0x7f], `Program Change ${pc} → preset ${slot} (deslocamento ${desloc}, pausa ${this.pausaBanco} ms depois do banco)`);
    this.atual = slot;
  }
}
