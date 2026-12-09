<!-- gerado pelo app MK-300: não edite aqui, edite no app (ou em presets/presets.json) -->
# Banco 8 · Músicas 2 (029–032)

> Gerado a partir de `presets/presets.json` e validado contra a base V076 (doc 18). Valores são **ponto de partida**: ajuste ao ouvido, no volume real.
> Parâmetro que não aparece = **deixe no padrão** do modelo. Tail é global (Glob → TAIL).

## 029 · DEBIL RIFF (A · LED vermelho)

Riff inicial de Débil Metal: DS-1 empurrando JCM900, médio alto. Versão revisada do antigo 105 (menos rasgado).

**Música:** Débil Metal, Mamonas Assassinas (1995) · riff inicial

**Preset Vol** 20 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 38 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `3DS1` | Gain 14 · Level 90 · Bass 45 · Middle 55 · Treble 50 · Reso 0 · Pres 50 · Bright 60 |
| 5 | AMP | **ON** | `4J900_HV` | Gain 50 · Level 55 · Bass 50 · Middle 65 · Treble 55 · Reso 20 · Pres 45 · Bright 60 |
| 6 | CAB | **ON** | `2JVM_1960_57` | Level 80 · Low Cut 100 Hz · High Cut 6.5K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz 0.0 dB · 200Hz -1.0 dB · 400Hz 0.0 dB · 800Hz +3.0 dB · 1.6kHz +2.0 dB · 3.2kHz -2.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 25 · Mix 10 |
| 10 | DLY | **ON** | `Analog Stereo` | Time 1/8 · Fb 15 · Mix 10 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = DS liga/desliga · CtrlB = DLY liga/desliga

**Por que assim**
- Fontes de fãs citam Marshall JCM900 e Boss DS-1 (às vezes TS808 e wah Vox) com o Bento Hinoto. Não é confirmado oficialmente.
- Aplicada a revisão que você pediu depois do primeiro teste: DS Bright 60, AMP Gain 50, Pres 45, High Cut 6.5K, EQ 3,2 kHz −2.
- Revisão de 08/12 (gostou, mas "um pouquinho chiado"): Gate 38 e DS Gain 14.
- Delay curtíssimo e baixo: só dá corpo, não se ouve como eco. Desligue com o CtrlB se quiser seco.

| Se… | Faça |
|---|---|
| Ainda chia | GATE Gate 45 |
| Quer mais pesado | DS Gain +6 primeiro; AMP no máximo 60 |
| DS-1 com botão Tone | Troque por MW-DS1 · Gain 40 · Tone 45 · Level 70 e compare |

**Fontes:** [Equipboard: Bento Hinoto (lista da comunidade)](https://equipboard.com/pros/bento-hinoto)

## 030 · SNUFF (B · LED verde)

Base pesada de Snuff: Rectifier apertado por um TS, afinação C# standard pelo Pitch shifter.

**Música:** Snuff, Slipknot (2008) · base pesada no estilo do Mick Thomson ao vivo

**Afinação:** Guitarra em E standard + Pitch shifter −3 = C# standard (a afinação da maioria das tabs). Se afinar a guitarra em C#, desligue o FX no CtrlA

**Preset Vol** 25 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | **ON** | `Pitch shifter` | Semi -3 |
| 3 | GATE | **ON** | `AI Gate` | Gate 40 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `2TS8` | Gain 0 · Level 100 · Bass 40 · Middle 60 · Treble 50 · Reso 0 · Pres 50 · Bright 70 |
| 5 | AMP | **ON** | `36HIGIAN_RED` | Gain 55 · Level 55 · Bass 55 · Middle 45 · Treble 55 · Reso 25 · Pres 45 · Bright 50 |
| 6 | CAB | **ON** | `12MESA_412_EC` | Level 80 · Low Cut 90 Hz · High Cut 6.5K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz +1.0 dB · 200Hz 0.0 dB · 400Hz -2.0 dB · 800Hz +1.0 dB · 1.6kHz +1.0 dB · 3.2kHz -2.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 20 · Mix 8 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = FX (Pitch shifter) liga/desliga · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- Mick Thomson toca a base com muito ganho e graves firmes. Nas fontes antigas ele usa Rivera (KR-7/Knucklehead); fontes recentes citam Mesa JP-2C, sem confirmação. A MK-300 não tem Rivera: o Rectifier (36HIGIAN_RED) com um TS na frente dá o mesmo "soco" apertado.
- TS com Gain 0 e Level 100 é o truque do metal: não distorce, só corta o grave embolado antes do amp. Fica mais definido em C#.
- Os versos de Snuff são limpos/dedilhados: para eles use o 12 CL AMBIENT (ou o 21 IG CLEAN). Este preset é para o refrão e as partes pesadas.
- High Cut 6.5K e 3,2 kHz −2 seguram o chiado do Rectifier (você não gosta de agudo estridente).
- As tabs não concordam sobre a afinação (C# standard é a mais comum; algumas usam Drop D ou um tom abaixo). Confira de ouvido com a gravação ao vivo.

| Se… | Faça |
|---|---|
| Embolado no grave | AMP Bass 45 ou CAB Low Cut 110 |
| Quer o JP-2C (fontes recentes) | Troque o AMP por 35HIGIAN com os mesmos valores e compare |
| Pitch "estranho" nos acordes | Normal no pitch digital: afine a guitarra em C# e desligue o FX (CtrlA) |

**Fontes:** [Tabs do Snuff (Ultimate Guitar): a maioria em C# standard](https://tabs.ultimate-guitar.com/tab/slipknot/snuff-tabs-725288) · [Mick Thomson: rig tour (MusicRadar)](https://musicradar.com/news/in-depth-mick-thomson-slipknot-rig-tour) · [Rig Rundown Slipknot (Premier Guitar)](https://www.premierguitar.com/videos/rig-rundown/slipknot?rebelltitem=7)

## 031 · SIMPLE MAN (C · LED verde)

Arpejos com crunch de Marshall (cada corda soando) e um TS no CtrlA para o refrão e o solo.

**Música:** Simple Man, Lynyrd Skynyrd (1973)

**Afinação:** E standard (normal), sem Pitch shifter

**Preset Vol** 40 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | off |  |  |
| 4 | DS | off | `2TS8` | Gain 15 · Level 80 · Bass 45 · Middle 60 · Treble 50 · Reso 0 · Pres 50 · Bright 70 |
| 5 | AMP | **ON** | `23J800_OD` | Gain 40 · Level 60 · Bass 50 · Middle 60 · Treble 55 · Reso 10 · Pres 45 · Bright 55 |
| 6 | CAB | **ON** | `10MAR1960_412` | Level 80 · Low Cut 80 Hz · High Cut 7.0K |
| 7 | EQ | off |  |  |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 30 · Mix 15 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = DS liga/desliga · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- O som é Gibson + Marshall dos anos 70: crunch leve, que limpa quando você toca de leve e rosna quando ataca. O JCM800 (23J800_OD) com Gain 40 faz isso.
- Os arpejos do verso precisam de cada corda separada: por isso o ganho é baixo e o Room é curto.
- No refrão e no solo, ligue o TS no CtrlA (o DS já vem configurado): mais sustain e médio, sem trocar de preset. O CtrlB (Preset Vol+5) sobe o volume para o solo.
- Use o captador da ponte para o rock e o do braço para um verso mais doce.

| Se… | Faça |
|---|---|
| Arpejo embolado | AMP Gain 30 e toque mais leve |
| Solo sem força | DS Gain 30 e o CtrlB (Vol+5) junto |

**Fontes:** [Simple Man (Wikipedia)](https://en.wikipedia.org/wiki/Simple_Man_(Lynyrd_Skynyrd_song))

## 032 · ONE STEP (D · LED verde)

One Step Closer: Mesa Dual Rectifier em Drop C#, médio cavado e palm mute apertado.

**Música:** One Step Closer, Linkin Park (2000) · guitarra do Brad Delson

**Afinação:** Guitarra em Drop D + Pitch shifter −1 = Drop C# (C# G# C# F# A# D#). Se afinar a guitarra em Drop C#, desligue o FX no CtrlA

**Preset Vol** 25 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | **ON** | `Pitch shifter` | Semi -1 |
| 3 | GATE | **ON** | `AI Gate` | Gate 45 · Bias 0 · Detect Input |
| 4 | DS | off |  |  |
| 5 | AMP | **ON** | `16MES_RED` | Gain 60 · Level 55 · Bass 55 · Middle 40 · Treble 60 · Reso 30 · Pres 50 · Bright 50 |
| 6 | CAB | **ON** | `11MESA_412_57` | Level 80 · Low Cut 100 Hz · High Cut 6.5K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz +1.0 dB · 200Hz 0.0 dB · 400Hz -2.0 dB · 800Hz 0.0 dB · 1.6kHz +1.0 dB · 3.2kHz -2.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 15 · Mix 6 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = FX (Pitch shifter) liga/desliga · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- Brad Delson gravou o Hybrid Theory com Mesa Dual Rectifier e PRS. As fontes concordam no amp. O 16MES_RED é a captura do Rectifier.
- A maioria das fontes diz Drop C# (meio tom abaixo do Drop D). Com a guitarra em Drop D, o Pitch shifter −1 chega lá.
- Médio um pouco cavado (Middle 40, EQ 400 Hz −2) é o som do nu metal de 2000, mas sem exagero, para não sumir na banda.
- AI Gate 45 deixa os cortes do riff secos, como na gravação.

| Se… | Faça |
|---|---|
| Some na banda | AMP Middle 50 e EQ 400 Hz 0 |
| Chiado entre os riffs | GATE Gate 55 |

**Fontes:** [Patch Work: One Step Closer (BOSS)](https://articles.boss.info/patch-work-one-step-closer-by-linkin-park/) · [O som da guitarra do Linkin Park (Gearnews)](https://www.gearnews.com/the-sound-of-linkin-park-guitar/)

