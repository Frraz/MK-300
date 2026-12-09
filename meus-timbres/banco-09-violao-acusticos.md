<!-- gerado pelo app MK-300: não edite aqui, edite no app (ou em presets/presets.json) -->
# Banco 9 · Violão (acústicos) (033–036)

> Gerado a partir de `presets/presets.json` e validado contra a base V076 (doc 18). Valores são **ponto de partida**: ajuste ao ouvido, no volume real.
> Parâmetro que não aparece = **deixe no padrão** do modelo. Tail é global (Glob → TAIL).

## 033 · VL JUMBO (A · LED azul)

Violão de aço jumbo, encorpado e com brilho contido: o som do Corey Taylor acústico (Live in London).

**Referência:** Violão de aço jumbo, pesadão (Corey Taylor acústico, Gibson SJ-200)

**Preset Vol** 30 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | **ON** | `Compress` | Sustain 55 · Attack 50 · Level 50 · Blend 70 |
| 3 | GATE | **ON** | `AI Gate` | Gate 20 · Bias 0 · Detect Input |
| 4 | DS | off |  |  |
| 5 | AMP | **ON** | `22J800_CL_AMP` | Gain 70 · Level 75 · Bass 10 · Middle 35 · Treble 48 · Reso 10 · Pres 55 · Bright 50 |
| 6 | CAB | off |  |  |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz +2.0 dB · 200Hz +2.0 dB · 400Hz -3.0 dB · 800Hz -2.0 dB · 1.6kHz -1.0 dB · 3.2kHz 0.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 25 · Mix 12 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = Preset Vol-5 (segurar: Pedal 1 A/B) (padrão da pedaleira: este preset não tem DS) · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- A própria M-VAVE monta violão assim nos presets de fábrica 61–64: compressor, AMP clean "direto" com pouco grave e muito brilho, e o CAB DESLIGADO (o gabinete deixaria com cara de guitarra).
- Base: o Acoustic Guitar4 da fábrica (22J800_CL_AMP), captura da saída direta do JCM800.
- O EQ faz o "jumbo": 100–200 Hz +2 dá o corpo da caixa grande do SJ-200; 400–800 Hz −3/−2 tira o "fanhoso" de guitarra.
- Corey Taylor tocou Snuff acústico no Live in London (KOKO, 2016) e usa um Gibson SJ-200 jumbo. Por isso o som pesadão.
- Use o captador do braço (ou meio + braço), tone aberto e palheta. Captador magnético nunca vira violão 100%, mas chega perto.
- Revisão de 08/12 (você achou "muito estridente, muito estalado"): Gain 70, Treble 48, Pres 55, Bright 50, EQ 1,6 kHz −1 e 3,2 kHz 0. Seu ouvido pede o agudo bem mais contido que a receita da fábrica.

| Se… | Faça |
|---|---|
| Ainda estridente | AMP Bright 40 e EQ 3,2 kHz −2 |
| Ficou abafado | AMP Treble 55 |
| Muito "guitarra" | EQ 800 Hz −4 e AMP Middle 25 |
| Embolado com a banda | EQ 100 Hz 0 |

**Fontes:** [Corey Taylor: Live in London (Blabbermouth)](https://blabbermouth.net/news/corey-taylor-full-live-in-london-performance-now-available-on-youtube) · [Corey Taylor com o SJ-200 (Guitar World)](https://guitarworld.com/news/corey-taylor-silverfish-unplugged-guitar-world-sessions)

## 034 · VL NYLON (B · LED azul)

Violão de nylon: quente, sem o brilho das cordas de aço, para dedilhados e MPB.

**Referência:** Violão de nylon (clássico), suave e quente

**Preset Vol** 60 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | **ON** | `Compress` | Sustain 40 · Attack 65 · Level 50 · Blend 50 |
| 3 | GATE | off |  |  |
| 4 | DS | off |  |  |
| 5 | AMP | **ON** | `37COOL_CL` | Gain 40 · Level 67 · Bass 30 · Middle 55 · Treble 40 · Reso 0 · Pres 45 · Bright 40 |
| 6 | CAB | off |  |  |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz 0.0 dB · 200Hz +2.0 dB · 400Hz 0.0 dB · 800Hz -1.0 dB · 1.6kHz -2.0 dB · 3.2kHz -4.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Hall` | Decay 35 · Mix 16 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = Preset Vol-5 (segurar: Pedal 1 A/B) (padrão da pedaleira: este preset não tem DS) · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- Base: o Acoustic Guitar1 da fábrica (37COOL_CL), com agudo bem mais baixo. O nylon é redondo e quente, sem "zing".
- EQ: 200 Hz +2 dá o corpo; 1,6 kHz −2 e 3,2 kHz −4 tiram o brilho de corda de aço.
- Compressor suave (Attack 65) deixa o ataque do dedo natural, só iguala as notas.
- Toque com os dedos, no captador do braço, com o tone em 6–7.

| Se… | Faça |
|---|---|
| Abafado demais | EQ 3,2 kHz −2 e AMP Bright 50 |
| Notas irregulares | FX Sustain 50 |
| "Parece um pouco guitarra" | Limite da simulação com captador magnético; use o captador do braço e tone mais fechado |

## 035 · VL 12CORD (C · LED azul)

Violão de 12 cordas simulado: aço brilhante com chorus imitando as cordas dobradas.

**Referência:** Violão de 12 cordas (simulado com chorus)

**Preset Vol** 30 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | **ON** | `Compress` | Sustain 55 · Attack 50 · Level 50 · Blend 70 |
| 3 | GATE | **ON** | `AI Gate` | Gate 20 · Bias 0 · Detect Input |
| 4 | DS | off |  |  |
| 5 | AMP | **ON** | `25JOHNS_CH1` | Gain 75 · Level 64 · Bass 16 · Middle 32 · Treble 52 · Reso 0 · Pres 60 · Bright 60 |
| 6 | CAB | off |  |  |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz +1.0 dB · 200Hz +1.0 dB · 400Hz -3.0 dB · 800Hz -2.0 dB · 1.6kHz +1.0 dB · 3.2kHz +1.0 dB |
| 8 | MOD | **ON** | `Chorus` | Speed 0.8 · Depth 30 · Mix 35 · Sync Off |
| 9 | REV | **ON** | `Room` | Decay 25 · Mix 12 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = MOD (Chorus) liga/desliga · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- Base: o Acoustic Guitar2 da fábrica (25JOHNS_CH1), com o agudo contido na revisão de 08/12 (Treble 52, Pres 60, Bright 60, EQ 3,2 kHz +1), como o 33.
- No 12 cordas, cada corda tem uma "irmã" quase igual: o Chorus lento (0.8) e com Mix 35 imita esse batimento.
- O 12 cordas de verdade também tem as oitavas. O FX Octave poderia ajudar, mas os knobs dele ainda não foram conferidos na tela; por isso ficou só o chorus.
- O CtrlA desliga o chorus: vira o violão de aço normal.

| Se… | Faça |
|---|---|
| Chorus enjoativo | MOD Mix 25 e Depth 20 |
| Pouco brilho | AMP Bright 70 ou EQ 3,2 kHz +2 |
| Estridente | AMP Pres 50 e Bright 50 |

## 036 · VL LOUVOR (D · LED roxo)

Violão de louvor: aço encorpado com delay pontuado e hall grande, para tocar sozinho ou com pouca banda.

**Referência:** Violão de aço para louvor, com ambiência

**Preset Vol** 60 · **Pan** C · **BPM** 72

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | **ON** | `Compress` | Sustain 55 · Attack 50 · Level 50 · Blend 70 |
| 3 | GATE | **ON** | `AI Gate` | Gate 20 · Bias 0 · Detect Input |
| 4 | DS | off |  |  |
| 5 | AMP | **ON** | `22J800_CL_AMP` | Gain 70 · Level 75 · Bass 10 · Middle 35 · Treble 48 · Reso 10 · Pres 55 · Bright 50 |
| 6 | CAB | off |  |  |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz +1.0 dB · 200Hz +2.0 dB · 400Hz -3.0 dB · 800Hz -2.0 dB · 1.6kHz 0.0 dB · 3.2kHz 0.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Hall` | Decay 55 · Mix 25 |
| 10 | DLY | **ON** | `Dtype Stereo` | Time 1/8D · Fb 25 · Mix 15 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = Preset Vol-5 (segurar: Pedal 1 A/B) (padrão da pedaleira: este preset não tem DS) · CtrlB = DLY liga/desliga

**Por que assim**
- O mesmo violão do 33 (VL JUMBO), com a ambiência do louvor: Hall grande e o delay de colcheia pontuada (1/8D), igual aos presets de igreja do banco 6.
- O delay preenche o espaço quando o violão está sozinho. O CtrlB desliga o delay quando a banda entra.
- BPM 72 é só o ponto de partida: pise TAP no andamento de cada música.
- Revisão de 08/12: recebeu o mesmo agudo contido do 33 (Gain 70, Treble 48, Pres 55, Bright 50, EQ 3,2 kHz 0), porque o 33 ficou estridente.

| Se… | Faça |
|---|---|
| Ambiência demais | REV Mix 18 e DLY Mix 10 (o KNOB3 controla o DLY Mix) |
| Repetições atrapalhando | DLY Fb 15 |

