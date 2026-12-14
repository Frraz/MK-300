"""Separa a guitarra de uma ou mais músicas com um dos programas em teste (docs/22, B2).

    <python do separador> -I referencias/separadores.py <programa> <pasta de saída> <a.wav> [b.wav ...]

<python do separador> é um ambiente à parte (audio-separator), para não mexer no de sempre:
C:/mk300-audio/separador/Scripts/python.exe (Windows) ou /opt/mk300-audio/separador/bin/python (Ubuntu).
Programas: "sw" (BS-Roformer-SW, 6 instrumentos) e "becruily" (Mel-Band Roformer só de guitarra).
O Demucs roda pelo ambiente normal (processar.py). Os modelos são abertos só como números (weights_only), nunca como programa.
Saída: <pasta>/<nome do arquivo>.wav, só a guitarra, 44,1 kHz estéreo.
"""
import functools
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
import yaml

try:
    sys.stdout.reconfigure(encoding="utf-8")
except AttributeError:
    pass

ENV = Path(sys.prefix).parent
MODELOS = {
    "sw": (ENV / "separador/modelos/BS-Roformer-SW.ckpt", ENV / "separador/modelos/BS-Roformer-SW.yaml"),
    "becruily": (ENV / "baixados/becruily/becruily_guitar.ckpt", ENV / "baixados/becruily/config.yaml"),
}


class Leitor(yaml.SafeLoader):
    """O yaml dos modelos usa uma marca de tupla do Python; só ela é aceita."""


Leitor.add_constructor("tag:yaml.org,2002:python/tuple", lambda carregador, no: tuple(carregador.construct_sequence(no)))


def abrir(programa):
    import inspect
    from audio_separator.separator.uvr_lib_v5.roformer.bs_roformer import BSRoformer
    from audio_separator.separator.uvr_lib_v5.roformer import mel_band_roformer
    MelBandRoformer = mel_band_roformer.MelBandRoformer
    pesos, config = MODELOS[programa]
    cfg = yaml.load(config.read_text(encoding="utf-8"), Loader=Leitor)
    classe = BSRoformer if "freqs_per_bands" in cfg["model"] else MelBandRoformer
    aceitos = inspect.signature(classe.__init__).parameters
    fora = set(cfg["model"]) - set(aceitos)
    if fora:
        print("opções do modelo que este programa não conhece:", sorted(fora))
    # o audio-separator 0.49 recebe mlp_expansion_factor e esquece de usar: sem isto os pesos não encaixam
    mel_band_roformer.MaskEstimator = functools.partial(
        mel_band_roformer.MaskEstimator, mlp_expansion_factor=cfg["model"].get("mlp_expansion_factor", 4))
    modelo = classe(**{k: v for k, v in cfg["model"].items() if k in aceitos})
    dados = torch.load(pesos, map_location="cpu", weights_only=True)
    modelo.load_state_dict(dados.get("state_dict", dados))  # para se faltar alguma peça
    instrumentos = [str(i).lower() for i in cfg["training"]["instruments"]]
    qual = 0 if cfg["model"].get("num_stems", 1) == 1 else instrumentos.index("guitar")
    return modelo.float().eval(), cfg["audio"]["chunk_size"], qual


def separar(modelo, pedaco, qual, x):
    """x: (amostras, 2). Pedaços com metade de sobreposição e emenda suave."""
    n, passo = len(x), pedaco // 2
    janela = np.hanning(pedaco + 2)[1:-1, None]
    x = np.pad(x, ((passo, pedaco), (0, 0)))
    soma, peso = np.zeros_like(x), np.zeros((len(x), 1))
    with torch.inference_mode():
        for i in range(0, n + passo, passo):
            y = modelo(torch.from_numpy(x[i:i + pedaco].T.copy()).float()[None])
            y = y[0, qual] if y.ndim == 4 else y[0]
            y = y.numpy().T
            soma[i:i + len(y)] += y * janela[:len(y)]
            peso[i:i + len(y)] += janela[:len(y)]
    return (soma / np.maximum(peso, 1e-6))[passo:passo + n]


def main():
    if len(sys.argv) < 4 or sys.argv[1] not in MODELOS:
        sys.exit(__doc__)
    programa, saida = sys.argv[1], Path(sys.argv[2])
    saida.mkdir(parents=True, exist_ok=True)
    modelo, pedaco, qual = abrir(programa)
    for a in map(Path, sys.argv[3:]):
        destino = saida / f"{a.stem}.wav"
        if destino.exists():
            continue
        x, sr = sf.read(str(a), dtype="float64", always_2d=True)
        if sr != 44100:
            sys.exit(f"{a}: precisa ser 44,1 kHz")
        x = np.repeat(x, 2, axis=1) if x.shape[1] == 1 else x[:, :2]
        t = time.time()
        sf.write(str(destino), separar(modelo, pedaco, qual, x), sr, subtype="PCM_24")
        print(f"{a.stem}: {len(x) / sr:.0f} s de música em {time.time() - t:.0f} s", flush=True)


if __name__ == "__main__":
    main()
