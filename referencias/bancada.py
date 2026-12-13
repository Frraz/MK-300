"""Monta a BANCADA de teste (slots 61–128) e grava pela API do app (que valida e anota no diário).

    python3 referencias/bancada.py            # mostra o que faria
    python3 referencias/bancada.py --gravar   # grava (app aberto em 127.0.0.1:5300)
    python3 referencias/bancada.py --gravar 126 127 128   # só esses slots

61–64 régua do Preset Vol (cópias do 013 com Preset Vol 20/40/60/80)
65–68 régua do AMP Level (cópias do 013 com AMP Level 40/60/80/100)
69–125 três versões (A/B/C) de cada preset de música e de igreja.
126–128 rodada 2 do 042 (13/12/2026): D, E e F, corrigidas pelo que o usuário ouviu. Nelas KNOB1 = Pres,
        KNOB2 = Treble e KNOB3 = Bright, do AMP.

Toda versão: KNOB1 = AMP · Gain e KNOB2 = AMP · Treble (0 → 100), para o Claude varrer pelo MIDI
(CC 46 e 47) sem precisar de outro Import all. Capturas no neutro "como gravadas" (Reso 0, Pres 50,
Bright alto) e o agudo controlado no High Cut do CAB, não no Bright.
"""
import copy
import json
import sys
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
API = "http://127.0.0.1:5300/api/presets/"
HOJE = "12/12/2026"

DESLIGADO = {"on": False}


def cap(modelo, gain, level=50, bass=50, middle=55, treble=55, reso=0, pres=50, bright=85):
    return {"on": True, "modelo": modelo, "p": {"Gain": gain, "Level": level, "Bass": bass, "Middle": middle,
                                                 "Treble": treble, "Reso": reso, "Pres": pres, "Bright": bright}}


def cab(modelo, low=80, high="9.0K", level=80):
    return {"on": True, "modelo": modelo, "p": {"Level": level, "Low Cut": low, "High Cut": high}}


def gate(v):
    return {"on": True, "modelo": "AI Gate", "p": {"Gate": v, "Bias": 0, "Detect": "Input"}}


EQ_PLANO = {"on": True, "modelo": "Guitar EQ 6", "p": {"100Hz": 0, "200Hz": 0, "400Hz": 0, "800Hz": 0, "1.6kHz": 0, "3.2kHz": 0}}
VOL = {"on": True, "modelo": "VOL", "p": {"VOL": 100}}
WAH = {"on": False, "modelo": "Cry-Wah", "p": {"Gain": 60, "Level": 60}}

# ------------------------------------------------------------------ papéis (cadeia base)
def base(papel):
    m = {k: copy.deepcopy(DESLIGADO) for k in ["FX", "MOD", "DLY"]}
    m.update({"WAH": copy.deepcopy(WAH), "EQ": copy.deepcopy(EQ_PLANO), "VOL": copy.deepcopy(VOL)})
    if papel == "pesado":
        m["GATE"] = gate(35)
        m["DS"] = cap("22TS-9", 5, level=100, bass=30, middle=55, treble=50, bright=100)
        m["REV"] = {"on": True, "modelo": "Room", "p": {"Decay": 20, "Mix": 6}}
    elif papel == "solo":
        m["GATE"] = gate(25)
        m["DS"] = cap("2TS8", 15, level=90, bass=35, middle=65, treble=50, bright=100)
        m["REV"] = {"on": True, "modelo": "Hall", "p": {"Decay": 45, "Mix": 15}}
        m["DLY"] = {"on": True, "modelo": "Analog Stereo", "p": {"Time": "1/4", "Fb": 28, "Mix": 20, "Sync": "On"}}
    elif papel == "crunch":
        m["GATE"] = gate(15)
        m["DS"] = cap("22TS-9", 10, level=85, bass=40, middle=55, treble=50, bright=100)
        m["REV"] = {"on": True, "modelo": "Plate", "p": {"Decay": 35, "Mix": 12}}
    elif papel == "limpo":
        m["GATE"] = copy.deepcopy(DESLIGADO)
        m["FX"] = {"on": True, "modelo": "Compress", "p": {"Sustain": 40, "Attack": 60, "Level": 50, "Blend": 60}}
        m["DS"] = cap("22TS-9", 0, level=80, bass=45, middle=60, treble=50, bright=100)
        m["DS"]["on"] = False
        m["REV"] = {"on": True, "modelo": "Plate", "p": {"Decay": 40, "Mix": 15}}
        m["DLY"] = {"on": True, "modelo": "Analog Stereo", "p": {"Time": "1/4", "Fb": 18, "Mix": 12, "Sync": "On"}}
    return m


GANHO_PAPEL = {"pesado": 70, "solo": 70, "crunch": 55, "limpo": 30}
CAB_PAPEL = {"pesado": (80, "9.0K"), "solo": (100, "8.0K"), "crunch": (80, "9.0K"), "limpo": (80, "10.0K")}

# ------------------------------------------------------------------ alvos e versões
# (slot do alvo, nome curto, papel, bpm, [(letra, AMP, CAB, ajustes extras)])
ALVOS = [
    (17, "REBIRTH", "solo", 120, "Angra, Rebirth (OMNI live), 2º solo", [
        ("A", "35HIGIAN", "32BGN412V30", {}),
        ("B", "87BOG_LEAD3", "5BOG_57", {}),
        ("C", "12MT100 LEAD", "16V30_MD421", {}),
    ]),
    (25, "BIF SOLO", "solo", 127, "Slipknot, Before I Forget, solo (Drop B)", [
        ("A", "100MES_CH3_AM", "11MESA_412_57", {}),
        ("B", "68EHV5150_MT", "53Pey5150", {}),
        ("C", "36HIGIAN_RED", "47MeOSick-II", {}),
    ]),
    (26, "SYMPHONY", "pesado", 120, "Megadeth, Symphony of Destruction, riff (JCM800 2203)", [
        ("A", "24J800_DS", "10MAR1960_412", {"DS": {"Gain": 10}}),
        ("B", "80MAR_HV", "31Marshall_Bo", {}),
        ("C", "4J900_HV", "2JVM_1960_57", {"DS_modelo": "21M-BOOSTER"}),
    ]),
    (27, "DECODE BS", "pesado", 130, "Paramore, Decode, base", [
        ("A", "98MES_CH2_AMP", "11MESA_412_57", {"AMP": {"Gain": 62}}),
        ("B", "90UK_DS", "3JVM_G12_ECM", {"AMP": {"Gain": 62}}),
        ("C", "16MES_RED", "12MESA_412_EC", {"AMP": {"Gain": 60}}),
    ]),
    (28, "DECODE LD", "solo", 130, "Paramore, Decode, solo", [
        ("A", "99MES_CH3_57", "11MESA_412_57", {}),
        ("B", "90UK_DS", "3JVM_G12_ECM", {}),
        ("C", "88BOG_SOLO", "32BGN412V30", {}),
    ]),
    (29, "DEBIL", "pesado", 140, "Mamonas Assassinas, Débil Metal, riff (JCM900 + DS-1 ❓)", [
        ("A", "4J900_HV", "2JVM_1960_57", {"DS_modelo": "3DS1", "DS": {"Gain": 30, "Level": 80, "Bass": 45, "Middle": 55}}),
        ("B", "3J900_DS", "10MAR1960_412", {}),
        ("C", "98MES_CH2_AMP", "12MESA_412_EC", {}),
    ]),
    (30, "SNUFF", "pesado", 70, "Slipknot, Snuff (Resurrection Fest 2023)", [
        ("A", "34OR_CRUNCH", "41OR_V30_212", {"AMP": {"Gain": 78}}),
        ("B", "36HIGIAN_RED", "72OgP412", {}),
        ("C", "100MES_CH3_AM", "12MESA_412_EC", {}),
    ]),
    (31, "SIMPLE MAN", "crunch", 60, "Lynyrd Skynyrd, Simple Man (ao vivo 2015)", [
        ("A", "23J800_OD", "10MAR1960_412", {}),
        ("B", "2J900_OD", "54MRSH03", {}),
        ("C", "38JVMcrunch", "3JVM_G12_ECM", {}),
    ]),
    (32, "ONE STEP", "pesado", 95, "Linkin Park, One Step Closer (Dual Rectifier)", [
        ("A", "16MES_RED", "11MESA_412_57", {"AMP": {"Gain": 72}, "DS": {"Gain": 0}}),
        ("B", "100MES_CH3_AM", "12MESA_412_EC", {"AMP": {"Gain": 65}}),
        ("C", "98MES_CH2_AMP", "49MesaOSick-I", {"AMP": {"Gain": 75}}),
    ]),
    (41, "FIEL VIDA", "pesado", 72, "Jó, Rose Nascimento (cover Alef Sousa)", [
        ("A", "16MES_RED", "24Chug_L", {"AMP": {"Gain": 65}}),
        ("B", "67EHV5150_DS", "55VA5153", {}),
        ("C", "72XC_HV", "32BGN412V30", {"DS_modelo": "2TS8"}),
    ]),
    (42, "CV SOLO", "solo", 70, "Coração Valente, solo (cover Paulo Vitor)", [
        ("A", "88BOG_SOLO", "5BOG_57", {}),
        ("B", "35HIGIAN", "11MESA_412_57", {}),
        ("C", "67EHV5150_DS", "27G12-EVH", {}),
    ]),
    (37, "AD CLEAN", "limpo", 72, "igreja pentecostal ao vivo, limpo", [
        ("A", "25JOHNS_CH1", "11MESA_412_57", {}),
        ("B", "33OR_CL", "41OR_V30_212", {}),
        ("C", "69XC_CL", "32BGN412V30", {}),
    ]),
    (38, "AD BASE", "crunch", 72, "igreja pentecostal ao vivo, base", [
        ("A", "71XC_DS", "32BGN412V30", {"AMP": {"Gain": 62}, "DS_modelo": "2TS8"}),
        ("B", "38JVMcrunch", "3JVM_G12_ECM", {"AMP": {"Gain": 65}, "DS_modelo": "2TS8"}),
        ("C", "98MES_CH2_AMP", "12MESA_412_EC", {"AMP": {"Gain": 60}}),
    ]),
    (39, "AD PESADO", "pesado", 72, "igreja pentecostal ao vivo, pesado", [
        ("A", "16MES_RED", "12MESA_412_EC", {"AMP": {"Gain": 68}}),
        ("B", "67EHV5150_DS", "55VA5153", {}),
        ("C", "72XC_HV", "32BGN412V30", {}),
    ]),
    (40, "AD SOLO", "solo", 72, "igreja pentecostal ao vivo, solo", [
        ("A", "85BOG_LEAD", "3JVM_G12_ECM", {}),
        ("B", "99MES_CH3_57", "11MESA_412_57", {}),
        ("C", "12MT100 LEAD", "16V30_MD421", {}),
    ]),
    (21, "IG CLEAN", "limpo", 72, "louvor, limpo", [
        ("A", "9FD1_BR", "18FD_TW1971", {}),
        ("B", "29VXO_CL", "17VOX_AC30", {}),
        ("C", "19MT80 CL", "13WANGS112_EC", {}),
    ]),
    (22, "IG CRUNCH", "crunch", 72, "louvor, crunch", [
        ("A", "31VXO_OD2", "17VOX_AC30", {}),
        ("B", "38JVMcrunch", "3JVM_G12_ECM", {}),
        ("C", "70XC_OD", "32BGN412V30", {}),
    ]),
    (23, "IG LEAD", "solo", 72, "louvor, solo", [
        ("A", "62JAZZ_OD", "2JVM_1960_57", {"AMP": {"Gain": 65}}),
        ("B", "88BOG_SOLO", "5BOG_57", {}),
        ("C", "35HIGIAN", "32BGN412V30", {}),
    ]),
    (24, "IG PAD", "limpo", 72, "louvor, pad/ambiente", [
        ("A", "17FD_CH1", "18FD_TW1971", {}),
        ("B", "69XC_CL", "32BGN412V30", {}),
        ("C", "25JOHNS_CH1", "11MESA_412_57", {}),
    ]),
]

CONTROLES = {"KNOB1": "AMP · Gain 0 → 100", "KNOB2": "AMP · Treble 0 → 100", "KNOB3": "DS · Gain 0 → 100",
             "CtrlA": "DS liga/desliga", "CtrlB": "DLY liga/desliga"}


def versao(slot, alvo, nome, papel, bpm, ref, letra, amp, cabm, extra):
    m = base(papel)
    m["AMP"] = cap(amp, GANHO_PAPEL[papel], middle=62 if papel == "solo" else 55)
    low, high = CAB_PAPEL[papel]
    m["CAB"] = cab(cabm, low, high)
    if "DS_modelo" in extra:
        m["DS"]["modelo"] = extra["DS_modelo"]
    for mod in ("AMP", "DS"):
        m[mod]["p"].update(extra.get(mod, {}))
    if papel == "limpo" and alvo == 24:
        m["MOD"] = {"on": True, "modelo": "Chorus", "p": {"Speed": 0.5, "Depth": 40, "Mix": 30, "Sync": "Off"}}
        m["REV"] = {"on": True, "modelo": "Hall", "p": {"Decay": 70, "Mix": 35}}
    curto = f"{alvo:03d}{letra} {amp.lstrip('0123456789')[:4]}"
    return {
        "slot": slot, "nome": curto[:10], "led": "ciano", "categoria": "bancada",
        "tags": ["bancada", f"alvo {alvo:03d}", papel],
        "resumo": f"Bancada {letra} do {alvo:03d} {nome}: {amp} + {cabm}. Referência: {ref}.",
        "referencia": ref,
        "vol": 30, "pan": "C", "bpm": bpm, "modulos": m, "controles": dict(CONTROLES),
        "porque": [f"Versão de teste da bancada ({HOJE}): o Claude mede pelo re-amp (varrendo KNOB1 = ganho e KNOB2 = agudo) "
                   "e compara com a guitarra separada da referência. Depois você escuta e dá nota na aba Escutar.",
                   "Não é preset final: a melhor versão (ajustada) vai para o slot de verdade."],
    }


# ------------------------------------------------------------------ rodada 2 (meus-timbres/avaliacoes/2026-12-13-analise.md)
KNOBS_AGUDO = {"KNOB1": "AMP · Pres 0 → 100", "KNOB2": "AMP · Treble 0 → 100", "KNOB3": "AMP · Bright 0 → 100",
               "CtrlA": "DS liga/desliga", "CtrlB": "DLY liga/desliga"}
RODADA2 = [
    (126, "D", "88BOG_SOLO", "5BOG_57", "a versão A com menos agudo e mais corpo, pelo EQ e pelo High Cut", {
        "CAB": {"High Cut": "5.5K"}, "EQ": {"200Hz": 6, "400Hz": 4, "800Hz": 2, "1.6kHz": 2, "3.2kHz": -6}}),
    (127, "E", "88BOG_SOLO", "5BOG_57", "a versão A com menos agudo e mais corpo, direto no amp e no drive", {
        "CAB": {"High Cut": "6.5K"}, "AMP": {"Bright": 55, "Pres": 40, "Bass": 60}, "DS": {"Bass": 45}}),
    (128, "F", "67EHV5150_DS", "5BOG_57", "o amp da versão C com a caixa da A, para tirar o abafado", {
        "CAB": {"High Cut": "6.5K"}, "EQ": {"200Hz": 3}}),
]


def rodada2():
    out = []
    for slot, letra, amp, cabm, ideia, mudancas in RODADA2:
        p = versao(slot, 42, "CV SOLO", "solo", 70, "Coração Valente, solo (cover Paulo Vitor)", letra, amp, cabm, {})
        for mod, vals in mudancas.items():
            p["modulos"][mod]["p"].update(vals)
        p["controles"] = dict(KNOBS_AGUDO)
        p["tags"].append("rodada 2")
        p["resumo"] = f"Bancada {letra} do 042 CV SOLO (rodada 2): {ideia}."
        p["porque"] = ["Rodada 2 (13/12/2026), feita a partir das suas notas: a A (nota 8) estava aguda e fina; a C (nota 6), abafada.",
                       "Não é preset final: a melhor versão (ajustada) vai para o slot de verdade."]
        out.append(p)
    return out


def regua(arq):
    p13 = next(p for p in arq["presets"] if p["slot"] == 13)
    out = []
    for i, vol in enumerate([20, 40, 60, 80]):
        p = copy.deepcopy(p13)
        p.update(slot=61 + i, nome=f"REG PV{vol}", categoria="bancada", vol=vol, tags=["bancada", "régua"],
                 resumo=f"Régua de volume: cópia do 013 com Preset Vol {vol}. Medida pelo Claude pelo MIDI.",
                 porque=["Mede quanto o Preset Vol muda o volume de verdade (a medição à mão de 11/12 saiu sem lógica)."])
        out.append(p)
    for i, lvl in enumerate([40, 60, 80, 100]):
        p = copy.deepcopy(p13)
        p["modulos"]["AMP"]["p"]["Level"] = lvl
        p.update(slot=65 + i, nome=f"REG AL{lvl}", categoria="bancada", vol=40, tags=["bancada", "régua"],
                 resumo=f"Régua de volume: cópia do 013 com AMP Level {lvl}. Medida pelo Claude pelo MIDI.",
                 porque=["Mede quanto o AMP Level muda o volume de verdade."])
        out.append(p)
    for p in out:
        for k in ("musica", "ajustes", "fontes", "controles"):
            p.pop(k, None)
    return out


def montar():
    arq = json.loads((RAIZ / "presets/presets.json").read_text(encoding="utf-8"))
    lista = regua(arq)
    slot = 69
    for alvo, nome, papel, bpm, ref, vs in ALVOS:
        for letra, amp, cabm, extra in vs:
            lista.append(versao(slot, alvo, nome, papel, bpm, ref, letra, amp, cabm, extra))
            slot += 1
    assert slot == 126, slot
    return lista + rodada2()


def main():
    lista = montar()
    gravar = "--gravar" in sys.argv
    so = {int(a) for a in sys.argv[1:] if a.isdigit()}
    erros = 0
    for p in lista:
        if so and p["slot"] not in so:
            continue
        if not gravar:
            print(p["slot"], p["nome"], "|", p["resumo"][:90])
            continue
        req = urllib.request.Request(API + str(p["slot"]), data=json.dumps(p).encode(), method="PUT",
                                     headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req) as r:
                resp = json.loads(r.read())
                avisos = [a["msg"] for a in resp.get("avisos", [])]
                print(p["slot"], p["nome"], "ok", ("avisos: " + "; ".join(avisos)) if avisos else "")
        except urllib.error.HTTPError as e:
            erros += 1
            print(p["slot"], p["nome"], "ERRO", e.read().decode()[:400])
    if not gravar:
        return
    mapa = {p["slot"]: {"nome": p["nome"], "referencia": p.get("referencia"), "tags": p["tags"]} for p in lista}
    (RAIZ / "referencias/bancada-mapa.json").write_text(json.dumps(mapa, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")
    print(f"{len(so) or len(lista)} presets, {erros} erros")


if __name__ == "__main__":
    main()
