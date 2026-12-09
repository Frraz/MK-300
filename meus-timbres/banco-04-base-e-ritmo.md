<!-- gerado pelo app MK-300: não edite aqui, edite no app (ou em presets/presets.json) -->
# Banco 4 · Base e ritmo (013–016)

> Gerado a partir de `presets/presets.json` e validado contra a base V076 (doc 18). Valores são **ponto de partida**: ajuste ao ouvido, no volume real.
> Parâmetro que não aparece = **deixe no padrão** do modelo. Tail é global (Glob → TAIL).

## 013 · BS CRUNCH (A · LED verde)

Crunch de rock: Marshall JCM800 com ganho moderado. Acordes abertos e power chords soam separados.

**Preset Vol** 40 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 20 · Bias 0 · Detect Input |
| 4 | DS | off |  |  |
| 5 | AMP | **ON** | `23J800_OD` | Gain 45 · Level 55 · Bass 50 · Middle 60 · Treble 55 · Reso 0 · Pres 45 · Bright 50 |
| 6 | CAB | **ON** | `10MAR1960_412` | Level 80 · Low Cut 90 Hz · High Cut 7.5K |
| 7 | EQ | off |  |  |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 25 · Mix 10 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = Preset Vol-5 (segurar: Pedal 1 A/B) (padrão da pedaleira: este preset não tem DS) · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- O JCM800 é o crunch "de rock" por excelência: médio na frente, grave seco.
- Gain 45 = acorde aberto ainda soa nota por nota. Para mais peso, use o 014.
- Diminuindo o volume da guitarra, ele limpa: bom para treinar dinâmica.

| Se… | Faça |
|---|---|
| Mais peso sem embolar | Ligue o DS com 22TS-9 (Gain 0, Level 100) em vez de subir o Gain do amp |
| Muito agudo | CAB High Cut 6.5K |

## 014 · BS DRIVE (B · LED verde)

Drive médio de pop-punk/rock alternativo. Power chords encorpados e claros (bases de Paramore).

**Preset Vol** 30 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 30 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `22TS-9` | Gain 10 · Level 90 · Bass 45 · Middle 55 · Treble 50 · Reso 0 · Pres 50 · Bright 90 |
| 5 | AMP | **ON** | `55JVM_OD_FG` | Gain 55 · Level 55 · Bass 50 · Middle 55 · Treble 55 · Reso 15 · Pres 45 · Bright 50 |
| 6 | CAB | **ON** | `2JVM_1960_57` | Level 80 · Low Cut 90 Hz · High Cut 7.5K |
| 7 | EQ | off |  |  |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 20 · Mix 8 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = DS liga/desliga · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- Um Tube Screamer na frente de um Marshall JVM aperta o grave e deixa o acorde "pronto", sem fuzz.
- É o meio-termo entre o crunch (013) e o pesado (015): o mais versátil para cantar junto.

| Se… | Faça |
|---|---|
| Embolando em acordes cheios | CAB Low Cut 110 e AMP Bass 45 |
| Mais agressivo | DS Gain 25 |

## 015 · BS HEAVY (C · LED verde)

High gain controlado: Rectifier com Tube Screamer na frente e gate. Pesado, mas cada palhetada aparece.

**Preset Vol** 20 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 55 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `22TS-9` | Gain 0 · Level 85 · Bass 40 · Middle 55 · Treble 50 · Reso 0 · Pres 50 · Bright 90 |
| 5 | AMP | **ON** | `16MES_RED` | Gain 48 · Level 55 · Bass 55 · Middle 45 · Treble 55 · Reso 15 · Pres 40 · Bright 40 |
| 6 | CAB | **ON** | `11MESA_412_57` | Level 80 · Low Cut 100 Hz · High Cut 6.5K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz +1.0 dB · 200Hz -1.0 dB · 400Hz -2.0 dB · 800Hz 0.0 dB · 1.6kHz +1.0 dB · 3.2kHz -2.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 20 · Mix 6 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = DS liga/desliga · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- O truque clássico do metal: TS com Gain 0 na frente do amp não distorce mais, ele aperta o grave antes do amp. Level 85 (e não 100): empurra menos e chia menos.
- Gain do amp em 48: com banda, menos ganho soa mais pesado (as notas não viram massa) e o chiado de fundo cai junto.
- Revisão de 08/12 (você achou "extremamente chiado", até parado): Gate 55, Pres e Bright 40, High Cut 6.5K e EQ 3,2 kHz −2 tiram o chiado agudo.

| Se… | Faça |
|---|---|
| Ainda chia parado | GATE Gate 60 e abafe as cordas com a mão da palheta nas pausas |
| Corta o fim das notas | GATE Gate 50 |
| Perdeu peso | AMP Gain 52 (não o DS Level) |

## 016 · BS DROP B (D · LED verde)

O 015 afinado 3 semitons abaixo, com mais definição. Com a 6ª corda em D, vira Drop B (Before I Forget e afins).

**Afinação:** Guitarra em Drop D (só a 6ª corda em D) + Pitch shifter −3 = Drop B

**Preset Vol** 25 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | **ON** | `Pitch shifter` | Semi -3 |
| 3 | GATE | **ON** | `AI Gate` | Gate 55 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `22TS-9` | Gain 0 · Level 85 · Bass 40 · Middle 55 · Treble 50 · Reso 0 · Pres 50 · Bright 90 |
| 5 | AMP | **ON** | `16MES_RED` | Gain 50 · Level 55 · Bass 45 · Middle 52 · Treble 55 · Reso 12 · Pres 45 · Bright 40 |
| 6 | CAB | **ON** | `11MESA_412_57` | Level 80 · Low Cut 130 Hz · High Cut 7.0K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz 0.0 dB · 200Hz -2.0 dB · 400Hz -1.0 dB · 800Hz +1.0 dB · 1.6kHz +2.0 dB · 3.2kHz -1.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 20 · Mix 6 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = FX (Pitch shifter) liga/desliga · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- Só o Pitch shifter (−3) transforma E padrão em C# padrão. Para Drop B, a 6ª corda precisa estar em D.
- O FX fica no começo da cadeia: o pitch rastreia melhor o sinal limpo, antes do drive.
- Revisão de 08/12 (você achou "embolado, sem definição"): 3 semitons abaixo o grave embola fácil, então Low Cut 130, Bass 45, Reso 12 e EQ 200 Hz −2; o médio volta (Middle 52, EQ 800 Hz +1 e 1,6 kHz +2) para cada nota aparecer.
- Mesmo anti-chiado do 015: Gate 55, DS Level 85, AMP Gain 50 e Bright 40.

| Se… | Faça |
|---|---|
| Ainda embolado | CAB Low Cut 150 e AMP Gain 45 |
| Ficou magro | AMP Bass 50 e CAB Low Cut 120 |
| Som "sintético" em acordes | Normal no pitch digital; com riffs de uma corda ele disfarça bem |
| Voltar para as outras músicas | Afine a 6ª corda de novo em E |

