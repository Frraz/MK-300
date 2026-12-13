"""Mede a guitarra separada de cada referência (referencias/audio/<chave>/guitarra.wav).

    <python do ambiente, ver plataforma.py> -I referencias/medir_ref.py [chave ...]

1. Linha do tempo em janelas de 3 s: nível da guitarra, quanto ela domina a mix,
   crest (pico/RMS: distorção comprime, limpo tem crest alto), centróide, grave
   (< 250 Hz) e um palpite do tipo de som (limpo, base, pesado, solo).
2. Para cada trecho marcado em referencias.json (ou, sem marca, os melhores
   trechos achados sozinho): espectro em 1/3 de oitava, faixas, centróide, crest.

Saída: referencias/medidas/<chave>.json (no git) e um resumo no terminal.
Ao vivo e cover valem como TENDÊNCIA: a separação e a sala mudam o agudo fino.
"""
import json
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent
sys.path.insert(0, str(RAIZ.parent / "medicao"))
sys.path.insert(0, str(RAIZ))
from medir import FAIXAS, TERCOS, ler_wav, lufs  # noqa: E402
import plataforma  # noqa: E402,F401  (acentos no terminal do Windows)

JANELA, PASSO = 3.0, 1.5


def db(x):
    return 20 * np.log10(np.maximum(x, 1e-12))


def bandas(x, sr):
    """Espectro (Welch) normalizado pela energia total: dB por terço e por faixa."""
    from scipy.signal import welch
    f, P = welch(x, sr, nperseg=8192)
    total = np.sum(P) + 1e-30

    def banda(lo, hi):
        s = (f >= lo) & (f < hi)
        return float(10 * np.log10(np.sum(P[s]) / total + 1e-20))

    tercos = {str(fc): round(banda(fc / 2 ** (1 / 6), fc * 2 ** (1 / 6)), 2) for fc in TERCOS}
    faixas = {k: round(banda(*v), 2) for k, v in FAIXAS.items()}
    cent = float(np.sum(f * P) / total)
    return tercos, faixas, cent


def crest(x, sr):
    """Pico (p99,9 de 10 ms) sobre RMS, em dB: limpo ~16–22, drive ~11–15, high gain ~8–11."""
    j = int(0.01 * sr)
    n = len(x) // j
    if n < 10:
        return float("nan")
    blocos = x[: n * j].reshape(n, j)
    picos = np.abs(blocos).max(axis=1)
    rms = np.sqrt(np.mean(x ** 2))
    return float(db(np.percentile(picos, 99.9)) - db(rms))


def palpite(c, cent, grave, nivel_rel):
    if nivel_rel < -18:
        return "quase sem guitarra"
    if c >= 17:
        return "limpo"
    if c >= 14:
        return "drive/base"
    if cent > 1500 and grave < -12:
        return "solo"
    return "pesado"


def linha_do_tempo(g, r, sr):
    j, p = int(JANELA * sr), int(PASSO * sr)
    out = []
    ref = None
    for i in range(0, max(1, len(g) - j), p):
        gg, rr = g[i:i + j], r[i:i + j]
        ng, nr = db(np.sqrt(np.mean(gg ** 2))), db(np.sqrt(np.mean(rr ** 2)))
        out.append({"t": round(i / sr, 1), "guitarra_db": round(float(ng), 1),
                    "domina_db": round(float(ng - nr), 1)})
        out[-1]["_x"] = gg
    niveis = np.array([o["guitarra_db"] for o in out])
    ref = np.percentile(niveis, 95)
    for o in out:
        gg = o.pop("_x")
        o["rel_db"] = round(float(o["guitarra_db"] - ref), 1)
        if o["rel_db"] > -18:
            _, fx, cent = bandas(gg, sr)
            o["crest"] = round(crest(gg, sr), 1)
            o["centroide"] = round(cent)
            o["grave"] = fx["grave"]
            o["tipo"] = palpite(o["crest"], cent, fx["grave"], o["rel_db"])
        else:
            o["tipo"] = "quase sem guitarra"
    return out


def melhores_trechos(tl, n=3):
    """Sem trecho marcado: blocos seguidos onde a guitarra está forte e domina a mix."""
    bons = [o for o in tl if o["rel_db"] > -6 and o["domina_db"] > -3]
    bons.sort(key=lambda o: (o["domina_db"], o["rel_db"]), reverse=True)
    escolhidos = []
    for o in bons:
        if all(abs(o["t"] - e) >= 6 for e in escolhidos):
            escolhidos.append(o["t"])
        if len(escolhidos) == n:
            break
    return {f"auto{k + 1}": [t, t + 6] for k, t in enumerate(sorted(escolhidos))}


TIPOS_IGREJA = {"limpo": "limpo", "drive/base": "base", "pesado": "pesado", "solo": "solo"}


def trechos_igreja(tl, por_tipo=2):
    """Vídeos de igreja: os melhores trechos de cada tipo de som (limpo, base, pesado, solo)."""
    out = {}
    for tipo, nome in TIPOS_IGREJA.items():
        bons = [o for o in tl if o["tipo"] == tipo and o["rel_db"] > -8 and o["domina_db"] > -6]
        bons.sort(key=lambda o: (o["domina_db"], o["rel_db"]), reverse=True)
        escolhidos = []
        for o in bons:
            if all(abs(o["t"] - e) >= 6 for e in escolhidos):
                escolhidos.append(o["t"])
            if len(escolhidos) == por_tipo:
                break
        for k, t in enumerate(sorted(escolhidos)):
            out[f"{nome}{k + 1}"] = [t, t + 6]
    return out


def exportar(pasta, sr, faixas, k, ini, fim, max_s=15.0):
    """Corta o trecho em guitarra / mix / resto para a aba Escutar (no máximo 15 s)."""
    from scipy.io import wavfile
    a = int(ini * sr)
    b = int(min(fim if fim > ini else ini + max_s, ini + max_s) * sr)
    for nome, x in faixas.items():
        wavfile.write(pasta / f"trecho-{k}-{nome}.wav", sr, x[a:b].astype("float32"))


def medir_trecho(g, sr, ini, fim):
    a, b = int(ini * sr), int((fim if fim > ini else len(g) / sr) * sr)
    x = g[a:b]
    if len(x) < sr:
        return None
    tercos, faixas, cent = bandas(x, sr)
    return {"de": ini, "ate": round(b / sr, 1), "lufs": round(float(lufs(x[:, None], sr)), 1),
            "crest": round(crest(x, sr), 1), "centroide": round(cent), "faixas": faixas, "tercos": tercos}


def main():
    cfg = json.loads((RAIZ / "referencias.json").read_text(encoding="utf-8"))["referencias"]
    pedidas = set(sys.argv[1:])
    destino = RAIZ / "medidas"
    destino.mkdir(exist_ok=True)
    for ref in cfg:
        if pedidas and ref["chave"] not in pedidas:
            continue
        pasta = RAIZ / "audio" / ref["chave"]
        if not (pasta / "guitarra.wav").exists():
            print(f"-- {ref['chave']}: ainda sem guitarra separada")
            continue
        sr, g2 = ler_wav(pasta / "guitarra.wav")
        _, r2 = ler_wav(pasta / "resto.wav")
        _, m2 = ler_wav(pasta / "mix.wav")
        g, r = g2.mean(axis=1), r2.mean(axis=1)
        tl = linha_do_tempo(g, r, sr)
        trechos = ref.get("trechos") or {}
        auto = not trechos
        if auto:
            trechos = trechos_igreja(tl) if ref["chave"].startswith("ig-") else melhores_trechos(tl)
        for k, (ini, fim) in trechos.items():
            exportar(pasta, sr, {"guitarra": g2, "mix": m2, "resto": r2}, k, ini, fim)
        medidas = {k: medir_trecho(g, sr, *v) for k, v in trechos.items()}
        tipos = {}
        for o in tl:
            tipos[o["tipo"]] = tipos.get(o["tipo"], 0) + 1
        saida = {"chave": ref["chave"], "musica": ref["musica"], "versao": ref["versao"],
                 "trechos_automaticos": auto, "trechos": medidas, "tipos": tipos, "linha_do_tempo": tl}
        (destino / f"{ref['chave']}.json").write_text(json.dumps(saida, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
        print(f"== {ref['chave']} ({ref['versao']}) tipos: {tipos}")
        for k, m in medidas.items():
            if m:
                fx = m["faixas"]
                print(f"   {k:>8} {m['de']:>6}–{m['ate']:<6} crest {m['crest']:>5}  centr {m['centroide']:>5}  "
                      + "  ".join(f"{n} {v:>6.1f}" for n, v in fx.items()))


if __name__ == "__main__":
    main()
