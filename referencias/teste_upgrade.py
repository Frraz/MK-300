"""Testes da upgrade.py, com sons inventados:  <python> -I referencias/teste_upgrade.py"""
import sys
import unittest
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent
sys.path.insert(0, str(RAIZ))
import timbre as t  # noqa: E402
import upgrade as u  # noqa: E402
from simular import SR  # noqa: E402


def ruido(ganhos):
    """Ruído com tantos dB em cada faixa de u.FAIXAS."""
    n = 2 * SR
    X, f = np.fft.rfft(np.random.default_rng(1).standard_normal(n)), np.fft.rfftfreq(n, 1 / SR)
    g = np.zeros(len(f))
    for (a, b), db in zip(u.FAIXAS, ganhos):
        g[(f >= a) & (f < b)] = 10 ** (db / 20)
    return np.fft.irfft(X * g, n)


class Falsa:
    """Biblioteca de mentira: o EQ mexe só na própria faixa."""
    tipo = "base-pesada"

    def __init__(self, ganhos):
        self.ganhos = ganhos
        self.f = np.fft.rfftfreq(32768, 1 / SR)
        alvo = {"100Hz": 0, "200Hz": 1, "400Hz": 2, "800Hz": 3, "1.6kHz": 4, "3.2kHz": 5}
        self.faixa = alvo
        self.eq = {b: ((self.f >= u.FAIXAS[i][0]) & (self.f < u.FAIXAS[i][1])).astype(float) for b, i in alvo.items()}

    def som(self, r):
        g = list(self.ganhos)
        for b, i in self.faixa.items():
            g[i] += r["eq"][b]
        return ruido(g)


class Upgrade(unittest.TestCase):
    def test_guarda_pega_abafado_e_estridente(self):
        d = np.zeros(7)
        self.assertEqual(u.guarda(d), 0)
        d[u.MEDIO], d[u.BRILHO] = 4, -3
        self.assertAlmostEqual(u.guarda(d), 5.5)
        d[u.MEDIO], d[u.BRILHO] = 0, 9
        self.assertAlmostEqual(u.guarda(d), 5)

    def test_corrigir_tira_o_abafado(self):
        musica, bib = ruido([0] * 7), Falsa([0, 0, 0, 4, 0, -5, 0])
        r = {"eq": dict.fromkeys(t.BANDAS_EQ, 0.0)}
        antes = u.guarda(u.partes_de(bib.som(r)) - u.partes_de(musica))
        novo = u.corrigir(bib, r, musica)
        depois = u.guarda(u.partes_de(bib.som(novo)) - u.partes_de(musica))
        self.assertGreater(antes, 4)
        self.assertLess(depois, 0.5)
        self.assertLessEqual(max(map(abs, novo["eq"].values())), t.EQ_MAX)

    def test_receitas_do_json_existem_na_pedaleira(self):
        for c in u.config().values():
            for r in c.get("candidatos", []):
                self.assertEqual(set(r["eq"]), set(t.BANDAS_EQ))
                self.assertIn(r["ganho"], t.GANHOS)
                self.assertTrue(1 <= r["amp"] <= 100 and 1 <= r["caixa"] <= 80 and 5000 <= r["high"] <= 10000)


if __name__ == "__main__":
    unittest.main()
