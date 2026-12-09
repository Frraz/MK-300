# Débil Metal (Mamonas Assassinas) · presets 105–106

> Criado em 06/12/2026 · MK-300 firmware V076 · conjunto **AM4**.
> Valores são **ponto de partida** (0–100, salvo indicação). Ajuste ao ouvido, no volume real.

| Campo | Valor |
|---|---|
| **Nomes na pedaleira** | `105 DEBIL RIFF` (vermelho) · `106 DEBIL BASE` (verde) |
| **Posição** | Banco 27 · A e B (logo depois do Pack Rock/Metal) |
| **Referência** | Bento Hinoto (Mamonas Assassinas). O equipamento citado em fontes de fãs é **Marshall JCM900 + Boss DS-1** (às vezes com Tube Screamer na frente e wah Vox). Não é confirmado oficialmente. |
| **Ideia** | Pedal de distorção empurrando um Marshall já saturado: o "metal brasileiro dos anos 90", com bastante médio, agudo afiado e grave apertado. Não é o metal moderno "sem médios" (estilo Rectifier). |
| **Guitarra / captador** | Humbucker na **ponte** nos dois. Com single coil: AMP Gain +5 e DS Gain +10. |

## Onde achar cada modelo (como aparece na tela)

| Módulo | Procure por |
|---|---|
| DS | `3DS1` (alternativa: `22TS-9`) |
| AMP | `4J900_HV` (alternativa: `67EHV5150_DS`) |
| CAB | `2JVM_1960_57` (alternativa: `27G12-EVH`) |

## Cadeia e valores

| Módulo | **105 · DEBIL RIFF** (intro, riff "quase solo") | **106 · DEBIL BASE** (palhetada abafada, acordes de quinta) |
|---|---|---|
| WAH | off (pedal B) | off (pedal B) |
| FX | off (livre para Pitch shifter) | off |
| GATE | **AI Gate** · Gate 30 · Bias 50 · Detect Input | **AI Gate** · Gate 40 · Bias 50 · Detect Input |
| DS | **DS1** (aparece como `3DS1`) · Gain 30 · Level 90 · Bass 45 · Middle 55 · Treble 50 · Reso 0 · Pres 50 · Bright 80 | **DS1** · Gain 20 · Level 90 · Bass 40 · Middle 50 · Treble 50 · Reso 0 · Pres 50 · Bright 80 |
| AMP | **J900_HV** · Gain 60 · Bass 50 · **Mid 65** · Treble 60 · Level 55 · Reso 20 · Pres 60 · Bright 50 | **J900_HV** · Gain 58 · Bass 58 · Mid 50 · Treble 60 · Level 55 · Reso 35 · Pres 55 · Bright 50 |
| CAB | **JVM_1960_57** · Level 80 · Low Cut 100 Hz · High Cut 7,5 kHz | **JVM_1960_57** · Level 80 · Low Cut 90 Hz · High Cut 7 kHz |
| EQ (Guitar EQ 6) | 100 0 · 200 −1 · 400 0 · **800 +3** · 1,6k +2 · 3,2k −1 | 100 +2 · 200 −1 · 400 −3 · 800 0 · 1,6k +2 · 3,2k 0 |
| MOD | off | off |
| DLY | **Analog Stereo** · Sync 1/8 · Fb 15 · Mix 10 (só "engorda", não aparece) | off |
| REV | **Room** · Decay 25 · Mix 10 | Room · Decay 20 · Mix 6 |
| Preset Vol | **66** | 60 |

**Controles:** iguais ao padrão do pack (Pedal 1 A = VOL, Pedal 1 B = Cry-Wah, KNOB1 = AMP Gain, KNOB2 = REV Mix, KNOB3 = DLY Mix, CtrlA = DS on/off, CtrlB = DLY on/off).

## Por que assim

- **DS1 + J900_HV:** é a combinação mais próxima do que o Bento usava. O DS-1 com Gain baixo e Level alto funciona como "empurrão": aperta o grave e deixa a palhetada rápida definida, sem virar uma massa de fuzz.
- **Os parâmetros do DS1:** ele é uma **captura**, por isso tem os controles de um amp (Gain, Level, Bass, Middle, Treble, Reso, Pres, Bright) e **não tem Tone**. Neutro = 50 / 50 / 50, Reso 0, Pres 50, Bright 100. Usei **Bass 40–45** para apertar o grave antes do amp e **Bright 80** para tirar um pouco do agudo áspero típico do DS-1.
- **105 com médio alto (Mid 65 + EQ 800 Hz +3):** o riff da introdução é tocado em notas soltas, quase como solo. O médio faz cada nota "furar" a mistura e soar como guitarra de metal anos 90, não como base.
- **106 com médio "cavado" (EQ 400 Hz −3) e grave maior:** para a palhetada abafada (palm mute) ficar com peso no peito.
- **Delay curto e baixo no 105:** dá sustain e corpo sem eco perceptível. Se quiser seco total, desligue com o **CtrlB**.

## Ajustes rápidos

| Se… | Faça |
|---|---|
| Quer **mais pesado** | DS Gain +10 primeiro; só depois AMP Gain +5. Não passe de AMP Gain 70: o JCM900 começa a "chiar". |
| Notas rápidas **embolando** | CAB Low Cut 110–120 Hz e Bass −5. Ou troque o DS pela captura **TS-9** · Gain 0 · Level 100 · Bass 40 · Middle 55 · Treble 50 · Reso 0 · Pres 50 · Bright 100 (o truque clássico do metal). |
| Muito **estridente**/agudo "de abelha" | DS Bright 60 (ou Treble 45) e CAB High Cut 6,5 kHz. |
| Quer o DS-1 **com botão Tone** | Use o **MW-DS1** (white-box, V073) · Gain 40 · Tone 45 · Level 70. Ele é modelado pelo circuito, a captura `DS1` é a gravação de um DS-1 real. Compare os dois. |
| Gate **cortando** o fim das notas | Gate −5 de cada vez até o chiado voltar, depois +3. |
| Quer um gosto **mais moderno** | AMP = **EHV5150_DS** com os mesmos valores (troque o CAB por G12-EVH). |

## Afinação

A afinação da música não está confirmada nas fontes. Confira na tab do Songsterr ou ouvindo a gravação. Se for diferente da sua guitarra, use o **FX → Pitch shifter** em uma **cópia** do preset (ex.: Semi −1 para meio tom abaixo).

## Notas
- O que funcionou:
- O que ainda melhorar: **06/12/2026, primeiro teste do 105:** ficou rasgado, estourado e agudo demais. O usuário quis deixar assim por enquanto. Próxima revisão: DS1 Gain 15–20 e Bright 60, AMP Gain 50, Bright 60 e Pres 45, CAB High Cut 6,5 kHz, EQ 3,2k −2.
- Volume de referência conferido? ( ) sim: em que situação:
- **Correção 07/12/2026 (base de dados V076, doc 18):** saíram "HP 200 Hz · LP 5 kHz" do REV. Na tela, High Pass e Low Pass vão de **0 a 100** e não mostram Hz; deixe no padrão do modelo (o print mostrou High Pass 60 · Low Pass 65).
