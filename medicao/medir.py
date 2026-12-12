#!/usr/bin/env python3
"""Medição dos presets da MK-300 por re-amp pela USB.

Comandos (rode da raiz do projeto: python3 medicao/medir.py <comando>):
  gravar-di                    grava a guitarra seca (GLOB → USB Audio = Dry)
  reamp [--slots 1-41] [--di arquivo] [--sessao nome]
                               toca o DI em cada preset e grava o retorno (USB Audio = Resample)
  nivel-entrada                teste rápido para achar o USB Rec Vol da gravação seca
  conferir-nivel               ajusta o nível do DI e confere clean × pesado (ao vivo × re-amp)
  calibrar [--slot 13]         grava o mesmo preset com Preset Vol 40 e 60 (dB por passo)
  analisar [sessao]            mede loudness e espectro e escreve o relatorio.md
  teste                        confere o medidor de LUFS com sinais sintéticos

Só usa numpy, scipy e os comandos do PipeWire (pw-record/pw-play).
"""
import argparse
import datetime as dt
import json
import os
import re
import subprocess
import sys
import time
import warnings
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter, welch

RAIZ = Path(__file__).resolve().parent.parent
PASTA = RAIZ / 'medicao'
SR = 44100

# Roteiro do DI (o mesmo para todos os presets). Cada parte é gravada no seu ritmo: Enter começa, Enter termina.
# Acordes: casas da 6ª corda (Mi grave) até a 1ª (mi agudo); -1 = não toca, 0 = solta. Dedos: 1 indicador … 4 mindinho.
PARTES = [
    {'id': 'acordes', 'titulo': '1. Acordes abertos',
     'dica': 'Toque cada acorde uma vez e deixe soar até quase sumir. Depois troque com calma: o silêncio entre eles não atrapalha a medição. Se der, faça a sequência duas vezes.',
     'acordes': [('Em', [0, 2, 2, 0, 0, 0], [0, 2, 3, 0, 0, 0]),
                 ('G', [3, 2, 0, 0, 0, 3], [2, 1, 0, 0, 0, 3]),
                 ('C', [-1, 3, 2, 0, 1, 0], [0, 3, 2, 0, 1, 0]),
                 ('D', [-1, -1, 0, 2, 3, 2], [0, 0, 0, 1, 3, 2])]},
    {'id': 'power', 'titulo': '2. Power chords',
     'dica': 'Só as cordas graves. Toque cada um 4 vezes com palm mute (a lateral da mão direita encostada nas cordas, perto da ponte: som abafado, "tchug") e depois 1 vez aberto, deixando soar.',
     'acordes': [('E5', [0, 2, -1, -1, -1, -1], [0, 1, 0, 0, 0, 0]),
                 ('A5', [-1, 0, 2, -1, -1, -1], [0, 0, 1, 0, 0, 0]),
                 ('G5', [3, 5, -1, -1, -1, -1], [1, 3, 0, 0, 0, 0])]},
    {'id': 'solo', 'titulo': '3. Notas soltas (solo)',
     'dica': 'Uma nota de cada vez, devagar, deixando cada uma soar. Repita a sequência 2 ou 3 vezes. Se quiser, balance a última nota (vibrato).',
     'tab': ['e|---------------0---3---|', 'B|-------0---3-----------|', 'G|-0---2-----------------|'],
     'acordes': []},
]


def _svg_acorde(nome, casas, dedos):
    usadas = [c for c in casas if c > 0]
    ini = 1 if not usadas or max(usadas) <= 4 else min(usadas)
    W, H, x0, y0, dx, dy = 170, 210, 30, 50, 22, 34
    o = [f'<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}" role="img" aria-label="Acorde {nome}">',
         f'<text x="{W/2}" y="22" text-anchor="middle" font-size="22" font-weight="700">{nome}</text>']
    if ini == 1:
        o.append(f'<rect x="{x0}" y="{y0-4}" width="{dx*5}" height="5" fill="currentColor"/>')
    else:
        o.append(f'<text x="{x0-8}" y="{y0+dy/2+5}" text-anchor="end" font-size="13">{ini}ª</text>')
    for k in range(6):
        o.append(f'<line x1="{x0+k*dx}" y1="{y0}" x2="{x0+k*dx}" y2="{y0+4*dy}" stroke="currentColor" stroke-width="1.5"/>')
    for k in range(5):
        o.append(f'<line x1="{x0}" y1="{y0+k*dy}" x2="{x0+5*dx}" y2="{y0+k*dy}" stroke="currentColor" stroke-width="1.5"/>')
    for k, (c, d) in enumerate(zip(casas, dedos)):
        x = x0 + k * dx
        if c < 0:
            o.append(f'<text x="{x}" y="{y0-12}" text-anchor="middle" font-size="16" fill="#c0392b">✕</text>')
        elif c == 0:
            o.append(f'<circle cx="{x}" cy="{y0-16}" r="6" fill="none" stroke="currentColor" stroke-width="2"/>')
        else:
            y = y0 + (c - ini + 0.5) * dy
            o.append(f'<circle cx="{x}" cy="{y}" r="10" fill="#1f6feb"/><text x="{x}" y="{y+5}" text-anchor="middle" font-size="14" fill="#fff" font-weight="700">{d or ""}</text>')
    for k, n in enumerate('EADGBe'):
        o.append(f'<text x="{x0+k*dx}" y="{y0+4*dy+20}" text-anchor="middle" font-size="12" opacity=".7">{n}</text>')
    o.append('</svg>')
    return ''.join(o)


def pagina_roteiro() -> Path:
    blocos = []
    for p in PARTES:
        diag = ''.join(f'<div class="ac">{_svg_acorde(*a)}</div>' for a in p['acordes'])
        tab = f'<pre class="tab">{chr(10).join(p["tab"])}</pre>' if p.get('tab') else ''
        blocos.append(f'<section id="{p["id"]}"><h2>{p["titulo"]}</h2><p>{p["dica"]}</p><div class="linha">{diag}</div>{tab}</section>')
    html = f"""<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Roteiro da gravação seca</title>
<style>
body{{font-family:system-ui,sans-serif;max-width:900px;margin:24px auto;padding:0 16px;color:#1d1d1f;background:#fafafa;line-height:1.5}}
h1{{font-size:26px;margin:0 0 4px}} h2{{margin:0 0 6px;font-size:22px}}
section{{background:#fff;border:1px solid #ddd;border-radius:12px;padding:18px 20px;margin:16px 0}}
.linha{{display:flex;flex-wrap:wrap;gap:8px}} .ac{{color:#1d1d1f}}
.tab{{font-size:20px;background:#f2f2f2;padding:12px 16px;border-radius:8px;display:inline-block}}
.como{{background:#eef5ff;border-color:#b6d4fe}} kbd{{border:1px solid #999;border-radius:4px;padding:0 6px;background:#fff}}
</style></head><body>
<h1>Gravação da guitarra seca</h1>
<section class="como"><b>Sem pressa.</b> Cada parte é gravada separada. No terminal: <kbd>Enter</kbd> começa a parte, toque no seu ritmo, <kbd>Enter</kbd> de novo termina. Errou? Responda <b>r</b> para regravar aquela parte.<br>
Como ler o desenho: as linhas em pé são as cordas (da esquerda: Mi grave → mi agudo). <b>●</b> com número = dedo (1 indicador, 2 médio, 3 anelar, 4 mindinho). <b>○</b> = corda solta (toca sem apertar). <b style="color:#c0392b">✕</b> = não toque essa corda.<br>
Use o <b>captador da ponte</b>, volume da guitarra no máximo.</section>
{''.join(blocos)}
</body></html>"""
    arq = PASTA / 'roteiro-gravacao.html'
    arq.write_text(html, encoding='utf-8')
    return arq



# ------------------------------------------------------------------ áudio (PipeWire)
def nos_mk300():
    out = subprocess.run(['pw-cli', 'ls', 'Node'], capture_output=True, text=True).stdout
    nomes = re.findall(r'node\.name = "([^"]+)"', out)
    entrada = next((n for n in nomes if 'MK300' in n and n.startswith('alsa_input')), None)
    saida = next((n for n in nomes if 'MK300' in n and n.startswith('alsa_output')), None)
    if not entrada or not saida:
        sys.exit('MK-300 não encontrada no PipeWire. Ligue a pedaleira pela USB e tente de novo.')
    return entrada, saida


def volume_saida_100():
    """O re-amp precisa do PC mandando o som em 100% (0 dB). O Ubuntu pode deixar a MK-300 em 0% ou 40%."""
    def ler():
        out = subprocess.run(['amixer', '-c', 'MK300', 'sget', 'PCM'], capture_output=True, text=True).stdout
        return [int(v) for v in re.findall(r'Playback \d+ \[(\d+)%\]', out)]
    v = ler()
    if v and min(v) < 100:
        print(f'Volume da MK-300 no Ubuntu estava em {min(v)}%: ajustando para 100% (necessário para o re-amp).')
        subprocess.run(['amixer', '-q', '-c', 'MK300', 'sset', 'PCM', '100%', 'unmute'])
        time.sleep(0.3)
        if min(ler() or [0]) < 100:
            sys.exit('Não consegui pôr o volume da MK-300 em 100%. Configurações → Som → saída MK300 → 100% e rode de novo.')


def nivel_ativo(x, sr=SR):
    """Nível dos trechos tocados (percentil 90 do RMS em blocos de 400 ms), sem o gate de −70 LUFS."""
    m = x.mean(axis=1)
    j = int(0.4 * sr)
    r = np.array([np.sqrt(np.mean(m[i:i + j] ** 2)) for i in range(0, max(1, len(m) - j), j)])
    return 20 * np.log10(np.percentile(r, 90) + 1e-15)


def checar_volta(y, o_que):
    if np.abs(y).max() < 1e-6:  # abaixo de −120 dBFS: silêncio de verdade
        sys.exit(f'\n✗ {o_que}: a pedaleira devolveu silêncio total. Confira GLOB → Other → USB Audio = Resample '
                 'e se o cabo USB está firme. Nada foi salvo; rode o comando de novo.')


def gravar(arquivo: Path, segundos: float, entrada: str):
    arquivo.parent.mkdir(parents=True, exist_ok=True)
    rec = subprocess.Popen(['pw-record', '--target', entrada, '--rate', str(SR), '--channels', '2',
                            '--format', 's24', str(arquivo)], stderr=subprocess.PIPE)
    return rec


def parar(rec):
    rec.terminate()
    try:
        rec.wait(timeout=5)
    except subprocess.TimeoutExpired:
        rec.kill()


def ler_wav(arquivo: Path):
    with warnings.catch_warnings():
        warnings.simplefilter('ignore')  # o pw-record grava um bloco extra que o scipy só ignora
        sr, x = wavfile.read(arquivo)
    tipo = x.dtype
    x = x.astype(np.float64)
    if tipo.kind in 'iu':  # inteiro → ±1
        x = x / float(np.iinfo(tipo).max)
    if x.ndim == 1:
        x = x[:, None]
    return sr, x


# ------------------------------------------------------------------ loudness (ITU-R BS.1770-4)
def _biquad_kweight(sr):
    # coeficientes pelo mesmo método do pyloudnorm (válido para qualquer taxa)
    def shelf(G, Q, fc):
        A = 10 ** (G / 40.0); w0 = 2 * np.pi * fc / sr; a = np.sin(w0) / (2 * Q); c = np.cos(w0)
        b = [A * ((A + 1) + (A - 1) * c + 2 * np.sqrt(A) * a), -2 * A * ((A - 1) + (A + 1) * c),
             A * ((A + 1) + (A - 1) * c - 2 * np.sqrt(A) * a)]
        aa = [(A + 1) - (A - 1) * c + 2 * np.sqrt(A) * a, 2 * ((A - 1) - (A + 1) * c),
              (A + 1) - (A - 1) * c - 2 * np.sqrt(A) * a]
        return np.array(b) / aa[0], np.array(aa) / aa[0]

    def hp(Q, fc):
        w0 = 2 * np.pi * fc / sr; a = np.sin(w0) / (2 * Q); c = np.cos(w0)
        b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; aa = [1 + a, -2 * c, 1 - a]
        return np.array(b) / aa[0], np.array(aa) / aa[0]

    return [shelf(4.0, 1 / np.sqrt(2), 1500.0), hp(0.5, 38.0)]


def lufs(x, sr):
    y = x.copy()
    for b, a in _biquad_kweight(sr):
        y = lfilter(b, a, y, axis=0)
    bloco, passo = int(0.4 * sr), int(0.1 * sr)
    if len(y) < bloco:
        return -np.inf
    z = np.array([np.sum(np.mean(y[i:i + bloco] ** 2, axis=0)) for i in range(0, len(y) - bloco + 1, passo)])
    l = -0.691 + 10 * np.log10(z + 1e-20)
    z1 = z[l > -70]
    if not len(z1):
        return -np.inf
    rel = -0.691 + 10 * np.log10(np.mean(z1)) - 10
    z2 = z[(l > -70) & (l > rel)]
    return -0.691 + 10 * np.log10(np.mean(z2))


# ------------------------------------------------------------------ espectro
TERCOS = [63, 80, 100, 125, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000, 2500,
          3150, 4000, 5000, 6300, 8000, 10000, 12500]
FAIXAS = {  # nome: (de, até) em Hz
    'grave': (80, 150), 'lama': (150, 300), 'caixa': (300, 600), 'medio': (600, 1200),
    'presenca': (1200, 2500), 'aspereza': (2500, 5000), 'fizz': (5000, 8000), 'ar': (8000, 14000),
}


def espectro(x, sr):
    m = x.mean(axis=1)
    # só os trechos tocados (janelas de 100 ms acima de −45 dB do pico de RMS)
    j = int(0.1 * sr)
    rms = np.array([np.sqrt(np.mean(m[i:i + j] ** 2)) for i in range(0, len(m) - j, j)])
    lim = rms.max() * 10 ** (-45 / 20)
    ativo = np.concatenate([m[i * j:(i + 1) * j] for i, r in enumerate(rms) if r > lim]) if (rms > lim).any() else m
    f, P = welch(ativo, sr, nperseg=8192)
    total = np.sum(P)

    def banda(lo, hi):
        sel = (f >= lo) & (f < hi)
        return 10 * np.log10(np.sum(P[sel]) / total + 1e-20)

    tercos = {fc: banda(fc / 2 ** (1 / 6), fc * 2 ** (1 / 6)) for fc in TERCOS}
    faixas = {k: banda(*v) for k, v in FAIXAS.items()}
    return tercos, faixas


# ------------------------------------------------------------------ presets
def carregar_presets():
    d = json.load(open(RAIZ / 'presets/presets.json', encoding='utf-8'))
    return {p['slot']: p for p in d['presets']}


def papel(p):
    """'solo' ganha +2 dB; o resto mira o mesmo volume."""
    tags = [t.lower() for t in p.get('tags', [])]
    if p['slot'] in (4, 7, 8):
        return 'solo'
    if ('solo' in tags or 'lead' in tags) and 'base' not in tags:
        return 'solo'
    return 'base'


def familia(p):
    tags = [t.lower() for t in p.get('tags', [])]
    if p.get('categoria') == 'acustico':
        return 'violão'
    if p['slot'] in (1, 5) or 'clean' in tags or 'pad' in tags:
        return 'clean'
    if papel(p) == 'solo':
        return 'solo'
    if 'crunch' in tags or p['slot'] in (2,):
        return 'crunch'
    return 'drive'


def faixa_slots(txt):
    out = []
    for parte in txt.split(','):
        if '-' in parte:
            a, b = parte.split('-'); out += list(range(int(a), int(b) + 1))
        elif parte.strip():
            out.append(int(parte))
    return out


# ------------------------------------------------------------------ comandos
def parece_processado(x, sr):
    """A caixa (CAB) corta o agudo de repente acima de ~5 kHz (4k→6,3k cai ~40 dB); a guitarra seca cai 5–20 dB.
    Igual ao app (app/shared/analise-audio.ts). O "ar" sozinho confundia acorde suave seco com som processado."""
    t, _ = espectro(x, sr)
    return t[4000] - t[6300] > 28 or t[3150] - t[8000] > 48


def cmd_gravar_di(args):
    entrada, _ = nos_mk300()
    pagina = pagina_roteiro()
    try:
        subprocess.Popen(['xdg-open', str(pagina)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        print(f'\nAbri o roteiro com os acordes no navegador ({pagina.relative_to(RAIZ)}).')
    except FileNotFoundError:
        print(f'\nAbra no navegador: {pagina}')
    print('Confira: GLOB → Other → USB Audio = Dry · USB Rec Vol = 100 (só para esta gravação) · Global EQ desligado.')
    print('Cada parte no seu ritmo: Enter começa, toque, Enter termina.\n')
    tmp = PASTA / 'di' / '.partes'
    trechos = []
    for p in PARTES:
        while True:
            input(f'▶ {p["titulo"]}: aperte Enter para COMEÇAR a gravar ')
            arq = tmp / f'{p["id"]}.wav'
            rec = gravar(arq, 0, entrada)
            input('   ● gravando… toque e aperte Enter quando TERMINAR ')
            time.sleep(0.5)
            parar(rec)
            sr, x = ler_wav(arq)
            pico = 20 * np.log10(np.abs(x).max() + 1e-12)
            dur = len(x) / sr
            aviso = ''
            if pico > -1: aviso = ' ⚠ quase estourou: baixe o Input Gain (GLOB) e regrave'
            elif pico < -30: aviso = ' ⚠ muito baixo: confira o USB Audio = Dry'
            elif dur < 4: aviso = ' ⚠ ficou curto (menos de 4 s)'
            if parece_processado(x, sr):
                aviso = (' ⚠ ISTO NÃO É A GUITARRA SECA: o som veio com simulação de caixa. '
                         'Confira GLOB → Other → USB Audio = Dry e regrave')
            print(f'   {dur:.0f} s gravados · pico {pico:.1f} dBFS{aviso}')
            if input('   Enter = seguir · r = regravar esta parte: ').strip().lower() != 'r':
                break
        trechos.append(x)
    silencio = np.zeros((SR, 2))
    di = np.concatenate([silencio] + [np.concatenate([t, silencio]) for t in trechos])
    nome = PASTA / 'di' / (dt.datetime.now().strftime('%Y-%m-%d-%Hh%M') + '.wav')
    wavfile.write(nome, SR, di.astype(np.float32))
    for f in tmp.glob('*.wav'):
        f.unlink()
    pico = 20 * np.log10(np.abs(di).max() + 1e-12)
    print(f'\nPronto: {nome.relative_to(RAIZ)} · {len(di)/SR:.0f} s · pico {pico:.1f} dBFS')
    print('Próximo: GLOB → Other → USB Rec Vol = 50 e rode  python3 medicao/medir.py conferir-nivel')



def ultimo_di():
    dis = sorted(f for f in (PASTA / 'di').glob('*.wav') if not f.stem.endswith(('-curto', '-acordes')))
    if not dis:
        sys.exit('Nenhum DI gravado. Rode primeiro: python3 medicao/medir.py gravar-di')
    return dis[-1]


def partes_do_di(x, sr):
    """Separa as partes pelo segundo de silêncio digital (zeros) que o gravar-di põe entre elas."""
    m = np.abs(x).max(axis=1)
    j = int(0.1 * sr)
    zero = np.array([m[i:i + j].max() == 0 for i in range(0, len(m), j)])
    partes, ini, k = [], None, 0
    while k < len(zero):
        if not zero[k] and ini is None:
            ini = k
        if zero[k] and ini is not None:
            fim = k
            while k < len(zero) and zero[k]:
                k += 1
            if k - fim >= 5 or k == len(zero):
                partes.append(x[ini * j:fim * j]); ini = None
            continue
        k += 1
    if ini is not None:
        partes.append(x[ini * j:])
    return partes


def encurtar(parte, sr, max_s=16.0):
    """Tira os vazios longos (trocas de acorde) e limita a parte a max_s segundos."""
    m = parte.mean(axis=1)
    j = int(0.1 * sr)
    rms = np.array([np.sqrt(np.mean(m[i:i + j] ** 2)) for i in range(0, len(m), j)])
    lim = rms.max() * 10 ** (-35 / 20)
    out, vazio = [], 0
    for k, r in enumerate(rms):
        vazio = vazio + 1 if r < lim else 0
        if vazio <= 3:  # mantém até 0,3 s de cada vazio
            out.append(parte[k * j:(k + 1) * j])
    y = np.concatenate(out) if out else parte
    return y[:int(max_s * sr)]


def arquivo_ganho(di: Path) -> Path:
    return di.with_name(di.stem + '.ganho.json')


def di_para_reamp(di: Path, so_acordes=False, com_ganho=True) -> Path:
    """Versão curta do DI (~16 s por parte) para o re-amp, já com a correção de nível (conferir-nivel)."""
    sr, x = ler_wav(di)
    partes = partes_do_di(x, sr) or [x]
    if so_acordes:
        partes = partes[:1]
    meio = np.zeros((int(0.5 * sr), x.shape[1]))
    y = np.concatenate([meio] + [np.concatenate([encurtar(p, sr), meio]) for p in partes])
    g = 0.0
    if com_ganho and arquivo_ganho(di).exists():
        g = json.loads(arquivo_ganho(di).read_text())['ganho_dB']
        if not np.isfinite(g):
            sys.exit('A correção de nível salva é inválida: rode de novo  python3 medicao/medir.py conferir-nivel')
        y = y * 10 ** (g / 20)
    if np.abs(y).max() >= 0.99:
        sys.exit(f'A correção de {g:+.1f} dB estoura o arquivo: grave o DI de novo com mais Input Gain.')
    destino = di.with_name(di.stem + ('-acordes' if so_acordes else '-curto') + '.wav')
    wavfile.write(destino, sr, y.astype(np.float32))
    return destino


def gravar_ate_enter(arq: Path, entrada: str):
    rec = gravar(arq, 0, entrada)
    input('   ● gravando… aperte Enter quando TERMINAR ')
    time.sleep(0.5)
    parar(rec)
    return ler_wav(arq)


def cmd_nivel_entrada(args):
    """Teste rápido para achar o USB Rec Vol da gravação seca: grava alguns segundos e diz o pico (nada é salvo)."""
    entrada, _ = nos_mk300()
    print('\nGLOB → Other → USB Audio = Dry. Comece com USB Rec Vol = 75.')
    print('Toque forte, como no refrão (acordes e power chords), por uns 5 s. Alvo: pico entre −12 e −4 dBFS.\n')
    tmp = PASTA / 'di' / '.partes' / 'teste-nivel.wav'
    while True:
        if input('Enter = testar · s = sair: ').strip().lower() == 's':
            break
        sr, x = gravar_ate_enter(tmp, entrada)
        pico = 20 * np.log10(np.abs(x).max() + 1e-12)
        if pico > -1:
            dica = 'ESTOUROU: baixe o USB Rec Vol uns 5 e teste de novo'
        elif pico > -4:
            dica = 'um pouco alto: baixe o USB Rec Vol uns 2'
        elif pico >= -12:
            dica = '✔ BOM. Deixe assim e rode  python3 medicao/medir.py gravar-di'
        elif pico >= -24:
            dica = 'um pouco baixo: suba o USB Rec Vol uns 5'
        else:
            dica = 'muito baixo: suba o USB Rec Vol uns 10'
        proc = ' · ⚠ parece som processado: confira USB Audio = Dry' if parece_processado(x, sr) else ''
        print(f'   pico {pico:.1f} dBFS → {dica}{proc}\n')
    tmp.unlink(missing_ok=True)


def cmd_conferir_nivel(args):
    """Ajusta o nível do DI para o re-amp chegar como a guitarra ao vivo e confere se a diferença
    clean × distorcido no re-amp é a mesma de quando você toca (é ela que importa para igualar volumes)."""
    entrada, saida = nos_mk300()
    di = ultimo_di()
    clean, pesado = args.clean, args.pesado
    pasta = PASTA / 'sessoes' / (dt.date.today().isoformat() + '-nivel')
    if arquivo_ganho(di).exists():
        arquivo_ganho(di).unlink()
    print(f'\nDI: {di.relative_to(RAIZ)}')
    print('Confira: GLOB → Other → USB Rec Vol = 50 e BT&USB VOL = 100 (ficam assim até o fim da medição).')
    print('\nPASSO A · GLOB → Other → USB Audio = Nor. Toque os acordes Em, G, C, D uma vez, em cada preset, com a mesma força.')
    vivo = {}
    for slot in (clean, pesado):
        input(f'  Selecione o preset {slot:03d} e aperte Enter para COMEÇAR ')
        sr, x = gravar_ate_enter(pasta / f'vivo-{slot:03d}.wav', entrada)
        checar_volta(x, f'Passo A, preset {slot:03d}')
        vivo[slot] = nivel_ativo(x, sr)
        print(f'   {vivo[slot]:.1f} dB')
    print('\nPASSO B · GLOB → Other → USB Audio = Resample. Não toque mais na guitarra.')
    input(f'  Selecione o preset {clean:03d} e aperte Enter ')
    reamp_um(di_para_reamp(di, so_acordes=True, com_ganho=False), pasta / 'reamp-cru.wav', entrada, saida)
    _, y = ler_wav(pasta / 'reamp-cru.wav')
    checar_volta(y, 'Passo B')
    dif = vivo[clean] - nivel_ativo(y)
    _, xdi = ler_wav(di)
    folga = -20 * np.log10(np.abs(xdi).max()) - 0.5
    ganho = min(dif, folga)
    falta = dif - ganho
    arquivo_ganho(di).write_text(json.dumps({'ganho_dB': round(ganho, 2), 'falta_dB': round(falta, 2),
                                             'data': dt.datetime.now().isoformat(timespec='minutes')}, indent=2))
    print(f'   o re-amp chegou {dif:.1f} dB abaixo do ao vivo → DI corrigido em {ganho:+.1f} dB'
          + (f' (faltam {falta:.1f} dB: o máximo sem estourar)' if falta > 0.5 else ''))
    print('\nPASSO C · ainda em Resample, com a correção aplicada.')
    re = {}
    for slot in (clean, pesado):
        input(f'  Selecione o preset {slot:03d} e aperte Enter ')
        reamp_um(di_para_reamp(di, so_acordes=True), pasta / f'reamp-{slot:03d}.wav', entrada, saida)
        _, y = ler_wav(pasta / f'reamp-{slot:03d}.wav')
        checar_volta(y, f'Passo C, preset {slot:03d}')
        re[slot] = nivel_ativo(y)
    dv, dr = vivo[pesado] - vivo[clean], re[pesado] - re[clean]
    print(f'\nPesado − clean: ao vivo {dv:+.1f} dB · re-amp {dr:+.1f} dB · erro {dr - dv:+.1f} dB')
    ok = abs(dr - dv) <= 2
    print('✔ O re-amp reproduz a diferença entre clean e distorcido: a medição vale.' if ok else
          '⚠ O re-amp NÃO reproduz bem a diferença clean × distorcido. Mande esta saída para o Claude antes de medir tudo.')
    j = json.loads(arquivo_ganho(di).read_text())
    j.update({'vivo': vivo, 'reamp': re, 'erro_relativo_dB': round(dr - dv, 2), 'valido': ok})
    arquivo_ganho(di).write_text(json.dumps(j, indent=2))
    if ok:
        print('Próximo: continue em Resample e rode  python3 medicao/medir.py calibrar')


def reamp_um(di: Path, destino: Path, entrada: str, saida: str):
    volume_saida_100()
    sr, x = ler_wav(di)
    dur = len(x) / sr
    rec = gravar(destino, dur + 2, entrada)
    time.sleep(0.8)
    subprocess.run(['pw-play', '--target', saida, str(di)], check=True)
    time.sleep(1.2)
    parar(rec)
    _, y = ler_wav(destino)
    return 20 * np.log10(np.abs(y).max() + 1e-12)


def cmd_reamp(args):
    entrada, saida = nos_mk300()
    di_bruto = Path(args.di) if args.di else ultimo_di()
    if not arquivo_ganho(di_bruto).exists():
        print('⚠ Nível ainda não conferido: rode antes  python3 medicao/medir.py conferir-nivel')
    di = di_para_reamp(di_bruto)
    sessao = PASTA / 'sessoes' / (args.sessao or dt.date.today().isoformat())
    presets = carregar_presets()
    slots = faixa_slots(args.slots)
    print(f'\nDI: {di.relative_to(RAIZ)} · sessão: {sessao.relative_to(RAIZ)}')
    print('Confira: GLOB → Other → USB Audio = Resample · USB Rec Vol = 50 · BT&USB VOL = 100 · não toque na guitarra.')
    print('Em cada slot: Enter = gravar · p = pular · s = sair. Slots já gravados ficam (use --refazer para gravar de novo).\n')
    for s in slots:
        destino = sessao / f'{s:03d}.wav'
        if destino.exists() and not args.refazer:
            continue
        nome = presets.get(s, {}).get('nome', '?')
        sair = False
        while True:
            r = input(f'Selecione o preset {s:03d} ({nome}) na pedaleira e aperte Enter: ').strip().lower()
            if r == 's':
                sair = True
                break
            if r == 'p':
                break
            pico = reamp_um(di, destino, entrada, saida)
            if pico < -100:
                destino.unlink()
                print('    ✗ veio silêncio total: confira USB Audio = Resample e tente de novo neste preset')
                continue
            aviso = ' ⚠ estourou' if pico > -0.3 else (' ⚠ quase mudo: confira o Resample' if pico < -50 else '')
            print(f'    gravado · pico {pico:.1f} dBFS{aviso}')
            break
        if sair:
            break
    print('\nPronto. Agora: python3 medicao/medir.py analisar ' + sessao.name)


def cmd_calibrar(args):
    entrada, saida = nos_mk300()
    di = di_para_reamp(ultimo_di())
    sessao = PASTA / 'sessoes' / (dt.date.today().isoformat() + '-calibracao')
    for vol in (40, 60):
        input(f'Preset {args.slot:03d}: ajuste o Preset Vol para {vol} (sem salvar) e aperte Enter: ')
        reamp_um(di, sessao / f'{args.slot:03d}-vol{vol}.wav', entrada, saida)
    l = {}
    for vol in (40, 60):
        sr, x = ler_wav(sessao / f'{args.slot:03d}-vol{vol}.wav'); checar_volta(x, f'Preset Vol {vol}'); l[vol] = lufs(x, sr)
    passo = (l[60] - l[40]) / 20
    (sessao / 'calibracao.json').write_text(json.dumps({'slot': args.slot, 'lufs': l, 'dB_por_passo': passo}, indent=2))
    print(f'\nVol 40 = {l[40]:.1f} LUFS · Vol 60 = {l[60]:.1f} LUFS → {passo:.3f} dB por passo de Preset Vol')
    print('Volte o Preset Vol ao valor original (ou troque de preset sem salvar).')


def cmd_analisar(args):
    sessoes = sorted(p for p in (PASTA / 'sessoes').glob('*') if p.is_dir() and not p.name.endswith('calibracao'))
    if not sessoes:
        sys.exit('Nenhuma sessão gravada.')
    sessao = PASTA / 'sessoes' / args.sessao if args.sessao else sessoes[-1]
    presets = carregar_presets()
    cal = sorted((PASTA / 'sessoes').glob('*-calibracao/calibracao.json'))
    passo = json.loads(cal[-1].read_text())['dB_por_passo'] if cal else None

    linhas = {}
    for w in sorted(sessao.glob('[0-9][0-9][0-9].wav')):
        s = int(w.stem); p = presets.get(s, {'slot': s, 'nome': '?'})
        sr, x = ler_wav(w)
        t, f = espectro(x, sr)
        linhas[s] = dict(p=p, lufs=lufs(x, sr), pico=20 * np.log10(np.abs(x).max() + 1e-12), tercos=t, faixas=f)
    if not linhas:
        sys.exit(f'Nenhum NNN.wav em {sessao}')

    regua = [linhas[s]['lufs'] for s in (1, 5) if s in linhas]
    alvo = float(np.median(regua)) if regua else float(np.median([v['lufs'] for v in linhas.values()]))
    fam = {}
    for s, v in linhas.items():
        fam.setdefault(familia(v['p']), []).append(s)
    med = {k: {b: float(np.median([linhas[s]['faixas'][b] for s in ss])) for b in FAIXAS} for k, ss in fam.items()}

    out = [f'# Medição dos presets · {sessao.name}', '',
           f'- Régua de volume: mediana dos cleans de fábrica 1 e 5 = **{alvo:.1f} LUFS**. Solos: alvo + 2 dB. Tolerância ±1 LU.',
           f'- Preset Vol: {passo:.3f} dB por passo (calibração).' if passo else '- Preset Vol: sem calibração (rode `calibrar`).',
           '- Faixas em dB relativos à energia total do preset; "Δ família" = diferença para a mediana da família (clean, crunch, drive, solo, violão).',
           '', '## Volume', '',
           '| Slot | Nome | Família | LUFS | Pico | Alvo | Diferença | Preset Vol | Sugestão |',
           '|---|---|---|---|---|---|---|---|---|']
    for s in sorted(linhas):
        v = linhas[s]; p = v['p']; a = alvo + (2 if papel(p) == 'solo' else 0); dif = v['lufs'] - a
        vol = p.get('vol')
        sug = ''
        if s > 8 and abs(dif) > 1:
            if passo and vol is not None:
                novo = vol - dif / passo
                sug = f'Preset Vol {vol} → {round(novo)}' if novo <= 85 else f'Vol passaria de 85 ({round(novo)}): subir AMP Level'
            else:
                sug = f'{"baixar" if dif > 0 else "subir"} {abs(dif):.1f} dB'
        out.append(f'| {s:03d} | {p.get("nome","?")} | {familia(p)} | {v["lufs"]:.1f} | {v["pico"]:.1f} | {a:.1f} | {dif:+.1f} | {vol} | {sug} |')
    out += ['', '## Equilíbrio tonal (Δ família, dB)', '',
            '| Slot | Nome | Família | ' + ' | '.join(FAIXAS) + ' | Atenção |', '|---|---|---|' + '---|' * (len(FAIXAS) + 1)]
    for s in sorted(linhas):
        v = linhas[s]; k = familia(v['p'])
        d = {b: v['faixas'][b] - med[k][b] for b in FAIXAS}
        aten = []
        if d['aspereza'] > 2 or d['fizz'] > 2: aten.append('áspero/estridente')
        if d['caixa'] > 2 or d['lama'] > 2: aten.append('caixa/lama')
        if d['presenca'] < -2 and d['aspereza'] < -2: aten.append('abafado')
        out.append(f'| {s:03d} | {v["p"].get("nome","?")} | {k} | ' + ' | '.join(f'{d[b]:+.1f}' for b in FAIXAS) + f' | {", ".join(aten)} |')
    out += ['', '## Espectro absoluto por faixa (dB da energia total)', '',
            '| Slot | ' + ' | '.join(FAIXAS) + ' |', '|---|' + '---|' * len(FAIXAS)]
    for s in sorted(linhas):
        out.append(f'| {s:03d} | ' + ' | '.join(f'{linhas[s]["faixas"][b]:.1f}' for b in FAIXAS) + ' |')
    (sessao / 'relatorio.md').write_text('\n'.join(out) + '\n', encoding='utf-8')
    (sessao / 'medidas.json').write_text(json.dumps(
        {str(s): {'lufs': v['lufs'], 'pico': v['pico'], 'faixas': v['faixas'],
                  'tercos': {str(k): x for k, x in v['tercos'].items()}} for s, v in linhas.items()}, indent=1))
    print(f'Relatório: {(sessao / "relatorio.md").relative_to(RAIZ)}')


def cmd_teste(args):
    # 1 kHz seno de amplitude 0,1 nos dois canais: soma dos quadrados médios = 0,01 → −20 dB; −0,691 + ~0,69 (shelf em 1k) ≈ −20,0 LUFS
    t = np.arange(10 * SR) / SR
    s = 0.1 * np.sin(2 * np.pi * 1000 * t)
    x = np.stack([s, s], axis=1)
    l = lufs(x, SR)
    print(f'seno 1 kHz, −20 dBFS, estéreo: {l:.2f} LUFS (esperado ≈ −20,0)')
    assert abs(l - (-20.0)) < 0.25, l
    x2 = x * 10 ** (-6 / 20)
    print(f'mesmo sinal −6 dB: {lufs(x2, SR):.2f} LUFS (esperado {l - 6:.2f})')
    assert abs(lufs(x2, SR) - (l - 6)) < 0.05
    sil = np.zeros((5 * SR, 2)); x3 = np.concatenate([sil, x, sil])
    print(f'com 10 s de silêncio em volta: {lufs(x3, SR):.2f} LUFS (o gate ignora o silêncio)')
    assert abs(lufs(x3, SR) - l) < 0.2
    print('ok')


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    sub.add_parser('gravar-di')
    r = sub.add_parser('reamp'); r.add_argument('--slots', default='1-41'); r.add_argument('--di'); r.add_argument('--sessao')
    r.add_argument('--refazer', action='store_true')
    c = sub.add_parser('calibrar'); c.add_argument('--slot', type=int, default=13)
    n = sub.add_parser('conferir-nivel'); n.add_argument('--clean', type=int, default=9); n.add_argument('--pesado', type=int, default=15)
    sub.add_parser('nivel-entrada')
    a = sub.add_parser('analisar'); a.add_argument('sessao', nargs='?')
    sub.add_parser('teste')
    args = ap.parse_args()
    {'gravar-di': cmd_gravar_di, 'reamp': cmd_reamp, 'calibrar': cmd_calibrar,
     'analisar': cmd_analisar, 'teste': cmd_teste, 'conferir-nivel': cmd_conferir_nivel, 'nivel-entrada': cmd_nivel_entrada}[args.cmd](args)


if __name__ == '__main__':
    main()
