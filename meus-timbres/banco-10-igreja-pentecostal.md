<!-- gerado pelo app MK-300: não edite aqui, edite no app (ou em presets/presets.json) -->
# Banco 10 · Igreja pentecostal (037–040)

> Gerado a partir de `presets/presets.json` e validado contra a base V076 (doc 18). Valores são **ponto de partida**: ajuste ao ouvido, no volume real.
> Parâmetro que não aparece = **deixe no padrão** do modelo. Tail é global (Glob → TAIL).

## 037 · AD CLEAN (A · LED azul)

Clean encorpado com um fio de drive, para acordes e dedilhado no louvor pentecostal.

**Preset Vol** 70 · **Pan** C · **BPM** 72

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | **ON** | `Compress` | Sustain 40 · Attack 60 · Level 50 · Blend 50 |
| 3 | GATE | off |  |  |
| 4 | DS | **ON** | `22TS-9` | Gain 0 · Level 80 · Bass 45 · Middle 60 · Treble 50 · Reso 0 · Pres 50 · Bright 90 |
| 5 | AMP | **ON** | `18FD_CH1_HOT` | Gain 35 · Level 60 · Bass 50 · Middle 60 · Treble 55 · Reso 10 · Pres 50 · Bright 50 |
| 6 | CAB | **ON** | `18FD_TW1971` | Level 75 · Low Cut 90 Hz · High Cut 9.0K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz 0.0 dB · 200Hz 0.0 dB · 400Hz -2.0 dB · 800Hz +1.0 dB · 1.6kHz 0.0 dB · 3.2kHz +1.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Plate` | Decay 40 · Mix 16 |
| 10 | DLY | **ON** | `Analog Stereo` | Time 1/4 · Fb 18 · Mix 12 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = DS liga/desliga (desligado = clean puro) · CtrlB = DLY liga/desliga

**Por que assim**
- Twin "hot" com um TS-9 sempre ligado de Gain 0: o clean ganha médio e um pouquinho de pelo, sem virar crunch.
- Sem chorus: o clean pentecostal é mais direto e presente que o de worship.
- Delay de 1/4 baixinho e Plate curto: ambiência sem tirar a guitarra da frente.
- CAB com High Cut mais aberto (8–9K) e microfone MD421/U87 em vez do SM57: menos som abafado e anasalado.

| Se… | Faça |
|---|---|
| Quer o clean puro | CtrlA desliga o TS-9 |
| Quer mais drive | KNOB1 (AMP Gain) para 45 |
| Embolou no grave | AMP Reso 0 ou CAB Low Cut 110 |

## 038 · AD BASE (B · LED verde)

Base forte de louvor pentecostal: Marshall com médio na frente e TS de boost. Aparece na banda sem embolar.

**Preset Vol** 40 · **Pan** C · **BPM** 72

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 40 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `2TS8` | Gain 0 · Level 85 · Bass 40 · Middle 60 · Treble 50 · Reso 0 · Pres 45 · Bright 80 |
| 5 | AMP | **ON** | `38JVMcrunch` | Gain 55 · Level 55 · Bass 55 · Middle 62 · Treble 55 · Reso 20 · Pres 45 · Bright 45 |
| 6 | CAB | **ON** | `3JVM_G12_ECM` | Level 80 · Low Cut 85 Hz · High Cut 8.5K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz 0.0 dB · 200Hz 0.0 dB · 400Hz -2.0 dB · 800Hz +1.0 dB · 1.6kHz +1.0 dB · 3.2kHz +1.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Plate` | Decay 35 · Mix 12 |
| 10 | DLY | **ON** | `Duck Stereo` | Time 1/8D · Fb 18 · Mix 12 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = DS liga/desliga · CtrlB = DLY liga/desliga

**Por que assim**
- JVM crunch empurrado por um TS8 de Gain 0: o som de "Marshall de igreja", com médio que corta no PA.
- O drive vem do amp; o TS na frente entra com Gain baixo, só como boost (lição do 020: distorção empilhada embola).
- Médio é o que faz a guitarra aparecer no meio da banda; o corte em 400 Hz no EQ tira o som de "caixa" sem perder corpo.
- Duck Stereo: as repetições baixam enquanto você toca e aparecem nas pausas, então a base não embola.

| Se… | Faça |
|---|---|
| Embolou | KNOB1 (Gain) −10 ou AMP Reso 10 |
| Falta presença | EQ 3.2kHz +2 |
| Chiando parado | Gate 45–50 ou High Cut 8.0K |

## 039 · AD PESADO (C · LED laranja)

Base pesada de refrão e congresso: parede de guitarra com grave encorpado e médio presente, sem embolar.

**Preset Vol** 25 · **Pan** C · **BPM** 72

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 50 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `22TS-9` | Gain 0 · Level 85 · Bass 40 · Middle 55 · Treble 50 · Reso 0 · Pres 45 · Bright 80 |
| 5 | AMP | **ON** | `70XC_OD` | Gain 50 · Level 55 · Bass 55 · Middle 60 · Treble 55 · Reso 30 · Pres 45 · Bright 40 |
| 6 | CAB | **ON** | `12MESA_412_EC` | Level 80 · Low Cut 90 Hz · High Cut 8.0K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz +1.0 dB · 200Hz 0.0 dB · 400Hz -3.0 dB · 800Hz +1.0 dB · 1.6kHz +2.0 dB · 3.2kHz 0.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Plate` | Decay 30 · Mix 10 |
| 10 | DLY | off | `Analog Stereo` | Time 1/8D · Fb 18 · Mix 12 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = DS liga/desliga · CtrlB = DLY liga/desliga

**Por que assim**
- Bogner Ecstasy no canal de drive: parede de som com médio (não é "escavado" como um Rectifier).
- TS-9 de Gain 0 na frente aperta o grave: os acordes pesados ficam firmes em vez de "embolados".
- Reso 30 e caixa Mesa 4x12 com MD421 dão o grave encorpado; o corte de 400 Hz evita a lama.
- Delay desligado (CtrlB liga): base pesada fica mais clara seca.

| Se… | Faça |
|---|---|
| Embolou nos acordes rápidos | Gain 40 ou Reso 15 |
| Pesado demais para a música | Use o 038 AD BASE |
| Chiando parado | Gate 55 e abafe as cordas nas pausas |

## 040 · AD SOLO (D · LED vermelho)

Solo pesado e cantado de louvor pentecostal: médio na frente, sustain, delay audível. Fica uns 2–3 dB acima da base.

**Preset Vol** 35 · **Pan** C · **BPM** 72

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 45 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `2TS8` | Gain 10 · Level 85 · Bass 40 · Middle 65 · Treble 50 · Reso 0 · Pres 45 · Bright 80 |
| 5 | AMP | **ON** | `85BOG_LEAD` | Gain 50 · Level 55 · Bass 50 · Middle 65 · Treble 55 · Reso 15 · Pres 45 · Bright 45 |
| 6 | CAB | **ON** | `3JVM_G12_ECM` | Level 80 · Low Cut 100 Hz · High Cut 8.5K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz 0.0 dB · 200Hz 0.0 dB · 400Hz -2.0 dB · 800Hz +2.0 dB · 1.6kHz +1.0 dB · 3.2kHz 0.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Hall` | Decay 45 · Mix 18 |
| 10 | DLY | **ON** | `Analog Stereo` | Time 1/4 · Fb 30 · Mix 20 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = DS liga/desliga · CtrlB = DLY liga/desliga

**Por que assim**
- Bogner Shiva lead com TS8 (Gain 10, médio 65): o solo canta e sustenta sem precisar de ganho exagerado.
- Pesado como a base, mas com menos grave (Low Cut 100) e mais 800 Hz: cada nota aparece, sem embolar.
- Delay de 1/4 audível e Hall médio: o solo pentecostal clássico, que "enche" o templo.
- Preset Vol 35 contra 40 da base, mas com mais médio: soa uns 2–3 dB acima. Ajuste de ouvido.

| Se… | Faça |
|---|---|
| Solo some na banda | Preset Vol 40 ou EQ 800Hz +3 |
| Saturado demais | KNOB1 (Gain) 40 ou DS Gain 0 |
| Muito ambiente | KNOB2 (REV Mix) 12 e KNOB3 (DLY Mix) 15 |

