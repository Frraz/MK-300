"""Mede a bancada sozinho, pela USB, e compara cada versão com a guitarra separada da referência.

    <python> -I referencias/varrer.py testar          # 1 preset, prova MIDI + knobs
    <python> -I referencias/varrer.py medir [slots]   # padrão: 61–125
    <python> -I referencias/varrer.py frase 42 solo-cantado   # as versões do alvo tocando uma frase de frases.py
    <python> -I referencias/varrer.py frase 42 solo-cantado 99 126 127 128   # só esses slots
    <python> -I referencias/varrer.py escutar 42 solo-cantado 126:salvo 126:pres25   # duelo entre gravações prontas
    <python> -I referencias/varrer.py prever 42       # refaz a previsão dos duelos (sem tocar nada)
    <python> -I referencias/varrer.py calibra         # com a pedaleira no 160 CALIBRA: o volume da USB mudou?
    <python> -I referencias/varrer.py comparar        # ranking por alvo (contrariou o ouvido: não usar para escolher)

<python> é o do ambiente de áudio: /opt/mk300-audio/venv/bin/python (Ubuntu) ou
C:/mk300-audio/venv/Scripts/python.exe (Windows). O que muda entre os dois fica em plataforma.py.

Como funciona (sem você clicar em nada):
- MIDI: CC59 = 90 (USB Audio Resample),
  CC61 = Rec Vol da calibração, Program Change para o slot, CC46/CC47 = KNOB1/KNOB2.
  Nas versões da bancada KNOB1 = AMP Gain e KNOB2 = AMP Treble (0 → 100).
- Toca o seu DI (o mesmo da aba Medir, com o ganho do perfil) pela USB e grava a volta.
- Mede: LUFS, crest (quanto está saturado), centróide, faixas e terços.
- No fim volta o USB Audio para Nor.

ATENÇÃO: o som sai também no fone/amp ligado na pedaleira. Tire o fone ou baixe o Master antes.
Áudio em referencias/audio/_bancada/ (atalho para a pasta do ambiente); medidas em referencias/medidas/bancada.json.
"""
import json
import sys
import time
from pathlib import Path

import numpy as np
from scipy.io import wavfile

RAIZ = Path(__file__).resolve().parent
PROJ = RAIZ.parent
sys.path.insert(0, str(PROJ / "medicao"))
sys.path.insert(0, str(RAIZ))
from medir import encurtar, ler_wav, lufs  # noqa: E402
from medida_notas import FAIXAS, distancia as distancia_notas, perfil, trecho_curto  # noqa: E402
from medir_ref import bandas, crest  # noqa: E402
from plataforma import abrir_midi, audio_mk300, enviar_midi, tocar_gravar, volume_saida_100  # noqa: E402

AUDIO = RAIZ / "audio" / "_bancada"  # referencias/audio é um atalho para <ambiente>/referencias
SAIDA = RAIZ / "medidas" / "bancada.json"
SAIDA_FRASES = RAIZ / "medidas" / "bancada-frases.json"
MANIFESTO = RAIZ / "medidas" / "escuta.json"
PREVISOES = RAIZ / "medidas" / "previsoes.json"
SALVO = "salvo"  # o preset como está salvo, sem mexer nos knobs: é o que a aba Escutar toca
# {ajuste: {CC: 0 a 100}}. Na bancada 69–125 KNOB1 = Gain e KNOB2 = Treble; na rodada 2 (126–128), Pres, Treble e Bright.
AJUSTES = {SALVO: {}, "g35-t50": {46: 35, 47: 50}, "g65-t50": {46: 65, 47: 50}, "g90-t50": {46: 90, 47: 50}}
AJUSTES_RODADA2 = {SALVO: {}, "pres25": {46: 25}, "pres80": {46: 80}, "treble30": {47: 30}, "treble80": {47: 80},
                   "bright30": {48: 30}, "bright100": {48: 100}}
GRADE = [(35, 50), (65, 50), (90, 50), (65, 25), (65, 75)]  # (KNOB1 ganho, KNOB2 agudo)
SEG_TRECHO = 10.0


# ------------------------------------------------------------------ MIDI
def cc(porta, n, v):
    enviar_midi(porta, 0xB0, n, max(0, min(127, int(v))))


def cc_de_100(v):
    return round(v * 127 / 100)


def program(porta, slot):
    enviar_midi(porta, 0xC0, slot - 1)


# ------------------------------------------------------------------ áudio
def preparar_di():
    perfil = json.loads((PROJ / "medicao/perfil-guitarra.json").read_text(encoding="utf-8"))
    sr, x = ler_wav(PROJ / "medicao/di" / perfil["di"])
    y = encurtar(x, sr, max_s=SEG_TRECHO)
    y = y * 10 ** (perfil["ganhoAplicado"] / 20)
    pico = np.abs(y).max()
    if pico >= 0.99:
        y = y * (0.98 / pico)
    AUDIO.mkdir(parents=True, exist_ok=True)
    arq = AUDIO / "di-trecho.wav"
    wavfile.write(arq, sr, y.astype(np.float32))
    return arq, len(y) / sr


def reamp(di, dur, destino, entrada, saida):
    aviso = tocar_gravar(di, destino, entrada, saida)
    if aviso:
        print(f"⚠️ {Path(destino).name}: o som do PC falhou durante a gravação ({aviso}). Grave de novo.", flush=True)
    sr, y = ler_wav(destino)
    return sr, y


def medir_audio(sr, y):
    m = y.mean(axis=1)
    if np.abs(m).max() < 1e-5:
        return None
    # só a parte tocada (descarta silêncio do começo/fim)
    j = int(0.05 * sr)
    rms = np.array([np.sqrt(np.mean(m[i:i + j] ** 2)) for i in range(0, len(m) - j, j)])
    ativo = np.where(rms > rms.max() * 10 ** (-40 / 20))[0]
    a, b = ativo[0] * j, (ativo[-1] + 1) * j
    x = m[a:b]
    tercos, faixas, cent = bandas(x, sr)
    return {"lufs": round(float(lufs(x[:, None], sr)), 2), "crest": round(crest(x, sr), 2),
            "centroide": round(cent), "faixas": faixas, "tercos": tercos}


def carregar():
    return json.loads(SAIDA.read_text(encoding="utf-8")) if SAIDA.exists() else {}


def salvar(d):
    SAIDA.parent.mkdir(exist_ok=True)
    SAIDA.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")


def preparar_pedaleira():
    cal = json.loads((PROJ / "medicao/calibracao.json").read_text(encoding="utf-8"))
    entrada, saida = audio_mk300()
    volume_saida_100()
    porta = abrir_midi()
    cc(porta, 59, 90)  # USB Audio = Resample
    cc(porta, 61, cc_de_100(cal.get("recVolReamp", 50)))
    time.sleep(0.5)
    return porta, entrada, saida


def medir_slot(porta, entrada, saida, di, dur, slot, grade):
    program(porta, slot)
    time.sleep(1.5)
    out = {}
    for g, t in grade:
        if grade is not None and g is not None:
            cc(porta, 46, cc_de_100(g))
            cc(porta, 47, cc_de_100(t))
            time.sleep(0.5)
        nome = f"{slot:03d}" + (f"-g{g}-t{t}" if g is not None else "")
        sr, y = reamp(di, dur, AUDIO / f"{nome}.wav", entrada, saida)
        out[f"g{g}-t{t}" if g is not None else "salvo"] = medir_audio(sr, y)
    return out


def cmd_testar():
    """Prova no 026 (KNOB1 padrão = AMP Gain): o ganho muda o crest/LUFS? Se não, o CC46 não mexe no knob."""
    porta, entrada, saida = preparar_pedaleira()
    di, dur = preparar_di()
    r = medir_slot(porta, entrada, saida, di, dur, 26, [(10, 50), (90, 50)])
    cc(porta, 59, 0)
    for k, v in r.items():
        print(k, None if v is None else {x: v[x] for x in ("lufs", "crest", "centroide")})
    a, b = r.get("g10-t50"), r.get("g90-t50")
    if a and b:
        print("KNOB1 por MIDI", "FUNCIONA" if abs(a["crest"] - b["crest"]) > 0.7 or abs(a["lufs"] - b["lufs"]) > 1 else "NÃO mudou nada")


def cmd_medir(slots):
    porta, entrada, saida = preparar_pedaleira()
    di, dur = preparar_di()
    dados = carregar()
    try:
        for slot in slots:
            grade = GRADE if 69 <= slot <= 128 else [(None, None)]  # régua e presets atuais: como estão salvos
            t0 = time.time()
            dados[str(slot)] = medir_slot(porta, entrada, saida, di, dur, slot, grade)
            salvar(dados)
            print(f"{slot}: ok ({time.time() - t0:.0f} s)", flush=True)
    finally:
        cc(porta, 59, 0)  # USB Audio de volta para Nor


def provar_retorno(porta, entrada, saida, frase):
    """Toca 4 s da frase 20 dB mais baixo: se o som não volta pela USB, para antes de tocar no volume normal."""
    sr, x = ler_wav(frase)
    prova = AUDIO / "prova.wav"
    wavfile.write(prova, sr, (x[:4 * sr] * 0.1).astype(np.float32))
    _, y = reamp(prova, 4, AUDIO / "prova-volta.wav", entrada, saida)
    pico = 20 * np.log10(np.abs(y).max() + 1e-9)
    print(f"prova com som baixo: voltou com pico de {pico:.0f} dBFS", flush=True)
    if pico < -70:
        sys.exit("O som não voltou pela USB. Feche o M-EFCS, confira GLOB → USB Audio = Resample e rode de novo.")


def ler_json(arq, padrao):
    return json.loads(arq.read_text(encoding="utf-8")) if arq.exists() else padrao


def gravar_json(arq, d):
    arq.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")


def versoes_do_alvo(alvo_n):
    """{slot: {nome, letra, tags}}: as versões da bancada e, se existir, o preset atual do alvo."""
    mapa = ler_json(RAIZ / "bancada-mapa.json", {})
    out = {int(s): {**i, "letra": i["nome"][3]} for s, i in mapa.items() if f"alvo {alvo_n:03d}" in i["tags"]}
    for p in ler_json(PROJ / "presets/presets.json", {"presets": []})["presets"]:
        if p["slot"] == alvo_n:
            out[alvo_n] = {"nome": p["nome"], "letra": "atual", "tags": ["atual"]}
    return out


def cmd_frase(alvo_n, nome, slots):
    """Grava versões da bancada de um alvo tocando uma frase seca e põe na aba Escutar (slots vazio = todas da bancada).

    O número do próprio alvo grava o preset atual dele, como está salvo: os knobs dele fazem outras coisas."""
    frase = RAIZ / "audio/_frases" / f"{nome}.wav"
    if not frase.exists():
        sys.exit(f"Falta {frase}. Rode antes: referencias/frases.py")
    versoes = {s: i for s, i in versoes_do_alvo(alvo_n).items() if (s in slots if slots else s != alvo_n)}
    if not versoes or set(slots) - set(versoes):
        sys.exit(f"Estes slots não são versões do alvo {alvo_n}: {sorted(set(slots) - set(versoes)) or 'nenhum na bancada'}.")
    AUDIO.mkdir(parents=True, exist_ok=True)
    dados = ler_json(SAIDA_FRASES, {})
    porta, entrada, saida = preparar_pedaleira()
    try:
        for i, (slot, info) in enumerate(versoes.items()):
            ajustes = {SALVO: {}} if slot == alvo_n else AJUSTES_RODADA2 if "rodada 2" in info["tags"] else AJUSTES
            for ajuste, ccs in ajustes.items():
                program(porta, slot)  # recarrega o preset: cada ajuste parte do que está salvo
                time.sleep(1.5)
                if i == 0 and ajuste == SALVO:
                    provar_retorno(porta, entrada, saida, frase)
                for n, v in ccs.items():
                    cc(porta, n, cc_de_100(v))
                time.sleep(0.5)
                arq = AUDIO / f"{slot:03d}-{nome}-{ajuste}.wav"
                novo = arq.with_name("nova.wav")  # só entra no lugar da anterior depois de conferida
                sr, y = reamp(frase, 0, novo, entrada, saida)
                m = medir_audio(sr, y)
                if m is None:
                    sys.exit(f"{slot}: a pedaleira devolveu silêncio.")
                m["pico"] = round(20 * np.log10(float(np.abs(y).max())), 1)
                anterior = dados.get(nome, {}).get(str(slot), {}).get(ajuste)
                if arq.exists():  # nada é apagado: a gravação anterior ganha a data dela no nome
                    quando = time.strftime("%Y%m%d-%H%M%S", time.localtime(arq.stat().st_mtime))
                    arq.rename(arq.with_name(f"{arq.stem}-de-{quando}.wav"))
                novo.replace(arq)
                dados.setdefault(nome, {}).setdefault(str(slot), {})[ajuste] = m
                mudou = f"  (antes: LUFS {anterior['lufs']}, centróide {anterior['centroide']})" if anterior else ""
                print(f"{slot} {ajuste}: LUFS {m['lufs']}  crest {m['crest']}  centróide {m['centroide']}  pico {m['pico']}{mudou}", flush=True)
            program(porta, slot)
    finally:
        cc(porta, 59, 0)  # USB Audio de volta para Nor
    gravar_json(SAIDA_FRASES, dados)

    cmd_escutar(alvo_n, nome, [(slot, SALVO) for slot in versoes])


def cmd_escutar(alvo_n, nome, escolhidas):
    """Põe na aba Escutar gravações que já existem: [(slot, ajuste)]. Não toca nada na pedaleira."""
    existentes, dados = versoes_do_alvo(alvo_n), ler_json(SAIDA_FRASES, {}).get(nome, {})
    versoes = []
    for slot, ajuste in escolhidas:
        arquivo = f"_bancada/{slot:03d}-{nome}-{ajuste}.wav"
        info, med = existentes.get(slot), dados.get(str(slot), {}).get(ajuste)
        if not info or not med or not (RAIZ / "audio" / arquivo).exists():
            sys.exit(f"{slot}:{ajuste} não é uma gravação do alvo {alvo_n} com a frase {nome}.")
        versoes.append({"slot": slot, "nome": info["nome"] + ("" if ajuste == SALVO else f" ({ajuste})"), "letra": info["letra"],
                        "ajuste": ajuste, "frase": nome, "distancia": None, "crest": med["crest"], "arquivo": arquivo})
    manifesto = ler_json(MANIFESTO, {})
    alvo = next(a for a in manifesto["alvos"] if a["slot"] == alvo_n)
    alvo["versoes"] = versoes
    alvo["atual"] = None  # o preset atual ainda não foi gravado com esta frase
    manifesto["gerado"] = time.strftime("%Y-%m-%d %H:%M")
    gravar_json(MANIFESTO, manifesto)
    cmd_prever(alvo_n)
    print("Pronto: recarregue a aba Escutar.")


def cmd_prever(alvo_n):
    """Anota, ANTES da escuta, qual versão cada medida acha mais parecida com a música. A escuta é que julga."""
    manifesto = ler_json(MANIFESTO, {})
    alvo = next(a for a in manifesto["alvos"] if a["slot"] == alvo_n)
    ref = alvo["referencias"][0]
    sr, guitarra = ler_wav(RAIZ / "audio" / ref["guitarra"])
    sr_r, resto = ler_wav(RAIZ / "audio" / ref["resto"])
    musica = perfil(guitarra, sr)
    perfis = [perfil(*reversed(ler_wav(RAIZ / "audio" / v["arquivo"]))) for v in alvo["versoes"]]
    if sr != sr_r or musica is None or any(p is None for p in perfis):
        print("Sem previsão: a medida nova só serve para solo (notas soltas). Os duelos funcionam do mesmo jeito.")
        return
    ref["curto"] = {"inicio": trecho_curto(guitarra, resto, sr), "duracao": 12}
    antigo = alvo_de(alvo_n, carregar_refs())
    frases = ler_json(SAIDA_FRASES, {})
    linhas = []
    for v, p in zip(alvo["versoes"], perfis):
        v["diferenca"] = [round(float(x), 1) for x in p - musica]  # versão menos música, nas FAIXAS
        med = frases[v["frase"]][str(v["slot"])][v["ajuste"]]
        linhas.append({"slot": v["slot"], "nome": v["nome"], "nova": round(distancia_notas(p, musica), 1),
                       "antiga": round(distancia(med, antigo)[0], 1), "diferenca": v["diferenca"]})
    gravar_json(MANIFESTO, manifesto)
    previsoes = ler_json(PREVISOES, [])
    previsoes.append({"quando": time.strftime("%Y-%m-%d %H:%M"), "alvo": alvo_n, "frase": alvo["versoes"][0]["frase"],
                      "faixas": [f[0] for f in FAIXAS], "versoes": linhas})
    gravar_json(PREVISOES, previsoes)
    print("Previsão (menor = mais parecida):")
    for x in sorted(linhas, key=lambda x: x["nova"]):
        print(f"   {x['slot']} {x['nome']}: nova {x['nova']}  antiga {x['antiga']}  {x['diferenca']}")


def cmd_calibra():
    """Com a pedaleira no 160 CALIBRA (à mão: o MIDI só vai até o 128), o ganho da USB é o mesmo da calibração?"""
    cal = json.loads((PROJ / "medicao/calibracao.json").read_text(encoding="utf-8"))
    sr, dur = 44100, 3
    f = np.fft.rfftfreq(dur * sr, 1 / sr)
    esp = np.exp(2j * np.pi * np.random.default_rng(5).random(len(f))) / np.sqrt(np.maximum(f, 20))
    x = np.fft.irfft(esp * (f >= 20))
    x *= 10 ** (-20 / 20) / np.sqrt(np.mean(x ** 2))
    AUDIO.mkdir(parents=True, exist_ok=True)
    arq = AUDIO / "calibra-chiado.wav"
    wavfile.write(arq, sr, np.column_stack([x, x]).astype(np.float32))
    porta, entrada, saida = preparar_pedaleira()
    try:
        sr_v, y = reamp(arq, dur, AUDIO / "calibra-volta.wav", entrada, saida)
    finally:
        cc(porta, 59, 0)
    y = y.mean(axis=1)
    j = sr_v  # 1 s; o trecho mais forte fica todo dentro do chiado, seja qual for o atraso
    rms = max(np.sqrt(np.mean(y[i:i + j] ** 2)) for i in range(0, max(1, len(y) - j), j // 10))
    t = 20 * np.log10(rms + 1e-9) + 20
    print(f"T agora {t:.2f} dB; na calibração {cal['T']:.2f} dB; diferença {t - cal['T']:+.1f} dB")


# ------------------------------------------------------------------ comparação
FAIXA_CMP = ["100", "125", "160", "200", "250", "315", "400", "500", "630", "800", "1000", "1250", "1600",
             "2000", "2500", "3150", "4000", "5000", "6300"]
# Presets de igreja: que tipo de trecho dos vídeos de igreja vale para cada um.
TIPO_IGREJA = {37: "limpo", 21: "limpo", 24: "limpo", 38: "base", 22: "base", 39: "pesado", 40: "solo", 23: "solo"}
PRESETS_ATUAIS = [17, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 37, 38, 39, 40, 41]
PESO_CREST = 0.4  # a mix comprime a guitarra da referência: crest pesa menos que o espectro


def carregar_refs():
    cfg = json.loads((RAIZ / "referencias.json").read_text(encoding="utf-8"))["referencias"]
    refs = []
    for r in cfg:
        f = RAIZ / "medidas" / f"{r['chave']}.json"
        if f.exists():
            m = json.loads(f.read_text(encoding="utf-8"))
            refs.append({**r, "medidos": m["trechos"]})
    return refs


def trechos_do_alvo(alvo_n, refs):
    """[(ref, nome do trecho, medida)] que valem para esse preset."""
    out = []
    for r in refs:
        if alvo_n not in r["presets"]:
            continue
        for k, med in r["medidos"].items():
            if not med:
                continue
            if r["chave"].startswith("ig-") and not k.startswith(TIPO_IGREJA.get(alvo_n, "?")):
                continue
            out.append((r, k, med))
    return out


def alvo_de(alvo_n, refs):
    medidas = [m for _, _, m in trechos_do_alvo(alvo_n, refs)]
    if not medidas:
        return None
    ter = {k: float(np.mean([m["tercos"][k] for m in medidas])) for k in FAIXA_CMP}
    return {"tercos": ter, "crest": float(np.mean([m["crest"] for m in medidas])), "n": len(medidas)}


def distancia(med, alvo):
    a = np.array([med["tercos"][k] for k in FAIXA_CMP])
    b = np.array([alvo["tercos"][k] for k in FAIXA_CMP])
    a, b = a - a.mean(), b - b.mean()  # só a forma do espectro, não o volume
    espectro = float(np.sqrt(np.mean((a - b) ** 2)))
    return espectro + PESO_CREST * abs(med["crest"] - alvo["crest"]), espectro


def cmd_comparar():
    """Ranking por alvo e o manifesto da aba Escutar (referencias/medidas/escuta.json)."""
    refs = carregar_refs()
    mapa = json.loads((RAIZ / "bancada-mapa.json").read_text(encoding="utf-8"))
    presets = {p["slot"]: p for p in json.loads((PROJ / "presets/presets.json").read_text(encoding="utf-8"))["presets"]}
    dados = carregar()
    alvos = sorted({int(t.split()[1]) for i in mapa.values() for t in i["tags"] if t.startswith("alvo ")})
    antes = {a["slot"]: a for a in ler_json(MANIFESTO, {"alvos": []})["alvos"]}
    manifesto = {"gerado": time.strftime("%Y-%m-%d %H:%M"), "alvos": []}
    for alvo_n in alvos:
        alvo = alvo_de(alvo_n, refs)
        versoes = []
        for slot, info in mapa.items():
            if f"alvo {alvo_n:03d}" not in info["tags"] or slot not in dados:
                continue
            medidas = [(k, m) for k, m in dados[slot].items() if m]
            if not medidas:
                continue
            if alvo:
                notas = sorted((distancia(m, alvo)[0], k, m) for k, m in medidas)
                d, k, m = notas[0]
            else:
                d, (k, m) = None, medidas[0]
            versoes.append({"slot": int(slot), "nome": info["nome"], "letra": info["nome"][3], "ajuste": k,
                            "distancia": None if d is None else round(d, 2), "crest": m["crest"],
                            "arquivo": f"_bancada/{int(slot):03d}-{k.replace('salvo', '')}.wav".replace("-.wav", ".wav")})
        versoes.sort(key=lambda v: (v["distancia"] is None, v["distancia"] or 0))
        atual = None
        if str(alvo_n) in dados and dados[str(alvo_n)].get("salvo"):
            m = dados[str(alvo_n)]["salvo"]
            atual = {"slot": alvo_n, "arquivo": f"_bancada/{alvo_n:03d}.wav", "crest": m["crest"],
                     "distancia": None if not alvo else round(distancia(m, alvo)[0], 2)}
        refs_alvo = [{"chave": r["chave"], "musica": r["musica"], "versao": r["versao"], "trecho": k, "crest": med["crest"],
                      "guitarra": f"{r['chave']}/trecho-{k}-guitarra.wav", "mix": f"{r['chave']}/trecho-{k}-mix.wav",
                      "resto": f"{r['chave']}/trecho-{k}-resto.wav"} for r, k, med in trechos_do_alvo(alvo_n, refs)]
        velho = antes.get(alvo_n, {})
        if any(v.get("frase") for v in velho.get("versoes", [])):  # duelos montados com frase ficam como estão
            versoes, atual = velho["versoes"], velho["atual"]
            curtos = {(r["chave"], r["trecho"]): r["curto"] for r in velho["referencias"] if r.get("curto")}
            for r in refs_alvo:
                if (r["chave"], r["trecho"]) in curtos:
                    r["curto"] = curtos[r["chave"], r["trecho"]]
        p = presets.get(alvo_n)
        manifesto["alvos"].append({"slot": alvo_n, "nome": p["nome"] if p else "CV SOLO (novo)", "alvoCrest": alvo and round(alvo["crest"], 1),
                                   "referencias": refs_alvo, "versoes": versoes, "atual": atual})
        print(f"== {alvo_n:03d} ({len(refs_alvo)} trechos de referência)")
        for v in versoes:
            print(f"   {v['distancia']}  {v['slot']} {v['nome']} {v['ajuste']} crest {v['crest']} (alvo {alvo and round(alvo['crest'], 1)})")
        if atual:
            print(f"   atual: {atual['distancia']} crest {atual['crest']}")
    MANIFESTO.write_text(json.dumps(manifesto, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    cmd = sys.argv[1]
    if cmd == "testar":
        cmd_testar()
    elif cmd == "medir":
        slots = [int(s) for s in sys.argv[2:]] or list(range(61, 126)) + PRESETS_ATUAIS
        cmd_medir(slots)
    elif cmd == "frase" and len(sys.argv) >= 4:
        cmd_frase(int(sys.argv[2]), sys.argv[3], [int(x) for x in sys.argv[4:]])
    elif cmd == "escutar" and len(sys.argv) > 5:
        cmd_escutar(int(sys.argv[2]), sys.argv[3], [(int(a.split(":")[0]), a.split(":")[1]) for a in sys.argv[4:]])
    elif cmd == "prever" and len(sys.argv) == 3:
        cmd_prever(int(sys.argv[2]))
    elif cmd == "calibra":
        cmd_calibra()
    elif cmd == "comparar":
        cmd_comparar()
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
