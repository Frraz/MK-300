// Como achar a MK-300 na USB pelo nome, no Ubuntu e no Windows (sem navegador: testável).
// Ubuntu: "MK300 …". Windows: "Alto-falantes (2- USB-Audio)" e "USB-Midi"; o Chrome e o Brave às vezes põem "(3654:7756)" no fim.
// O Bluetooth da pedaleira também se chama "MK300" / "MK300_BLE": ele só toca, com atraso, e não serve para medir.

const PREFERENCIAS_SOM = [/3654:7756/i, /\busb-audio\b/i, /mk[\s-]?300|jieli/i];
const PREFERENCIAS_MIDI = [/^(?:\d+- ?)?usb-midi\b/i, /mk[\s-]?300/i];
const BLUETOOTH = /bluetooth|_ble\b/i;

function achar<T>(lista: T[], nome: (x: T) => string, preferencias: RegExp[]): T | null {
  const usb = lista.filter((x) => !BLUETOOTH.test(nome(x)));
  for (const p of preferencias) {
    const achado = usb.find((x) => p.test(nome(x)));
    if (achado) return achado;
  }
  return null;
}

export const acharSom = <T>(lista: T[], nome: (x: T) => string) => achar(lista, nome, PREFERENCIAS_SOM);
export const acharMidi = <T>(lista: T[], nome: (x: T) => string) => achar(lista, nome, PREFERENCIAS_MIDI);
