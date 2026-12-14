<!-- gerado pelo app MK-300: não edite aqui, edite no app (ou em presets/presets.json) -->
# Banco 5 · Solo, lead e riffs (017–020)

> Gerado a partir de `presets/presets.json` e validado contra a base V076 (doc 18). Valores são **ponto de partida**: ajuste ao ouvido, no volume real.
> Parâmetro que não aparece = **deixe no padrão** do modelo. Tail é global (Glob → TAIL).

## 017 · LD MELODIC (A · LED vermelho)

Lead melódico e "cantado", com sustain longo, delay e hall. Inspirado no solo harmônico de Rebirth (Angra).

**Referência:** Angra, "Rebirth": o solo mais melódico, de 4:18 a 4:48 do vídeo indicado pelo usuário.

**Preset Vol** 40 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 25 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `2TS8` | Gain 10 · Level 90 · Bass 40 · Middle 60 · Treble 45 · Reso 0 · Pres 50 · Bright 90 |
| 5 | AMP | **ON** | `39JV410_BOOST` | Gain 55 · Level 55 · Bass 45 · Middle 62 · Treble 50 · Reso 10 · Pres 45 · Bright 60 |
| 6 | CAB | **ON** | `2JVM_1960_57` | Level 80 · Low Cut 100 Hz · High Cut 7.0K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz +2.0 dB · 200Hz +6.0 dB · 400Hz +4.0 dB · 800Hz +2.0 dB · 1.6kHz +1.0 dB · 3.2kHz -1.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Hall` | Decay 55 · Mix 20 |
| 10 | DLY | **ON** | `Analog Stereo` | Time 1/4 · Fb 30 · Mix 22 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = DS liga/desliga · CtrlB = DLY liga/desliga

**Por que assim**
- Solos melódicos de metal melódico pedem sustain e médio na frente, não excesso de ganho.
- Marshall JVM com Tube Screamer: as notas longas "florescem" e a palhetada continua clara nas partes rápidas.
- Delay em 1/4 com Fb 30 dá a cauda das notas longas; o Hall coloca o solo "no palco".
- Sobre o equipamento: a pesquisa não achou fonte confiável do amp usado nesse show. O timbre é inspirado no som, não uma cópia.
- Em 13/12/2026 o EQ ganhou corpo (100Hz +2, 200Hz +6, 400Hz +4): não perdeu nenhum duelo e, na guitarra do usuário, soou melhor. Ele considera satisfatório, ainda não 100%.

| Se… | Faça |
|---|---|
| Notas rápidas embolando no delay | DLY Mix 15 ou Fb 20 |
| Mais "violino" | Use o captador do braço e AMP Treble 45 |
| Quer mais ganho para a fritação | DS Gain 25 (não suba o AMP) |
| Grave sobrando ou embolado | EQ 200Hz +3 e 400Hz +2 |

**Fontes:** [Vídeo de referência (solo em 4:18–4:48)](https://www.youtube.com/watch?v=yMvuk1NFnnw) · [Kiko Loureiro: equipamento citado pela comunidade (não específico de Rebirth)](https://equipboard.com/kiko-loureiro)

## 018 · LD SHRED (B · LED vermelho)

Lead high gain, liso e encorpado, para fritação e legato. Herdeiro do LD CHERRY (107), sem agudo áspero.

**Preset Vol** 40 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | **ON** | `Compress` | Sustain 30 · Attack 60 · Level 50 · Blend 40 |
| 3 | GATE | **ON** | `AI Gate` | Gate 20 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `2TS8` | Gain 10 · Level 90 · Bass 40 · Middle 60 · Treble 45 · Reso 0 · Pres 50 · Bright 100 |
| 5 | AMP | **ON** | `88BOG_SOLO` | Gain 50 · Level 55 · Bass 50 · Middle 62 · Treble 50 · Reso 10 · Pres 45 · Bright 70 |
| 6 | CAB | **ON** | `32BGN412V30` | Level 80 · Low Cut 100 Hz · High Cut 6.5K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz -1.0 dB · 200Hz 0.0 dB · 400Hz 0.0 dB · 800Hz +2.0 dB · 1.6kHz +1.0 dB · 3.2kHz -2.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Hall` | Decay 50 · Mix 18 |
| 10 | DLY | **ON** | `Duck Stereo` | Time 1/4 · Fb 30 · Mix 25 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = DS liga/desliga · CtrlB = DLY liga/desliga

**Por que assim**
- O Bogner Shiva em modo solo é liso por natureza; o High Cut 6.5K e o EQ 3,2 kHz −2 tiram o "chiado de abelha".
- O compressor leve (Blend 40) iguala o legato sem achatar a palhetada.
- Duck delay: as repetições abaixam enquanto você toca e sobem nas pausas. Fritação sem embolar.

| Se… | Faça |
|---|---|
| Faltando agressividade | AMP Pres 55 e CAB High Cut 7.5K |
| Sustain demais ou chiado | Desligue o FX (Compress) ou suba o GATE para Gate 30 |

## 019 · RF THRASH (C · LED vermelho)

Riff de thrash "à moda antiga": JCM800 empurrado por Tube Screamer, médio alto, palhetada abafada seca.

**Preset Vol** 40 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 35 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `22TS-9` | Gain 0 · Level 100 · Bass 40 · Middle 60 · Treble 50 · Reso 0 · Pres 50 · Bright 90 |
| 5 | AMP | **ON** | `24J800_DS` | Gain 55 · Level 55 · Bass 50 · Middle 60 · Treble 58 · Reso 10 · Pres 50 · Bright 55 |
| 6 | CAB | **ON** | `10MAR1960_412` | Level 80 · Low Cut 100 Hz · High Cut 7.0K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz 0.0 dB · 200Hz -1.0 dB · 400Hz -1.0 dB · 800Hz +2.0 dB · 1.6kHz +1.0 dB · 3.2kHz -1.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 20 · Mix 6 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = DS liga/desliga · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- O thrash dos anos 80/90 é Marshall com boost: médio alto (800 Hz), grave apertado e ganho menor do que parece.
- Palhetada abafada (palm mute) precisa de ataque rápido: por isso o TS na frente e o gate moderado.

| Se… | Faça |
|---|---|
| Mais moderno | AMP 67EHV5150_DS e CAB 27G12-EVH |
| Riff "magro" | AMP Bass 55 e Reso 20 |

## 020 · RF ROCK90 (D · LED vermelho)

Riff de rock anos 90 em andamento médio (power chords e riffs cadenciados): JCM900 com TS-9 de boost. Para riff rápido com palm mute, use o 019 RF THRASH.

**Preset Vol** 30 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 30 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `22TS-9` | Gain 0 · Level 90 · Bass 40 · Middle 55 · Treble 50 · Reso 0 · Pres 50 · Bright 80 |
| 5 | AMP | **ON** | `4J900_HV` | Gain 45 · Level 55 · Bass 50 · Middle 60 · Treble 55 · Reso 10 · Pres 45 · Bright 60 |
| 6 | CAB | **ON** | `2JVM_1960_57` | Level 80 · Low Cut 120 Hz · High Cut 6.5K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz 0.0 dB · 200Hz -2.0 dB · 400Hz 0.0 dB · 800Hz +2.0 dB · 1.6kHz +1.0 dB · 3.2kHz -2.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 25 · Mix 8 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = DS liga/desliga · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- Nasceu da receita do Débil Metal (DS-1 + JCM900), mas na revisão de 08/12 você achou que ele "embola tudo" em riff rápido: o DS-1 é uma distorção empilhada em cima de um amp já saturado, e as notas viram massa.
- Agora o drive é só o amp (Gain 45) e o TS-9 com Gain 0 entra como boost: aperta o grave e deixa cada palhetada separada.
- Low Cut 120 e EQ 200 Hz −2 tiram a lama; High Cut 6.5K e EQ 3,2 kHz −2 continuam segurando o agudo.
- Papel no banco 5: o 019 é o riff rápido/thrash; o 020 é o riff de rock mais aberto e cadenciado.

| Se… | Faça |
|---|---|
| Ficou limpo demais | AMP Gain 50 |
| Ainda embola | AMP Gain 40 e GATE Gate 35 |
| Quer o DS-1 de volta | DS 3DS1 · Gain 12 · Level 90 (menos gain que antes) |

