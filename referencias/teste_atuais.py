"""Testes da atuais.py, sem pedaleira:  <python> -I referencias/teste_atuais.py"""
import sys
import unittest
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent
sys.path.insert(0, str(RAIZ))
import atuais  # noqa: E402
from simular import SR, com_marcas  # noqa: E402


class Atuais(unittest.TestCase):
    def test_seco_tira_ambiente_e_pitch(self):
        on = lambda m="x": {"on": True, "modelo": m}  # noqa: E731
        p = {"modulos": {"FX": on("Pitch shifter"), "AMP": on(), "CAB": on(), "REV": on(), "DLY": {"on": False}, "VOL": on()}}
        self.assertEqual(atuais.blocos(p, "salvo"), {"FX", "AMP", "CAB", "REV"})
        self.assertEqual(atuais.blocos(p, "seco"), {"AMP", "CAB"})
        p["modulos"]["FX"] = on("Compress")
        self.assertIn("FX", atuais.blocos(p, "seco"))

    def test_lista_nao_toca_nos_de_fabrica(self):
        self.assertEqual({t[1] for t in atuais.tomadas()}, set(range(9, 43)))

    def test_alinhar_acha_o_atraso_com_chiado_e_eco(self):
        r = np.random.default_rng(1)
        x = r.standard_normal(3 * SR) * np.repeat(r.uniform(0.02, 0.3, 30), SR // 10)
        e = com_marcas(x)
        y = np.concatenate([np.zeros(30000), e, np.zeros(9000)])
        y[SR // 2:] += 0.4 * y[:-SR // 2].copy()
        y += r.standard_normal(len(y)) * 0.02
        s = atuais.alinhar(y, e, len(x))
        d = np.correlate(s[:SR], x[:SR // 2], "valid").argmax()
        self.assertLess(abs(d / SR - 0.3), 0.01)
        self.assertEqual(len(s), len(x) + int(0.3 * SR))


if __name__ == "__main__":
    unittest.main()
