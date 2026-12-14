"""Provas das contas: só o que passa aqui pode ser usado para procurar timbre.

    <python> -I referencias/provas.py conta gravar     # ~4 min de som pela pedaleira (tire fone, amp e caixa)
    <python> -I referencias/provas.py conta calcular   # compara sem tocar nada
    <python> -I referencias/provas.py cruzada gravar   # ~6 min: amp de um preset + caixa de outro
    <python> -I referencias/provas.py cruzada calcular
    <python> -I referencias/provas.py biblioteca calcular   # as caixas e o EQ da biblioteca no lugar dos medidos na hora
    <python> -I referencias/provas.py filtros calcular      # a conta do Low Cut e do High Cut, nas caixas repetidas da carga 2

"conta": amp gravado sozinho + caixa e EQ medidos, somados no computador, têm que bater com a pedaleira tocando
tudo junto (versões 099 e 126). Passa com até 1 dB de diferença em cada faixa. As duas usam o mesmo amp e a mesma caixa.
"cruzada": a mesma conta trocando de verdade: o amp vem de um preset, a caixa vem de outro (que tem outro amp) e a resposta
certa é um terceiro (no 108 e no 114 o amp vem do próprio preset). Em solo, base pesada e limpo, com o mesmo limite de 1 dB.
É isto que a biblioteca de sons faz.
"""
import json
import sys
import time
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import welch

RAIZ = Path(__file__).resolve().parent
sys.path.insert(0, str(RAIZ.parent / "medicao"))
sys.path.insert(0, str(RAIZ))
from medida_notas import FAIXAS, mono  # noqa: E402
from simular import SR, aplicar, caixa_com_filtros, espectro, faixas_db, resposta, tirar_caminho, varredura  # noqa: E402
from varrer import ler_wav, preparar_pedaleira, program, provar_retorno, reamp, cc  # noqa: E402

PASTA = RAIZ / "audio" / "_provas"
CC_BLOCO = {"WAH": 10, "FX": 11, "GATE": 12, "DS": 13, "AMP": 14, "CAB": 15, "EQ": 16, "MOD": 17, "REV": 18, "DLY": 19}
TERCOS = [125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3150, 4000, 5000, 6300]
# nome: (slot, som, blocos que ficam ligados)
TOMADAS = {
    "caminho": (126, "varredura", set()),
    "caixa-126": (126, "varredura", {"CAB"}),
    "caixa-099": (99, "varredura", {"CAB"}),
    "eq-126": (126, "varredura", {"EQ"}),
    "amp-126": (126, "frase", {"GATE", "DS", "AMP"}),
    "amp-099": (99, "frase", {"GATE", "DS", "AMP"}),
    "amp-099-sem-drive": (99, "frase", {"GATE", "AMP"}),
    "real-126": (126, "frase", {"GATE", "DS", "AMP", "CAB", "EQ"}),
    "real-099": (99, "frase", {"GATE", "DS", "AMP", "CAB"}),
    "real-099-sem-drive": (99, "frase", {"GATE", "AMP", "CAB"}),
}
# o que se calcula × o que a pedaleira tocou
CONTAS = {"126": ("amp-126", ["caixa-126", "eq-126"], "real-126"),
          "099": ("amp-099", ["caixa-099"], "real-099"),
          "099 sem drive": ("amp-099-sem-drive", ["caixa-099"], "real-099-sem-drive"),
          "126 a partir do amp da 099": ("amp-099", ["caixa-126", "eq-126"], "real-126")}

DRIVE, LIMPO = {"GATE", "DS", "AMP"}, {"AMP"}
TOMADAS_CRUZADA = {
    "caixa-069": (69, "varredura", {"CAB"}),
    "caixa-072": (72, "varredura", {"CAB"}),
    "caixa-083": (83, "varredura", {"CAB"}),
    "caixa-083-forte": (83, "varredura-forte", {"CAB"}),  # a caixa responde igual com som forte?
    "caixa-086": (86, "varredura", {"CAB"}),
    "caixa-123": (123, "varredura", {"CAB"}),
    "caixa-127": (127, "varredura", {"CAB"}),
    "amp-069": (69, "solo-cantado", DRIVE),
    "amp-100": (100, "solo-cantado", DRIVE),
    "amp-101": (101, "solo-cantado", DRIVE),
    "amp-108": (108, "base-pesada", DRIVE),
    "amp-114": (114, "limpo", LIMPO),
    "real-069": (69, "solo-cantado", DRIVE | {"CAB"}),
    "real-083": (83, "solo-cantado", DRIVE | {"CAB"}),
    "real-100": (100, "solo-cantado", DRIVE | {"CAB"}),
    "real-128": (128, "solo-cantado", DRIVE | {"CAB"}),
    "real-108": (108, "base-pesada", DRIVE | {"CAB"}),
    "real-114": (114, "limpo", LIMPO | {"CAB"}),
}
CONTAS_CRUZADA = {"083 solo": ("amp-099", ["caixa-069"], "real-083"),
                  "069 solo": ("amp-100", ["caixa-083"], "real-069"),
                  "100 solo": ("amp-069", ["caixa-072"], "real-100"),
                  "128 solo": ("amp-101", ["caixa-127"], "real-128"),
                  "108 base pesada": ("amp-108", ["caixa-086"], "real-108"),
                  "114 limpo": ("amp-114", ["caixa-123"], "real-114")}
DIAGNOSTICO = {"083 solo, varredura forte": ("amp-099", ["caixa-083-forte"], "real-083")}  # mostrado, mas não decide
ABAIXO = 60  # dB: faixa tão mais fraca que a mais forte fica no limite dos 24 bits do arquivo, e a diferença ali não é som
PROVAS = {"conta": (TOMADAS, CONTAS), "cruzada": (TOMADAS_CRUZADA, CONTAS_CRUZADA)}
SONS = {"frase": "solo-cantado"}
VARREDURAS = {"varredura": -26.0, "varredura-forte": -9.0}


def ligar_so(porta, ligados):
    for bloco, n in CC_BLOCO.items():
        cc(porta, n, 127 if bloco in ligados else 0)
        time.sleep(0.02)
    time.sleep(0.6)


def arquivo(som):
    if som in VARREDURAS:
        return PASTA / f"{som}.wav"
    return RAIZ / "audio/_frases" / f"{SONS.get(som, som)}.wav"


def gravar(prova):
    no_app = {p["slot"]: p for p in json.loads((RAIZ.parent / "presets/presets.json").read_text(encoding="utf-8"))["presets"]}
    if "rodada 2" not in no_app.get(126, {}).get("tags", []):
        sys.exit("A bancada destas provas saiu da pedaleira (a biblioteca de sons usa os slots 61–128). Ela está no commit ce8a079.")
    PASTA.mkdir(parents=True, exist_ok=True)
    for nome, nivel in VARREDURAS.items():
        wavfile.write(arquivo(nome), SR, varredura(nivel_db=nivel).astype(np.float32))
    porta, entrada, saida = preparar_pedaleira()
    try:
        program(porta, 99)
        time.sleep(1.5)
        provar_retorno(porta, entrada, saida, arquivo("solo-cantado"))
        for nome, (slot, som, ligados) in PROVAS[prova][0].items():
            program(porta, slot)
            time.sleep(1.5)
            ligar_so(porta, ligados)
            _, y = reamp(arquivo(som), 0, PASTA / f"{nome}.wav", entrada, saida)
            pico = 20 * np.log10(np.abs(y).max() + 1e-9)
            print(f"{nome}: pico {pico:.1f} dBFS", flush=True)
            if pico < -80:
                sys.exit(f"{nome}: voltou silêncio. Parei.")
        program(porta, 99)
    finally:
        cc(porta, 59, 0)


def tercos_db(x):
    """Volume em terços de oitava de 125 Hz a 6,3 kHz: mostra erro estreito que as 6 faixas escondem."""
    f, P = welch(mono(x), SR, "hann", 16384)
    return np.array([10 * np.log10(P[(f >= c / 2 ** (1 / 6)) & (f < c * 2 ** (1 / 6))].sum() + 1e-20) for c in TERCOS])


def calcular(prova):
    _, contas = PROVAS[prova]
    ler = lambda nome: ler_wav(PASTA / f"{nome}.wav")[1]  # noqa: E731
    som = {n: t[1] for tomadas, _ in PROVAS.values() for n, t in tomadas.items()}
    enviado = lambda n: ler(som[n]).mean(axis=1)  # noqa: E731
    caminho = resposta(enviado("caminho"), ler("caminho"))
    if prova == "cruzada":
        contas = {**contas, **DIAGNOSTICO}
    blocos_usados = sorted({b for _, blocos, _ in contas.values() for b in blocos})
    resp = {n: tirar_caminho(resposta(enviado(n), ler(n)), caminho) for n in blocos_usados}
    out, passou = {}, True
    for nome, (amp, blocos, real) in contas.items():
        calculado, gravado = aplicar(ler(amp), *[resp[b] for b in blocos]), ler(real)
        dif = faixas_db(calculado) - faixas_db(gravado)
        fino = tercos_db(calculado) - tercos_db(gravado)
        nivel = faixas_db(gravado)
        conta = nivel > nivel.max() - ABAIXO
        ok = bool(np.abs(dif[conta]).max() <= 1)
        passou &= ok or nome in DIAGNOSTICO
        fora = [f[0] for f, c in zip(FAIXAS, conta) if not c]
        out[nome] = {"faixas_que_nao_contam": fora, "passou_contando_todas": bool(np.abs(dif).max() <= 1),
                     "so_diagnostico": nome in DIAGNOSTICO,
                     "diferenca_db": [round(float(d), 2) for d in dif], "passou": ok,
                     "tercos_db": dict(zip(map(str, TERCOS), [round(float(d), 1) for d in fino]))}
        print(f"{nome}: {out[nome]['diferenca_db']}  {'PASSOU' if ok else 'NÃO PASSOU'}{' (só diagnóstico)' if nome in DIAGNOSTICO else ''}"
              f"{' sem contar ' + ', '.join(fora) if fora else ''}"
              f"  pior terço {np.abs(fino).max():.1f} dB em {TERCOS[int(np.abs(fino).argmax())]} Hz")
    curvas = {}
    for n, h in resp.items():
        f, H = espectro(h)
        curvas[n] = {str(hz): round(float(20 * np.log10(np.abs(H[(f > hz * .94) & (f < hz * 1.06)]).mean() + 1e-9)), 2)
                     for hz in (63, 100, 160, 200, 300, 400, 600, 800, 1200, 1600, 2400, 3200, 4500, 5500, 6500, 8000, 10000, 12500)}
    saida = RAIZ / "medidas" / f"prova-{prova}.json"
    saida.write_text(json.dumps({"quando": time.strftime("%Y-%m-%d %H:%M"), "faixas": [f[0] for f in FAIXAS], "contas": out,
                                 "passou": passou, "respostas_db": curvas}, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
    print(f"PROVA {prova.upper()}:", "PASSOU" if passou else "NÃO PASSOU", "→", saida.name)


# (amp gravado, nº da caixa na biblioteca, Low Cut, High Cut, EQ da biblioteca, o que a pedaleira tocou)
CONTAS_BIBLIOTECA = {"099 solo": ("amp-099", 5, 100, 8000, None, "real-099"), "126 solo com EQ": ("amp-126", 5, 100, 5500, "eq-025", "real-126"),
                     "083 solo": ("amp-099", 32, 100, 8000, None, "real-083"), "069 solo": ("amp-100", 32, 100, 8000, None, "real-069"),
                     "100 solo": ("amp-069", 11, 100, 8000, None, "real-100"), "128 solo": ("amp-101", 5, 100, 6500, None, "real-128"),
                     "108 base pesada": ("amp-108", 12, 80, 9000, None, "real-108"), "114 limpo": ("amp-114", 18, 80, 10000, None, "real-114")}


def calcular_biblioteca():
    import soundfile as sf
    pasta = RAIZ / "audio" / "_biblioteca"
    da_biblioteca = lambda n: sf.read(str(pasta / f"{n}.flac"))[0]  # noqa: E731
    das_provas = lambda n: ler_wav(PASTA / f"{n}.wav")[1]  # noqa: E731
    enviado = varredura()
    caminho = resposta(enviado, da_biblioteca("caminho-1"))
    medir = lambda n: tirar_caminho(resposta(enviado, da_biblioteca(n)), caminho)  # noqa: E731
    out, passou = {}, True
    for nome, (amp, caixa, low, high, eq, real) in CONTAS_BIBLIOTECA.items():
        respostas = [caixa_com_filtros(medir(f"caixa-{caixa:03d}"), low, high)] + ([medir(eq)] if eq else [])
        nivel = faixas_db(das_provas(real))
        dif = faixas_db(aplicar(das_provas(amp), *respostas)) - nivel
        conta = nivel > nivel.max() - ABAIXO
        ok = bool(np.abs(dif[conta]).max() <= 1)
        passou &= ok
        out[nome] = {"diferenca_db": [round(float(d), 2) for d in dif], "passou": ok,
                     "faixas_que_nao_contam": [f[0] for f, c in zip(FAIXAS, conta) if not c]}
        print(f"{nome}: {out[nome]['diferenca_db']}  {'PASSOU' if ok else 'NÃO PASSOU'}")
    saida = RAIZ / "medidas/prova-biblioteca.json"
    saida.write_text(json.dumps({"quando": time.strftime("%Y-%m-%d %H:%M"), "faixas": [f[0] for f in FAIXAS], "contas": out,
                                 "passou": passou}, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
    print("PROVA BIBLIOTECA:", "PASSOU" if passou else "NÃO PASSOU", "→", saida.name)


def calcular_filtros():
    """As caixas repetidas na carga 2 com outros Low Cut e High Cut: a conta dos filtros acerta o som delas?"""
    from biblioteca import FRASES, SAIDA as TOMADAS, ler, plano
    lista = {x["n"]: x for carga in plano().values() for x in carga}
    tomadas = json.loads(TOMADAS.read_text(encoding="utf-8"))["tomadas"]
    partes = json.loads((FRASES / "frases.json").read_text(encoding="utf-8"))["biblioteca"]["partes"]
    enviado = varredura()
    caminhos = {c: resposta(enviado, ler(f"caminho-{c}")) for c in (1, 2)}
    medir = lambda n: tirar_caminho(resposta(enviado, ler(f"caixa-{n:03d}")), caminhos[tomadas[f"caixa-{n:03d}"]["carga"]])  # noqa: E731
    sons = {f"{a} {p}": ler(a)[int((0.3 + i) * SR):int((0.3 + f) * SR)]
            for a in ("amp-093-g50-b1", "amp-001-g25-b0") for p, (i, f) in partes.items()}
    out, passou = {}, True
    for n in range(81, 101):
        low, tela = lista[n]["filtro"]
        high = float(tela[:-1]) * 1000
        base = next(m for m in sorted(lista) if lista[m]["caixa"] == lista[n]["caixa"])
        conta, real, pior = caixa_com_filtros(medir(base), low, high), medir(n), (0.0, "", "")
        for nome, x in sons.items():
            r = faixas_db(aplicar(x, real))
            d = faixas_db(aplicar(x, conta)) - r
            for i, faixa in enumerate(FAIXAS):
                if r[i] > r.max() - ABAIXO and abs(d[i]) > abs(pior[0]):
                    pior = (round(float(d[i]), 2), nome, faixa[0])
        ok = abs(pior[0]) <= 1
        passou &= ok
        out[f"caixa {base}, Low {low}, High {tela}"] = {"maior_diferenca_db": pior[0], "onde": f"{pior[1]}, {pior[2]}", "passou": ok}
        print(f"{n} (caixa {base}) Low {low} High {tela}: {pior}  {'PASSOU' if ok else 'NÃO PASSOU'}")
    saida = RAIZ / "medidas/prova-filtros.json"
    saida.write_text(json.dumps({"quando": time.strftime("%Y-%m-%d %H:%M"), "contas": out, "passou": passou},
                                ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
    print("PROVA FILTROS:", "PASSOU" if passou else "NÃO PASSOU", "→", saida.name)


if __name__ == "__main__":
    if sys.argv[1:] == ["biblioteca", "calcular"]:
        sys.exit(calcular_biblioteca())
    if sys.argv[1:] == ["filtros", "calcular"]:
        sys.exit(calcular_filtros())
    if len(sys.argv) != 3 or sys.argv[1] not in PROVAS or sys.argv[2] not in ("gravar", "calcular"):
        sys.exit(__doc__)
    {"gravar": gravar, "calcular": calcular}[sys.argv[2]](sys.argv[1])
