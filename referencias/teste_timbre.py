"""Testes do timbre.py que não precisam do áudio da biblioteca: <python> -I referencias/teste_timbre.py"""
import sys
import unittest
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from simular import SR, espectro  # noqa: E402
from timbre import receitas_da_rodada, com_ambiente, corpo_por_altura, dois_diferentes, falta_corpo, fase_minima  # noqa: E402


def nota(hz, corpo=1.0, seg=3.0):
    t = np.arange(int(seg * SR)) / SR
    return corpo * np.sin(2 * np.pi * hz * t) + sum(0.4 / k * np.sin(2 * np.pi * hz * k * t) for k in range(2, 8))


class Timbre(unittest.TestCase):
    def test_fase_minima_da_a_curva_pedida(self):
        f = np.fft.rfftfreq(32768, 1 / SR)
        db = 6 * np.exp(-np.log2(np.maximum(f, 1) / 800) ** 2)
        _, H = espectro(fase_minima(db))
        faixa = (f > 100) & (f < 8000)
        self.assertLess(np.abs(20 * np.log10(np.abs(H)) - db)[faixa].max(), 0.2)

    def test_corpo_compara_so_notas_da_mesma_altura(self):
        musica, magro = corpo_por_altura(nota(330)), corpo_por_altura(nota(330, corpo=0.5))
        self.assertAlmostEqual(falta_corpo(musica, magro), 6.0, delta=0.3)
        self.assertEqual(falta_corpo(musica, corpo_por_altura(nota(523))), 0.0)  # Dó 5: sem nota em comum, não inventa

    def test_candidatos_trocam_de_amp_e_de_caixa(self):
        r = [{"amp": 1, "caixa": 1}, {"amp": 2, "caixa": 1}, {"amp": 1, "caixa": 2}, {"amp": 3, "caixa": 2}]
        self.assertEqual(dois_diferentes(r), [r[0], r[3]])

    def test_rodada_muda_so_o_que_foi_pedido(self):
        atual, b = {"amp": 1, "high": 7000.0, "eq": {"200Hz": 0.0, "1.6kHz": 1.0}}, {"amp": 2, "high": 5500, "eq": {"200Hz": 2.0}}
        d = {"candidatos": [b, b], "rodada2": [{"letra": "C", "base": "atual"},
                                               {"letra": "D", "base": "atual", "muda": {"eq": {"200Hz": 6.0}}},
                                               {"letra": "E", "base": 1, "muda": {"high": 7000}}]}
        self.assertEqual(receitas_da_rodada(d, atual, "rodada2"), [
            ("C", atual, True),
            ("D", {"amp": 1, "high": 7000.0, "eq": {"200Hz": 6.0, "1.6kHz": 1.0}}, False),
            ("E", {"amp": 2, "high": 7000, "eq": {"200Hz": 2.0}}, False)])
        self.assertEqual([x[2] for x in receitas_da_rodada(d, atual)], [False, False, True])

    def test_ambiente_termina_em_silencio(self):
        y = com_ambiente(nota(440, seg=1.0), 120)
        self.assertEqual(len(y), 3 * SR)
        self.assertLess(abs(y[-1]), 1e-6)


if __name__ == "__main__":
    unittest.main()
