# 06 · Efeitos e parâmetros, módulo por módulo

Base: documento oficial **"MK-300 Effects Description"** (83 páginas, março/2026, firmware V69+), cópia em `referencias-oficiais/MK-300 Effects Description (oficial).pdf`, complementado pelas release notes até a V076.
Lista dos amps, drives e cabs com a referência real de cada um: [07a](07a-lista-de-modelos-de-fabrica.md).

> **Fonte principal desde 07/12/2026: [18 · Base de dados da MK-300 (V076)](18-base-de-dados-mk300.md)**, montada a partir dos prints do app. Se este documento e o doc 18 discordarem, **vale o doc 18** (a tela da pedaleira).
> Na tela do app, a ordem padrão da cadeia é **WAH → FX → GATE → DS → AMP → CAB → EQ → MOD → REV → DLY → VOL**.

> **Não existe um módulo COMP separado.** Os compressores ficam no **FX** e também no **GATE** (dá para usar o GATE como compressor e o FX para outra coisa).
> **Sync / Sync BPM** (em efeitos com velocidade ou tempo): quando está ligado, a velocidade segue o **BPM do preset** (ou o Global BPM) e aparece em figuras musicais. Na V076 (conferido na tela em 08/12/2026) as opções são, nesta ordem: **1/4, 1/8D, 1/4T, 1/8, 1/16D, 1/8T, 1/16, 1/32D** (D = pontuada, T = tercina). **Não existem 1/2 nem 1/4D.** Com Sync Off, o Time do DLY aparece em segundos (0,000 a 2,000).
> **Mix** = proporção entre o som com efeito e o som original. **Level** = volume de saída do módulo.

---

## WAH (6 modelos)

| # | Modelo | Caráter | Parâmetros |
|---|---|---|---|
| 1 | **X-Wah** | Graves e médios; som transparente e liso, claro mesmo no extremo | Value, Gain, Level |
| 2 | **Funk-Wah** | Age nos agudos; marcante sem atropelar | Value, Gain, Level |
| 3 | **Slide-Wah** | Com ganho alto, penetrante e com agudo "doce" | Value, Gain, Level |
| 4 | **Cry-Wah** | Graves e médios, neutro, "vocal", clássico do funk (estilo Crybaby) | Value, Gain, Level |
| 5 | **Wah-Wah** (auto) | Wah automático em ciclo | Speed, Q, Mix, Width, Level, Sync, Sync BPM |
| 6 | **Sense-Wah** | Reage à força da palhetada (envelope filter / "touch wah") | Sense, Attack, Q, fPeak, Mix, Width, Level |

- **Value** = posição do pedal (centro e faixa de frequência). É o parâmetro que você liga ao **Pedal 1 B**.
- **Gain** = intensidade do wah; **Q** = largura do pico (alto = mais "nasal"); **Width** = largura da varredura.
- **Sense** = sensibilidade à palhetada; **Attack** = rapidez da reação; **fPeak** = realimentação/ressonância da varredura.

## FX (módulo multiuso)

| # | Modelo | Para que serve | Parâmetros |
|---|---|---|---|
| 1 | Wah-Wah (auto) | Auto-wah | Speed, Q, Mix, Width, Level, Sync |
| 2 | **Lofi** | Som velho, de fita ou rádio | Bit (menor = mais sujo), filter, Level |
| 3 | Sense-Wah | Touch wah | Sense, Attack, Q, fPeak, Mix, Width, Level |
| 4 | **Boost** | Boost limpo | Gain, Level |
| 5 | **A Boost** | Boost com ênfase nos **agudos** | Gain, Bass, Mid, Treble, Level |
| 6 | **E Boost** | Boost com ênfase nos **médios** (estilo solo) | Gain, Bass, Mid, Treble, Level |
| 7 | **B Boost** | Boost com ênfase nos **graves** | Gain, Bass, Mid, Treble, Level |
| 8 | **Boost ED** | Boost com saturação | Gain, **Grit**, Level |
| 9 | **Compress** | Compressor simples | **Sustain** (quantidade), **Attack**, **Level**, **Blend** ✔ tela |
| 10 | **Compress Pro** | Compressor completo | Ratio, Gain, Knee, Thd, Attack, Level ❓, Blend (o PDF diz "Wet Level"; a confirmar na tela) |
| 11 | **F Compress** | Compressor completo com tom | Ratio, Gain, Knee, Thd, Attack, **Tone**, Level ❓, Blend (o PDF diz "Wet Level"; a confirmar na tela) |
| 12 | **Pitch** | Harmonizador de 2 vozes | High Pitch, Low Pitch, High Level, Low Level, Dry Level |
| 13 | **Octave** | Oitava acima e abaixo | High Level, Low Level, Dry Level |
| 14 | **Ring** | Modulador em anel (som de sino, metálico) | Freq, Mix |
| 15 | **Pitch shifter** (V067) | **Transpor**: baixar/subir o tom | **Semi** (semitons: −24 a +24) |
| 16 | **Whammy** (V071) | Pitch pelo pedal | Modos **Oct1 / Oct2 / MBody** (Mix só no MBody). Veja [04](04-pedais-expressao.md#whammy-fx--whammy-em-detalhe) |

> Ordem e nomes conferidos nos prints do app V076 (07/12/2026). Os parâmetros sem ✔ vêm do PDF oficial.

**Compressor, como ajustar:**
- **Sustain/Ratio** = quanto comprime. **Thd** = a partir de que volume começa a comprimir.
- **Attack** maior = deixa passar o "ataque" da palhetada antes de comprimir (mais **punch**). Attack menor = mais "esmagado".
- **Knee** maior = compressão mais suave. **Blend** = mistura com o sinal original (compressão paralela: **Blend 50–70 % soa natural**).
- Clean worship / dedilhado: Compress, Sustain médio, Attack médio-alto, Blend ~60 %.

**Baixar o tom com o "Pitch":** Low Pitch = −1, High Pitch = 0/1, **Low Level 100**, **High Level 0**, **Dry Level 0**. A dica é de usuário; o Pitch Shifter (Semi) é mais simples.

## GATE (8 modelos)

| # | Modelo | Parâmetros | Observação |
|---|---|---|---|
| 1 | **AI Gate** | **Gate** (limiar), **Bias** (padrão **0**), **Detect** ✔ tela | Gate por IA. **Bias** faz o gate se "antecipar" ao ruído |
| 2 | **Soft Gate** | Thd | Atenua suavemente abaixo do limiar |
| 3 | **Hard Gate** | Thd | Corta seco abaixo do limiar (high gain, staccato) |
| 4 | **Pro Gate** | Att, Rel, Thd, Kw, Ratio | Completo: **Rel** curto = o ruído some mais rápido; **Kw** = zona de transição |
| 5–7 | Compress / Compress Pro / F Compress | (como no FX) | Use o GATE como compressor se o FX estiver ocupado |
| 8 | **AI Ms Gate** (V060) | Gate, Bias | Algoritmo estatístico |

> **Não existe "AI Ms Gate Gen2" na V076.** Ele não aparece na lista do app nem no editor M-EFCS (conferido em 07/12/2026).

- **V075:** todos os gates ganharam o parâmetro **Detect**, que escolhe o sinal que abre o gate (**Input** = entrada, ou **PreGate**). Com o gate **depois** do drive e Detect = Input, o gate "ouve" a guitarra limpa e decide melhor.
- **Regra prática:** o limiar deve estar só acima do chiado com a guitarra parada. Alto demais corta o sustain das notas.

## DS (40 modelos + 12 "white-box" MW)

O DS tem **dois tipos de modelo, com parâmetros diferentes** (conferido na pedaleira, V076, em 06/12/2026):

| Tipo | Modelos | Parâmetros (ordem na tela) |
|---|---|---|
| **Capturas** (conjunto AM4, 40 modelos) | BLUES_OD, TS8, **DS1**, TS-9, RAT, M90S… (lista em [07a](07a-lista-de-modelos-de-fabrica.md#ds-40--am4)) | **Gain · Level · Bass · Middle · Treble · Reso · Pres · Bright**: iguais aos de um AMP. **Não têm Tone.** |
| **White-box MW** (12 modelos, V073) | MW-808, MW-DS1, MW-RAT… (tabela abaixo) | Os do pedal real: **Gain · Tone · Level** e outros (veja a tabela) |

- **A tela mostra o número antes do nome:** `3DS1` é o modelo nº 3, **DS1** (Boss DS-1, captura). Desde a V074 a lista também mostra o tipo do modelo.
- **Valores neutros de uma captura** (soa como foi gravada): Bass/Middle/Treble **50**, **Reso 0 · Pres 50 · Bright 100** (nota oficial da V067). Bright abaixo de 100 **escurece**. O Reso padrão é 0 desde a V075.
- **Equivalente do "Tone" numa captura:** use **Treble** (e Bright para o agudo mais alto). Exemplo: "Tone 55" ≈ Treble 55 com o resto neutro.

**Como usar o DS:**
- **Boost na frente do amp** (o clássico): MW-808 (Gain 0–20, Tone a gosto, Level alto) ou as capturas TS8/TS-9 (Gain 0–20, Level alto, Bass 40–45 para apertar o grave, Treble a gosto). Aperta os graves e empurra o amp. Ótimo para solos.
- **Drive como fonte de distorção** com um amp limpo (estilo pedalboard): BLUES_OD, SuperOD, MW-GOLD, MW-OCD.
- **Clean boost:** CL_BOOST, SUPA_1, MW-XEP.
- **Captura de pedal** (AM4/NAM) também entra aqui.

### DS – os 12 drives MW (white-box, V073)

Modelos "white-box", modelados pelo circuito (veja `referencias-oficiais/MK300 NEW DS LIST.pdf`):

| Nº | Nome | Baseado em | Parâmetros (faixa · padrão) |
|---|---|---|---|
| 1 | MW-808 | Ibanez TS808 | Gain 0–100 · 0 / Tone · 50 / Level · 100 |
| 2 | MW-GOLD | Klon Centaur | Gain · 50 / Tone · 50 / Level · 70 |
| 3 | MW-OCD | Fulltone OCD | Gain · 50 / Tone · 50 / Type LP–HP · LP / Mode 1–2 · 1 / Level · 70 |
| 4 | MW-SD1 | BOSS SD-1 | Gain · 50 / Tone · 50 / Level · 70 |
| 5 | MW-DS1 | BOSS DS-1 | Gain · 70 / Tone · 50 / Level · 50 |
| 6 | MW-RAT | ProCo RAT | Gain · 50 / Filter · 40 / Level · 60 |
| 7 | MW-XEP | Xotic EP Booster | Gain · 50 / Boost ON/OFF · OFF / Bright ON/OFF · OFF |
| 8 | MW-FACE | Arbiter Fuzz Face | Fuzz · 90 / Level · 50 |
| 9 | MW-HRZ | Horizon Precision Drive | Gain · 20 / Attack 1–6 · 3 / Bright · 50 / Gate · 0 / Gate Mode 1–2 · 1 / Level · 100 |
| 10 | MW-EQP | EarthQuaker Plumes | Gain · 0 / Tone · 50 / Level · 100 / Mode 1–3 · 1 |
| 11 | MW-MUFF | Electro-Harmonix Big Muff Pi | Sustain · 80 / Tone · 50 / Level · 50 |
| 12 | MW-B7000 | Darkglass B7K Ultra (baixo) | Gain, Level, Blend, Grunt 1–3, Attack 1–3, Master, Bass, LoMid Freq 1–3, LoMid, HiMid Freq 1–3, HiMid, Treble |

- **MW-HRZ** é o "boost moderno" para high gain: Attack muda o ataque e Gate tem noise gate embutido.
- **MW-EQP** (Plumes) é um TS moderno e versátil: Mode 1 = mais limpo/aberto, 3 = mais clipping.

## AMP (120)

- **Parâmetros:** **Gain, Level, Bass, Middle, Treble** + **Reso** (grave/ressonância), **Pres** (presença, agudos altos), **Bright** (brilho). Os três últimos existem desde a V063. Para capturas AM4 soarem como gravadas: **Reso 0, Pres 50, Bright 100** (Bright menor escurece). As fichas deste guia escrevem "Mid" para o **Middle**.
- Os 120 modelos são capturas ANN: **1–100 guitarra, 101–120 baixo** no conjunto AM4. Veja [07a](07a-lista-de-modelos-de-fabrica.md#amp-120--am4-1100-guitarra-101120-baixo).
- **Os EQs do amp interagem com o ganho**, como num amp real: o Middle muda o "corpo" e o Gain muda a compressão.
- Capturas "_FG / _57 / _ECM / full rig" já têm caixa: **desligue o CAB**.

## CAB (100)

- **Parâmetros (tela V076):** **Level, Low Cut, High Cut** (em Hz; o print mostrou 68 · 20 · 11.7K). O app **não** mostra IR Mix. Exemplo de usuário: "Level 80, Low cut 110 Hz, High cut 9 kHz".
- **1–80 guitarra, 81–100 baixo** (conjunto AM4). Cada um com gabinete + falante + microfone (SM57, MD421, U87, M160, MC834). Veja [07a](07a-lista-de-modelos-de-fabrica.md#cab-100--am4-180-guitarra-81100-baixo).
- **Microfones:** **SM57** = médios presentes, clássico de rock; **MD421** = mais encorpado e com graves; **U87** (condensador) = aberto e detalhado, ótimo para cleans; **M160** (fita) = suave e escuro; **MC834** = condensador brilhante.
- IR de terceiros: WAV mono, 44,1 kHz, 24 bits, 1024/2048 amostras. Arquivos de 48 kHz são reamostrados; **32-bit float falha** ("device is busy or the preview operation failed"). Converta para 24 bits.

## EQ (3 tipos)

| Tipo | Bandas | Uso |
|---|---|---|
| **Guitar EQ 6** | 100, 200, 400, 800 Hz, 1,6 kHz, 3,2 kHz | O mais prático para guitarra |
| **Bass EQ 7** | 50, 120, 400, 500, 800 Hz, 4,5 kHz, 10 kHz | Baixo |
| **Normal EQ 10** | 31,25 · 62,5 · 125 · 250 · 500 Hz · 1 · 2 · 4 · 8 · 16 kHz | Gráfico geral de 10 bandas |

**O que cada região faz na guitarra (resumo do manual oficial):**
- **100 Hz:** corpo e "peso". Em excesso fica embolado e retumbante.
- **200 Hz:** calor. Em excesso fica "abafado" (região que costuma valer a pena cortar um pouco).
- **400 Hz:** espessura e textura. Em excesso soa "caixa de papelão".
- **800 Hz:** médios; presença na mixagem e "voz" da guitarra.
- **1,6 kHz:** ataque e definição; é onde a guitarra "aparece" na banda.
- **3,2 kHz:** brilho e clareza. Em excesso fica estridente.

**Dica:** EQ **depois do CAB** = ajuste final de timbre. EQ **antes do AMP** = muda como o amp distorce (tirar grave antes do drive deixa o high gain mais firme).

## MOD (20 modelos)

| # | Modelo | Parâmetros | Para que serve |
|---|---|---|---|
| 1 | Chorus | Speed, Depth, Mix, Sync | Engrossa e "abre" o clean |
| 2 | Tri Chorus | Speed, Depth, Mix | Chorus triplo, mais denso e rico |
| 3 | Flanger | Speed, Depth, Fb, Mix | "Avião a jato" |
| 4 | Tri Flanger | Speed, Depth, Fb, Mix | Flanger triplo |
| 5 | Tremolo | Speed, Depth, Level | Pulsação de volume |
| 6 | Tri Tremolo | Speed, Depth | Tremolo com padrão mais complexo |
| 7 | Opto Tremolo | Speed, Depth | Tremolo "vintage Fender" (óptico) |
| 8 | Phaser | Speed, MidCut, Reso, Fb | Phaser clássico (funk, anos 70) |
| 9 | Vibrato | Speed, Depth | Variação de afinação |
| 10 | Tri Vibrato | Speed, Depth | Vibrato triplo |
| 11 | Opto Vibrato | Speed, Depth | Vibrato óptico |
| 12 | Univibe | Speed, Depth, Mix | Uni-Vibe (Hendrix, Gilmour) |
| 13 | Tri Univibe | Speed, Depth, Mix | Univibe triplo |
| 14 | Autofilter | Speed, Min, Max, Mix, Fb | Filtro automático (funk, eletrônico) |
| 15 | **Phaser Stereo** | Speed, Stage, Regen, Mix | Estéreo (V063) |
| 16 | **Flanger Stereo** | Speed, Depth, Regen, Mix, Jet | Estéreo; **Jet** = efeito jato |
| 17 | **Vibe Stereo** | Speed, Regen, Mix | Estéreo |
| 18 | **Chorus Stereo** | Speed, Depth, Mode (Harm/Sin…), Mix | **Ótimo para clean em estéreo** |
| 19 | **Tremolo Stereo** | Speed, Depth, Mode (Sin/Tube…) | Tremolo estéreo |
| 20 | **Vibrato Stereo** | Speed, Depth, Bits, Mix | Vibrato estéreo |

Quase todos têm **Sync / Sync BPM**. **CtrlB = TAP** dentro do módulo.

## DLY (27 modelos: 13 mono + 14 estéreo)

**Parâmetros comuns:** **Time** (tempo entre repetições) ou Sync (figura musical), **Fb** (feedback = número de repetições), **Mix**. A tela do Clean mostra **Time (1/4) · Fb · Mix · Sync**.

> **Tail não é parâmetro do preset.** É **global**: **Glob → TAIL → Delay / Reverb → OFF / Auto / Force**.

| # | Modelo | Caráter | Parâmetros extras |
|---|---|---|---|
| 1 | **Clean** | Digital limpo e fiel | — |
| 2 | **Modern** | Digital com toque de phaser | Mod |
| 3 | **Echo** | Eco "natural" | — |
| 4 | **Analog** | Analógico (BBD), repetições escuras e quentes | — |
| 5 | **Duck** | **Ducking**: abaixa as repetições enquanto você toca e sobe nas pausas. **Ideal para solos e louvor** (não embola) | Release, Speed, Depth (chorus) |
| 6 | **Dtype** | **Tape** (fita), com desgaste e oscilação | Grit, Speed, Depth |
| 7 | Tremolo | Delay + tremolo | Pattern, Speed, Depth |
| 8 | Filter | Delay com filtro em movimento | Filter, Speed, Depth |
| 9 | **Dual** | Duas linhas de delay | T-Mode, Speed, Depth |
| 10 | Lofi | Repetições sujas e vintage | Grit, Speed, Depth |
| 11 | **Pattern** | 15 padrões rítmicos de repetição | Pattern, Speed, Depth |
| 12 | **Ice** | Repetições com **pitch** (oitava, efeito "cristal") | Pitch, Mod |
| 13 | **Reverse** | Delay ao contrário | Phaser |
| 14 | **PingPong Stereo** | Repetições alternando entre L e R | — |
| 15–27 | Clean/Modern/Echo/Analog/Duck/Dtype/Tremolo/Filter/Dual/Lofi/Pattern/Ice/Reverse **Stereo** | Versões estéreo | Tremolo Stereo tem **Dive** |

**Tempos úteis (Sync):**
- **Colcheia pontuada (1/8D):** o delay "The Edge" / worship rítmico, que preenche os espaços. (A V076 não tem 1/4D.)
- **1/4:** eco simples no tempo.
- **1/8:** "slapback" rítmico.
- **Slap:** Time curto (80–130 ms), Fb 0–10 %, Mix 20–30 % (country, rockabilly).
- **Ambiente:** 1/4 ou 1/8D, Fb 40–60 %, Mix 25–35 %, junto com reverb longo.

## REV (18 modelos: 9 mono + 9 "stereo")

**Parâmetros comuns:** **Decay** (duração), **Mix**, **High Pass** e **Low Pass** (só no som do reverb; na tela vão de **0 a 100**, sem Hz; o print mostrou 60 · 65), **Mod Depth** (leve oscilação, som "vintage/lush"). Na lista do app, cada um dos 9 tem uma versão "… stereo" logo depois dos mono. Tail é global (Glob → TAIL).

| # | Modelo | Caráter | Extras |
|---|---|---|---|
| 1 | **Room** | Sala pequena, natural | — |
| 2 | **Hall** | Salão grande e amplo (pesa na CPU) | — |
| 3 | **Plate** | Placa metálica: brilhante e denso, o clássico de estúdio | — |
| 4 | **Spring** | Mola de amp (surf, vintage) | **Combs** (número de molas) |
| 5 | **Shimmer** | Reverb com **pitch** (oitava acima): som "angelical", pad de louvor | Tone, **Pitch** |
| 6 | **Bloom** | Ambiente enorme, que cresce (o mais pesado) | Tone, Lend, Length |
| 7 | **Cloud** | Ambiente gigante, "nuvem" que vem de todos os lados | **Diff** (difusão) |
| 8 | Lofi | Reverb sujo, vintage | Sample Rate, Noise Level |
| 9 | **Swell** | O reverb **entra gradualmente** atrás da nota. Com Dry baixo e RiseTime 0, imita cordas | **RiseTime** |

**Dicas:**
- **Cortar graves e agudos do reverb** deixa o reverb grande sem embolar e sem chiar; é o segredo de "ambient limpo". Na V076, High Pass e Low Pass vão de **0 a 100** e o valor em Hz de cada número **não está documentado**. Ajuste ao ouvido a partir do padrão (60 · 65). Provavelmente subir o High Pass limpa graves e descer o Low Pass tira brilho, mas o sentido ainda não foi confirmado: teste ouvindo.
- Igreja (sala já reverberante): Room/Plate com Mix baixo nas bases. Shimmer/Cloud/Bloom só para pads e momentos de ambiente.
- CPU: Bloom estéreo é o mais pesado (~20 %), seguido de Hall.

## VOL

- **Volume** (VOL): volume do módulo, normalmente controlado pelo **Pedal 1 A**. Para "swell" ou corte geral.

## Consumo de CPU (medido por usuário, como referência)

| Bloco | CPU aproximada |
|---|---|
| AMP (captura) | ~30 % |
| DS (captura) | ~30 % |
| CAB | 5–7 % |
| Octave / Pitch Shifter / Whammy | 11–12,5 % |
| Reverbs | 10–22 % (Bloom estéreo é o mais pesado) |
| Delays | 5–12 % |
| MOD | 2,5–5 % |

Total recomendado: **abaixo de ~85–90 %**.

**Latência (informação da M-VAVE, V064):** ~3 ms em bypass; até ~5 ms com **DS, AMP e CAB lado a lado** na cadeia. Cada um desses blocos separado dos outros acrescenta ~2 ms. **Mantenha DS → AMP → CAB juntos.**

Fontes: `referencias-oficiais/MK-300 Effects Description (oficial).pdf`; `MK300 NEW DS LIST.pdf`; release notes V060–V076; VGuitarForums (thread MK-300, CPU e latência); guitarristas.info (p.33, p.82).
