<!-- gerado pelo app MK-300: não edite aqui, edite no app (ou em presets/presets.json) -->
# Banco 7 · Músicas 1 (025–028)

> Gerado a partir de `presets/presets.json` e validado contra a base V076 (doc 18). Valores são **ponto de partida**: ajuste ao ouvido, no volume real.
> Parâmetro que não aparece = **deixe no padrão** do modelo. Tail é global (Glob → TAIL).

## 025 · BIF SOLO (A · LED vermelho)

Solo de Before I Forget: Rectifier cantando, wah "estacionado" no pedal e Drop B via Pitch shifter.

**Música:** Before I Forget, Slipknot (2004) · solo do Jim Root

**Afinação:** Guitarra em Drop D (6ª corda em D) + Pitch shifter −3 = Drop B, igual à tab

**Preset Vol** 20 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | **ON** | `Cry-Wah` | Value 60 · Gain 60 · Level 55 |
| 2 | FX | **ON** | `Pitch shifter` | Semi -3 |
| 3 | GATE | **ON** | `AI Gate` | Gate 30 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `MW-808` | Gain 10 · Tone 50 · Level 100 |
| 5 | AMP | **ON** | `100MES_CH3_AM` | Gain 58 · Level 55 · Bass 50 · Middle 58 · Treble 52 · Reso 20 · Pres 50 · Bright 45 |
| 6 | CAB | **ON** | `11MESA_412_57` | Level 80 · Low Cut 110 Hz · High Cut 7.0K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz 0.0 dB · 200Hz -1.0 dB · 400Hz -1.0 dB · 800Hz +2.0 dB · 1.6kHz +1.0 dB · 3.2kHz -1.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Plate` | Decay 40 · Mix 12 |
| 10 | DLY | **ON** | `Analog Stereo` | Time 1/4 · Fb 25 · Mix 15 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = WAH · Value 100 → 0 (invertido a seu pedido; ❓ teste se a pedaleira aceita) · Pedal 1 B = VOL (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = WAH liga/desliga (para as partes sem wah) · CtrlB = DLY liga/desliga

**Por que assim**
- Jim Root usa Cry Baby no solo, muitas vezes "estacionado" um pouco depois do meio: a nota fica fanhosa.
- Rectifier (MES_CH3) com MW-808 na frente: o solo canta sem perder o peso da música.
- High Cut 7.0K segura o chiado agudo que o wah realça.
- Mesmo timbre do antigo 083/109, agora revisado pela base V076 (Bias 0, REV sem Hz).
- Revisão de 08/12: você queria o movimento do wah ao contrário (o som bom estava no fim do curso). A faixa do Pedal 1 A foi invertida (100 → 0). ❓ Nenhum preset de fábrica usa faixa invertida: confira se a pedaleira obedece.

| Se… | Faça |
|---|---|
| A inversão não funcionou | Me avise; plano B: faixa 0 → 100 com o pedal calibrado no Glob, ou WAH Value fixo |
| Sem pedal livre | Deixe WAH Value fixo em 60 e não atribua o pedal |
| Pitch "estranho" nos bends | Normal no pitch digital; toque mais limpo ou use guitarra afinada em Drop B |

## 026 · SYMPHONY (B · LED vermelho)

Riff de introdução de Symphony of Destruction: Marshall com boost, encorpado, com palm mute seco e marcado.

**Música:** Symphony of Destruction, Megadeth (Countdown to Extinction, 1992) · riff de introdução

**Afinação:** A conferir na tab/gravação antes de tocar (a pesquisa não achou fonte firme).

**Preset Vol** 40 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 35 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `22TS-9` | Gain 0 · Level 100 · Bass 40 · Middle 55 · Treble 50 · Reso 0 · Pres 50 · Bright 90 |
| 5 | AMP | **ON** | `24J800_DS` | Gain 50 · Level 55 · Bass 58 · Middle 55 · Treble 50 · Reso 10 · Pres 42 · Bright 45 |
| 6 | CAB | **ON** | `10MAR1960_412` | Level 80 · Low Cut 100 Hz · High Cut 6.5K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz +2.0 dB · 200Hz -1.0 dB · 400Hz -1.0 dB · 800Hz +1.0 dB · 1.6kHz 0.0 dB · 3.2kHz -2.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 20 · Mix 6 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = DS liga/desliga · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- O riff é lento e cheio de pausas: o som precisa de ataque e de silêncio entre as notas (gate 35).
- Fontes de guitarristas indicam Marshall de alto ganho com humbucker na ponte; não há confirmação do amp exato do álbum.
- Revisão de 08/12 (você achou "agudo, médio demais e rasgado", e queria mais grave): AMP Gain 50, Treble 50, Middle 55, Bass 58, EQ 100 Hz +2, 1,6 kHz 0 e 3,2 kHz −2, High Cut 6.5K.
- TS-9 com Gain 0 só aperta o grave e deixa cada nota do riff "estalar", sem somar areia.

| Se… | Faça |
|---|---|
| Ainda rasgado | AMP Gain 45 |
| Grave demais / embolado | AMP Bass 52 e EQ 100 Hz +1 |
| Mais parecido com o Megadeth de hoje | AMP 56JVM_DS_FG (JVM) com os mesmos valores |

**Fontes:** [Bonedo: riff em notas e tabs (humbucker na ponte, amp com ganho)](https://www.bonedo.de/artikel/die-besten-gitarrenriffs-in-noten-und-tabs-megadeth-symphony-of-destruction/) · [MusicRadar: Dave Mustaine ensina Symphony of Destruction](https://www.musicradar.com/news/dave-mustaine-guitar-lesson) · [Guitar Chalk: ajustes de amp estilo Megadeth (não oficial)](https://www.guitarchalk.com/megadeth-dave-mustaine-amp-settings/)

## 027 · DECODE BS (C · LED verde)

Base de Decode: drive médio-alto, encorpado e com brilho controlado, para os acordes pesados do refrão.

**Música:** Decode, Paramore (trilha de Crepúsculo, 2008) · base

**Afinação:** Drop D na maioria das tabs (algumas dizem Drop C#; aí use Pitch shifter −1). Confira na gravação.

**Preset Vol** 25 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 30 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `22TS-9` | Gain 5 · Level 95 · Bass 45 · Middle 55 · Treble 50 · Reso 0 · Pres 50 · Bright 90 |
| 5 | AMP | **ON** | `98MES_CH2_AMP` | Gain 50 · Level 55 · Bass 55 · Middle 50 · Treble 55 · Reso 20 · Pres 45 · Bright 50 |
| 6 | CAB | **ON** | `11MESA_412_57` | Level 80 · Low Cut 100 Hz · High Cut 7.5K |
| 7 | EQ | off |  |  |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Room` | Decay 25 · Mix 10 |
| 10 | DLY | off |  |  |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = AMP · Middle (padrão da pedaleira: este preset não tem DLY) · CtrlA = DS liga/desliga · CtrlB = Preset Vol+5 (segurar: Save) (padrão da pedaleira: este preset não tem DLY)

**Por que assim**
- Blogs de equipamento citam Marshall e Mesa Rectifier na era Riot/Decode, sem confirmação oficial. Fui de Rectifier no canal 2, que é mais "aberto" que o canal 3 do metal.
- Gain 50 com TS na frente: acordes em Drop D soam cheios sem virar massa.
- Base e solo ficam no mesmo banco: troca com um pisão (027 → 028).

| Se… | Faça |
|---|---|
| Verso mais limpo | Abaixe o volume da guitarra para ~7 |
| Mais peso no refrão | AMP Gain 58 e Reso 30 |

**Fontes:** [Tabs de Decode (Drop D na maioria)](https://tabs.ultimate-guitar.com/tab/paramore/decode-tabs-740129) · [Guitar Chalk: ajustes para Decode (não oficial)](https://www.guitarchalk.com/amp-settings-decode-paramore/) · [Equipboard: Josh Farro](https://equipboard.com/pros/josh-farro)

## 028 · DECODE LD (D · LED vermelho)

Versão lead do 027: mais médio, um pouco mais de ganho, delay e reverb para as melodias.

**Música:** Decode, Paramore (2008) · partes de solo e melodia

**Afinação:** Mesma do 027 (Drop D na maioria das tabs).

**Preset Vol** 25 · **Pan** C · **BPM** 120

| # | Módulo | Ligado? | Modelo (como na tela) | Valores |
|---|---|---|---|---|
| 1 | WAH | off | `Cry-Wah` | Gain 60 · Level 60 |
| 2 | FX | off |  |  |
| 3 | GATE | **ON** | `AI Gate` | Gate 25 · Bias 0 · Detect Input |
| 4 | DS | **ON** | `22TS-9` | Gain 15 · Level 95 · Bass 40 · Middle 60 · Treble 50 · Reso 0 · Pres 50 · Bright 90 |
| 5 | AMP | **ON** | `98MES_CH2_AMP` | Gain 55 · Level 55 · Bass 50 · Middle 60 · Treble 52 · Reso 15 · Pres 45 · Bright 50 |
| 6 | CAB | **ON** | `11MESA_412_57` | Level 80 · Low Cut 100 Hz · High Cut 7.0K |
| 7 | EQ | **ON** | `Guitar EQ 6` | 100Hz -1.0 dB · 200Hz 0.0 dB · 400Hz 0.0 dB · 800Hz +2.0 dB · 1.6kHz +1.0 dB · 3.2kHz -1.0 dB |
| 8 | MOD | off |  |  |
| 9 | REV | **ON** | `Plate` | Decay 40 · Mix 15 |
| 10 | DLY | **ON** | `Analog Stereo` | Time 1/4 · Fb 25 · Mix 18 · Sync On |
| 11 | VOL | **ON** | `VOL` | VOL 100 |

**Controles:** Pedal 1 A = VOL · 0 → 100 · Pedal 1 B = WAH · Cry-Wah · Value 0 → 100 (pise na ponta para trocar) · KNOB1 = AMP · Gain · KNOB2 = REV · Mix · KNOB3 = DLY · Mix · CtrlA = DS liga/desliga · CtrlB = DLY liga/desliga

**Por que assim**
- Mesmo amp da base (as duas partes soam como a mesma guitarra), com médio +2 dB em 800 Hz para a melodia furar a banda.
- Preset Vol 66: o solo fica acima da base sem mexer no pedal.

| Se… | Faça |
|---|---|
| Delay fora do tempo | TAP no andamento da música |

**Fontes:** [Tabs de Decode](https://tabs.ultimate-guitar.com/tab/paramore/decode-tabs-740129)

