<!-- gerado pelo app MK-300: não edite aqui, edite no app (ou em presets/presets.json) -->
# Banco 11 · Músicas 3 (041–044)

> Gerado a partir de `presets/presets.json` e validado contra a base V076 (doc 18). Valores são **ponto de partida**: ajuste ao ouvido, no volume real.
> Parâmetro que não aparece = **deixe no padrão** do modelo. Tail é global (Glob → TAIL).

## 041 · FIEL VIDA (A · LED vermelho)

Heavy de igreja: power chords pesados e definidos, médio-grave cheio e agudo contido (feito a partir da análise do áudio do vídeo). O CtrlA vira o modo solo.

**Música:** Fiel Toda Vida, Rose Nascimento · guitarra no estilo dos covers ao vivo (referência: vídeo "Jó", Alef Sousa)

**Afinação:** ❓ Hipótese da análise: as notas graves mais tocadas são D#/Eb e a afinação está ~11 cents abaixo do A=440. Se a música estiver em Eb standard (meio tom abaixo), afine a guitarra meio tom abaixo para tocar as mesmas formas do vídeo

**Preset Vol** 25 · **Pan** C · **BPM** 72

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off | `E Boost` | Gain 40 · Bass 40 · Mid 65 · Treble 45 · Level 65 |
| 3 | GATE | **ON** | `AI Gate` | Gate 55 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `22TS-9` | Gain 0 · Level 85 · Bass 40 · Middle 55 · Treble 40 · Reso 0 · Pres 40 · Bright 60 |
| 5 | AMP | **ON** | `16MES_RED` | Gain 50 · Level 55 · Bass 50 · Middle 60 · Treble 40 · Reso 25 · Pres 30 · Bright 30 |
| 6 | CAB | **ON** | `24Chug_L` | Level 80 · Low Cut 75 Hz · High Cut 6.0K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz 0.0 dB · 200Hz 0.0 dB · 400Hz +1.0 dB · 800Hz +1.0 dB · 1.6kHz -1.0 dB · 3.2kHz -3.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Plate` | Decay 30 · Mix 8 |
| 10 | DLY | off | `Duck Stereo` | Time 1/4 · Fb 25 · Mix 18 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = FX + DLY liga/desliga (modo solo: E Boost de médio + delay) · CtrlB = DLY liga/desliga

**Por que assim**
- Análise do áudio do vídeo (mono, 188 s): a energia se concentra em 250–500 Hz (+2 a +5 dB acima de 1 kHz) e o agudo cai a partir de 1,6 kHz (−3 dB em 1,6k, −7 em 2,5k, −9 em 5k). É um heavy escuro e encorpado. A versão 1 fazia o contrário (cortava 400 Hz e reforçava 1,6k e 3,2k) e soou estridente.
- Rectifier com Treble 40 e Pres/Bright 30, caixa 'Chug' (1960A + Recto com microfone de fita M160, que é macio) e High Cut 6.0K: peso sem agudo áspero.
- A definição dos power chords vem do TS-9 de Gain 0 na frente (aperta o grave) e do gate 55 (as paradas ficam secas), não do agudo.
- Modo solo (CtrlA): o E Boost (médio) entra antes do amp e liga o delay Duck. Mais ganho e mais médio, então o solo fica pesado e aparece sem virar massa.
- A mix do vídeo tem baixo e bateria juntos: os números são uma tendência, não a guitarra isolada. Ajuste de ouvido tocando junto.

| Se… | Faça |
|---|---|
| Ainda estridente | High Cut 5.5K ou EQ 3.2kHz −5 |
| Embolando nos power chords | Reso 15 ou CAB Low Cut 90 (não corte o 400 Hz) |
| Falta peso | KNOB1 (AMP Gain) 60 ou Bass 55 |
| Pouca definição no ataque | Gate 60 e palhetada mais forte; se precisar, EQ 1.6kHz 0 |
| Solo some | FX Level 75 ou FX Mid 75 |
| Solo saturado demais | FX Gain 25 |

**Fontes:** [Vídeo de referência: "Jó - Rose Nascimento (Cover)", Alef Sousa](https://www.youtube.com/watch?v=ax7Mtadt5Zk) · [Análise espectral do áudio do vídeo (11/12/2026, feita pelo Claude com yt-dlp + numpy)](https://www.youtube.com/watch?v=ax7Mtadt5Zk) · [Fiel Toda Vida (Ao Vivo), Rose Nascimento: Amazon Music](https://music.amazon.com/tracks/B073QSLVMG)

## 042 · CV SOLO (B · LED vermelho)

Solo de "Coração Valente": cantado, encorpado e sem agudo ardido. Escolhido por você às cegas, entre quatro versões.

**Referência:** Coração Valente, solo (cover Paulo Vitor)

**Preset Vol** 26 · **Pan** C · **BPM** 70

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 25 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `2TS8` | Gain 15 · Level 90 · Bass 35 · Middle 65 · Treble 50 · Reso 0 · Pres 50 · Bright 100 |
| 5 | AMP | **ON** | `88BOG_SOLO` | Gain 70 · Level 50 · Bass 50 · Middle 62 · Treble 55 · Reso 0 · Pres 50 · Bright 85 |
| 6 | CAB | **ON** | `5BOG_57` | Level 80 · Low Cut 100 Hz · High Cut 5.5K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz 0.0 dB · 200Hz +6.0 dB · 400Hz +4.0 dB · 800Hz +2.0 dB · 1.6kHz +2.0 dB · 3.2kHz -6.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Hall` | Decay 45 · Mix 15 |
| 10 | DLY | **ON** | `Analog Stereo` | Time 1/4 · Fb 28 · Mix 20 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = DS liga/desliga · CtrlB = DLY liga/desliga

**Por que assim**
- Bogner Shiva lead com TS8 (Gain 15, médio 65): foi o amp que você achou mais parecido com a música.
- Na primeira versão faltava corpo e sobrava agudo. O High Cut 5.5K na caixa e o EQ (200 Hz +6, 3.2 kHz −6) corrigiram isso.
- Venceu os 5 duelos de 13/12/2026 sem você ver os nomes, inclusive contra versões com ainda menos agudo.
- Preset Vol 26: estimado para soar no volume do 040 AD SOLO. Confira de ouvido.

| Se… | Faça |
|---|---|
| Ainda ardido no seu fone | AMP Treble 55 → 45 |
| Fino | EQ 100Hz +2 |
| Solo some na banda | Preset Vol 31 ou EQ 800Hz +4 |
| Muito ambiente | KNOB2 (REV Mix) 10 e KNOB3 (DLY Mix) 12 |

