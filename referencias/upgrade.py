"""Upgrade dos presets 9–42: acha 2 sons novos e põe na aba Escutar contra o preset de hoje, gravado de verdade (atuais.py).

    <python> -I referencias/upgrade.py buscar 28 29     # procura na biblioteca o som da música (configuração: upgrade.json)
    <python> -I referencias/upgrade.py escutar 28 29 9  # monta os duelos (som simulado; nada vai para a pedaleira)

O que muda em relação à timbre.py, que perdeu no 017 (docs/22, B2):
- serve para solo e base, e o limpo vai por gosto (sem música), com receitas escritas à mão em upgrade.json;
- guarda(): recusa som abafado (630–1250 Hz sobrando, 2,5–5 kHz faltando) e também o estridente;
- o preset de hoje é a gravação real, com a mesma frase, e não uma conta aproximada.
Resultado: referencias/medidas/upgrade.json. Som: referencias/audio/_simulado/ (fora do git). Não conte a previsão antes dos duelos.
"""
import itertools
import json
import sys
import time

import numpy as np
import soundfile as sf

from pathlib import Path

RAIZ = Path(__file__).resolve().parent
sys.path.insert(0, str(RAIZ))
import timbre as t  # noqa: E402
from medida_notas import mono, trecho_curto  # noqa: E402
from medida_timbre import distancias, espectro_timbre  # noqa: E402
from simular import SR  # noqa: E402
from varrer import gravar_json, ler_json  # noqa: E402

CONFIG = RAIZ / "upgrade.json"
SAIDA = RAIZ / "medidas/upgrade.json"
FAIXAS = [(80, 160), (160, 315), (315, 630), (630, 1250), (1250, 2500), (2500, 5000), (5000, 10000)]
MEDIO, BRILHO = 3, 5  # posições em FAIXAS
MEDIO_MAX, BRILHO_MIN, BRILHO_MAX = 1.5, 0.0, 4.0  # dB em relação à música. Das respostas do 017 e do 042: poucas, rever
PESO_GUARDA = 0.5
BANDAS = ("400Hz", "800Hz", "1.6kHz", "3.2kHz")
AJUSTES = list(itertools.product((-4, -2, 0, 2), (-4, -2, 0), (-2, 0, 2), (0, 2, 4, 6)))  # somados às BANDAS


def config():
    return json.loads(CONFIG.read_text(encoding="utf-8"))


def partes_de(x):
    """dB de cada faixa em relação ao som de 315 a 5000 Hz (o grave muda muito com a nota tocada; aqui ele não pesa)."""
    P, f = np.abs(np.fft.rfft(x)) ** 2, np.fft.rfftfreq(len(x), 1 / SR)
    v = np.array([P[(f >= a) & (f < b)].sum() for a, b in FAIXAS]) + 1e-20
    return 10 * np.log10(v / v[2:6].sum())


def guarda(d):
    """Quantos dB o som passa dos limites de abafado e de estridente. `d` = partes do som menos partes da música."""
    return float(max(0, d[MEDIO] - MEDIO_MAX) + max(0, BRILHO_MIN - d[BRILHO]) + max(0, d[BRILHO] - BRILHO_MAX))


def musica_de(c):
    """A guitarra da música: separada, ou a própria gravação onde ela toca sozinha (separador null)."""
    pasta = RAIZ / "audio" / c["chave"]
    a, b = c["trecho"]
    if c["separador"]:
        x, sr = sf.read(str(RAIZ / "audio" / c["guitarra"] if "guitarra" in c else pasta / c["separador"] / "busca-solo.wav"))
        a, b = a - c["inicio_do_corte"], b - c["inicio_do_corte"]
    else:
        x, sr = sf.read(str(pasta / "mix.wav"))
    assert sr == SR
    mix = sf.read(str(pasta / "mix.wav"), start=int(c["trecho"][0] * SR), stop=int(c["trecho"][1] * SR))[0]
    return mono(x)[int(a * SR):int(b * SR)], mono(mix)


def corrigir(bib, r, musica):
    """Corpo e EQ para o som ficar dentro dos limites, com o menor EQ possível."""
    alvo = partes_de(musica)
    if bib.tipo == "solo":
        falta = t.falta_corpo(t.corpo_por_altura(musica), t.corpo_por_altura(bib.som(r)))
        g200, g100 = falta * 0.7, falta * 0.2
    else:
        d = partes_de(bib.som(r)) - alvo
        g200, g100 = -d[1] * 0.6, -d[0] * 0.6
    eq = {**r["eq"], "200Hz": float(np.clip(round(g200), -t.EQ_MAX, t.EQ_MAX)), "100Hz": float(np.clip(round(g100), -4, 4))}
    # os ajustes de médio e brilho, na conta rápida (espectro x filtro), sem refazer o som a cada um
    y = bib.som({**r, "eq": eq})
    P, f = np.abs(np.fft.rfft(y)) ** 2, np.fft.rfftfreq(len(y), 1 / SR)
    ganho = {b: np.interp(f, bib.f, bib.eq[b]) for b in BANDAS}
    melhor = None
    for soma in AJUSTES:
        novo = {b: eq[b] + s for b, s in zip(BANDAS, soma)}
        if max(map(abs, novo.values())) > t.EQ_MAX:
            continue
        Q = P * 10 ** (sum(s * ganho[b] for b, s in zip(BANDAS, soma)) / 10)
        v = np.array([Q[(f >= a) & (f < b)].sum() for a, b in FAIXAS]) + 1e-20
        d = 10 * np.log10(v / v[2:6].sum()) - alvo
        custo = guarda(d) + 0.15 * np.abs(d[2:6]).mean() + 0.05 * sum(map(abs, soma))
        if melhor is None or custo < melhor[0]:
            melhor = (custo, novo)
    return {**r, "eq": {**eq, **melhor[1]}}


def procurar(bib, matriz, musica, crest_max, crest_min=0.0):
    """As melhores receitas, já corrigidas. A nota soma a distância do timbre, o tamanho do EQ e a guarda."""
    achados = t.procurar(bib, matriz, musica, crest_max=crest_max, crest_min=crest_min)
    alvo, partes = espectro_timbre(musica), partes_de(musica)
    out = []
    for r in achados:
        r = corrigir(bib, {k: r[k] for k in ("amp", "ganho", "boost", "caixa", "high", "low", "eq")}, musica)
        y = bib.som(r)
        d = partes_de(y) - partes
        dist = float(distancias([espectro_timbre(y)], alvo, matriz)[0])
        custo = t.CUSTO_EQ * sum(v * v for v in r["eq"].values())
        out.append({**r, "distancia": round(dist, 2), "guarda": round(guarda(d), 1), "partes": [round(float(v), 1) for v in d],
                    "nota": round(float(np.sqrt(dist ** 2 + custo)) + PESO_GUARDA * guarda(d), 3)})
    return sorted(out, key=lambda r: r["nota"])


def cmd_buscar(slots):
    cfg, saida, matriz, bibs = config(), ler_json(SAIDA, {}), t.aprender_frases(), {}
    for s in slots:
        c = cfg[s]
        if c.get("gosto"):
            print(s, "vai por gosto: as receitas já estão em upgrade.json")
            continue
        if c["tipo"] not in bibs:
            bibs[c["tipo"]] = t.Biblioteca(c["tipo"])
        bib = bibs[c["tipo"]]
        achados = procurar(bib, matriz, musica_de(c)[0], c["crest_max"], c.get("crest_min", 0.0))
        dois = t.dois_diferentes(achados)
        if len(dois) == 1:  # só uma caixa serviu: pelo menos troca o amp
            dois += [r for r in achados if r["amp"] != dois[0]["amp"]][:1]
        saida[s] = {"quando": t.agora(), "faixas": FAIXAS, "candidatos": [{**r, "receita": t.por_extenso(bib, r)} for r in dois],
                    "outros": [{**r, "receita": t.por_extenso(bib, r)} for r in achados[:15] if r not in dois]}
        gravar_json(SAIDA, saida)
        for r in achados[:10]:
            print(s, "*" if r in dois else " ", r["nota"], r["distancia"], r["guarda"], t.por_extenso(bib, r), r["partes"], flush=True)


def de_hoje(slot, bib):
    """O preset atual gravado na pedaleira (sem ambiente nem Pitch shifter), na mesma parte da frase."""
    return sf.read(str(RAIZ / f"audio/_atuais/{int(slot):03d}-seco.flac"))[0][bib.corte]


def cmd_escutar(slots):
    cfg, achados = config(), ler_json(SAIDA, {})
    presets = {p["slot"]: p for p in json.loads((RAIZ.parent / "presets/presets.json").read_text(encoding="utf-8"))["presets"]}
    manifesto = json.loads((t.MEDIDAS / "escuta.json").read_text(encoding="utf-8"))
    previsoes = json.loads((t.MEDIDAS / "previsoes.json").read_text(encoding="utf-8"))
    rodada, novos = time.strftime("%Y%m%d-%H%M"), []
    for s in slots:
        c, n = cfg[s], int(s)
        bib = t.Biblioteca(c["tipo"])
        receitas = c["candidatos"] if c.get("gosto") else achados[s]["candidatos"]
        sons = [(chr(65 + i), t.por_extenso(bib, r), bib.som(r)) for i, r in enumerate(receitas)]
        sons.append((chr(65 + len(receitas)), f"seu {n:03d} de hoje", de_hoje(s, bib)))
        pasta, ref = f"upgrade-{n:03d}", []
        (RAIZ / "audio" / pasta).mkdir(parents=True, exist_ok=True)
        if not c.get("gosto"):
            guitarra, mix = musica_de(c)
            m = min(len(guitarra), len(mix))
            for nome, x in (("guitarra", guitarra[:m]), ("mix", mix[:m]), ("resto", mix[:m] - guitarra[:m])):
                sf.write(str(RAIZ / "audio" / pasta / f"{nome}.wav"), x, SR, subtype="PCM_24")
            f = next(r for r in json.loads((RAIZ / "referencias.json").read_text(encoding="utf-8"))["referencias"] if r["chave"] == c["chave"])
            ref = [{"chave": c["chave"], "musica": f["musica"], "versao": f["versao"], "trecho": c["tipo"], "crest": 0,
                    "guitarra": f"{pasta}/guitarra.wav", "mix": f"{pasta}/mix.wav", "resto": f"{pasta}/resto.wav"}]
            if m > 13 * SR:
                ref[0]["curto"] = {"inicio": trecho_curto(guitarra[:m], mix[:m] - guitarra[:m], SR), "duracao": 12}
        versoes, linhas = [], []
        for letra, nome, y in sons:
            z = t.com_ambiente(y, presets[n]["bpm"]) if c["tipo"] == "solo" else np.concatenate([y, np.zeros(SR // 4)])
            arq = f"{n:03d}-{rodada}-{letra}.wav"
            sf.write(str(t.SIMULADO / arq), z * 0.5 / np.abs(z).max(), SR, subtype="PCM_24")
            versoes.append({"slot": n, "nome": nome, "letra": letra, "ajuste": f"{letra}-{rodada}", "frase": "simulado", "distancia": None,
                            "crest": 0, "arquivo": f"_simulado/{arq}", **({"hoje": True} if letra == sons[-1][0] else {})})
            linhas.append({"slot": n, "nome": f"{letra} {nome}",
                           **({} if c.get("gosto") else {"partes": [round(float(v), 1) for v in partes_de(y) - partes_de(guitarra)]})})
        novos.append({"slot": n, "nome": c.get("nome", presets[n]["nome"]), "alvoCrest": None, "eliminatoria": True, **({"gosto": True} if c.get("gosto") else {}),
                      "referencias": ref, "versoes": versoes, "atual": None})
        previsoes.append({"quando": t.agora(), "alvo": n, "frase": f"simulado/{c['tipo']}", "faixas": FAIXAS, "versoes": linhas})
        print(n, [x["nome"] for x in versoes])
    manifesto["alvos"] = novos + [a for a in manifesto["alvos"] if a["slot"] not in {x["slot"] for x in novos}]
    manifesto["gerado"] = t.agora()
    gravar_json(t.MEDIDAS / "escuta.json", manifesto)
    gravar_json(t.MEDIDAS / "previsoes.json", previsoes)


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] in ("buscar", "escutar"):
        {"buscar": cmd_buscar, "escutar": cmd_escutar}[sys.argv[1]](sys.argv[2:])
    else:
        sys.exit(__doc__)
