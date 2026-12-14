"""Biblioteca de sons: cada amp e cada caixa da pedaleira gravado UMA vez. Depois a busca é só no computador.

    <python> -I referencias/biblioteca.py montar 1            # mostra a carga 1 (amps 1–68) sem gravar nada
    <python> -I referencias/biblioteca.py montar 1 --gravar   # põe nos slots 61–128 do app (app aberto)
    <python> -I referencias/biblioteca.py gravar 1            # ~3 h de som pela USB, sozinho (tire fone, amp e caixa)
    <python> -I referencias/biblioteca.py conferir            # o que falta, o que falhou e o que parece repetido

Carga 2: amps 69–100 nos slots 61–92 (~1h30). Entre uma e outra: Share all e Import all, feitos por você.
Pode parar (Ctrl+C) e rodar de novo: continua de onde parou.

Cada slot leva:
- AMP n, com tudo no neutro (Bass, Middle, Treble e Pres 50, Reso 0, Bright 100) e KNOB1 = Gain;
- CAB, com Low Cut 20 e High Cut 20.0K, KNOB2 = High Cut e KNOB3 = Low Cut (os dois knobs funcionam). ATENÇÃO: o 20.0K
  salvo corta como ~4,73K; caixa_com_filtros, em simular.py, desconta isso. Não mude: todas as caixas têm que ter a mesma base;
- DS 2TS8 (o boost), ligado e desligado por MIDI;
- EQ com um ajuste diferente por slot, para medir cada banda.
Grava: a caixa e o EQ com varredura; o amp sozinho com a frase "biblioteca" (solo, base pesada, base rock e limpo) em
3 ganhos, com e sem boost; e alguns slots com amp + caixa e OUTRAS frases, para as provas da busca.

Áudio: referencias/audio/_biblioteca/*.flac (fora do git). Medidas: referencias/medidas/biblioteca.json.
"""
import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.io import wavfile

RAIZ = Path(__file__).resolve().parent
PROJ = RAIZ.parent
sys.path.insert(0, str(PROJ / "medicao"))
sys.path.insert(0, str(RAIZ))
from bancada import API, WAH, VOL, cab, cap  # noqa: E402
from medir_ref import crest  # noqa: E402
from plataforma import manter_acordado, tocar_gravar  # noqa: E402
from provas import ligar_so  # noqa: E402
from simular import SR, com_marcas, espectro, faixas_db, resposta, tirar_caminho, tirar_marcas, varredura  # noqa: E402
from varrer import cc, cc_de_100, gravar_json, ler_json, ler_wav, preparar_pedaleira, program, provar_retorno  # noqa: E402

PASTA = RAIZ / "audio" / "_biblioteca"
FRASES = RAIZ / "audio" / "_frases"
SAIDA = RAIZ / "medidas" / "biblioteca.json"
MAPA = RAIZ / "bancada-mapa.json"
BASE = PROJ / "docs/base-de-dados/mk300-v076.json"

PRIMEIRO, POR_CARGA, N_AMPS, N_CAIXAS = 61, 68, 100, 80
GANHOS = (25, 50, 80)
BANDAS_EQ = ["100Hz", "200Hz", "400Hz", "800Hz", "1.6kHz", "3.2kHz"]
EQ_042 = {"200Hz": 6, "400Hz": 4, "800Hz": 2, "1.6kHz": 2, "3.2kHz": -6}  # várias bandas juntas: elas se somam?
EQS = [{b: g} for g in (6, -6, 3, -3) for b in BANDAS_EQ] + [EQ_042]
# caixas repetidas na carga 2 (amps 81–100): o mesmo som com os filtros SALVOS em outros valores (Low Cut, High Cut)
FILTROS = [(20, h) for h in ("3.0K", "4.0K", "5.0K", "5.5K", "6.5K", "7.0K", "8.0K", "9.0K", "10.0K", "12.0K", "15.0K", "18.0K", "19.0K")] + \
          [(l, "20.0K") for l in (60, 100, 150, 300)] + [(80, "9.0K"), (100, "5.5K"), (120, "7.0K")]
KNOBS_FILTRO = {"high": (47, (25, 50, 75)), "low": (48, (30, 70))}  # CC e posições
OUTRAS = {"solo-medio": True, "base-pesada": True, "limpo": False}  # frase: com boost?
PULO_OUTRAS = 6  # um slot em cada 6 grava também amp + caixa com as outras frases
TENTATIVAS = 4


# ------------------------------------------------------------------ montagem
def modelos(modulo, n):
    return [m["tela"] for m in json.loads(BASE.read_text(encoding="utf-8"))["modulos"][modulo]["modelos"] if m["n"] <= n]


def plano():
    """{carga: [{slot, n, amp, caixa, filtro, eq}]}"""
    amps, caixas = modelos("AMP", N_AMPS), modelos("CAB", N_CAIXAS)
    assert len(amps) == N_AMPS and len(caixas) == N_CAIXAS, (len(amps), len(caixas))
    out = {1: [], 2: []}
    for i, amp in enumerate(amps):
        carga = 1 + i // POR_CARGA
        out[carga].append({"slot": PRIMEIRO + i % POR_CARGA, "n": i + 1, "amp": amp, "caixa": caixas[i % N_CAIXAS],
                           "filtro": FILTROS[i - N_CAIXAS] if i >= N_CAIXAS else (20, "20.0K"),
                           "eq": EQS[i] if i < len(EQS) else {}})
    return out


def preset(x, carga):
    low, high = x["filtro"]
    off = {"on": False}
    return {
        "slot": x["slot"], "nome": f"L{x['n']:03d} {x['amp'].lstrip('0123456789')}"[:10].strip(), "led": "ciano",
        "categoria": "bancada", "tags": ["bancada", "biblioteca", f"carga {carga}"],
        "resumo": f"Biblioteca de sons, amp {x['n']} de {N_AMPS}: {x['amp']} + caixa {x['caixa']}. Só para o computador gravar.",
        "vol": 30, "pan": "C", "bpm": 120,
        "modulos": {"WAH": WAH, "FX": off, "GATE": off, "MOD": off, "REV": off, "DLY": off, "VOL": VOL,
                    "DS": {**cap("2TS8", 15, level=90, bass=35, middle=65, treble=50, bright=100), "on": False},
                    "AMP": cap(x["amp"], 50, middle=50, treble=50, bright=100),
                    "CAB": cab(x["caixa"], low, high),
                    "EQ": {"on": True, "modelo": "Guitar EQ 6", "p": {b: x["eq"].get(b, 0) for b in BANDAS_EQ}}},
        "controles": {"KNOB1": "AMP · Gain 0 → 100", "KNOB2": "CAB · High Cut 10 → 200", "KNOB3": "CAB · Low Cut 20 → 300",
                      "CtrlA": "DS liga/desliga", "CtrlB": "EQ liga/desliga"},
        "porque": ["Cada amp e cada caixa é gravado uma vez; depois o computador combina tudo sem usar a pedaleira (docs/25).",
                   "Não é preset para tocar."],
    }


def cmd_montar(carga, gravar):
    lista = [preset(x, carga) for x in plano()[carga]]
    erros = 0
    for p in lista:
        if not gravar:
            print(p["slot"], p["nome"], "|", p["resumo"])
            continue
        req = urllib.request.Request(API + str(p["slot"]), data=json.dumps(p).encode(), method="PUT",
                                     headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req) as r:
                avisos = [a["msg"] for a in json.loads(r.read()).get("avisos", [])]
                if avisos:
                    print(p["slot"], p["nome"], "avisos:", "; ".join(avisos))
        except urllib.error.HTTPError as e:
            erros += 1
            print(p["slot"], p["nome"], "ERRO", e.read().decode()[:400])
    if gravar:
        mapa = ler_json(MAPA, {})
        mapa.update({str(p["slot"]): {"nome": p["nome"], "referencia": None, "tags": p["tags"]} for p in lista})
        gravar_json(MAPA, mapa)
    print(f"{len(lista)} presets, {erros} erros")
    if erros:
        sys.exit(1)


def conferir_app(carga):
    """Os slots do app têm que ser os desta carga. (Se a pedaleira também tem, quem prova é o Share all.)"""
    no_app = {p["slot"]: p for p in json.loads((PROJ / "presets/presets.json").read_text(encoding="utf-8"))["presets"]}
    for x in plano()[carga]:
        m = no_app.get(x["slot"], {}).get("modulos", {})
        if (m.get("AMP", {}).get("modelo"), m.get("CAB", {}).get("modelo")) != (x["amp"], x["caixa"]):
            sys.exit(f"O slot {x['slot']} do app não é o da carga {carga}. Rode antes: biblioteca.py montar {carga} --gravar, "
                     "e importe na pedaleira.")


# ------------------------------------------------------------------ gravação
class Gravador:
    def __init__(self, carga):
        self.carga = carga
        self.dados = ler_json(SAIDA, {})
        for k in ("tomadas", "refeitas"):
            self.dados.setdefault(k, {})
        PASTA.mkdir(parents=True, exist_ok=True)
        self.porta, self.entrada, self.saida = preparar_pedaleira()

    def som(self, nome):
        """(arquivo com as marcas, tamanho sem elas)"""
        x = varredura() if nome == "varredura" else ler_wav(FRASES / f"{nome}.wav")[1].mean(axis=1)
        arq = PASTA / f"_enviar-{nome}.wav"
        if not arq.exists() or sf.info(str(arq)).frames != len(com_marcas(x)):
            wavfile.write(arq, SR, com_marcas(x).astype(np.float32))
        return arq, len(x)

    def falta(self, chave):
        return chave not in self.dados["tomadas"] or not (PASTA / f"{chave}.flac").exists()

    def tomada(self, chave, slot, som, blocos, ccs=()):
        """Uma gravação conferida. Com pedaço perdido, grava de novo; se não der, para."""
        if not self.falta(chave):
            return
        arq, n = self.som(som)
        bruto = PASTA / "_volta.wav"
        for vez in range(1, TENTATIVAS + 1):
            program(self.porta, slot)
            time.sleep(1.0)
            ligar_so(self.porta, blocos)
            for numero, valor in ccs:
                cc(self.porta, numero, cc_de_100(valor))
            time.sleep(0.2)
            aviso = tocar_gravar(arq, bruto, self.entrada, self.saida)
            y = ler_wav(bruto)[1].mean(axis=1)
            pico = 20 * np.log10(np.abs(y).max() + 1e-9)
            if pico < -90:
                sys.exit(f"{chave}: voltou silêncio. Parei; rodando de novo, continua daqui.")
            x, erro = tirar_marcas(y, n)
            problema = aviso or ("não achei as marcas" if erro is None else f"{erro:+d} amostras" if abs(erro) > 2 else
                                 "estourou" if pico > -0.2 else "")
            if not problema:
                break
            self.dados["refeitas"].setdefault(chave, []).append(problema)
            print(f"   {chave}: {problema}, tentativa {vez} de {TENTATIVAS}", flush=True)
        else:
            gravar_json(SAIDA, self.dados)
            sys.exit(f"{chave}: falhou {TENTATIVAS} vezes. Parei.")
        sf.write(str(PASTA / f"{chave}.flac"), x, SR, subtype="PCM_24")
        self.dados["tomadas"][chave] = {"slot": slot, "carga": self.carga, "som": som, "pico": round(float(pico), 1),
                                        "quando": time.strftime("%Y-%m-%d %H:%M")}

    def fechar(self):
        gravar_json(SAIDA, self.dados)
        cc(self.porta, 59, 0)  # USB Audio de volta para Nor


def tomadas(carga):
    """Tudo o que a carga grava, na ordem: [(chave, slot, som, blocos, ccs)]. Primeiro o rápido (caixas e filtros)."""
    xs = plano()[carga]
    out = [(f"caminho-{carga}", xs[0]["slot"], "varredura", set(), ())]
    for x in xs:
        out.append((f"caixa-{x['n']:03d}", x["slot"], "varredura", {"CAB"}, ()))
        if x["eq"]:
            out.append((f"eq-{x['n']:03d}", x["slot"], "varredura", {"EQ"}, ()))
    if carga == 2:  # de onde até onde o High Cut funciona? (KNOB2 vai de 1.0K a 20.0K)
        out += [(f"knob-{xs[0]['n']:03d}-high{v}-c2", xs[0]["slot"], "varredura", {"CAB"}, ((47, v),)) for v in (80, 84, 87, 90, 93, 96, 100)]
    for x in xs[:1] + xs[30:31]:
        for nome, (numero, posicoes) in KNOBS_FILTRO.items():
            out += [(f"knob-{x['n']:03d}-{nome}{v}", x["slot"], "varredura", {"CAB"}, ((numero, v),)) for v in posicoes]
    for x in xs:
        for boost in (0, 1):
            for g in GANHOS:
                out.append((f"amp-{x['n']:03d}-g{g}-b{boost}", x["slot"], "biblioteca", {"DS", "AMP"} if boost else {"AMP"}, ((46, g),)))
    for x in xs[::PULO_OUTRAS]:
        for frase, boost in OUTRAS.items():
            out.append((f"real-{x['n']:03d}-{frase}", x["slot"], frase, {"AMP", "CAB"} | ({"DS"} if boost else set()), ((46, 50),)))
    x = xs[0]  # o mesmo som do começo, gravado no fim: a pedaleira e o PC mudaram no caminho?
    out.append((f"fim-{x['n']:03d}-g50-b0", x["slot"], "biblioteca", {"AMP"}, ((46, 50),)))
    return out


def segundos(carga):
    dur = {s: com for s, com in [("varredura", 6.5)] + [(p.stem, sf.info(str(p)).duration) for p in FRASES.glob("*.wav")]}
    return sum(dur[t[2]] + 5.2 for t in tomadas(carga))  # marcas, folgas e troca de preset


def cmd_gravar(carga):
    conferir_app(carga)
    lista = tomadas(carga)
    g = Gravador(carga)
    solta = manter_acordado()
    feitas = t0 = 0
    try:
        program(g.porta, lista[0][1])
        time.sleep(1.5)
        provar_retorno(g.porta, g.entrada, g.saida, FRASES / "biblioteca.wav")
        faltam = [t for t in lista if g.falta(t[0])]
        print(f"carga {carga}: {len(lista)} gravações, faltam {len(faltam)}", flush=True)
        t0 = time.time()
        for t in faltam:
            g.tomada(*t)
            feitas += 1
            if feitas % 10 == 0:
                gravar_json(SAIDA, g.dados)
                resta = (time.time() - t0) / feitas * (len(faltam) - feitas) / 60
                print(f"{feitas}/{len(faltam)}  {t[0]}  faltam ~{resta:.0f} min", flush=True)
        program(g.porta, 99)
    finally:
        g.fechar()
        solta()
    print(f"carga {carga} completa.")
    cmd_conferir()


# ------------------------------------------------------------------ conferência
def ler(chave):
    return sf.read(str(PASTA / f"{chave}.flac"))[0]


def medir_partes(chave, partes):
    y, out = ler(chave), {}
    for nome, (a, b) in partes.items():
        x = y[int((0.3 + a) * SR):int((0.3 + b) * SR)]  # 0,3 s de folga antes do som (simular.tirar_marcas)
        out[nome] = {"faixas": [round(float(v), 1) for v in faixas_db(x)], "crest": round(float(crest(x, SR)), 1)}
    return out


def curva(h):
    f, H = espectro(h)
    hz = [round(50 * 2 ** (i / 3)) for i in range(26)]  # terços de oitava, de 50 Hz a 16 kHz
    return {str(c): round(float(10 * np.log10(np.mean(np.abs(H[(f >= c / 2 ** (1 / 6)) & (f < c * 2 ** (1 / 6))]) ** 2) + 1e-12)), 1)
            for c in hz}


def cmd_conferir():
    dados = ler_json(SAIDA, {"tomadas": {}, "refeitas": {}})
    feitas = [k for k in dados["tomadas"] if (PASTA / f"{k}.flac").exists()]
    partes = json.loads((FRASES / "frases.json").read_text(encoding="utf-8"))["biblioteca"]["partes"]
    medidas = dados.setdefault("amps", {})
    for k in feitas:
        if k.startswith(("amp-", "fim-")) and k not in medidas:
            medidas[k] = medir_partes(k, partes)
    enviado = varredura()
    curvas = dados.setdefault("respostas", {})
    for carga in (1, 2):
        if f"caminho-{carga}" not in feitas:
            continue
        caminho = resposta(enviado, ler(f"caminho-{carga}"))
        for k in feitas:
            if k.startswith(("caixa-", "eq-", "knob-")) and dados["tomadas"][k]["carga"] == carga and k not in curvas:
                curvas[k] = curva(tirar_caminho(resposta(enviado, ler(k)), caminho))
    gravar_json(SAIDA, dados)
    for carga in (1, 2):
        todas = [t[0] for t in tomadas(carga)]
        print(f"carga {carga}: {sum(k in feitas for k in todas)} de {len(todas)} gravações")
    print(f"refeitas: {len(dados['refeitas'])}", dict(list(dados["refeitas"].items())[:8]))
    v = {k: np.array([x for p in m.values() for x in p["faixas"]]) for k, m in medidas.items()}
    ks = [k for k in v if k.startswith("amp-")]
    iguais = [(a, b) for i, a in enumerate(ks) for b in ks[i + 1:] if a[:7] != b[:7] and np.abs(v[a] - v[b]).max() < 0.15]
    print("amps diferentes com o mesmo som (confira):", iguais[:10] or "nenhum")
    for k in v:
        if k.startswith("fim-") and "amp-" + k[4:] in v:
            print(f"{k}: diferença para a gravação do começo, até {np.abs(v[k] - v['amp-' + k[4:]]).max():.1f} dB")


def main():
    a = sys.argv[1:]
    if a[:1] == ["conferir"]:
        return cmd_conferir()
    if len(a) < 2 or a[0] not in ("montar", "gravar") or a[1] not in ("1", "2"):
        sys.exit(__doc__)
    if a[0] == "montar":
        cmd_montar(int(a[1]), "--gravar" in a)
        print(f"a gravação desta carga leva ~{segundos(int(a[1])) / 60:.0f} min")
    else:
        cmd_gravar(int(a[1]))


if __name__ == "__main__":
    main()
