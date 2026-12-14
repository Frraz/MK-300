"""Testes da biblioteca.py com uma pedaleira de mentira, sem som:  <python> -I referencias/teste_biblioteca.py"""
import contextlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

RAIZ = Path(__file__).resolve().parent
sys.path.insert(0, str(RAIZ.parent / "medicao"))
sys.path.insert(0, str(RAIZ))
import biblioteca as b  # noqa: E402
from simular import SR, com_marcas  # noqa: E402

CAIXA = butter(2, [100, 5500], "band", fs=SR, output="sos")


class Plano(unittest.TestCase):
    def test_todo_amp_uma_vez_e_toda_caixa_com_os_filtros_abertos(self):
        xs = [x for carga in b.plano().values() for x in carga]
        self.assertEqual(len({x["amp"] for x in xs}), 100)
        self.assertEqual(len({x["caixa"] for x in xs if x["filtro"] == (20, "20.0K")}), 80)
        self.assertEqual(sum(x["filtro"] != (20, "20.0K") for x in xs), 20)
        for carga, n in ((1, 68), (2, 32)):
            slots = [x["slot"] for x in b.plano()[carga]]
            self.assertEqual(slots, list(range(61, 61 + n)))
            chaves = [t[0] for t in b.tomadas(carga)]
            self.assertEqual(len(chaves), len(set(chaves)))

    def test_nomes_cabem_no_visor(self):
        for carga in (1, 2):
            nomes = [b.preset(x, carga)["nome"] for x in b.plano()[carga]]
            self.assertTrue(all(len(n) <= 10 for n in nomes))
            self.assertEqual(len(nomes), len(set(nomes)))


class Gravacao(unittest.TestCase):
    def gravar(self, falhas):
        """Grava uma tomada numa pedaleira de mentira que perde 441 amostras nas primeiras `falhas` vezes."""
        with tempfile.TemporaryDirectory() as tmp, contextlib.ExitStack() as pilha:
            pasta, vezes = Path(tmp), []
            som = np.random.default_rng(1).standard_normal(3 * SR) * 0.1
            sf.write(str(pasta / "solo.wav"), som, SR, subtype="FLOAT")

            def tocar(di, destino, *_):
                x = sf.read(str(di))[0]
                y = np.tanh(5 * sosfilt(CAIXA, np.concatenate([np.zeros(30850), x, np.zeros(9000)]))) * 0.02
                if len(vezes) < falhas:
                    y = np.delete(y, slice(90000, 90441))
                vezes.append(1)
                sf.write(str(destino), np.column_stack([y, y]), SR, subtype="PCM_24")
                return ""
            for alvo, valor in {"PASTA": pasta, "FRASES": pasta, "SAIDA": pasta / "b.json", "tocar_gravar": tocar,
                                "preparar_pedaleira": lambda: (None, 0, 0), "program": mock.Mock(), "cc": mock.Mock(),
                                "ligar_so": mock.Mock(), "time": mock.Mock(strftime=lambda *_: "agora")}.items():
                pilha.enter_context(mock.patch.object(b, alvo, valor))
            pilha.enter_context(contextlib.redirect_stdout(io.StringIO()))
            g = b.Gravador(1)
            try:
                g.tomada("amp-001", 61, "solo", {"AMP"}, ((46, 50),))
                g.tomada("amp-001", 61, "solo", {"AMP"}, ((46, 50),))  # já feita: não grava de novo
            finally:
                g.fechar()
            x = sf.read(str(pasta / "amp-001.flac"))[0]
            return len(vezes), json.loads((pasta / "b.json").read_text(encoding="utf-8")), len(x), len(com_marcas(som))

    def test_grava_uma_vez_e_retoma(self):
        n, dados, tam, _ = self.gravar(0)
        self.assertEqual((n, dados["refeitas"]), (1, {}))
        self.assertGreater(tam, 3 * SR)

    def test_pedaco_perdido_grava_de_novo(self):
        n, dados, _, _ = self.gravar(2)
        self.assertEqual(n, 3)
        self.assertEqual(len(dados["refeitas"]["amp-001"]), 2)

    def test_depois_de_quatro_falhas_para(self):
        with self.assertRaises(SystemExit):
            self.gravar(9)


if __name__ == "__main__":
    unittest.main()
