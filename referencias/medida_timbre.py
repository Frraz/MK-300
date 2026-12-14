"""Medida que procura o timbre na biblioteca (13/12/2026): espectro detalhado, descontando o que muda só por causa da frase.

A música e a biblioteca tocam notas diferentes, e isso também muda o espectro. Como cada amp da biblioteca toca quatro
frases, dá para medir esse efeito: a diferença entre duas frases do MESMO amp é só da frase. A distância dá pouco peso
ao que costuma mudar com a frase e muito ao que só muda quando o amp ou a caixa mudam (distância de Mahalanobis).

Olha de 400 Hz para cima, em sextos de oitava, sem o volume: abaixo disso quem manda são as notas e o baixo da banda.
A prova está em prova_busca.py. Só pode escolher nos tipos de som que passarem nela.
"""
import numpy as np
from scipy.signal import stft

from medida_notas import mono

SR = 44100
POR_OITAVA = 6
CENTROS = np.array([160 * 2 ** (i / POR_OITAVA) for i in range(int(np.log2(9000 / 160) * POR_OITAVA) + 1)])
USA = CENTROS >= 400
PISO = 60  # dB abaixo da faixa mais forte: daí para baixo é resto de gravação ou de separação, e não timbre
SUAVE = 0.03  # quanto de ruído igual em todas as faixas entra na conta, para ela não confiar demais em poucas frases


def espectro_timbre(x):
    """dB por sexto de oitava, com média zero (sem volume), só nos pedaços em que a guitarra soa."""
    f, _, Z = stft(mono(x), SR, nperseg=4096, noverlap=3072, boundary=None)
    P = np.abs(Z) ** 2
    e = P.sum(axis=0)
    P = P[:, e > np.percentile(e, 95) * 10 ** -2.5].mean(axis=1)
    lados = 2 ** (0.5 / POR_OITAVA)
    v = np.array([P[(f >= c / lados) & (f < c * lados)].sum() if ((f >= c / lados) & (f < c * lados)).any()
                  else P[np.abs(f - c).argmin()] for c in CENTROS])
    v = v[USA]
    v = 10 * np.log10(v / v.max() + 10 ** (-PISO / 10))
    return v - v.mean()


def aprender(diferencas, suave=SUAVE, separacao=None):
    """diferencas: (n, faixas), cada linha = duas frases do mesmo som. Devolve a matriz da distância.

    separacao: (n, faixas), cada linha = guitarra separada menos a guitarra certa; desconta também o erro do separador.
    """
    D = np.asarray(diferencas)
    C = D.T @ D / len(D)
    if separacao is not None:
        E = np.asarray(separacao)
        C = C + E.T @ E / len(E)
    return np.linalg.inv(C + suave * np.trace(C) / len(C) * np.eye(len(C)))


def distancias(candidatos, alvo, matriz):
    D = np.asarray(candidatos) - alvo
    return np.sqrt(np.einsum("ij,jk,ik->i", D, matriz, D) / D.shape[1])
