"""O que muda entre o Windows e o Ubuntu nos scripts de áudio. Só este arquivo sabe em que sistema está.

- Pasta do ambiente (Python, Demucs, áudios): /opt/mk300-audio no Ubuntu, C:\\mk300-audio no Windows.
  A variável MK300_AUDIO troca a pasta.
- MIDI e som da pedaleira: amidi + PipeWire no Ubuntu, python-rtmidi + sounddevice (WASAPI) no Windows.

Se não achar exatamente uma MK-300, o script para: nunca toca em outra saída de som.

Conferir sem tocar nada:  <python do ambiente> -I referencias/plataforma.py
"""
import os
import subprocess
import sys
import time
from pathlib import Path

WINDOWS = sys.platform == "win32"
SR = 44100
PROJ = Path(__file__).resolve().parent.parent

AMBIENTE = Path(os.environ.get("MK300_AUDIO") or ("C:/mk300-audio" if WINDOWS else "/opt/mk300-audio"))
ENV = dict(os.environ, TORCH_HOME=str(AMBIENTE / "torch"), XDG_CACHE_HOME=str(AMBIENTE / "cache"))

# Nomes que o Windows dá à pedaleira na USB (V076). "MK300_BLE" é o Bluetooth e não serve.
WIN_MIDI = "USB-Midi"
WIN_AUDIO = "USB-Audio"

for _saida in (sys.stdout, sys.stderr):  # o terminal do Windows nem sempre é UTF-8
    if hasattr(_saida, "reconfigure"):
        _saida.reconfigure(encoding="utf-8", errors="replace")


def binario(nome):
    """Programa do ambiente de áudio (ex.: 'python', 'yt-dlp')."""
    return AMBIENTE / "venv" / (f"Scripts/{nome}.exe" if WINDOWS else f"bin/{nome}")


def achar_um(nomes, procurado, o_que):
    """Índice do único nome que contém `procurado`. Com nenhum ou mais de um, para."""
    achados = [i for i, n in enumerate(nomes) if procurado.lower() in n.lower()]
    if len(achados) != 1:
        lista = "\n".join("  - " + n for n in nomes) or "  (nada)"
        sys.exit(f"Esperava uma MK-300 em {o_que} (\"{procurado}\") e achei {len(achados)}. O que existe:\n{lista}\n"
                 "Confira o cabo USB e se a pedaleira está ligada.")
    return achados[0]


# ------------------------------------------------------------------ MIDI
def abrir_midi():
    """Porta para usar em enviar_midi()."""
    if WINDOWS:
        import rtmidi
        porta = rtmidi.MidiOut()
        i = achar_um(porta.get_ports(), WIN_MIDI, "MIDI")
        try:
            porta.open_port(i)
        except rtmidi.SystemError as erro:
            sys.exit(f"O MIDI da MK-300 está ocupado ({erro}). Feche o M-EFCS e a aba Medir e tente de novo.")
        return porta
    # rawmidi do ALSA (ex.: hw:1,0,0). O aseqsend (sequenciador) não chega na pedaleira
    # (testado em 12/12/2026: o modo USB Audio não mudava); o amidi, direto no rawmidi, chega.
    out = subprocess.run(["amidi", "-l"], capture_output=True, text=True).stdout
    for linha in out.splitlines():
        if "MK300" in linha:
            return linha.split()[1]
    sys.exit("MK-300 não aparece no MIDI (amidi -l). A pedaleira está ligada na USB?")


def enviar_midi(porta, *bytes_):
    if WINDOWS:
        porta.send_message(list(bytes_))
    else:
        subprocess.run(["amidi", "-p", porta, "-S", " ".join(f"{b:02X}" for b in bytes_)], check=True)


# ------------------------------------------------------------------ energia
def manter_acordado():
    """Impede o PC de dormir durante uma gravação longa. Devolve a função que desfaz."""
    if WINDOWS:
        import ctypes
        kernel = ctypes.windll.kernel32
        kernel.SetThreadExecutionState(0x80000001)  # contínuo + sistema ligado (a tela pode apagar)
        return lambda: kernel.SetThreadExecutionState(0x80000000)
    try:
        trava = subprocess.Popen(["systemd-inhibit", "--what=sleep:idle", "--why=Gravando a MK-300", "sleep", "infinity"])
    except FileNotFoundError:
        print("⚠️ Não consegui impedir o computador de dormir: confira a configuração de energia.")
        return lambda: None
    return trava.terminate


# ------------------------------------------------------------------ som
def audio_mk300():
    """(entrada, saída) da pedaleira, para tocar_gravar()."""
    if not WINDOWS:
        from medir import nos_mk300
        return nos_mk300()
    import sounddevice as sd
    wasapi = next(i for i, h in enumerate(sd.query_hostapis()) if "WASAPI" in h["name"])
    todos = [(i, d) for i, d in enumerate(sd.query_devices()) if d["hostapi"] == wasapi]

    def achar(campo, o_que):
        lista = [(i, d["name"]) for i, d in todos if d[campo] > 0]
        return lista[achar_um([n for _, n in lista], WIN_AUDIO, o_que)][0]
    return achar("max_input_channels", "entradas de som"), achar("max_output_channels", "saídas de som")


def volume_windows():
    """Volume (0 a 100) da saída da MK-300 no Windows, só leitura."""
    from pycaw.pycaw import AudioUtilities, EDataFlow
    saidas = AudioUtilities.GetAllDevices(data_flow=EDataFlow.eRender.value, device_state=1)
    v = saidas[achar_um([d.FriendlyName or "" for d in saidas], WIN_AUDIO, "saídas de som")].EndpointVolume
    return 0 if v.GetMute() else round(v.GetMasterVolumeLevelScalar() * 100)


def volume_saida_100():
    """O re-amp precisa do PC mandando o som em 100% (0 dB). No Windows só confere: quem aumenta é você."""
    if not WINDOWS:
        from medir import volume_saida_100 as no_linux
        return no_linux()
    v = volume_windows()
    if v < 100:
        sys.exit(f"O volume da saída USB-Audio no Windows está em {v}%. TIRE O FONE da pedaleira, ponha em 100% "
                 "(Configurações → Sistema → Som) e rode de novo.")


def tocar_gravar(di, destino, entrada, saida):
    """Toca o .wav `di` na pedaleira e grava a volta em `destino` (24 bits, estéreo, 44,1 kHz).

    Devolve o aviso de falha do sistema de som ("" se não houve). No Ubuntu não há aviso: confira pelas marcas (simular.py).
    """
    if WINDOWS:
        import numpy as np
        import sounddevice as sd
        import soundfile as sf
        x, sr = sf.read(str(di), dtype="float32", always_2d=True)
        if x.shape[1] == 1:
            x = np.repeat(x, 2, axis=1)
        # as mesmas folgas do Ubuntu: 0,6 s antes e 0,8 s depois
        x = np.vstack([np.zeros((int(0.6 * sr), 2), "float32"), x[:, :2], np.zeros((int(0.8 * sr), 2), "float32")])
        ajuste = sd.WasapiSettings(auto_convert=True)
        y = sd.playrec(x, samplerate=sr, channels=2, dtype="float32", device=(entrada, saida),
                       latency="high",  # com a folga padrão, às vezes somem 10 ms no meio (13/12/2026)
                       extra_settings=(ajuste, ajuste), blocking=True)
        sf.write(str(destino), y, sr, subtype="PCM_24")
        return str(sd.get_status() or "")
    rec = subprocess.Popen(["pw-record", "--target", entrada, "--rate", str(SR), "--channels", "2",
                            "--format", "s24", str(destino)], stderr=subprocess.DEVNULL)
    time.sleep(0.6)
    subprocess.run(["pw-play", "--target", saida, str(di)], check=True)
    time.sleep(0.8)
    rec.terminate()
    try:
        rec.wait(timeout=5)
    except subprocess.TimeoutExpired:
        rec.kill()
    return ""


if __name__ == "__main__":
    sys.path.insert(0, str(PROJ / "medicao"))
    print("Ambiente:", AMBIENTE)
    print("Som (entrada, saída):", audio_mk300())
    if WINDOWS:
        print("Volume da saída no Windows:", volume_windows(), "%")
        import rtmidi
        portas = rtmidi.MidiOut().get_ports()
        print("MIDI:", portas[achar_um(portas, WIN_MIDI, "MIDI")])
    else:
        print("MIDI:", abrir_midi())
