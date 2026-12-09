# 107 · LD CHERRY · solo pesado, liso e "cantado"

> Criado em 06/12/2026 · MK-300 firmware V076 · conjunto **AM4**.
> Valores são **ponto de partida**. Ajuste ao ouvido, no volume real.

| Campo | Valor |
|---|---|
| **Nome na pedaleira** | `LD CHERRY` |
| **Posição** | 107 · Banco 27 · C · LED **vermelho** |
| **Referência** | Solo de *Cherry Cigarettes* (Simon Eichinger, 2023). Ele é artista Ibanez (RG, PIA). O amp e os pedais dele **não são públicos**, então este é um timbre "na mesma linha", não uma cópia. |
| **Ideia** | Lead com bastante sustain, médio cheio e agudo **macio**: pesado sem ser rasgado, limpo de chiado, com delay e reverb que dão espaço sem embolar. |
| **Guitarra** | Superstrat: humbucker na ponte, mini humbucker no meio e no braço. Valores pensados para o **humbucker da ponte**. Para o braço, veja "Ajustes rápidos". |

## Onde achar cada modelo (como aparece na tela)

| Módulo | Procure por |
|---|---|
| DS | `2TS8` |
| AMP | `88BOG_SOLO` (alternativa: `87BOG_LEAD3`) |
| CAB | `32BGN412V30`: fica entre `31Marshall_Bo` e `33MESA_LS` |

## Cadeia e valores

Ordem: WAH → FX → GATE → DS → AMP → CAB → EQ → MOD → REV → DLY → VOL (ordem padrão do app)

| # | Módulo | Ligado? | Modelo | Valores |
|---|---|---|---|---|
| 1 | WAH | off (pedal B) | Cry-Wah | Gain 60 · Level 60 (padrão do pack) |
| 2 | FX | **ON** | **Compress** | Sustain 30 · Attack 60 · Level 50 · Blend 40 |
| 3 | GATE | ON | **AI Gate** | Gate 20 · Bias 50 · Detect Input |
| 4 | DS | ON | **TS8** (captura, aparece como `2TS8`) | Gain 10 · Level 90 · Bass 40 · Middle 60 · Treble 45 · Reso 0 · Pres 50 · Bright 100 |
| 5 | AMP | ON | **BOG_SOLO** (Bogner Shiva) | Gain 50 · Level 55 · Bass 50 · Middle 62 · Treble 50 · Reso 10 · Pres 45 · Bright 70 |
| 6 | CAB | ON | **BGN412V30** | Level 80 · Low Cut 100 Hz · **High Cut 6,5 kHz** |
| 7 | EQ | ON | Guitar EQ 6 | 100 −1 · 200 0 · 400 0 · **800 +2** · 1,6k +1 · **3,2k −2** |
| 8 | MOD | off | | |
| 9 | DLY | ON | **Duck Stereo** | Sync **1/4** · Fb 30 · Mix 25 |
| 10 | REV | ON | **Hall** | Decay 50 · Mix 18 |
| 11 | VOL | ON | | Pedal 1 A |
| — | Preset Vol | | | **66** (≈ +2 dB acima das bases em 60) |

**Controles:** padrão do pack (Pedal 1 A = VOL · Pedal 1 B = Cry-Wah · KNOB1 = AMP Gain · KNOB2 = REV Mix · KNOB3 = DLY Mix · CtrlA = DS on/off · CtrlB = DLY on/off).
**BPM:** o delay está em Sync. Ajuste o BPM do preset ao andamento da música, ou use o TAP.

## Por que assim (e por que não vai ficar estridente)

- **BOG_SOLO com Gain 50:** o ganho fica no ponto em que as notas sustentam, mas o acorde ainda soa separado. Se passar disso, o timbre fica "rasgado".
- **TS8 com Gain baixo e Bass 40:** é o boost clássico de solo. Firma o grave e põe o médio na frente, que é o que faz a guitarra "cantar".
- **Agudo contido em 4 lugares:** Treble 45 no DS, Bright 70 e Pres 45 no amp, High Cut 6,5 kHz no CAB e −2 em 3,2 kHz no EQ. Esse é o "fizz" que incomodou no Débil Metal.
- **Compressor suave (FX):** deixa as notas com volume parecido e ajuda o legato. O FX deixa de ficar livre para o Pitch shifter, mas um preset de solo raramente precisa dele.
- **Gate baixo (20):** segura o chiado sem cortar o fim das notas longas.
- **Duck Delay:** o eco abaixa enquanto você toca e aparece nas pausas, então as frases rápidas não embolam.

## Ajustes rápidos

| Se… | Faça |
|---|---|
| Tocar no **mini humbucker do braço** | AMP Gain +5 e Bass −5 (o braço já é mais "gordo"). Faça uma cópia `LD CHERRY N` se usar muito. |
| Ainda **agudo demais** | AMP Bright 60 → depois CAB High Cut 6 kHz. Não mexa no Treble primeiro: ele tira o brilho bom também. |
| **Sem sustain** suficiente | DS Gain +10 (mantenha o AMP). Ou Compress Sustain 40. |
| **Chiado** com a guitarra parada | Gate +5. Se cortar o fim das notas, volte. |
| Delay **sobrando** | Mix 18 (ou KNOB3). Em músicas lentas, teste Sync **1/4D**. |
| Som **"fechado"/abafado** | Bright 85 e CAB High Cut 7 kHz. |
| Quer **mais pesado** | Troque o AMP por **BOG_LEAD3** com os mesmos valores (mais sustain). |

## Notas
- O que funcionou:
- O que ainda melhorar:
- Volume de referência conferido? ( ) sim: em que situação:
- **Correção 07/12/2026 (base de dados V076, doc 18):** o Compress agora mostra **Sustain · Attack · Level · Blend**, como na tela ("Wet Level" não existe). Saíram "HP 200 Hz · LP 5 kHz" do REV: na tela, High Pass e Low Pass vão de **0 a 100** e não mostram Hz; deixe no padrão do modelo (o print mostrou High Pass 60 · Low Pass 65). A ordem da cadeia agora é a padrão do app (REV antes do DLY).
