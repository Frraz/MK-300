"""Testes de simular.py com sons inventados, sem pedaleira:  <python> -I referencias/teste_simular.py"""
import sys
import unittest
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

RAIZ = Path(__file__).resolve().parent
sys.path.insert(0, str(RAIZ.parent / "medicao"))
sys.path.insert(0, str(RAIZ))
from simular import SR, aplicar, caixa_com_filtros, com_marcas, faixas_db, high_real, resposta, tirar_caminho, tirar_marcas, varredura  # noqa: E402

caixa = butter(2, [100, 5500], "band", fs=SR, output="sos")
cabo = butter(1, 18000, "low", fs=SR, output="sos")


def atrasar(x, n):
    return np.concatenate([np.zeros(n), x, np.zeros(3000)])


class Contas(unittest.TestCase):
    def test_caixa_medida_por_varredura_bate_com_a_caixa_de_verdade(self):
        v = varredura()
        caminho = resposta(v, atrasar(0.3 * sosfilt(cabo, v), 4321))
        h = tirar_caminho(resposta(v, atrasar(0.3 * sosfilt(cabo, sosfilt(caixa, v)), 7000)), caminho)
        som = np.random.default_rng(1).standard_normal(5 * SR) * 0.1
        dif = faixas_db(aplicar(som, h)) - faixas_db(sosfilt(caixa, som))
        self.assertLess(np.abs(dif).max(), 0.2, dif)

    def test_ruido_de_fundo_nao_estraga(self):
        v = varredura()
        g = np.random.default_rng(2)
        ruido = lambda n: g.standard_normal(n) * 10 ** (-85 / 20)  # noqa: E731
        a, b = atrasar(0.3 * v, 4000), atrasar(0.3 * sosfilt(caixa, v), 4100)
        h = tirar_caminho(resposta(v, b + ruido(len(b))), resposta(v, a + ruido(len(a))))
        som = g.standard_normal(5 * SR) * 0.1
        self.assertLess(np.abs(faixas_db(aplicar(som, h)) - faixas_db(sosfilt(caixa, som))).max(), 0.3)

    def test_trocar_os_filtros_da_caixa(self):
        base = np.zeros(8192)
        base[64] = 1.0
        som = np.random.default_rng(4).standard_normal(5 * SR) * 0.1
        filtrar = lambda low, high: sosfilt(butter(1, high, fs=SR, output="sos"), sosfilt(butter(1, low, "high", fs=SR, output="sos"), som))  # noqa: E731
        da_biblioteca = np.fft.irfft(np.fft.rfft(filtrar(20, 4730)), len(som))
        dif = faixas_db(aplicar(da_biblioteca, caixa_com_filtros(base, 100, 8000))) - faixas_db(filtrar(100, high_real(8000)))
        self.assertLess(np.abs(dif).max(), 0.1, dif)
        # fora de 5.0K a 18.0K a pedaleira cai em 5.0K
        self.assertEqual({high_real(x) for x in (1000, 3000, 4900, 5000, 18100, 20000)}, {4730.0})

    def test_marcas_acham_pedaco_perdido_mesmo_com_distorcao(self):
        g = np.random.default_rng(3)
        som = g.standard_normal(4 * SR) * 0.1
        volta = np.tanh(8 * sosfilt(caixa, atrasar(com_marcas(som), 30850)))
        volta += g.standard_normal(len(volta)) * 1e-4
        x, erro = tirar_marcas(volta, len(som))
        self.assertLessEqual(abs(erro), 2)
        self.assertGreaterEqual(len(x), len(som))
        meio = 30850 + 3 * SR
        self.assertLess(abs(tirar_marcas(np.delete(volta, slice(meio, meio + 441)), len(som))[1] + 441), 3)
        dobrado = np.insert(volta, meio, volta[meio:meio + 441])
        self.assertLess(abs(tirar_marcas(dobrado, len(som))[1] - 441), 3)


if __name__ == "__main__":
    unittest.main()
