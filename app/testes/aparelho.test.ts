// A pedaleira tem nomes diferentes em cada sistema; o Bluetooth dela não pode ser escolhido no lugar da USB.
import { describe, expect, it } from 'vitest';
import { acharMidi, acharSom } from '../shared/aparelho.ts';

const nome = (s: string) => s;

describe('achar a MK-300', () => {
  it('Ubuntu: pelo nome MK300', () => {
    expect(acharSom(['Áudio interno', 'MK300 Estéreo analógico'], nome)).toBe('MK300 Estéreo analógico');
    expect(acharMidi(['Midi Through Port-0', 'MK300 MIDI 1'], nome)).toBe('MK300 MIDI 1');
  });
  it('Windows: USB-Audio e USB-Midi, e não o Bluetooth', () => {
    expect(acharSom(['Fones de ouvido (MK300)', 'Alto-falantes (Realtek(R) Audio)', 'Alto-falantes (2- USB-Audio)'], nome)).toBe('Alto-falantes (2- USB-Audio)');
    expect(acharSom(['Alto-falantes (USB-Audio) (1234:0001)', 'Alto-falantes (2- USB-Audio) (3654:7756)'], nome)).toBe('Alto-falantes (2- USB-Audio) (3654:7756)');
    expect(acharMidi(['Microsoft GS Wavetable Synth', 'MK300_BLE (Bluetooth MIDI OUT)', 'USB-Midi'], nome)).toBe('USB-Midi');
  });
  it('sem a pedaleira: nada', () => {
    expect(acharSom(['Alto-falantes (Realtek(R) Audio)'], nome)).toBeNull();
    expect(acharMidi(['MK300_BLE (Bluetooth MIDI OUT)'], nome)).toBeNull();
  });
});
