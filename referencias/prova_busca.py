"""Prova da busca com resposta conhecida (docs/22, B2): um som da biblioteca finge ser a guitarra de uma música.

    <python> -I referencias/prova_busca.py montar       # 54 misturas: guitarra da biblioteca + banda de verdade
    <python> -I referencias/prova_busca.py separadores  # placar dos programas que separam a guitarra
    <python> -I referencias/prova_busca.py lista exame  # os arquivos do exame, para passar ao separadores.py
    <python> -I referencias/prova_busca.py exame <programa>  # o som certo fica entre os 3 primeiros de 100?
    <python> -I referencias/prova_busca.py exame <programa> separacao  # idem, descontando o erro do separador

Regra, escrita antes do exame (13/12/2026): passa o tipo de som em que o certo fica entre os 3 primeiros em 80% dos
casos. Os 18 amps foram divididos: 9 para escolher a medida (DESENVOLVER) e 9 só para o exame, que não foram olhados.

A guitarra vem das gravações real-… (18 amps com a caixa, em solo-medio, base-pesada e limpo): frases que a biblioteca
não usou. A banda vem do MUSDB18 (trechos de 7 s da parte "test", só para teste): bateria, baixo e voz gravados à parte.
Baixe o MUSDB18-7-STEMS.zip em https://zenodo.org/records/3270814 e ponha os .stem.mp4 de test/ em
<ambiente>/baixados/musdb7/test/. Áudio fora do git; placar em referencias/medidas/prova-separadores.json.
"""
import json
import subprocess
import sys
import time
from pathlib import Path

import imageio_ffmpeg
import numpy as np
import soundfile as sf

RAIZ = Path(__file__).resolve().parent
sys.path.insert(0, str(RAIZ))
from biblioteca import ler, plano  # noqa: E402
from medida_notas import FAIXAS, mono  # noqa: E402
from medida_timbre import aprender, distancias, espectro_timbre  # noqa: E402
from plataforma import AMBIENTE  # noqa: E402
from simular import aplicar, resposta, tirar_caminho, varredura  # noqa: E402

SR = 44100
BIBLIOTECA = RAIZ / "audio/_biblioteca"
PASTA = RAIZ / "audio/_provas/busca"
BANDAS = Path(AMBIENTE) / "baixados/musdb7/test"
# frase: (guitarra acima da banda em dB, partes da banda). Solo quase nunca divide espaço com a voz.
TIPOS = {"solo-medio": (0.0, ("bateria", "baixo")), "base-pesada": (-3.0, ("bateria", "baixo", "voz")),
         "limpo": (-6.0, ("bateria", "baixo", "voz"))}
FLUXO = {"bateria": 1, "baixo": 2, "voz": 4}  # ordem das faixas no .stem.mp4 (0 = tudo, 3 = outros, que pode ter guitarra)
AMPS_SEPARADORES = {"solo-medio": (1, 37, 81), "base-pesada": (43, 61, 93), "limpo": (13, 31, 69)}
AMPS = sorted(x["n"] for c in plano().values() for x in c[::6])
DESENVOLVER, EXAME = AMPS[::2], AMPS[1::2]
# s que a biblioteca nunca tocou: a outra metade da base-pesada e o começo do limpo também estão na frase dela
INEDITO = {"solo-medio": (0.3, 20.2), "base-pesada": (0.3, 9.8), "limpo": (4.0, 12.0)}
PARTE = {"solo-medio": (1, "solo"), "base-pesada": (1, "base-pesada"), "limpo": (0, "limpo")}  # boost e parte da biblioteca
PROGRAMAS = ("demucs", "sw", "becruily")


def db(x):
    return 10 * np.log10(np.mean(np.square(x)) + 1e-15)


def ler_faixa(arquivo, fluxo):
    r = subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-v", "error", "-i", str(arquivo), "-map", f"0:{fluxo}", "-f", "f32le",
                        "-ar", str(SR), "-ac", "2", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, "<f4").reshape(-1, 2).astype(float)


def banda(partes, n, sorteio, musicas):
    """Emenda trechos de músicas diferentes, todos no mesmo volume, até dar n amostras."""
    pedacos, total, usadas = [], 0, []
    while total < n:
        m = musicas[sorteio.integers(len(musicas))]
        if m.name in usadas:
            continue
        y = sum(ler_faixa(m, FLUXO[p]) for p in partes)
        usadas.append(m.name)
        if db(y) < -45:  # trecho quase mudo
            continue
        pedacos.append(y * 10 ** ((-20 - db(y)) / 20))
        total += len(y)
    return np.concatenate(pedacos)[:n], usadas


def casos():
    return sorted(p.stem for p in BIBLIOTECA.glob("real-*.flac"))


def montar():
    (PASTA / "mix").mkdir(parents=True, exist_ok=True)
    (PASTA / "guitarra").mkdir(parents=True, exist_ok=True)
    musicas = sorted(BANDAS.glob("*.mp4"), key=lambda p: p.name)
    if not musicas:
        sys.exit(__doc__)
    sobre = {}
    for i, caso in enumerate(casos()):
        frase = caso.split("-", 2)[2]
        acima, partes = TIPOS[frase]
        g = mono(sf.read(str(BIBLIOTECA / f"{caso}.flac"))[0])
        b, usadas = banda(partes, len(g), np.random.default_rng(1000 + i), musicas)
        g = np.repeat((g * 10 ** ((db(b) + acima - db(g)) / 20))[:, None], 2, axis=1)
        k = min(1.0, 0.9 / np.abs(g + b).max())
        sf.write(str(PASTA / "guitarra" / f"{caso}.wav"), g * k, SR, subtype="PCM_24")
        sf.write(str(PASTA / "mix" / f"{caso}.wav"), (g + b) * k, SR, subtype="PCM_24")
        sobre[caso] = {"banda": [u.replace(".stem.mp4", "") for u in usadas], "guitarra_acima_db": acima}
    (PASTA / "sobre.json").write_text(json.dumps(sobre, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
    print(len(sobre), "misturas prontas")


def faixas_relativas(x):
    """dB de cada faixa em relação à soma das 6: é disto que a busca vive, e não do volume."""
    P = np.abs(np.fft.rfft(x)) ** 2
    f = np.fft.rfftfreq(len(x), 1 / SR)
    b = np.array([P[(f >= a) & (f < z)].sum() for _, a, z in FAIXAS])
    return 10 * np.log10(b / b.sum() + 1e-12)


def si_sdr(certo, achado):
    """Quanto a guitarra sobra sobre o erro, em dB (maior é melhor)."""
    alvo = certo * (certo @ achado) / (certo @ certo)
    return float(10 * np.log10((alvo @ alvo) / ((achado - alvo) @ (achado - alvo))))


def separadores():
    out = {}
    for frase, amps in AMPS_SEPARADORES.items():
        for a in amps:
            caso = f"real-{a:03d}-{frase}"
            certo = mono(sf.read(str(PASTA / "guitarra" / f"{caso}.wav"))[0])
            for prog in ("mistura",) + PROGRAMAS:
                arq = PASTA / ("mix" if prog == "mistura" else prog) / f"{caso}.wav"
                if not arq.exists():
                    continue
                y = mono(sf.read(str(arq))[0])[:len(certo)]
                d = faixas_relativas(y) - faixas_relativas(certo)
                out.setdefault(prog, {})[caso] = {"si_sdr": round(si_sdr(certo, y), 1), "erro_por_faixa": [round(float(v), 1) for v in d]}
    resumo = {}
    for prog, cs in out.items():
        for frase in TIPOS:
            v = [c for k, c in cs.items() if k.endswith(frase)]
            if v:
                e = np.abs([c["erro_por_faixa"] for c in v])
                resumo.setdefault(prog, {})[frase] = {"si_sdr": round(float(np.mean([c["si_sdr"] for c in v])), 1),
                                                      "erro_medio_db": round(float(e.mean()), 2),
                                                      "erro_por_faixa": [round(float(x), 1) for x in e.mean(axis=0)]}
                print(f"{prog:9s} {frase:12s}", resumo[prog][frase])
    (RAIZ / "medidas/prova-separadores.json").write_text(json.dumps(
        {"quando": time.strftime("%Y-%m-%d %H:%M"), "faixas": [f[0] for f in FAIXAS], "resumo": resumo, "casos": out},
        ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")


def candidatos():
    """Espectros de cada amp (Gain 50) com a própria caixa: [amp][boost]{parte: espectro}."""
    tomadas = json.loads((RAIZ / "medidas/biblioteca.json").read_text(encoding="utf-8"))["tomadas"]
    partes = json.loads((RAIZ / "audio/_frases/frases.json").read_text(encoding="utf-8"))["biblioteca"]["partes"]
    enviado = varredura()
    caminhos = {c: resposta(enviado, ler(f"caminho-{c}")) for c in (1, 2)}
    out = {}
    for n in range(1, 101):
        caixa = tirar_caminho(resposta(enviado, ler(f"caixa-{n:03d}")), caminhos[tomadas[f"caixa-{n:03d}"]["carga"]])
        for boost in (0, 1):
            y = aplicar(ler(f"amp-{n:03d}-g50-b{boost}"), caixa)
            out[n, boost] = {p: espectro_timbre(y[int((0.3 + a) * SR):int((0.3 + b) * SR)]) for p, (a, b) in partes.items()}
    return out


def trecho(pasta, n, frase):
    a, b = INEDITO[frase]
    return espectro_timbre(mono(sf.read(str(PASTA / pasta / f"real-{n:03d}-{frase}.wav"))[0])[int(a * SR):int(b * SR)])


def exame(programa, amps, separacao=False):
    """separacao=True desconta também o erro do separador, aprendido só nos amps de DESENVOLVER."""
    cands = candidatos()
    pares = [("solo", "base-pesada"), ("solo", "base-rock"), ("base-pesada", "base-rock"), ("solo", "limpo"), ("base-rock", "limpo")]
    diferencas = [c[a] - c[b] for c in cands.values() for a, b in pares]
    out = {}
    for frase, (boost, parte) in PARTE.items():
        precisa = list(amps) + (DESENVOLVER if separacao else [])
        if not all((PASTA / programa / f"real-{n:03d}-{frase}.wav").exists() for n in precisa):
            print(f"{programa} {frase}: sem todos os arquivos separados, fica de fora")
            continue
        erros = [trecho(programa, n, frase) - trecho("guitarra", n, frase) for n in DESENVOLVER] if separacao else None
        matriz = aprender(diferencas, separacao=erros)
        sons = np.array([cands[n, boost][parte] for n in range(1, 101)])
        lugar = {}
        for n in amps:
            d = distancias(sons, trecho(programa, n, frase), matriz)
            lugar[n] = int((d < d[n - 1]).sum()) + 1
        certos = float(np.mean([v <= 3 for v in lugar.values()]))
        out[frase] = {"lugar_do_certo": lugar, "entre_os_3": round(certos, 2), "passou": certos >= 0.8}
        print(f"{programa} {frase}: {certos:.0%} {'PASSOU' if certos >= 0.8 else 'NÃO PASSOU'}  {lugar}")
    return out


def cmd_exame(programa, separacao=False):
    out = {"quando": time.strftime("%Y-%m-%d %H:%M"), "programa": programa, "desconta_separacao": separacao,
           "exame": exame(programa, EXAME, separacao)}
    nome = f"prova-busca-{programa}{'-separacao' if separacao else ''}.json"
    (RAIZ / "medidas" / nome).write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")


if __name__ == "__main__":
    acoes = {"montar": montar, "separadores": separadores}
    if sys.argv[1:] == ["lista", "exame"]:
        print(*[(PASTA / "mix" / f"real-{n:03d}-{f}.wav").as_posix() for f in TIPOS for n in EXAME])
        sys.exit()
    if len(sys.argv) in (3, 4) and sys.argv[1] == "exame" and sys.argv[3:] in ([], ["separacao"]):
        sys.exit(cmd_exame(sys.argv[2], len(sys.argv) == 4))
    if len(sys.argv) != 2 or sys.argv[1] not in acoes:
        sys.exit(__doc__)
    acoes[sys.argv[1]]()
