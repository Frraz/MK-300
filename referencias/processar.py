"""Baixa as referências de referencias.json e separa a guitarra (Demucs htdemucs_6s).

Rodar com o Python do ambiente de áudio (docs/21; a pasta de cada sistema está em plataforma.py):
    /opt/mk300-audio/venv/bin/python -I referencias/processar.py [chave ...]          # Ubuntu
    C:/mk300-audio/venv/Scripts/python.exe -I referencias/processar.py [chave ...]    # Windows

Saída em referencias/audio/<chave>/ (fora do git, só para uso pessoal):
    mix.wav      a música inteira, 44,1 kHz estéreo
    guitarra.wav a guitarra separada
    resto.wav    todo o resto (bateria, baixo, voz...)
"""
import json
import shutil
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg

RAIZ = Path(__file__).resolve().parent
sys.path.insert(0, str(RAIZ))
from plataforma import ENV, binario  # noqa: E402

AUDIO = RAIZ / "audio"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def rodar(cmd):
    print("  $", " ".join(str(c) for c in cmd[:6]), "...", flush=True)
    subprocess.run([str(c) for c in cmd], check=True, env=ENV)


def baixar(ref, pasta):
    mix = pasta / "mix.wav"
    if mix.exists():
        return mix
    bruto = pasta / "bruto"
    bruto.mkdir(parents=True, exist_ok=True)
    rodar([binario("yt-dlp"), "--no-warnings", "--no-playlist", "-f", "bestaudio",
           "-o", str(bruto / "original.%(ext)s"), "https://www.youtube.com/watch?v=" + ref["id"]])
    original = next(bruto.iterdir())
    rodar([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", "-i", original,
           "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mix])
    shutil.rmtree(bruto)
    return mix


def separar(mix, pasta):
    guitarra = pasta / "guitarra.wav"
    if guitarra.exists():
        return
    saida = pasta / "demucs"
    rodar([binario("python"), "-I", "-m", "demucs", "-n", "htdemucs_6s", "--two-stems", "guitar",
           "-j", "2", "-o", saida, mix])
    feito = saida / "htdemucs_6s" / "mix"
    shutil.move(feito / "guitar.wav", guitarra)
    shutil.move(feito / "no_guitar.wav", pasta / "resto.wav")
    shutil.rmtree(saida)


def main():
    refs = json.loads((RAIZ / "referencias.json").read_text(encoding="utf-8"))["referencias"]
    pedidas = set(sys.argv[1:])
    for ref in refs:
        if pedidas and ref["chave"] not in pedidas:
            continue
        pasta = AUDIO / ref["chave"]
        pasta.mkdir(parents=True, exist_ok=True)
        print(f"== {ref['chave']}: {ref['musica']}", flush=True)
        try:
            separar(baixar(ref, pasta), pasta)
        except subprocess.CalledProcessError as erro:
            print(f"  FALHOU: {erro}", flush=True)


if __name__ == "__main__":
    main()
