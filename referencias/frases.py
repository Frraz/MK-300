"""Monta as frases secas de teste (solo, base, limpo) a partir de gravações profissionais prontas.

    <python do ambiente, ver plataforma.py> -I referencias/frases.py

Entrada: <ambiente>/frases/idmt/ (IDMT-SMT-Guitar V2, Fraunhofer IDMT, https://zenodo.org/records/7544110,
licença CC BY-NC-ND 4.0: só uso pessoal; nem o original nem as montagens vão para o git).
Saída: referencias/audio/_frases/<frase>.wav (mono, 44,1 kHz) e frases.json com a origem de cada pedaço.

Solo, base e limpo ficam no nível da sua guitarra já com o ganho do re-amp (medicao/perfil-guitarra.json),
para o amp saturar como saturaria com você tocando. Nenhum som é tocado aqui.
"""
import json
import sys
from pathlib import Path

import numpy as np
from scipy.io import wavfile

RAIZ = Path(__file__).resolve().parent
PROJ = RAIZ.parent
sys.path.insert(0, str(PROJ / "medicao"))
sys.path.insert(0, str(RAIZ))
from medir import ler_wav, nivel_ativo  # noqa: E402
from medir_ref import bandas  # noqa: E402
from plataforma import AMBIENTE  # noqa: E402

IDMT = AMBIENTE / "frases/idmt/IDMT-SMT-GUITAR_V2"
SAIDA = RAIZ / "audio/_frases"
SR = 44100
PAUSA = 0.35  # s entre pedaços


def lick(nome, fim=None):
    return IDMT / "dataset2/audio" / f"{nome}.wav", 0.0, fim


def peca(genero, nome, bpm, compassos):
    """dataset4: 1 compasso de silêncio + 2 de contagem (notas mortas) antes da música (4/4)."""
    ini = 12 * 60 / bpm
    return (IDMT / f"dataset4/Career SG/slow/{genero}/audio/{nome}_{bpm}BPM.wav", ini, ini + compassos * 240 / bpm)


# LP = Gibson Les Paul, K = palheta; B bend, V vibrato, S slide, H harmônico, N normal.
FRASES = {
    "solo-cantado": [lick("LP_Lick4_KBSH"), lick("LP_Lick6_KHBV"), lick("LP_Lick4_KN")],
    "solo-medio": [lick("LP_Lick2_KVSH"), lick("LP_Lick5_KBVDN")],
    "base-pesada": [peca("metal", "metal_7", 75, 3), peca("metal", "metal_3", 100, 4)],
    "base-rock": [peca("rock_blues", "rock_3", 100, 4), peca("rock_blues", "rock_7", 100, 4)],
    "limpo": [lick("LP_Lick8_KN")],
    # curta, com tudo junto, para a biblioteca de sons (biblioteca.py): cada amp toca esta uma vez por ajuste
    "biblioteca": [lick("LP_Lick6_KHBV"), peca("metal", "metal_3", 100, 2), peca("rock_blues", "rock_7", 100, 2), lick("LP_Lick8_KN", 6.0)],
}
PARTES = {"biblioteca": ["solo", "base-pesada", "base-rock", "limpo"]}


def aparar(x):
    """Tira o silêncio do começo e do fim e suaviza as pontas."""
    j = int(0.02 * SR)
    r = np.array([np.sqrt(np.mean(x[i:i + j] ** 2)) for i in range(0, len(x) - j, j)])
    vivo = np.where(r > r.max() * 10 ** (-40 / 20))[0]
    y = x[max(0, vivo[0] * j - j):(vivo[-1] + 2) * j].copy()
    n = int(0.01 * SR)
    y[:n] *= np.linspace(0, 1, n)
    y[-n:] *= np.linspace(1, 0, n)
    return y


def main():
    perfil = json.loads((PROJ / "medicao/perfil-guitarra.json").read_text(encoding="utf-8"))
    alvo = perfil["nivelDi"] + perfil["ganhoAplicado"]
    SAIDA.mkdir(parents=True, exist_ok=True)
    ficha = {}
    for nome, pedacos in FRASES.items():
        partes = []
        for arq, ini, fim in pedacos:
            sr, x = ler_wav(arq)
            assert sr == SR, (arq, sr)
            x = x.mean(axis=1)[int(ini * SR):None if fim is None else int(fim * SR)]
            x = aparar(x)
            partes += [x * 10 ** ((alvo - nivel_ativo(x[:, None])) / 20), np.zeros(int(PAUSA * SR))]
        y = np.concatenate(partes[:-1])
        marcos, t = {}, 0.0
        for rotulo, som, pausa in zip(PARTES.get(nome, []), partes[::2], partes[1::2]):
            marcos[rotulo] = [round(t, 3), round(t + len(som) / SR, 3)]
            t += (len(som) + len(pausa)) / SR
        ganho = min(0.0, 20 * np.log10(0.98 / np.abs(y).max()))
        y = y * 10 ** (ganho / 20)
        wavfile.write(SAIDA / f"{nome}.wav", SR, y.astype(np.float32))
        _, faixas, cent = bandas(y, SR)
        ficha[nome] = {"origem": [p[0].name for p in pedacos], "segundos": round(len(y) / SR, 1),
                       "centroide": round(cent), "faixas": faixas, "abaixoDoAlvo": round(-ganho, 2)}
        if marcos:
            ficha[nome]["partes"] = marcos  # segundos: onde começa e acaba cada tipo de som
        print(f"{nome:13} {len(y) / SR:5.1f} s  centróide {cent:4.0f}  nível {nivel_ativo(y[:, None]):.1f} (alvo {alvo:.1f})",
              {k: round(v) for k, v in faixas.items()})
    print("sua guitarra ", "        centróide", round(perfil["centroideHz"]), {k: round(v) for k, v in perfil["faixas"].items()})
    (SAIDA / "frases.json").write_text(json.dumps(ficha, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
