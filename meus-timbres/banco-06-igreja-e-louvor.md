<!-- gerado pelo app MK-300: não edite aqui, edite no app (ou em presets/presets.json) -->
# Banco 6 · Igreja e louvor (021–024)

> Gerado a partir de `presets/presets.json` e validado contra a base V076 (doc 18). Valores são **ponto de partida**: ajuste ao ouvido, no volume real.
> Parâmetro que não aparece = **deixe no padrão** do modelo. Tail é global (Glob → TAIL).

## 021 · IG CLEAN (A · LED azul)

Clean de louvor: Twin com compressor, chorus suave, delay pontuado e hall.

**Preset Vol** 90 · **Pan** C · **BPM** 72

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | **ON** | `Compress` | Sustain 45 · Attack 60 · Level 50 · Blend 60 |
| 3 | GATE | off |  |  |
| 4 | DS | off |  |  |
| 5 | AMP | **ON** | `17FD_CH1` | Gain 28 · Level 60 · Bass 45 · Middle 55 · Treble 55 · Reso 0 · Pres 45 · Bright 50 |
| 6 | CAB | **ON** | `18FD_TW1971` | Level 75 · Low Cut 90 Hz · High Cut 8.0K |
| 7 | EQ | off |  |  |
| 8 | MOD | **ON** | `Chorus` | Speed 0.8 · Depth 35 · Mix 25 · Sync Off |
| 9 | REV | **ON** | `Hall` | Decay 50 · Mix 22 |
| 10 | DLY | **ON** | `Dtype Stereo` | Time 1/8D · Fb 25 · Mix 18 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = MOD (Chorus) liga/desliga · CtrlB = DLY liga/desliga

**Por que assim**
- O delay de colcheia pontuada (1/8D) é o som do louvor moderno (estilo The Edge): preenche entre as palhetadas, no tempo da música. A V076 não tem 1/4D.
- BPM 72 é só o ponto de partida: pise TAP no andamento de cada música.
- Na igreja o salão já reverbera: Hall Mix 22 é o máximo; em lugar seco pode subir.

| Se… | Faça |
|---|---|
| Delay fora do tempo | TAP no andamento da música (ou ligue o Global BPM) |
| Som "embolado" no PA | REV Mix 15 e DLY Mix 15 |

## 022 · IG CRUNCH (B · LED verde)

Crunch de louvor: AC30 com Tube Screamer leve. Acordes abertos com brilho e sem embolar.

**Preset Vol** 50 · **Pan** C · **BPM** 72

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 15 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `22TS-9` | Gain 10 · Level 85 · Bass 45 · Middle 55 · Treble 50 · Reso 0 · Pres 50 · Bright 90 |
| 5 | AMP | **ON** | `30VXO_OD` | Gain 45 · Level 55 · Bass 45 · Middle 55 · Treble 50 · Reso 0 · Pres 45 · Bright 50 |
| 6 | CAB | **ON** | `17VOX_AC30` | Level 80 · Low Cut 100 Hz · High Cut 7.5K |
| 7 | EQ | off |  |  |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Plate` | Decay 40 · Mix 15 |
| 10 | DLY | **ON** | `Analog Stereo` | Time 1/8D · Fb 20 · Mix 15 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = DS liga/desliga · CtrlB = DLY liga/desliga

**Por que assim**
- O AC30 levemente saturado é o crunch "de igreja": brilho nos acordes abertos e dinâmica na mão.
- Low Cut 100 deixa o grave para o baixo e o teclado.

| Se… | Faça |
|---|---|
| Muito drive para o refrão calmo | Abaixe o volume da guitarra: ele limpa |
| Precisa de mais drive no refrão | DS Gain 25 |

## 023 · IG LEAD (C · LED vermelho)

Solo de louvor: Dumble com Tube Screamer, médio redondo, delay e hall. Melodias simples que cantam.

**Preset Vol** 65 · **Pan** C · **BPM** 72

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 20 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `2TS8` | Gain 20 · Level 85 · Bass 40 · Middle 60 · Treble 45 · Reso 0 · Pres 50 · Bright 90 |
| 5 | AMP | **ON** | `62JAZZ_OD` | Gain 50 · Level 55 · Bass 45 · Middle 60 · Treble 50 · Reso 0 · Pres 45 · Bright 55 |
| 6 | CAB | **ON** | `2JVM_1960_57` | Level 80 · Low Cut 100 Hz · High Cut 7.0K |
| 7 | EQ | off |  |  |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Hall` | Decay 55 · Mix 22 |
| 10 | DLY | **ON** | `Dtype Stereo` | Time 1/8D · Fb 30 · Mix 22 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = DS liga/desliga · CtrlB = DLY liga/desliga

**Por que assim**
- O Dumble (Borderline Special) é o overdrive "vocal" de muitos guitarristas de louvor e fusion: médio redondo, sem aspereza.
- Preset Vol 65: o solo fica uns 2 dB acima da base sem precisar mexer no pedal.

| Se… | Faça |
|---|---|
| Solo some na banda | Preset Vol 68 ou EQ ligado com 800 Hz +2 |
| Muito longo/ambiente | REV Mix 15 e DLY Fb 20 |

## 024 · IG PAD (D · LED roxo)

Pad de ambiente: clean com shimmer longo e delay. Use o pedal de volume para entradas suaves ("violino").

**Preset Vol** 70 · **Pan** C · **BPM** 72

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | **ON** | `Compress` | Sustain 50 · Attack 50 · Level 50 · Blend 60 |
| 3 | GATE | off |  |  |
| 4 | DS | off |  |  |
| 5 | AMP | **ON** | `17FD_CH1` | Gain 25 · Level 60 · Bass 40 · Middle 50 · Treble 50 · Reso 0 · Pres 40 · Bright 45 |
| 6 | CAB | **ON** | `18FD_TW1971` | Level 75 · Low Cut 120 Hz · High Cut 7.0K |
| 7 | EQ | off |  |  |
| 8 | MOD | **ON** | `Chorus` | Speed 0.5 · Depth 40 · Mix 30 · Sync Off |
| 9 | REV | **ON** | `Shimmer` | Decay 75 · Mix 40 |
| 10 | DLY | **ON** | `Dtype Stereo` | Time 1/8D · Fb 40 · Mix 25 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 (swells: toque com o pedal fechado e abra devagar) · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = MOD (Chorus) liga/desliga · CtrlB = DLY liga/desliga

**Por que assim**
- Shimmer = reverb com oitava acima: vira um "colchão" atrás do teclado na ministração.
- Low Cut 120 no CAB: o pad não pode disputar grave com ninguém.
- Os parâmetros extras do Shimmer (Tone, Pitch) ficam no padrão até você conferir na tela (faltou print).
- Para o pad continuar ao trocar de preset: Glob → TAIL → Reverb = Auto (ajuste global, uma vez só).

| Se… | Faça |
|---|---|
| Pad alto demais | REV Mix 30 (KNOB2) |
| Quer o efeito "corda" automático | Troque o REV por Swell (entra sozinho atrás da nota) |

