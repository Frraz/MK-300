"""Grava os presets 9–42 como estão na pedaleira, para disputarem com os sons novos (o "seu preset de hoje" de verdade).

    <python> -I referencias/atuais.py lista       # o que grava e quanto demora (não toca nada)
    <python> -I referencias/atuais.py gravar      # PEÇA O "PODE" ANTES: pedaleira só no USB, sem fone, amp ou caixa
    <python> -I referencias/atuais.py medir       # mede o que já foi gravado

Só liga e desliga blocos e troca de preset: nada é salvo na pedaleira. Retoma de onde parou.
A frase é a "biblioteca" (solo, base pesada, base rock e limpo), a mesma dos amps da biblioteca: as notas ficam iguais.
Cada preset é gravado de dois jeitos:
- salvo: todos os blocos que a ficha liga;
- seco: sem WAH, MOD, REV, DLY e sem Pitch shifter, para comparar com o som simulado.

Áudio: referencias/audio/_atuais/*.flac (fora do git). Medidas: referencias/medidas/atuais.json.
"""
import json
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.io import wavfile
from scipy.signal import correlate

RAIZ = Path(__file__).resolve().parent
PROJ = RAIZ.parent
sys.path.insert(0, str(PROJ / "medicao"))
sys.path.insert(0, str(RAIZ))
from plataforma import manter_acordado, tocar_gravar  # noqa: E402
from provas import CC_BLOCO, ligar_so  # noqa: E402
from simular import SR, com_marcas, mono, tirar_marcas  # noqa: E402
from varrer import cc, gravar_json, ler_json, ler_wav, medir_audio, preparar_pedaleira, program, provar_retorno  # noqa: E402

PASTA = RAIZ / "audio/_atuais"
FRASES = RAIZ / "audio/_frases"
SAIDA = RAIZ / "medidas/atuais.json"
SLOTS = range(9, 43)
AMBIENTE = {"WAH", "MOD", "REV", "DLY"}
TENTATIVAS = 3


def blocos(preset, jeito):
    ligados = {b for b in CC_BLOCO if preset["modulos"].get(b, {}).get("on")}
    if jeito == "seco":
        ligados -= AMBIENTE
        if preset["modulos"]["FX"].get("modelo") == "Pitch shifter":
            ligados -= {"FX"}
    return ligados


def tomadas():
    """[(chave, slot, blocos ligados)]. A última repete a primeira: a pedaleira e o PC mudaram no caminho?"""
    ps = {p["slot"]: p for p in json.loads((PROJ / "presets/presets.json").read_text(encoding="utf-8"))["presets"]}
    out = [(f"{s:03d}-{j}", s, blocos(ps[s], j)) for s in SLOTS if s in ps for j in ("seco", "salvo")]
    return out + [("fim-" + out[0][0], *out[0][1:])]


def alinhar(y, enviado, n):
    """Plano B das marcas (chiado, gate ou eco as escondem): acha o atraso pelo volume ao longo do tempo. Precisão de ~5 ms."""
    p = SR // 200
    env = lambda v: np.sqrt(np.add.reduceat(mono(v) ** 2, np.arange(0, len(v) - p, p)))  # noqa: E731
    a, b = env(y), env(enviado)
    atraso = max(0, int(correlate(a - a.mean(), b - b.mean(), "full").argmax()) - len(b) + 1) * p
    folga = int(0.3 * SR)  # como em tirar_marcas: o som começa 0,3 s depois do corte
    ini = max(0, atraso + (len(enviado) - SR // 5 - n) // 2 - folga)
    return mono(y)[ini:ini + n + folga]


def gravar():
    PASTA.mkdir(parents=True, exist_ok=True)
    x = ler_wav(FRASES / "biblioteca.wav")[1].mean(axis=1)
    enviado, arq, bruto = com_marcas(x), PASTA / "_enviar.wav", PASTA / "_volta.wav"
    wavfile.write(arq, SR, enviado.astype(np.float32))
    dados = ler_json(SAIDA, {"tomadas": {}})
    faltam = [t for t in tomadas() if t[0] not in dados["tomadas"] or not (PASTA / f"{t[0]}.flac").exists()]
    solta, porta = manter_acordado(), None
    try:
        porta, entrada, saida = preparar_pedaleira()
        program(porta, 42)
        time.sleep(1.5)
        provar_retorno(porta, entrada, saida, FRASES / "biblioteca.wav")
        t0 = time.time()
        for i, (chave, slot, ligados) in enumerate(faltam, 1):
            for vez in range(1, TENTATIVAS + 1):
                program(porta, slot)
                time.sleep(1.2)
                ligar_so(porta, ligados)
                aviso = tocar_gravar(arq, bruto, entrada, saida)
                y = ler_wav(bruto)[1].mean(axis=1)
                pico = float(20 * np.log10(np.abs(y).max() + 1e-9))
                if pico < -80:
                    sys.exit(f"{chave}: voltou silêncio. Parei; rodando de novo, continua daqui.")
                som, erro = tirar_marcas(y, len(x))
                certo = erro is not None and abs(erro) <= 2
                if certo and not aviso:
                    break
            if not certo:
                som = alinhar(y, enviado, len(x))
            sf.write(str(PASTA / f"{chave}.flac"), som, SR, subtype="PCM_24")
            dados["tomadas"][chave] = {"slot": slot, "blocos": sorted(ligados), "pico": round(pico, 1), "marcas": certo, "aviso": aviso,
                                       "quando": time.strftime("%Y-%m-%d %H:%M")}
            gravar_json(SAIDA, dados)
            resta = (time.time() - t0) / i * (len(faltam) - i) / 60
            print(f"{i}/{len(faltam)} {chave} pico {pico:.1f} dBFS{'' if certo else ' (sem marcas)'}{' ⚠️ estourou' if pico > -0.2 else ''}"
                  f"  faltam ~{resta:.0f} min", flush=True)
        program(porta, 42)
    finally:
        if porta is not None:
            cc(porta, 59, 0)  # USB Audio de volta para Nor
        solta()


def medir():
    """Volume e equilíbrio de cada parte da frase."""
    partes = json.loads((FRASES / "frases.json").read_text(encoding="utf-8"))["biblioteca"]["partes"]
    dados = ler_json(SAIDA, {"tomadas": {}})
    for chave, t in dados["tomadas"].items():
        x = sf.read(str(PASTA / f"{chave}.flac"))[0]
        t["partes"] = {nome: medir_audio(SR, np.column_stack([v, v])) for nome, (a, b) in partes.items()
                       for v in [x[int((0.3 + a) * SR):int((0.3 + b) * SR)]]}
    gravar_json(SAIDA, dados)
    a, b = (dados["tomadas"].get(k, {}).get("partes") for k in ("009-seco", "fim-009-seco"))
    if a and b:
        print("009 do fim - do começo (LUFS):", {k: round(b[k]["lufs"] - a[k]["lufs"], 2) for k in a if a[k] and b[k]})


if __name__ == "__main__":
    if sys.argv[1:] == ["lista"]:
        for c, s, b in tomadas():
            print(c, " ".join(sorted(b)))
        print(f"{len(tomadas())} gravações, ~{len(tomadas()) * 26 / 60:.0f} min")
    elif sys.argv[1:] == ["gravar"]:
        gravar()
        medir()
    elif sys.argv[1:] == ["medir"]:
        medir()
    else:
        sys.exit(__doc__)
