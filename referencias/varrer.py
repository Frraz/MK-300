"""Mede a bancada sozinho, pela USB, e compara cada versão com a guitarra separada da referência.

    /opt/mk300-audio/venv/bin/python -I referencias/varrer.py testar          # 1 preset, prova MIDI + knobs
    /opt/mk300-audio/venv/bin/python -I referencias/varrer.py medir [slots]   # padrão: 61–125
    /opt/mk300-audio/venv/bin/python -I referencias/varrer.py comparar        # ranking por alvo

Como funciona (sem você clicar em nada):
- MIDI pelo amidi (rawmidi do ALSA; o aseqsend não chega na pedaleira): CC59 = 90 (USB Audio Resample),
  CC61 = Rec Vol da calibração, Program Change para o slot, CC46/CC47 = KNOB1/KNOB2.
  Nas versões da bancada KNOB1 = AMP Gain e KNOB2 = AMP Treble (0 → 100).
- Toca o seu DI (o mesmo da aba Medir, com o ganho do perfil) pela USB e grava a volta (pw-play/pw-record).
- Mede: LUFS, crest (quanto está saturado), centróide, faixas e terços.
- No fim volta o USB Audio para Nor.

ATENÇÃO: o som sai também no fone/amp ligado na pedaleira. Tire o fone ou baixe o Master antes.
Áudio em referencias/audio/_bancada/ (atalho para /opt, porque o /home está cheio); medidas em referencias/medidas/bancada.json.
"""
import json
import re
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
from scipy.io import wavfile

RAIZ = Path(__file__).resolve().parent
PROJ = RAIZ.parent
sys.path.insert(0, str(PROJ / "medicao"))
sys.path.insert(0, str(RAIZ))
from medir import encurtar, ler_wav, lufs, nos_mk300, volume_saida_100  # noqa: E402
from medir_ref import bandas, crest  # noqa: E402

AUDIO = RAIZ / "audio" / "_bancada"  # referencias/audio é um atalho para /opt/mk300-audio/referencias
SAIDA = RAIZ / "medidas" / "bancada.json"
GRADE = [(35, 50), (65, 50), (90, 50), (65, 25), (65, 75)]  # (KNOB1 ganho, KNOB2 agudo)
SEG_TRECHO = 10.0


# ------------------------------------------------------------------ MIDI
def porta_midi():
    """Porta rawmidi da MK-300 (ex.: hw:1,0,0). O aseqsend (sequenciador ALSA) não chega na pedaleira
    (testado em 12/12/2026: o modo USB Audio não mudava); o amidi, direto no rawmidi, chega."""
    out = subprocess.run(["amidi", "-l"], capture_output=True, text=True).stdout
    for linha in out.splitlines():
        if "MK300" in linha:
            return linha.split()[1]
    sys.exit("MK-300 não aparece no MIDI (amidi -l). A pedaleira está ligada na USB?")


def midi(porta, *bytes_):
    subprocess.run(["amidi", "-p", porta, "-S", " ".join(f"{b:02X}" for b in bytes_)], check=True)


def cc(porta, n, v):
    midi(porta, 0xB0, n, max(0, min(127, int(v))))


def cc_de_100(v):
    return round(v * 127 / 100)


def program(porta, slot):
    midi(porta, 0xC0, slot - 1)


# ------------------------------------------------------------------ áudio
def preparar_di():
    perfil = json.loads((PROJ / "medicao/perfil-guitarra.json").read_text())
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
    rec = subprocess.Popen(["pw-record", "--target", entrada, "--rate", "44100", "--channels", "2",
                            "--format", "s24", str(destino)], stderr=subprocess.DEVNULL)
    time.sleep(0.6)
    subprocess.run(["pw-play", "--target", saida, str(di)], check=True)
    time.sleep(0.8)
    rec.terminate()
    try:
        rec.wait(timeout=5)
    except subprocess.TimeoutExpired:
        rec.kill()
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
    SAIDA.write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")


def preparar_pedaleira():
    cal = json.loads((PROJ / "medicao/calibracao.json").read_text())
    entrada, saida = nos_mk300()
    volume_saida_100()
    porta = porta_midi()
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
        p = presets.get(alvo_n)
        manifesto["alvos"].append({"slot": alvo_n, "nome": p["nome"] if p else "CV SOLO (novo)", "alvoCrest": alvo and round(alvo["crest"], 1),
                                   "referencias": refs_alvo, "versoes": versoes, "atual": atual})
        print(f"== {alvo_n:03d} ({len(refs_alvo)} trechos de referência)")
        for v in versoes:
            print(f"   {v['distancia']}  {v['slot']} {v['nome']} {v['ajuste']} crest {v['crest']} (alvo {alvo and round(alvo['crest'], 1)})")
        if atual:
            print(f"   atual: {atual['distancia']} crest {atual['crest']}")
    (RAIZ / "medidas" / "escuta.json").write_text(json.dumps(manifesto, ensure_ascii=False, indent=1), encoding="utf-8")


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    cmd = sys.argv[1]
    if cmd == "testar":
        cmd_testar()
    elif cmd == "medir":
        slots = [int(s) for s in sys.argv[2:]] or list(range(61, 126)) + PRESETS_ATUAIS
        cmd_medir(slots)
    elif cmd == "comparar":
        cmd_comparar()
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
