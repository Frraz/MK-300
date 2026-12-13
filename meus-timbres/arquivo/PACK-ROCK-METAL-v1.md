# Pack Rock/Metal v1 · 24 presets (posições 081–104)

> Criado em 06/12/2026 para MK-300, firmware V076, conjunto **AM4** de amps/cabs.
> **Convivência com os presets de fábrica:** este pack usa **só as posições 081–104** (vazias de fábrica). Os presets 001–080, incluindo os que você gostou, **não são alterados**.
> Os valores são **ponto de partida** (0–100, salvo indicação). Ajuste ao ouvido, **no volume em que você vai tocar**.
> **DS, dois tipos (corrigido em 06/12/2026):** os modelos **MW-xxx** (MW-808, MW-HRZ…) têm **Tone**. As **capturas** (TS8, TS-9, DS1…) têm **Gain · Level · Bass · Middle · Treble · Reso · Pres · Bright**, sem Tone. Na tela aparecem com o número na frente (ex.: `22TS-9`). Se não achar um MW-xxx na lista, me avise.
> **Conferido em 07/12/2026 contra a base de dados V076 ([doc 18](../../docs/18-base-de-dados-mk300.md), feita a partir dos prints do app):**
> - **Compress** (no GATE ou no FX) = **Sustain · Attack · Level · Blend**. "Wet Level" não existe.
> - **REV High Pass / Low Pass** vão de **0 a 100** na tela, sem Hz. Os antigos "HP 200 Hz · LP 5 kHz" saíram: deixe esses dois knobs no padrão do modelo (o print mostrou High Pass 60 · Low Pass 65).
> - **Tail não é do preset.** É global: **Glob → TAIL → Delay / Reverb → Auto**. Ligue uma vez e vale para todos os presets.
> - **AI Gate:** o padrão do Bias é **0**. Os valores "Bias 50" abaixo são escolha do pack, não obrigatórios.

## Antes de começar (5 min)

1. **Backup:** no M-EFCS, **Share all presets** → salve em `packs/2026-12-06 antes do pack rock`.
2. Confira se o AMP mostra nomes como `68EHV5150_MT`, `98MES_CH2_AMP` (conjunto AM4). Se aparecerem nomes como `DS-MarJ900+`, é o AM3: me avise que eu troco os modelos.
3. Para cada preset: selecione a posição (ex.: 081), **ative-a** na pedaleira, monte os módulos, renomeie, escolha a cor e **salve**. Se salvar pelo editor falhar, salve pela pedaleira (segurar SAVE).
4. Depois de montar tudo: **Share all presets** → `packs/Rock-Metal v1`.

## Onde achar cada modelo (como aparece na tela)

A tela mostra **número + nome** colados e corta nomes longos (máx. 13 caracteres). Procure pelo número. Conferido contra a lista de fábrica em 06/12/2026.

| Módulo | Modelos usados neste pack |
|---|---|
| DS | `2TS8` · `22TS-9` · MW-808 · MW-HRZ (os MW-xxx vêm do firmware V073, sem número de captura) |
| AMP | `1J120_CL` · `23J800_OD` · `24J800_DS` · `29VXO_CL` · `35HIGIAN` · `67EHV5150_DS` · `68EHV5150_MT` · `69XC_CL` · `72XC_HV` · `79MAR_METEL` · `80MAR_HV` · `83OR_CRUNCH` · `86BOG_LEAD2` · `87BOG_LEAD3` · `98MES_CH2_AMP` · `100MES_CH3_AM` (= MES_CH3_AMP) |
| CAB | `2JVM_1960_57` · `10MAR1960_412` · `11MESA_412_57` · `12MESA_412_EC` (= MESA_412_ECM) · `17VOX_AC30` · `18FD_TW1971` · `27G12-EVH` · `32BGN412V30` · `72OgP412` · `77J120Rolnd` |

## Padrão de todos os presets do pack

**Cadeia (ordem):** WAH → FX → GATE → DS → AMP → CAB → EQ → MOD → REV → DLY → VOL (ordem padrão do app). Mantenha **DS → AMP → CAB juntos** (menor latência).

| Controle | Função |
|---|---|
| Pedal 1 A | VOL (0 → 100) |
| Pedal 1 B (toe switch) | WAH · Cry-Wah · Value 0 → 100 (Gain 60, Level 60), toe = Resume |
| KNOB1 | AMP Gain |
| KNOB2 | REV Mix |
| KNOB3 | DLY Mix |
| CtrlA / CtrlB (modo Preset, fora do Preset List) | CtrlA = DS liga/desliga · CtrlB = DLY liga/desliga |

**Cores do LED:** base = verde, solo = vermelho, clean = azul, ambiente = roxo.
**Volume:** bases com **Preset Vol 60**; solos com **68** (+2 a 3 dB). Iguale ao vivo.
**FX livre:** nas bases e solos o **FX fica desligado de propósito**, reservado para o **Pitch shifter** (afinações, veja o fim do arquivo). Por isso o compressor dos cleans fica no **GATE** (o GATE também tem Compress).
**Captador:** tudo foi pensado para **humbucker na ponte** nas bases e **no braço** nos solos do Slash. Com single coil, suba o AMP Gain +5 a +10 e o Bass +5.
**GATE de high gain:** "AI Gate, Gate 40" é o começo. Com a guitarra parada e o volume aberto, ajuste o limiar **só até o chiado sumir**. Alto demais corta o sustain. **Detect = Input**.

---

## Banco 21 · SLIPKNOT (081–084)

| Módulo | **081 · JR RECTO** (A · verde) | **082 · MT 5150** (B · verde) | **083 · BIF SOLO** (C · vermelho) | **084 · JR ORANGE** (D · verde) |
|---|---|---|---|---|
| Ideia | Jim Root, era Vol. 3 / All Hope Is Gone: Rectifier apertado com boost | Mick Thomson: mais escuro, "serrote", ataque seco | Solo de *Before I Forget*: Recto cantando, médios à frente | Jim Root, era .5 / WANYK: Orange, mais médio e cru |
| WAH | off (pedal B) | off | off (pedal B) | off |
| FX | off | off | off | off |
| GATE | AI Gate · Gate 40 · Bias 50 · Detect Input | **Hard Gate** · Thd: só acima do chiado | AI Gate · Gate 30 · Bias 50 | AI Gate · Gate 40 · Bias 50 |
| DS | **MW-808** · Gain 0 · Tone 55 · Level 100 | **MW-HRZ** · Gain 10 · Attack 4 · Bright 40 · Gate 0 · Level 100 | **MW-808** · Gain 15 · Tone 60 · Level 100 | **TS-9** (captura) · Gain 25 · Level 90 · Bass 45 · Middle 55 · Treble 55 · Reso 0 · Pres 50 · Bright 100 |
| AMP | **MES_CH3_AMP** · Gain 55 · Bass 55 · Mid 45 · Treble 60 · Level 55 · Reso 30 · Pres 55 · Bright 50 | **EHV5150_MT** · Gain 50 · Bass 50 · Mid 50 · Treble 55 · Level 55 · Reso 25 · Pres 45 · Bright 40 | **MES_CH3_AMP** · Gain 62 · Bass 50 · Mid 60 · Treble 58 · Level 55 · Reso 20 · Pres 55 · Bright 50 | **OR_CRUNCH** (Rockerverb) · Gain 80 · Bass 55 · Mid 60 · Treble 55 · Level 55 · Reso 30 · Pres 50 · Bright 50 |
| CAB | **MESA_412_57** · Level 80 · Low Cut 90 Hz · High Cut 7,5 kHz | **MESA_412_ECM** (MD421) · Level 80 · Low Cut 100 Hz · High Cut 7 kHz | **MESA_412_57** · Level 80 · Low Cut 100 Hz · High Cut 7,5 kHz | **OgP412** (Orange PPC) · Level 80 · Low Cut 90 Hz · High Cut 7,5 kHz |
| EQ (Guitar EQ 6) | 100 +1 · 200 −1 · 400 −3 · 800 0 · 1,6k +2 · 3,2k 0 | 100 +1 · 200 −1 · 400 −4 · 800 −1 · 1,6k +1 · 3,2k −1 | 100 0 · 200 −1 · 400 −1 · 800 +2 · 1,6k +2 · 3,2k 0 | 100 0 · 200 −1 · 400 −2 · 800 +1 · 1,6k +1 · 3,2k 0 |
| MOD | off | off | off | off |
| DLY | off | off | **Analog Stereo** · Sync 1/4 · Fb 25 · Mix 18 | off |
| REV | Room · Decay 25 · Mix 8 | off | **Plate** · Decay 40 · Mix 15 | Room · Decay 25 · Mix 8 |
| Preset Vol | 60 | 60 | **68** | 60 |

### 083 · BIF SOLO, versão 2 (com wah) · substitui a coluna 083 acima

No solo e no pré-refrão de *Before I Forget*, o Jim Root usa um **Cry Baby**. Muitas vezes ele deixa o wah **"estacionado"** (parado no meio do curso), o que dá a nota "fanhosa".

| Módulo | Ligado? | Modelo e valores |
|---|---|---|
| **WAH** | **ON** | **Cry-Wah** · Value no pedal (veja abaixo) · Gain 60 · Level 55 |
| FX | off | (livre para o Pitch shifter: Drop D → Drop B = Semi −3) |
| GATE | ON | AI Gate · Gate 30 · Bias 50 · Detect Input |
| DS | ON | **MW-808** · Gain 10 · Tone 50 · Level 100 |
| AMP | ON | **MES_CH3_AMP** · Gain 58 · Bass 50 · Mid 58 · Treble 52 · Level 55 · Reso 20 · Pres 50 · Bright 45 |
| CAB | ON | **MESA_412_57** · Level 80 · Low Cut 100 Hz · **High Cut 7 kHz** (segura o chiado agudo do wah) |
| EQ | ON | Guitar EQ 6 · 100 0 · 200 −1 · 400 −1 · 800 +2 · 1,6k +1 · 3,2k −1 |
| MOD | off | |
| DLY | ON | **Analog Stereo** · Sync 1/4 · Fb 25 · Mix 15 |
| REV | ON | **Plate** · Decay 40 · Mix 12 |
| Preset Vol | | **68** |

**Controles deste preset (diferentes do padrão):**
- **Pedal 1 A = WAH · Value (min 0 → max 100)**. O preset já entra no wah.
- **Pedal 1 B = VOL** (pise na ponta para trocar).
- **Wah "estacionado":** deixe o pedal parado **um pouco depois do meio** (Value ~55–65) e toque. Para o "uá-uá", mexa o pedal no ritmo das notas.
- **Sem pedal / pedal ocupado:** deixe o **Value fixo em 60** e não atribua o pedal ao wah. O resultado é o wah estacionado.
- Se o volume pular ao ligar o wah, baixe o **Level do WAH** (50) em vez de mexer no AMP.

- **Se embolar nos riffs graves (Drop B):** suba o Low Cut do CAB para 110–120 Hz antes de mexer no Bass do amp.
- **084 fizz demais?** Baixe o AMP Gain para 70 e suba o DS Gain para 35. A Orange "gosta" de boost.

## Banco 22 · SNUFF (085–088)

| Módulo | **085 · SNUFF CL** (A · azul) | **086 · SNUFF HV** (B · verde) | **087 · SNUFF SL** (C · vermelho) | **088 · SNUFF AMB** (D · roxo) |
|---|---|---|---|---|
| Ideia | Dedilhado limpo dos versos, com chorus e ar | Parte pesada do final: distorção larga, sem "chug" | Solo melódico, sustentado e cantado | Intro/final: clean com rastro grande, swell no pedal |
| WAH | off | off | off (pedal B) | off |
| FX | off | off | off | off |
| GATE | **Compress** · Sustain 40 · Attack 60 · Level 50 · Blend 50 | AI Gate · Gate 30 · Bias 50 | AI Gate · Gate 25 · Bias 50 | **Compress** · Sustain 40 · Attack 60 · Level 50 · Blend 50 |
| DS | off | **MW-808** · Gain 0 · Tone 55 · Level 90 | **MW-808** · Gain 15 · Tone 60 · Level 100 | off |
| AMP | **J120_CL** · Gain 25 · Bass 45 · Mid 50 · Treble 55 · Level 55 · Reso 0 · Pres 50 · Bright 50 | **MES_CH2_AMP** · Gain 45 · Bass 50 · Mid 55 · Treble 55 · Level 55 · Reso 25 · Pres 50 · Bright 50 | **MES_CH2_AMP** · Gain 55 · Bass 50 · Mid 62 · Treble 58 · Level 55 · Reso 20 · Pres 55 · Bright 50 | **J120_CL** · Gain 25 · Bass 45 · Mid 50 · Treble 52 · Level 55 |
| CAB | **J120Rolnd** · Level 80 · Low Cut 90 Hz · High Cut 8 kHz | **MESA_412_57** · Level 80 · Low Cut 90 Hz · High Cut 7 kHz | **MESA_412_57** · Level 80 · Low Cut 100 Hz · High Cut 7,5 kHz | **J120Rolnd** · Level 80 · Low Cut 100 Hz · High Cut 7,5 kHz |
| EQ | off | 100 0 · 200 −1 · 400 −2 · 800 +1 · 1,6k +1 · 3,2k 0 | 100 0 · 200 −1 · 400 −1 · 800 +2 · 1,6k +2 · 3,2k 0 | off |
| MOD | **Chorus Stereo** · Speed 20 · Depth 30 · Mix 25 | off | off | **Tri Chorus** · Speed 15 · Depth 30 · Mix 25 |
| DLY | **Analog Stereo** · Sync 1/4 · Fb 20 · Mix 15 | Analog Stereo · Sync 1/4 · Fb 25 · Mix 12 | **Duck Stereo** · Sync 1/4 · Fb 30 · Mix 22 | **Dtype Stereo** · Sync 1/4D · Fb 45 · Mix 30 |
| REV | **Plate** · Decay 50 · Mix 25 | Plate · Decay 40 · Mix 18 | **Hall** · Decay 50 · Mix 20 | **Cloud** · Mix 40 |
| Preset Vol | 60 | 60 | **68** | 58 |

- **088:** coloque o **VOL antes do DLY/REV** na cadeia, para os rastros continuarem quando você fecha o pedal. Toque a nota com o pedal fechado e abra devagar.
- **BPM do preset:** ajuste ao andamento da música (ou use TAP), porque os delays estão em Sync.

## Banco 23 · SYNYSTER GATES (089–092)

| Módulo | **089 · SG BASE** (A · verde) | **090 · SG LEAD** (B · vermelho) | **091 · SG HARM** (C · vermelho) | **092 · SG CLEAN** (D · azul) |
|---|---|---|---|---|
| Ideia | Base A7X (City of Evil em diante): Bogner, agressivo e brilhante | Lead "Synyster": médio, liso, muito sustain, delay que não embola | O mesmo lead + **segunda voz** (harmonia de quinta) | Clean das baladas, aberto e com chorus leve |
| WAH | off | off (pedal B) | off | off |
| FX | off | off | **Pitch** · High Pitch **+7** · High Level 60 · Low Pitch −12 · Low Level 0 · Dry Level 100 | off |
| GATE | AI Gate · Gate 35 · Bias 50 | AI Gate · Gate 25 · Bias 50 | AI Gate · Gate 25 · Bias 50 | **Compress** · Sustain 40 · Attack 60 · Level 50 · Blend 55 |
| DS | **MW-808** · Gain 0 · Tone 55 · Level 100 | **MW-808** · Gain 10 · Tone 60 · Level 100 | **MW-808** · Gain 10 · Tone 60 · Level 100 | off |
| AMP | **XC_HV** (Bogner Ecstasy) · Gain 55 · Bass 55 · Mid 50 · Treble 60 · Level 55 · Reso 25 · Pres 55 · Bright 50 | **BOG_LEAD2** (Shiva) · Gain 60 · Bass 50 · Mid 60 · Treble 60 · Level 55 · Reso 20 · Pres 55 · Bright 50 | **BOG_LEAD2** · (igual ao 090) | **XC_CL** · Gain 30 · Bass 45 · Mid 55 · Treble 55 · Level 55 |
| CAB | **BGN412V30** · Level 80 · Low Cut 90 Hz · High Cut 8 kHz | **BGN412V30** · Level 80 · Low Cut 100 Hz · High Cut 8 kHz | **BGN412V30** · (igual ao 090) | **FD_TW1971** (U87) · Level 80 · Low Cut 90 Hz · High Cut 8 kHz |
| EQ | 100 +1 · 200 −1 · 400 −3 · 800 0 · 1,6k +2 · 3,2k +1 | 100 0 · 200 −1 · 400 −1 · 800 +2 · 1,6k +2 · 3,2k 0 | (igual ao 090) | off |
| MOD | off | off | off | **Chorus Stereo** · Speed 20 · Depth 25 · Mix 20 |
| DLY | off | **Duck Stereo** · Sync 1/4 · Fb 30 · Mix 22 | Duck Stereo · Sync 1/4 · Fb 30 · Mix 18 | **Dtype Stereo** · Sync 1/4D · Fb 25 · Mix 18 |
| REV | Room · Decay 25 · Mix 8 | **Hall** · Decay 45 · Mix 18 | **Plate** · Decay 40 · Mix 15 (Plate em vez de Hall, para poupar CPU) | **Plate** · Decay 45 · Mix 22 |
| Preset Vol | 60 | **68** | **68** | 60 |

- **089, alternativa "sem amp":** teste **DS = BOG_DS** (simulação do Bogner Uberschall), **AMP desligado** e o mesmo CAB. Muitos usuários acham que soa mais limpo do que empilhar.
- **091, harmonia:** o harmonizador tem **intervalo fixo**. A **quinta (+7)** combina com quase todas as notas da escala menor. Para o efeito "duas guitarras em terças" do A7X, o +7 não acerta todas as notas; teste também **+12** (oitava). Se a voz soar "robótica", arraste o **FX para depois do CAB** na cadeia e confira a CPU (fique abaixo de ~85 %).

## Banco 24 · SLASH (093–096)

| Módulo | **093 · SL BASE** (A · verde) | **094 · SL SOLO** (B · vermelho) | **095 · SL WAH** (C · vermelho) | **096 · SL SWEET** (D · verde) |
|---|---|---|---|---|
| Ideia | Marshall cheio de médio, base de hard rock | Captador do **braço**, mais ganho, delay | Solo com wah aberto/"estacionado" | Crunch leve: abaixe o volume da guitarra para limpar, como no amp valvulado |
| WAH | off (pedal B) | off (pedal B) | **Cry-Wah · ON** · Gain 60 · Level 60 | off |
| FX | off | off | off | off |
| GATE | Soft Gate · Thd baixo | Soft Gate · Thd baixo | Soft Gate · Thd baixo | off |
| DS | off | **MW-808** · Gain 10 · Tone 50 · Level 90 | **MW-808** · Gain 10 · Tone 50 · Level 90 | off |
| AMP | **MAR_METEL** (Marshall 2555 Silver Jubilee) · Gain 45 · Bass 50 · Mid 65 · Treble 55 · Level 55 · Reso 20 · Pres 50 · Bright 50 | **MAR_HV** (2555) · Gain 55 · Bass 45 · Mid 70 · Treble 55 · Level 55 · Reso 20 · Pres 50 · Bright 50 | **MAR_HV** · (igual ao 094) | **MAR_METEL** · Gain 30 · Bass 50 · Mid 60 · Treble 58 · Level 55 · Reso 15 · Pres 50 · Bright 50 |
| CAB | **JVM_1960_57** · Level 80 · Low Cut 80 Hz · High Cut 7,5 kHz | **MAR1960_412** (M160, mais doce) · Level 80 · Low Cut 90 Hz · High Cut 7 kHz | **MAR1960_412** · (igual ao 094) | **JVM_1960_57** · Level 80 · Low Cut 80 Hz · High Cut 8 kHz |
| EQ | off | 100 0 · 200 0 · 400 0 · 800 +2 · 1,6k +1 · 3,2k −1 | (igual ao 094) | off |
| MOD | off | off | off | off |
| DLY | off | **Analog Stereo** · Time ~400 ms (ou Sync 1/4) · Fb 25 · Mix 20 | Analog Stereo · Sync 1/4 · Fb 25 · Mix 18 | Analog Stereo · Sync 1/8 · Fb 15 · Mix 10 |
| REV | Room · Decay 25 · Mix 12 | **Plate** · Decay 40 · Mix 15 | Plate · Decay 40 · Mix 15 | **Spring** · Mix 15 |
| Preset Vol | 60 | **68** | **68** | 60 |

- **095, controles diferentes do padrão:** **Pedal 1 A = WAH Value (0 → 100)** e **Pedal 1 B = VOL**. Assim o preset já entra no wah.
- O "segredo" do Slash é mais **mão e captador do braço** do que pedal: no 094, use o braço com o volume da guitarra no máximo e o tone em ~7.

## Banco 25 · PARAMORE / BASES ROCK (097–100)

| Módulo | **097 · PM DECODE** (A · verde) | **098 · PM CLEAN** (B · azul) | **099 · PM LEAD** (C · vermelho) | **100 · PM CRUNCH** (D · verde) |
|---|---|---|---|---|
| Ideia | Base de *Decode* (trilha de Crepúsculo): distorção moderna e larga, sem excesso de ganho | Clean pop-rock para dedilhados e intros | Riffs e melodias de uma nota (que precisam "furar" a banda) | Base pop punk/rock mais aberta (Misery Business, etc.) |
| WAH | off | off | off (pedal B) | off |
| FX | off | off | off | off |
| GATE | AI Gate · Gate 30 · Bias 50 | **Compress** · Sustain 45 · Attack 60 · Level 50 · Blend 60 | AI Gate · Gate 25 · Bias 50 | AI Gate · Gate 25 · Bias 50 |
| DS | **MW-808** · Gain 0 · Tone 55 · Level 90 | off | **TS-9** (captura) · Gain 10 · Level 85 · Bass 45 · Middle 55 · Treble 55 · Reso 0 · Pres 50 · Bright 100 | **MW-808** · Gain 0 · Tone 55 · Level 90 |
| AMP | **MES_CH2_AMP** · Gain 45 · Bass 50 · Mid 55 · Treble 60 · Level 55 · Reso 20 · Pres 55 · Bright 50 | **VXO_CL** (AC30) · Gain 30 · Bass 45 · Mid 55 · Treble 58 · Level 55 | **J800_DS** · Gain 50 · Bass 45 · Mid 65 · Treble 58 · Level 55 · Reso 15 · Pres 55 | **J800_OD** · Gain 55 · Bass 50 · Mid 60 · Treble 58 · Level 55 · Reso 20 · Pres 50 |
| CAB | **MESA_412_57** · Level 80 · Low Cut 90 Hz · High Cut 8 kHz | **VOX_AC30** (U87) · Level 80 · Low Cut 90 Hz · High Cut 8 kHz | **JVM_1960_57** · Level 80 · Low Cut 100 Hz · High Cut 7,5 kHz | **JVM_1960_57** · Level 80 · Low Cut 90 Hz · High Cut 8 kHz |
| EQ | 100 0 · 200 −1 · 400 −2 · 800 +1 · 1,6k +2 · 3,2k +1 | off | 100 0 · 200 −1 · 400 0 · 800 +2 · 1,6k +2 · 3,2k 0 | off |
| MOD | off | **Chorus Stereo** · Speed 20 · Depth 20 · Mix 15 | off | off |
| DLY | off | **Dtype Stereo** · Sync 1/8 · Fb 20 · Mix 15 | Analog Stereo · Sync 1/8 · Fb 20 · Mix 15 | off |
| REV | Room · Decay 25 · Mix 10 | **Plate** · Decay 45 · Mix 20 | Plate · Decay 40 · Mix 15 | Room · Decay 25 · Mix 10 |
| Preset Vol | 60 | 60 | **66** | 60 |

## Banco 26 · SOLOS DIVERSOS (101–104)

| Módulo | **101 · LD 80s** (A · vermelho) | **102 · LD MODERN** (B · vermelho) | **103 · LD BLUES** (C · vermelho) | **104 · LD EPICO** (D · roxo) |
|---|---|---|---|---|
| Ideia | Hard rock/metal clássico: 5150 com sustain longo | Lead moderno estilo Petrucci: liso, comprimido, preciso | Blues-rock: Marshall + Tube Screamer, dinâmico | Lead "de estádio": sustain enorme, delay pontuado e hall |
| WAH | off (pedal B) | off (pedal B) | off (pedal B) | off |
| FX | off | off | off | off |
| GATE | AI Gate · Gate 25 · Bias 50 | AI Gate · Gate 25 · Bias 50 | off | AI Gate · Gate 20 · Bias 50 |
| DS | **MW-808** · Gain 10 · Tone 55 · Level 100 | **MW-808** · Gain 5 · Tone 60 · Level 100 | **TS8** (captura) · Gain 25 · Level 80 · Bass 45 · Middle 55 · Treble 55 · Reso 0 · Pres 50 · Bright 100 | **MW-808** · Gain 10 · Tone 55 · Level 100 |
| AMP | **EHV5150_DS** · Gain 55 · Bass 50 · Mid 60 · Treble 55 · Level 55 · Reso 20 · Pres 50 · Bright 50 | **HIGIAN** (JP-2C) · Gain 55 · Bass 50 · Mid 60 · Treble 55 · Level 55 · Reso 20 · Pres 50 · Bright 50 | **J800_OD** · Gain 50 · Bass 50 · Mid 60 · Treble 55 · Level 55 · Reso 15 · Pres 50 · Bright 50 | **BOG_LEAD3** (Shiva) · Gain 50 · Bass 50 · Mid 55 · Treble 55 · Level 55 · Reso 20 · Pres 50 · Bright 50 |
| CAB | **G12-EVH** · Level 80 · Low Cut 90 Hz · High Cut 7,5 kHz | **MESA_412_ECM** · Level 80 · Low Cut 100 Hz · High Cut 7,5 kHz | **MAR1960_412** · Level 80 · Low Cut 80 Hz · High Cut 7 kHz | **BGN412V30** · Level 80 · Low Cut 100 Hz · High Cut 7,5 kHz |
| EQ | 100 0 · 200 −1 · 400 0 · 800 +2 · 1,6k +1 · 3,2k 0 | 100 0 · 200 −1 · 400 −1 · 800 +2 · 1,6k +2 · 3,2k 0 | off | 100 0 · 200 −1 · 400 0 · 800 +2 · 1,6k +1 · 3,2k −1 |
| MOD | off | off | off | **Chorus Stereo** · Speed 15 · Depth 15 · Mix 12 |
| DLY | **Analog Stereo** · Sync 1/4 · Fb 30 · Mix 20 | **Duck Stereo** · Sync 1/4 · Fb 35 · Mix 25 | **Analog** · Sync 1/8 · Fb 15 · Mix 15 | **Dtype Stereo** · Sync 1/4D · Fb 40 · Mix 28 |
| REV | Plate · Decay 40 · Mix 18 | **Hall** · Decay 50 · Mix 20 | **Spring** · Mix 18 | **Hall** · Decay 60 · Mix 28 |
| Preset Vol | **68** | **68** | **66** | **66** |

---

## Afinações: tocar sem reafinar a guitarra (Pitch shifter no FX)

Os tabs da internet **não concordam** sobre algumas afinações, então confira com a gravação. O mais citado:

| Música | Afinação mais citada | Se sua guitarra está em… | FX → Pitch shifter |
|---|---|---|---|
| *Before I Forget* (Slipknot) | **Drop B** (B F# B E G# C#) | Drop D | **Semi −3** |
| *Snuff* (Slipknot) | **C# padrão** (a maioria dos tabs) | E padrão | **Semi −3** |
| *Decode* (Paramore) | **Drop D** (o tab mais visto; alguns dizem Drop C#) | Drop D | nada · se for Drop C#: **Semi −1** |

- O Pitch shifter custa ~12 % de CPU e soa melhor em riffs e notas do que em acordes abertos. **Para tocar muito Slipknot, o ideal é uma guitarra afinada em Drop B** (de preferência com cordas mais grossas, 011–056 ou 012–056).
- Faça **cópias** dos presets com o Pitch shifter (ex.: `081` → `JR RECTO -3`) em vez de mudar o original.

### Guitarra em afinação padrão (E) → *Before I Forget* (Drop B) · 06/12/2026

O usuário toca em **E padrão**. Só o Pitch shifter **não basta**: com Semi −3, o E padrão vira **C# padrão** (C# F# B E G# C#), mas a 6ª corda precisa ser **B**, e não C#. Sem isso, os power chords de um dedo da tab não funcionam.

**Receita (2 passos):**
1. **Na guitarra:** afine **só a 6ª corda** de E para **D** (Drop D). Use o afinador da pedaleira (segure FS1+FS2) até aparecer **D**.
2. **Na pedaleira:** cópias com **FX = Pitch shifter · Semi −3**, FX no início da cadeia (antes do GATE/DS):

| Nova posição | Cópia de | Nome | Mudanças em relação ao original |
|---|---|---|---|
| **108** | 081 JR RECTO | `BIF RIFF -3` | FX **ON** · Pitch shifter · Semi **−3** · CAB Low Cut **110 Hz** |
| **109** | 083 BIF SOLO (v2, com wah) | `BIF SOLO -3` | FX **ON** · Pitch shifter · Semi **−3** · CAB Low Cut **110 Hz** |

- **Resultado:** Drop D com −3 = **Drop B** (B F# B E G# C#), igual à tab, e você toca nos mesmos trastes da tab.
- **Low Cut mais alto:** o som fica 3 semitons mais grave, então o grave embola mais fácil.
- **Limites:** o pitch digital tem um pouco de latência e um leve "sintético", principalmente em acordes. Com distorção ele disfarça bem. Para tocar Slipknot com frequência, a afinação real em Drop B (com cordas mais grossas) soa melhor.
- **Lembrete:** ao voltar para as outras músicas, afine a 6ª corda de volta para **E**.

## Onde ficam os seus presets favoritos de fábrica

Ficam onde estão (001–080). Se quiser, me diga **quais são** e eu monto um banco "favoritos" ao lado deste pack (ex.: banco 27, posições 105–108), copiando-os com **Save preset to** no editor, sem apagar o original.

## Checklist depois de montar

- [ ] Volume igualado entre bases (60) e solos (66–68), **no volume real**
- [ ] Gate ajustado com a sua guitarra (sem cortar sustain)
- [ ] BPM/TAP conferido nos presets com delay em Sync
- [ ] CPU abaixo de ~85 % (091 e 104 são os mais pesados)
- [ ] Export final: `packs/Rock-Metal v1`
