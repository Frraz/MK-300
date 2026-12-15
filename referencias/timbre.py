"""Procura o timbre de uma música na biblioteca de sons (docs/25), sem usar a pedaleira.

    <python> -I referencias/timbre.py provar            # sons conhecidos: o que ele acha fica perto do certo?
    <python> -I referencias/timbre.py cortar 017-rebirth   # o solo inteiro, para separar com o becruily
    <python> -I referencias/timbre.py buscar 017-rebirth   # 2 candidatos para o solo da música
    <python> -I referencias/timbre.py escutar 017-rebirth  # põe os 2 e o preset atual (simulado) na aba Escutar
    <python> -I referencias/timbre.py escutar 017-rebirth rodada2  # outra rodada: as mudanças escritas em timbre-<chave>.json

Só SOLO por enquanto: foi o tipo que passou na prova da busca (docs/22, B2). Como procura:
1. amp, ganho, boost e caixa pela medida_timbre (de 400 Hz para cima), com High Cut e EQ pequenos, dentro da pedaleira;
2. o corpo (100Hz e 200Hz do EQ), só nas notas em que a comparação é justa (falta_corpo);
3. dois candidatos com amps e caixas diferentes. Quem escolhe é o ouvido, nos duelos.

A guitarra da música vem do becruily (o separador da prova): referencias/audio/<chave>/becruily/busca-solo.wav.
Resultado: referencias/medidas/timbre-<chave>.json. Som simulado: referencias/audio/_simulado/ (fora do git).
"""
import json
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import fftconvolve

RAIZ = Path(__file__).resolve().parent
PROJ = RAIZ.parent
sys.path.insert(0, str(RAIZ))
from biblioteca import BANDAS_EQ, EQS, GANHOS, ler, plano  # noqa: E402
from medida_notas import FAIXAS, N, mono, perfil, quadros, trecho_curto  # noqa: E402
from medida_timbre import CENTROS, POR_OITAVA, USA, aprender, distancias, espectro_timbre  # noqa: E402
from simular import ANTES, HIGH_DA_BIBLIOTECA, IR, LOW_DA_BIBLIOTECA, SR, _filtro, aplicar, caixa_com_filtros, espectro, high_real  # noqa: E402
from simular import resposta, tirar_caminho, varredura  # noqa: E402

MEDIDAS = RAIZ / "medidas"
SIMULADO = RAIZ / "audio/_simulado"
HIGHS = (5500, 6000, 6500, 7000, 8000, 9000, 10000)  # até onde a conta foi provada
LOW = 100
CREST_SOLO = 13.5  # dB, amp sozinho: acima disso o som é limpo, e não de solo saturado
EQ_MAX = 6.0
CUSTO_EQ = 0.02  # quanto a busca evita mexer no EQ (distância² por dB² de cada banda)
BANDAS_TIMBRE = BANDAS_EQ[2:]  # 400Hz para cima: o que a medida_timbre enxerga
PARES = [("solo", "base-pesada"), ("solo", "base-rock"), ("base-pesada", "base-rock"), ("solo", "limpo"), ("base-rock", "limpo")]


def partes():
    return json.loads((RAIZ / "audio/_frases/frases.json").read_text(encoding="utf-8"))["biblioteca"]["partes"]


def por_sexto(h):
    """dB médio da resposta em cada sexto de oitava que a medida usa."""
    f, H = espectro(h)
    lados = 2 ** (0.5 / POR_OITAVA)
    return np.array([10 * np.log10(np.mean(np.abs(H[(f >= c / lados) & (f < c * lados)]) ** 2) + 1e-12) for c in CENTROS[USA]])


def fase_minima(db, n=32768):
    """Filtro com esta curva (dB em cada frequência da FFT) e o menor atraso possível."""
    c = np.fft.irfft(db / 20 * np.log(10), n)
    c[1:n // 2] *= 2
    c[n // 2 + 1:] = 0
    h = np.fft.irfft(np.exp(np.fft.rfft(c, n)), n)
    return np.concatenate([np.zeros(ANTES), h[:IR - ANTES]])


class Biblioteca:
    """Respostas das caixas e do EQ, e os sons dos amps tocando uma parte da frase (solo, base-pesada, base-rock ou limpo)."""

    def __init__(self, tipo="solo"):
        self.tipo = tipo
        enviado = varredura()
        caminhos = {c: resposta(enviado, ler(f"caminho-{c}")) for c in (1, 2)}
        fatias = {x["n"]: (carga, x) for carga, xs in plano().items() for x in xs}
        self.amps = {n: x["amp"] for n, (_, x) in fatias.items()}
        self.nomes_caixas = {n: x["caixa"] for n, (_, x) in fatias.items() if n <= 80}
        self.caixas = {n: tirar_caminho(resposta(enviado, ler(f"caixa-{n:03d}")), caminhos[fatias[n][0]]) for n in self.nomes_caixas}
        # dB por dB de cada banda do EQ: média do que se mediu em +6 e −6
        self.eq = {}
        for b in BANDAS_EQ:
            curvas = []
            for g in (6, -6):
                n = EQS.index({b: g}) + 1
                f, H = espectro(tirar_caminho(resposta(enviado, ler(f"eq-{n:03d}")), caminhos[1]))
                alisado = np.convolve(np.abs(H) ** 2, np.ones(9) / 9, "same")
                d = 10 * np.log10(alisado + 1e-12)
                d -= d[(f > 900) & (f < 1100)].mean() if b in ("100Hz", "200Hz") else d[(f > 60) & (f < 90)].mean()
                d[f < 30], d[f > 10000] = d[f >= 30][0], d[f <= 10000][-1]
                curvas.append(d / g)
            self.eq[b] = np.mean(curvas, axis=0)
        self.f = f
        a, b = partes()[tipo]
        self.corte = slice(int((0.3 + a) * SR), int((0.3 + b) * SR))
        self._secos, self._espectros = {}, {}
        self.curva_eq = np.array([self._sexto_db(self.eq[b]) for b in BANDAS_TIMBRE])
        self.curva_caixa = {n: por_sexto(h) for n, h in self.caixas.items()}

    def _sexto_db(self, db):
        lados = 2 ** (0.5 / POR_OITAVA)
        return np.array([db[(self.f >= c / lados) & (self.f < c * lados)].mean() for c in CENTROS[USA]])

    def curva_high(self, tela):
        c = CENTROS[USA]
        return 20 * np.log10(np.abs(_filtro(c, LOW, high_real(tela)) / _filtro(c, LOW_DA_BIBLIOTECA, HIGH_DA_BIBLIOTECA)))

    def seco(self, amp, ganho, boost):
        """Só o pedaço do solo (com folga antes): é o que a busca usa, e poupa conta."""
        k = (amp, ganho, boost)
        if k not in self._secos:
            self._secos[k] = ler(f"amp-{amp:03d}-g{ganho}-b{boost}")[:self.corte.stop].astype(np.float32)
        return self._secos[k]

    def espectro_seco(self, *k):
        if k not in self._espectros:
            self._espectros[k] = espectro_timbre(self.seco(*k)[self.corte])
        return self._espectros[k]

    def som(self, r):
        """O solo da biblioteca com esta receita: {amp, ganho, boost, caixa, high, low, eq}."""
        rs = [caixa_com_filtros(self.caixas[r["caixa"]], r["low"], r["high"])]
        if any(r["eq"].values()):
            rs.append(fase_minima(sum(g * self.eq[b] for b, g in r["eq"].items())))
        return aplicar(self.seco(r["amp"], r["ganho"], r["boost"]), *rs)[self.corte]


ALTURAS = ((59.5, 62.5), (62.5, 64.5), (64.5, 66.5))  # MIDI. Acima do Fá#4 a nota principal já sai da faixa do corpo


def corpo_por_altura(x):
    """{altura: dB do corpo (150 a 400 Hz) em relação a 400–3500 Hz}, com pelo menos 3 pedaços por altura."""
    f, out = np.fft.rfftfreq(2 * N, 1 / SR), {}
    lo, hi = int(SR / 900), int(SR / 80)
    for _, s in quadros(mono(x), SR):
        a = np.fft.irfft(s)
        nota = 69 + 12 * np.log2(SR / (lo + a[lo:hi].argmax()) / 440)
        for i, (de, ate) in enumerate(ALTURAS):
            if de <= nota < ate:
                out.setdefault(i, []).append(10 * np.log10(s[(f >= 150) & (f < 400)].sum() / s[(f >= 400) & (f < 3500)].sum()))
    return {i: float(np.median(v)) for i, v in out.items() if len(v) >= 3}


def falta_corpo(musica, som):
    """Quantos dB de corpo faltam no som, comparando notas da mesma altura (0 se não houver notas em comum)."""
    comuns = musica.keys() & som.keys()
    return float(np.mean([musica[i] - som[i] for i in comuns])) if comuns else 0.0


def aprender_frases():
    """O que muda só por causa da frase, igual ao exame (prova_busca.py)."""
    from prova_busca import candidatos
    return aprender([c[a] - c[b] for c in candidatos().values() for a, b in PARES])


def procurar(bib, matriz, musica, por_amp=3, guardar=90, crest_max=CREST_SOLO, crest_min=0.0):
    """As melhores receitas para o som `musica` (guitarra já separada), da mais perto para a mais longe."""
    alvo, notas, corpo = espectro_timbre(musica), perfil(musica, SR), corpo_por_altura(musica)
    medidas = json.loads((MEDIDAS / "biblioteca.json").read_text(encoding="utf-8"))["amps"]
    centro = lambda v: v - v.mean(axis=-1, keepdims=True)  # noqa: E731  (a medida não olha o volume)
    E = centro(bib.curva_eq)
    W = matriz / len(alvo)
    # EQ que mais aproxima, com preferência por correções pequenas (tem conta fechada)
    K = np.linalg.solve(E @ W @ E.T + CUSTO_EQ * np.eye(len(E)), E @ W)
    caixas = [(c, h, bib.curva_caixa[c] + bib.curva_high(h)) for c in bib.caixas for h in HIGHS]
    C = np.array([x[2] for x in caixas])
    achados = []
    for n in bib.amps:
        for g in GANHOS:
            for b in (0, 1):
                if not crest_min <= medidas[f"amp-{n:03d}-g{g}-b{b}"][bib.tipo]["crest"] <= crest_max:
                    continue
                D = centro(bib.espectro_seco(n, g, b) + C) - alvo
                q = np.clip(np.round(-D @ K.T), -EQ_MAX, EQ_MAX)
                D = D + q @ E
                d2 = np.einsum("ij,jk,ik->i", D, W, D) + CUSTO_EQ * (q ** 2).sum(axis=1)
                for i in np.argsort(d2)[:10]:
                    achados.append((d2[i], {"amp": n, "ganho": g, "boost": b, "caixa": caixas[i][0], "high": caixas[i][1], "low": LOW,
                                            "eq": {"100Hz": 0.0, "200Hz": 0.0, **dict(zip(BANDAS_TIMBRE, map(float, q[i])))}}))
    achados.sort(key=lambda x: x[0])
    out, vezes = [], {}
    for _, r in achados:  # agora com o som de verdade, e acertando o corpo
        if len(out) >= guardar:
            break
        vezes[r["amp"]] = vezes.get(r["amp"], []) + [r["caixa"]]
        if len(vezes[r["amp"]]) > por_amp or r["caixa"] in vezes[r["amp"]][:-1]:  # caixas diferentes para cada amp
            vezes[r["amp"]].pop()
            continue
        y = bib.som(r)
        falta = falta_corpo(corpo, corpo_por_altura(y))
        r["eq"]["200Hz"] = float(np.clip(np.round(falta * 0.7), -EQ_MAX, EQ_MAX))
        r["eq"]["100Hz"] = float(np.clip(np.round(falta * 0.2), -3, 3))
        y = bib.som(r)
        p = perfil(y, SR)
        d = float(distancias([espectro_timbre(y)], alvo, matriz)[0])
        custo = CUSTO_EQ * sum(v * v for v in r["eq"].values())
        out.append({**r, "distancia": round(d, 2), "nota": round(float(np.sqrt(d * d + custo)), 3),
                    "falta_corpo": round(falta_corpo(corpo, corpo_por_altura(y)), 1),
                    "diferenca": None if notas is None or p is None else [round(float(v), 1) for v in p - notas]})
    return sorted(out, key=lambda r: r["nota"])


def dois_diferentes(achados):
    """O melhor e o próximo que troca de amp E de caixa."""
    a = achados[0]
    b = next((r for r in achados if r["amp"] != a["amp"] and r["caixa"] != a["caixa"]), None)
    return [a] + ([b] if b else [])


def por_extenso(bib, r):
    eq = ", ".join(f"{b} {g:+.0f}" for b, g in r["eq"].items() if g) or "neutro"
    return (f"{'2TS8 + ' if r['boost'] else ''}{bib.amps[r['amp']]} Gain {r['ganho']} + {bib.nomes_caixas[r['caixa']]}, "
            f"High Cut {r['high'] / 1000:.1f}K, EQ {eq}")


# ------------------------------------------------------------------ prova com resposta conhecida
def faixas_rel(x):
    P, f = np.abs(np.fft.rfft(x)) ** 2, np.fft.rfftfreq(len(x), 1 / SR)
    v = np.array([10 * np.log10(P[(f >= a) & (f < b)].sum() + 1e-12) for _, a, b in FAIXAS])
    return v - 10 * np.log10((10 ** (v / 10)).sum())


def cmd_provar():
    """Música de mentira = amp da biblioteca com outra frase, no meio da banda. O achado e o certo tocam o MESMO solo
    e são comparados nas 6 faixas. Régua: o erro de um solo genérico bom (a receita do 042)."""
    from prova_busca import EXAME, INEDITO, PASTA
    bib, matriz = Biblioteca(), aprender_frases()
    cv = {"amp": 88, "ganho": 80, "boost": 1, "caixa": 5, "high": 5500, "low": 100,
          "eq": {"100Hz": 0, "200Hz": 6, "400Hz": 4, "800Hz": 2, "1.6kHz": 2, "3.2kHz": -6}}
    a, b = INEDITO["solo-medio"]
    casos = {}
    for n in EXAME:
        musica = mono(sf.read(str(PASTA / "becruily" / f"real-{n:03d}-solo-medio.wav"))[0])[int(a * SR):int(b * SR)]
        caixa = (n - 1) % 80 + 1
        certo = faixas_rel(aplicar(bib.seco(n, 50, 1), bib.caixas[caixa])[bib.corte])
        erro = lambda r: [round(float(v), 1) for v in faixas_rel(bib.som(r)) - certo]  # noqa: E731
        achados = dois_diferentes(procurar(bib, matriz, musica))
        casos[n] = {"certo": f"{bib.amps[n]} + {bib.nomes_caixas[caixa]}", "generico": erro(cv),
                    "achados": [{"receita": por_extenso(bib, r), "distancia": r["distancia"], "erro": erro(r)} for r in achados]}
        rms = lambda v: np.sqrt(np.mean(np.square(v)))  # noqa: E731
        casos[n]["erro_medio"] = [round(float(rms(x["erro"])), 1) for x in casos[n]["achados"]]
        casos[n]["erro_medio_generico"] = round(float(rms(casos[n]["generico"])), 1)
        print(n, casos[n]["certo"], "genérico", casos[n]["erro_medio_generico"], "achados", casos[n]["erro_medio"],
              "|", casos[n]["achados"][0]["receita"], casos[n]["achados"][0]["erro"], flush=True)
    gravar(MEDIDAS / "prova-timbre.json", {"quando": agora(), "faixas": [f[0] for f in FAIXAS], "casos": casos})


# ------------------------------------------------------------------ músicas
def agora():
    return time.strftime("%Y-%m-%d %H:%M")


def gravar(arq, d):
    arq.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")


def cmd_cortar(chave):
    """O solo inteiro marcado em referencias.json. (O trecho-solo-… da aba Escutar para em 15 s: pouca nota para medir.)"""
    ficha = next(r for r in json.loads((RAIZ / "referencias.json").read_text(encoding="utf-8"))["referencias"] if r["chave"] == chave)
    a, b = ficha["trechos"]["solo"]
    pasta = RAIZ / "audio" / chave
    x, sr = sf.read(str(pasta / "mix.wav"), start=int(a * SR), stop=int(b * SR) if b else None)
    assert sr == SR
    sf.write(str(pasta / "busca-solo.wav"), x, SR, subtype="PCM_24")
    print(f"{len(x) / SR:.0f} s. Agora: <python do separador> -I referencias/separadores.py becruily {(pasta / 'becruily').as_posix()} "
          f"{(pasta / 'busca-solo.wav').as_posix()}")


def guitarra_de(chave):
    arq = RAIZ / "audio" / chave / "becruily/busca-solo.wav"
    if not arq.exists():
        sys.exit(f"Falta {arq}. Antes: timbre.py cortar {chave}, e o comando que ele mostrar.")
    x, sr = sf.read(str(arq))
    assert sr == SR
    return mono(x)


def cmd_buscar(chave):
    bib = Biblioteca()
    achados = procurar(bib, aprender_frases(), guitarra_de(chave))
    dois = dois_diferentes(achados)
    gravar(MEDIDAS / f"timbre-{chave}.json", {"quando": agora(), "faixas": [f[0] for f in FAIXAS],
                                              "candidatos": [{**r, "receita": por_extenso(bib, r)} for r in dois],
                                              "outros": [{**r, "receita": por_extenso(bib, r)} for r in achados[:30] if r not in dois]})
    for r in achados[:15]:
        print("*" if r in dois else " ", r["nota"], r["distancia"], por_extenso(bib, r), r["falta_corpo"], r["diferenca"])


def receita_do_preset(bib, p):
    """O preset do app na conta da biblioteca. Aproximado: ganho mais perto dos gravados, boost sempre o 2TS8 no Gain 15, e os
    botões de tom do amp e do drive no neutro."""
    m = p["modulos"]
    amp = next((n for n, x in bib.amps.items() if x == m["AMP"]["modelo"]), None)
    caixa = next((n for n, x in bib.nomes_caixas.items() if x == m["CAB"]["modelo"]), None)
    if not amp or not caixa:
        sys.exit(f"O amp ou a caixa do preset {p['slot']} não está na biblioteca.")
    eq = m["EQ"]["p"] if m["EQ"]["on"] else {}
    return {"amp": amp, "ganho": min(GANHOS, key=lambda g: abs(g - m["AMP"]["p"]["Gain"])), "boost": int(m["DS"]["on"]), "caixa": caixa,
            "low": m["CAB"]["p"]["Low Cut"], "high": float(m["CAB"]["p"]["High Cut"].rstrip("K")) * 1000,
            "eq": {b: float(eq.get(b, 0)) for b in BANDAS_EQ}}


def com_ambiente(x, bpm):
    """Delay 1/4 e um pouco de sala, iguais para todas as versões: a música também tem, e seco x molhado confunde o ouvido."""
    y = np.concatenate([x, np.zeros(2 * SR)])
    atraso = int(60 / bpm * SR)
    eco = np.zeros_like(y)
    for k in range(1, 4):
        if k * atraso < len(y):
            eco[k * atraso:] += 0.2 * 0.3 ** (k - 1) * y[:-k * atraso]
    n = int(1.5 * SR)
    sala = np.random.default_rng(1).standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / 1.5)
    sala = np.convolve(sala, np.ones(12) / 12, "same")
    molhado = fftconvolve(y, sala / np.sqrt(np.sum(sala ** 2)))[:len(y)]
    y = y + eco + 0.15 * molhado
    y[-SR // 2:] *= np.linspace(1, 0, SR // 2)
    return y


def receitas_da_rodada(d, atual, rodada=None):
    """[(letra, receita, é o preset atual?)]. Sem rodada: os 2 candidatos e o preset atual. Com rodada, d[rodada] traz
    [{letra, base: "atual" ou o número do candidato, muda: {high, eq: {banda: dB}, …}}]: o preset atual mais o que mudar."""
    if rodada is None:
        return [("A", d["candidatos"][0], False), ("B", d["candidatos"][1], False), ("C", atual, True)]
    out = []
    for v in d[rodada]:
        base, muda = atual if v["base"] == "atual" else d["candidatos"][v["base"]], v.get("muda", {})
        out.append((v["letra"], {**base, **muda, "eq": {**base["eq"], **muda.get("eq", {})}}, v["base"] == "atual" and not muda))
    return out


def cmd_escutar(chave, qual=None):
    """Duelos com som simulado, ANTES de qualquer Import all."""
    d = json.loads((MEDIDAS / f"timbre-{chave}.json").read_text(encoding="utf-8"))
    alvo_n = next(r for r in json.loads((RAIZ / "referencias.json").read_text(encoding="utf-8"))["referencias"] if r["chave"] == chave)["presets"][0]
    preset = next(p for p in json.loads((PROJ / "presets/presets.json").read_text(encoding="utf-8"))["presets"] if p["slot"] == alvo_n)
    bib, matriz, musica = Biblioteca(), aprender_frases(), guitarra_de(chave)
    alvo, notas = espectro_timbre(musica), perfil(musica, SR)
    rodada = time.strftime("%Y%m%d-%H%M")
    SIMULADO.mkdir(parents=True, exist_ok=True)
    versoes, linhas = [], []
    for letra, r, e_o_atual in receitas_da_rodada(d, receita_do_preset(bib, preset), qual):
        y = bib.som(r)
        p = perfil(y, SR)
        dif = None if p is None or notas is None else [round(float(v), 1) for v in p - notas]
        nome = f"seu {alvo_n:03d} de hoje (aproximado)" if e_o_atual else por_extenso(bib, r)
        z = com_ambiente(y, preset["bpm"])
        arq = f"{alvo_n:03d}-{rodada}-{letra}.wav"
        sf.write(str(SIMULADO / arq), z * 0.5 / np.abs(z).max(), SR, subtype="PCM_24")
        v = {"slot": alvo_n, "nome": nome, "letra": letra, "ajuste": f"{letra}-{rodada}", "frase": "simulado", "distancia": None,
             "crest": 0, "arquivo": f"_simulado/{arq}"}
        versoes.append({**v, "diferenca": dif} if dif else v)
        linhas.append({"slot": alvo_n, "nome": f"{letra} {nome}", "busca": round(float(distancias([espectro_timbre(y)], alvo, matriz)[0]), 2),
                       "diferenca": dif})
    pasta = RAIZ / "audio" / chave
    mix = mono(sf.read(str(pasta / "busca-solo.wav"))[0])
    sf.write(str(pasta / "busca-solo-guitarra.wav"), musica, SR, subtype="PCM_24")  # a aba Escutar só abre pasta/arquivo.wav
    sf.write(str(pasta / "busca-solo-resto.wav"), mix - musica, SR, subtype="PCM_24")
    manifesto = json.loads((MEDIDAS / "escuta.json").read_text(encoding="utf-8"))
    a = next(a for a in manifesto["alvos"] if a["slot"] == alvo_n)
    ref = next(r for r in a["referencias"] if r["chave"] == chave and r["trecho"].startswith("solo"))
    ref.update(guitarra=f"{chave}/busca-solo-guitarra.wav", mix=f"{chave}/busca-solo.wav", resto=f"{chave}/busca-solo-resto.wav",
               curto={"inicio": trecho_curto(musica, mix - musica, SR), "duracao": 12})
    a["referencias"] = [ref] + [r for r in a["referencias"] if r is not ref]
    a["versoes"], a["atual"] = versoes, None
    manifesto["gerado"] = agora()
    gravar(MEDIDAS / "escuta.json", manifesto)
    previsoes = json.loads((MEDIDAS / "previsoes.json").read_text(encoding="utf-8"))
    previsoes.append({"quando": agora(), "alvo": alvo_n, "frase": "simulado", "faixas": [f[0] for f in FAIXAS], "versoes": linhas})
    gravar(MEDIDAS / "previsoes.json", previsoes)
    print("Previsão (não conte antes dos duelos):")
    for x in linhas:
        print("  ", x)


if __name__ == "__main__":
    if sys.argv[1:] == ["provar"]:
        cmd_provar()
    elif len(sys.argv) == 4 and sys.argv[1] == "escutar":
        cmd_escutar(sys.argv[2], sys.argv[3])
    elif len(sys.argv) == 3 and sys.argv[1] in ("cortar", "buscar", "escutar"):
        {"cortar": cmd_cortar, "buscar": cmd_buscar, "escutar": cmd_escutar}[sys.argv[1]](sys.argv[2])
    else:
        sys.exit(__doc__)
