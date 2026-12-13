"""Medida nova (13/12/2026): compara timbres só em notas de altura parecida, em 6 faixas.

A média do trecho inteiro mistura o timbre com as notas tocadas. Aqui entram só os pedaços (~0,2 s) com uma nota
clara entre o Dó 4 e o Ré 5 (MIDI 60 a 74), e cada faixa é a mediana deles, relativa à energia das 6 faixas.
EM PROVA: só pode escolher sozinha depois de passar na etapa B2 do docs/22.
"""
import numpy as np

FAIXAS = [("corpo", 150, 400), ("médio-grave", 400, 1000), ("médio", 1000, 2000),
          ("médio-agudo", 2000, 3500), ("agudo", 3500, 5500), ("chiado", 5500, 9000)]
N = 8192


def mono(x):
    return x.mean(axis=1) if x.ndim > 1 else x


def quadros(x, sr):
    """[(início em amostras, espectro de potência)] dos pedaços com uma nota clara na região do solo."""
    inicios = range(0, len(x) - N, N // 2)
    nivel = np.array([np.sqrt(np.mean(x[i:i + N] ** 2)) for i in inicios])
    limite = np.percentile(nivel, 90) * 10 ** (-15 / 20)
    lo, hi = int(sr / 900), int(sr / 80)
    out = []
    for n, i in zip(nivel, inicios):
        if n < limite or n <= 0:
            continue
        s = np.abs(np.fft.rfft(x[i:i + N] * np.hanning(N), 2 * N)) ** 2
        a = np.fft.irfft(s)
        k = lo + a[lo:hi].argmax()
        if a[k] / a[0] >= .5 and 59.5 <= 69 + 12 * np.log2(sr / k / 440) <= 74.5:
            out.append((i, s))
    return out


def perfil(x, sr):
    """dB de cada faixa (mediana), ou None se houver poucas notas para confiar."""
    qs = quadros(mono(x), sr)
    if len(qs) < 20:
        return None
    s = np.array([q for _, q in qs])
    f = np.fft.rfftfreq(2 * N, 1 / sr)
    b = np.array([s[:, (f >= a) & (f < z)].sum(axis=1) for _, a, z in FAIXAS]).T
    return np.median(10 * np.log10(b / b.sum(axis=1, keepdims=True) + 1e-9), axis=0)


def distancia(p, alvo):
    return float(np.sqrt(np.mean((p - alvo) ** 2)))


def trecho_curto(guitarra, resto, sr, seg=12.0):
    """Início (s) do pedaço com mais notas claras e em que a guitarra mais domina a banda."""
    g, r = mono(guitarra), mono(resto)
    notas = np.array([i for i, _ in quadros(g, sr)])
    melhor = (-1e9, 0)
    for ini in range(0, max(1, len(g) - int(seg * sr)), sr // 2):
        fim = ini + int(seg * sr)
        domina = 10 * np.log10((np.mean(g[ini:fim] ** 2) + 1e-12) / (np.mean(r[ini:fim] ** 2) + 1e-12))
        melhor = max(melhor, (int(((notas >= ini) & (notas < fim)).sum()) + domina, ini))
    return melhor[1] / sr
