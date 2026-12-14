"""<python> -I referencias/teste_medida_timbre.py"""
import sys
import unittest
from pathlib import Path

import numpy as np
from scipy.signal import firwin2, fftconvolve

sys.path.insert(0, str(Path(__file__).resolve().parent))
from medida_timbre import CENTROS, USA, aprender, distancias, espectro_timbre  # noqa: E402


def som(semente):
    return np.random.default_rng(semente).standard_normal(44100 * 4) * 0.1


class Medida(unittest.TestCase):
    def test_volume_nao_conta(self):
        x = fftconvolve(som(1), firwin2(1025, [0, 3000, 5000, 22050], [1, 1, 1e-4, 1e-4], fs=44100))  # quase nada no agudo
        np.testing.assert_allclose(espectro_timbre(x), espectro_timbre(x * 0.01), atol=0.01)

    def test_desconta_o_que_a_frase_muda(self):
        """Um candidato difere do alvo só no jeito que a frase muda; o outro, pouco, mas num lugar que a frase não mexe."""
        g, n = np.random.default_rng(2), int(USA.sum())
        frase = np.linspace(-1, 1, n)
        matriz = aprender(g.standard_normal((200, 1)) * 4 * frase + g.standard_normal((200, n)) * 0.2)
        outro = np.zeros(n)
        outro[10] = 3
        d = distancias([4 * frase, outro], np.zeros(n), matriz)
        self.assertLess(d[0], d[1])

    def test_acha_a_caixa_certa_com_outro_som(self):
        caixas = [firwin2(1025, [0, 800, f, 8000, 22050], [1, 1, 3, .2, 0], fs=44100) for f in (2000, 2600, 3300, 4200)]
        cands = [espectro_timbre(fftconvolve(som(1), c)) for c in caixas]
        matriz = aprender([espectro_timbre(som(i)) - espectro_timbre(som(i + 50)) for i in range(60)], suave=1)
        for i, c in enumerate(caixas):
            self.assertEqual(distancias(cands, espectro_timbre(fftconvolve(som(9), c)), matriz).argmin(), i)


if __name__ == "__main__":
    unittest.main()
