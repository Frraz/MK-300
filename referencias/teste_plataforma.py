"""Testes de plataforma.py, sem pedaleira: simulam o Ubuntu e o Windows em qualquer dos dois.

    <python do ambiente> -I referencias/teste_plataforma.py
"""
import subprocess
import sys
import types
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import plataforma as pl  # noqa: E402

PORTAS_WIN = ["Microsoft GS Wavetable Synth 0", "MK300_BLE (Bluetooth MIDI OUT) 1", "USB-Midi 2"]


class AcharUm(unittest.TestCase):
    def test_ignora_o_bluetooth(self):
        self.assertEqual(pl.achar_um(PORTAS_WIN, pl.WIN_MIDI, "MIDI"), 2)

    def test_para_com_nenhuma_ou_duas(self):
        for nomes in ([], PORTAS_WIN[:2], PORTAS_WIN + ["USB-Midi 3"]):
            with self.assertRaises(SystemExit):
                pl.achar_um(nomes, pl.WIN_MIDI, "MIDI")


@mock.patch.object(pl, "WINDOWS", False)
class Ubuntu(unittest.TestCase):
    def test_porta_do_amidi(self):
        saida = "Dir Device    Name\nIO  hw:0,0,0  Outro\nIO  hw:1,0,0  MK300 MIDI 1\n"
        with mock.patch.object(subprocess, "run", return_value=types.SimpleNamespace(stdout=saida)):
            self.assertEqual(pl.abrir_midi(), "hw:1,0,0")

    def test_comando_do_amidi(self):
        with mock.patch.object(subprocess, "run") as run:
            pl.enviar_midi("hw:1,0,0", 0xB0, 59, 90)
        run.assert_called_once_with(["amidi", "-p", "hw:1,0,0", "-S", "B0 3B 5A"], check=True)

    def test_comandos_do_pipewire(self):
        with mock.patch.object(subprocess, "Popen") as popen, mock.patch.object(subprocess, "run") as run, \
                mock.patch.object(pl.time, "sleep"):
            pl.tocar_gravar("di.wav", "volta.wav", "ENT", "SAI")
        self.assertEqual(popen.call_args.args[0], ["pw-record", "--target", "ENT", "--rate", "44100", "--channels", "2",
                                                   "--format", "s24", "volta.wav"])
        run.assert_called_once_with(["pw-play", "--target", "SAI", "di.wav"], check=True)
        popen.return_value.terminate.assert_called_once()

    def test_programas(self):
        self.assertEqual(pl.binario("yt-dlp").relative_to(pl.AMBIENTE).as_posix(), "venv/bin/yt-dlp")


@mock.patch.object(pl, "WINDOWS", True)
class Windows(unittest.TestCase):
    def rtmidi(self, portas):
        saida = mock.Mock()
        saida.get_ports.return_value = portas
        return saida, types.SimpleNamespace(MidiOut=lambda: saida, SystemError=OSError)

    def test_abre_a_usb_e_manda_os_mesmos_bytes(self):
        saida, mod = self.rtmidi(PORTAS_WIN)
        with mock.patch.dict(sys.modules, rtmidi=mod):
            porta = pl.abrir_midi()
            pl.enviar_midi(porta, 0xB0, 59, 90)
        saida.open_port.assert_called_once_with(2)
        saida.send_message.assert_called_once_with([0xB0, 59, 90])

    def test_midi_ocupado_explica(self):
        saida, mod = self.rtmidi(PORTAS_WIN)
        saida.open_port.side_effect = OSError("em uso")
        with mock.patch.dict(sys.modules, rtmidi=mod), self.assertRaisesRegex(SystemExit, "Feche o M-EFCS"):
            pl.abrir_midi()

    def test_volume_baixo_para_sem_mudar(self):
        with mock.patch.object(pl, "volume_windows", return_value=40), self.assertRaisesRegex(SystemExit, "TIRE O FONE"):
            pl.volume_saida_100()

    def test_programas(self):
        self.assertEqual(pl.binario("yt-dlp").relative_to(pl.AMBIENTE).as_posix(), "venv/Scripts/yt-dlp.exe")


if __name__ == "__main__":
    unittest.main()
