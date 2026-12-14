"""Contas para montar um timbre no computador: resposta de um bloco (caixa, EQ) medida por varredura e aplicada num som.

Vale para o que é linear: CAB, High Cut, Low Cut e EQ. Amp e drive não são: esses vêm gravados da pedaleira.
"""
import numpy as np
from scipy.signal import fftconvolve

from medida_notas import FAIXAS, mono

SR = 44100
IR = 8192  # amostras guardadas de cada resposta (186 ms)
ANTES = 64  # folga antes do pico: filtros podem começar um pouco antes


def varredura(seg=6.0, nivel_db=-26.0, f0=20.0, f1=20000.0):
    """Som que sobe do grave ao agudo, com começo e fim suaves e 0,5 s de silêncio no fim."""
    t = np.arange(int(seg * SR)) / SR
    k = np.log(f1 / f0)
    x = np.sin(2 * np.pi * f0 * seg / k * (np.exp(t / seg * k) - 1))
    n = int(0.02 * SR)
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return np.concatenate([x * 10 ** (nivel_db / 20) * np.sqrt(2), np.zeros(SR // 2)])


def resposta(enviado, recebido):
    """Resposta ao impulso do que está entre os dois sons. O atraso é retirado pelo pico."""
    r = mono(recebido)
    n = 1 << int(np.ceil(np.log2(len(enviado) + len(r))))
    X, Y = np.fft.rfft(enviado, n), np.fft.rfft(r, n)
    P = np.abs(X) ** 2
    h = np.fft.irfft(Y * np.conj(X) / (P + 1e-5 * P.max()), n)
    i = int(np.abs(h[:len(r)]).argmax())
    h = np.roll(h, ANTES - i)[:IR]
    fim = IR // 8
    h[-fim:] *= np.linspace(1, 0, fim)
    return h


# ------------------------------------------------------------------ marcas: a gravação perdeu algum pedaço?
PAUSA = 0.6  # silêncio entre a marca e o som, para a cauda de um não cair no outro


def marca(seg=0.08, nivel=0.3):
    t = np.arange(int(seg * SR)) / SR
    return nivel * np.hanning(len(t)) * np.sin(2 * np.pi * (400 * t + (3000 - 400) / (2 * seg) * t ** 2))


def com_marcas(x):
    """Põe a mesma marca curta antes e depois do som."""
    m, p = marca(), np.zeros(int(PAUSA * SR))
    return np.concatenate([m, p, mono(x), p, m, np.zeros(SR // 5)])


def tirar_marcas(y, n):
    """(som sem as marcas, erro em amostras). `n` = tamanho do som enviado.

    As duas marcas passam pelo mesmo amp e voltam iguais entre si: comparar uma com a outra dá a distância exata,
    mesmo com distorção. Erro diferente de 0 quer dizer que sumiu ou sobrou um pedaço no meio.
    """
    y, m = mono(y), marca()
    passo = len(m) + 2 * int(PAUSA * SR) + n
    limite = np.abs(y).max() * 0.01
    achados = np.where(np.abs(y) > limite)[0]
    if not len(achados):
        return y, None
    folga = int(0.15 * SR)
    a = max(0, int(achados[0]) - 200)
    uma = y[a:a + len(m) + folga]
    b = a + passo - folga
    outra = y[b:b + len(uma) + 2 * folga]
    if len(outra) < len(uma):
        return y, None
    c = np.correlate(outra - outra.mean(), uma - uma.mean(), "valid")
    erro = int(c.argmax()) - folga
    ini = a + 200 + len(m) + int(PAUSA * SR / 2)
    return y[ini:ini + n + int(PAUSA * SR / 2)], erro


def espectro(h, n=32768):
    return np.fft.rfftfreq(n, 1 / SR), np.fft.rfft(h, n)


def tirar_caminho(h, caminho, n=32768):
    """Desconta o caminho (USB, entrada e saída), medido com todos os blocos desligados."""
    H, C = np.fft.rfft(h, n), np.fft.rfft(caminho, n)
    q = np.fft.irfft(H * np.conj(C) / (np.abs(C) ** 2 + 1e-4 * np.abs(C).max() ** 2), n)
    return np.roll(q, ANTES)[:IR]


# Low Cut e High Cut da caixa: filtros simples, de 1ª ordem (6 dB por oitava), medidos na pedaleira em 13/12/2026.
# O High Cut só funciona de 5.0K a 18.0K. Fora disso (testados 3.0K, 4.0K, 19.0K e 20.0K) a pedaleira cai em 5.0K, que
# corta em ~4,73K de verdade. A biblioteca foi gravada com "20.0K", ou seja, com esse corte; a conta desconta.
HIGH_DA_BIBLIOTECA, LOW_DA_BIBLIOTECA = 4730.0, 20.0
HIGH_MIN, HIGH_MAX = 5000.0, 18000.0
# da tela para o corte medido (caixas 81–100 e KNOB2; acima de 12K a medida é fraca)
HIGH_TELA = [5000, 5500, 6500, 7000, 8000, 9000, 10000, 12000, 15000, 18000]
HIGH_REAL = [4730, 5290, 6050, 6700, 7490, 8400, 9000, 10800, 13000, 18000]


def high_real(tela):
    """Corte que a pedaleira faz de verdade quando a tela mostra este High Cut (Hz)."""
    return float(np.interp(tela, HIGH_TELA, HIGH_REAL)) if HIGH_MIN <= tela <= HIGH_MAX else HIGH_DA_BIBLIOTECA


def _filtro(f, low, high):
    w = np.tan(np.pi * np.minimum(f, SR / 2 * 0.9999) / SR)
    a, b = (np.tan(np.pi * c / SR) for c in (low, high))
    return (1j * w / a) / (1 + 1j * w / a) / (1 + 1j * w / b)


def caixa_com_filtros(h, low, high, n=32768):
    """Resposta de uma caixa da biblioteca como se estivesse com estes Low Cut e High Cut (Hz, como na TELA)."""
    f = np.fft.rfftfreq(n, 1 / SR)
    f[0] = 1.0
    q = _filtro(f, low, high_real(high)) / _filtro(f, LOW_DA_BIBLIOTECA, HIGH_DA_BIBLIOTECA)
    q[f < 15] = 0
    return np.fft.irfft(np.fft.rfft(h, n) * q, n)[:IR]


def aplicar(x, *respostas):
    y = mono(x)
    for h in respostas:
        y = fftconvolve(y, h)[ANTES:ANTES + len(y)]
    return y


def faixas_db(x):
    """Energia de cada uma das 6 faixas, em dB (com o volume)."""
    x = mono(x)
    P = np.abs(np.fft.rfft(x)) ** 2
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.array([10 * np.log10(P[(f >= a) & (f < b)].sum() / len(x) ** 2 + 1e-15) for _, a, b in FAIXAS])
