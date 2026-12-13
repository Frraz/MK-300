# 15 · Guia de criação de timbres

> **Quer imitar uma música?** Siga a receita do [24](24-da-musica-ao-preset.md), que compara com a guitarra da gravação. Este doc serve para timbres de uso geral e para o ponto de partida.

> As receitas são **pontos de partida**. Valores de 0 a 100, salvo indicação. Ajuste ao ouvido, à guitarra e ao lugar.
> **Regra desde 07/12/2026: todo preset é conferido contra a [base de dados V076 (doc 18)](18-base-de-dados-mk300.md)** antes de ir para a pedaleira. Só usar modelos e nomes de parâmetro que aparecem lá, escritos como na tela; itens marcados ❓ precisam de confirmação na tela. As fichas em `meus-timbres/` passam pelo validador:
> Os presets dos bancos ficam em `presets/presets.json` e são editados no **app** ([start.md](../start.md)): o editor valida cada um ao vivo contra a base V076 (modelo, nome e formato de cada parâmetro) e **não deixa salvar com erro**. Fichas feitas à mão: `docs/base-de-dados/validar.js` → precisa dar **0 erro(s)**.
> Antes de começar: **pedal calibrado**, **Global EQ do ambiente** carregado e o preset começando de um **template** (veja [14](14-organizacao-de-presets.md)).

## O método, em 10 passos

1. **Defina o objetivo.** Qual música ou momento? Referência de artista? Onde vai soar (PA, fone, amp)? Anote na ficha (`templates/ficha-de-timbre.md`).
2. **Comece do zero ou do template**: todos os módulos desligados. Preset Vol de partida conforme o tipo (tabela em [Calibrado no meu equipamento](#calibrado-no-meu-equipamento)).
3. **Nível de entrada:** toque forte e confira o medidor de entrada. Ajuste o **Input Gain** (GLOB) para não estourar. Com captadores ativos, use menos ganho.
4. **AMP + CAB primeiro** (é 80 % do timbre). Escolha o amp pela família (veja [07](07-amps-cabs-ir-nam.md#escolher-amp-e-cab-guia-prático)). Gain baixo, Bass/Mid/Treble em 50 e Reso 0, Pres 50, Bright 50. Troque o **CAB** até o som "assentar". Mude o **microfone** (SM57 → MD421 → U87) antes de mexer muito no EQ.
5. **Ganho na medida certa:** quase sempre **menos ganho do que você imagina**, sobretudo tocando com banda. Para mais saturação sem embolar, use um **boost (TS/MW-808) com Gain baixo e Level alto** na frente do amp em vez de aumentar o Gain do amp.
6. **Corte antes de reforçar:** Low Cut no CAB (70–110 Hz) e High Cut (6–9 kHz). Depois, o EQ do amp. O **EQ do preset** (Guitar EQ 6) entra só para o detalhe final.
7. **Dinâmica:** GATE só se houver chiado (AI Gate com limiar baixo). Compressor (FX) para clean/dedilhado ou funk.
8. **Ambiência:** MOD, depois REV e DLY (no app o REV vem antes do DLY). Comece com **Mix baixo** (DLY 15–25 %, REV 15–25 %) e suba aos poucos. **Corte grave e agudo do reverb** com High Pass e Low Pass. Na V076 eles vão de **0 a 100** (sem Hz): parta do padrão (60 · 65) e ajuste ao ouvido.
9. **Controles:** atribua Pedal 1 A/B, KNOB1–3 e footswitches (CtrlA = drive, CtrlB = delay, por exemplo). O **Tail** não é do preset: é global (**Glob → TAIL → Delay / Reverb**), configurado uma vez.
10. **Volume e teste real:** iguale o **Preset Vol** com o resto do banco, teste **no volume e no lugar real**, salve, preencha a ficha e exporte. Com a ficha no app, a aba **Pedaleira** gera o `.dzh` para importar (veja [19](19-formato-dzh.md)).

> **Regra de ouro:** ajuste o timbre **no volume em que você vai tocar**. Timbres feitos baixinho no fone soam embolados e ásperos alto no PA.

---

## Receitas para igreja / ao vivo

### 1. Clean worship cristalino (A · azul)
- **FX:** Compress: Sustain 45, Attack 60, Level 50, Blend 60.
- **AMP:** FD_CH1 (Fender '65 Twin) ou J120_CL (JC-120). Gain 25, Bass 45, Mid 55, Treble 60, Level 55.
- **CAB:** FD_TW1971 (Twin + U87) ou DELUXE REV. Low Cut 90 Hz, High Cut 8 kHz.
- **MOD:** Chorus Stereo, Speed 25, Depth 30, Mix 25 (opcional).
- **DLY:** Dtype ou Analog Stereo, **Sync 1/8D**, Fb 25, Mix 18.
- **REV:** Plate ou Room, Decay 40, Mix 20, High Pass e Low Pass no padrão (60 · 65).
- **Pedal 1:** A = VOL; B = REV Mix (20 → 60) para "abrir" no final das músicas.

### 2. Edge of breakup / crunch leve (B · verde)
- **AMP:** VXO_OD (AC30) ou J800_OD com Gain 35–45, ou M_BLUES. Mid 60.
- **CAB:** VOX_AC30 (Celestion Blue) ou JVM_1960_57.
- **DS** (desligado, no CtrlA): MW-808 · Gain 10 · Tone 55 · Level 80 (ou a captura TS8 · Gain 10 · Level 80 · Bass 45 · Middle 55 · Treble 55 · Reso 0 · Pres 50 · Bright 100, que não tem Tone) → vira um **crunch mais pesado** ao ligar.
- **DLY:** 1/8D ou 1/8, Mix 15. **REV:** Room 30, Mix 15.
- Abaixe o volume da guitarra para limpar o som e suba para saturar, como num amp valvulado.

### 3. Drive de louvor / rock moderno (B ou C · laranja)
- **DS:** MW-808 · Gain 15 · Tone 50 · Level 85 (ou a captura TS8 · Gain 15 · Level 85 · Bass 45 · Middle 55 · Treble 50 · Reso 0 · Pres 50 · Bright 100) (boost apertando os graves).
- **AMP:** JVMcrunch, J900_OD ou BOG_LEAD (Bogner Shiva). Gain 45–55, Bass 45, Mid 60, Treble 55.
- **CAB:** MESA_412_57 ou BGN412V30. Low Cut 100 Hz, High Cut 7,5 kHz.
- **GATE:** AI Gate com limiar baixo.
- **DLY:** Duck Stereo, 1/8D, Fb 30, Mix 20 (as repetições somem enquanto você toca).
- **REV:** Plate, Mix 15.

### 4. Solo / lead (C · vermelho)
- Copie o drive e **suba o Preset Vol +5 a +10** (2–3 dB acima).
- **FX:** E Boost (ênfase nos médios), Gain 30, Mid 65, Level 70, **ou** DS com mais Level.
- **DLY:** Duck ou Analog, 1/4 ou 1/8D, Fb 35, Mix 25.
- **REV:** Hall ou Plate, Mix 20.
- **Pedal 1 B:** WAH (Cry-Wah, Value) para solos com wah, ou Whammy.

### 5. Ambient / pad (D · roxo)
- **AMP:** clean (J120_CL ou FD_CH1), Gain 20.
- **VOL antes do DLY/REV** na cadeia, para os rastros continuarem quando o volume fecha.
- **DLY:** Dtype Stereo ou PingPong, 1/8D ou 1/4, **Fb 55, Mix 35**.
- **REV:** **Shimmer** (Pitch +12, Tone 40, Decay 70, Mix 40) **ou Cloud/Bloom** (Mix 45). High Pass um pouco acima do padrão para limpar graves (teste ao ouvido; a escala é 0–100).
- **MOD:** Tri Chorus, lento e suave.
- **Pedal 1 A = VOL** para fazer **swells** (entradas suaves, "violino"). Toque a nota com o volume fechado e abra devagar.
- Alternativa sem pedal: **REV → Swell** (RiseTime médio) faz o reverb entrar sozinho atrás da nota.
- **Glob → TAIL → Delay e Reverb = Auto ou Force** (ajuste global), para o pad continuar quando trocar de preset.

### 6. Som de violão (guitarra imitando violão, ou violão eletroacústico)
- **Atenção:** os CABs `AC-…` (AC-SeGol, AC-CateEx…) **não são IRs de violão**. São caixas Celestion microfonadas (MD421/U87), como mostra o nome completo na base (doc 18).
- **A receita da própria M-VAVE** (presets de fábrica 61–64, "Acoustic Guitar1–4", lidos do backup):
  - **FX** Compress ou Compress Pro;
  - **AMP** clean "direto" (`22J800_CL_AMP`, `37COOL_CL`, `25JOHNS_CH1`), com **Bass baixo (0–30)** e **Pres/Bright altos**;
  - **CAB desligado**;
  - DLY Clean bem baixo e Room ou Hall.
- **EQ:** tirar 400–800 Hz (o "fanhoso" de guitarra). O 3,2 kHz fica em 0: reforçar soou estridente na revisão de 08/12. Para nylon, corte os agudos.
- **Agudo contido (revisão de 08/12):** a receita de fábrica, com Pres e Bright perto de 70–80, soou "estridente e estalada" na minha guitarra. Use AMP Treble ≤ 50, Pres ≤ 55 e Bright ≤ 50 (Gain 70 no `22J800_CL_AMP`).
- **Guitarra imitando violão:** use o captador do braço (ou meio + braço) com o tone aberto.
- **Violão eletroacústico de verdade:** mesmo caminho, com o AMP mais neutro (ou desligado) e o CAB desligado.
- **Prontos:** banco 9 (033 VL JUMBO, 034 VL NYLON, 035 VL 12CORD, 036 VL LOUVOR).


### 7. Igreja pentecostal / Assembleia de Deus "raiz" (ao vivo)
O som de congresso e de DVD ao vivo: guitarra **presente e forte**, médio na frente, grave encorpado, solos tão pesados quanto a base. Não é worship moderno: sem chorus, sem shimmer, com pouco ambiente.
- **Drive do amp, TS de boost na frente** (Gain 0–10, Level 85). Nada de distorção empilhada.
- **Amps com médio:** JVM (`38JVMcrunch`) para a base, Bogner Ecstasy (`70XC_OD`) para a base pesada e Bogner Shiva (`85BOG_LEAD`) para o solo. Evite os "escavados" (Rectifier) se quiser aparecer na banda.
- **CAB aberto:** High Cut 8,0–9,0K, microfone **MD421/U87** (`3JVM_G12_ECM`, `12MESA_412_EC`, `18FD_TW1971`).
- **EQ (Guitar EQ 6):** 400 Hz −2/−3 (tira a "caixa"), 800 Hz +1/+2 (aparece) e 1,6k/3,2k +1.
- **Ambiente:** Plate curto na base (Mix 10–12). No solo, delay de **1/4** audível (Fb 30, Mix 20) e Hall médio.
- **Clean "com um fio de drive":** Twin hot (`18FD_CH1_HOT`, Gain 35) com TS-9 de Gain 0 sempre ligado.
- **Prontos:** banco 10 (037 AD CLEAN · 038 AD BASE · 039 AD PESADO · 040 AD SOLO).

### 8. Solo cantado de louvor ("Coração Valente")
É o som que você escolheu sem ver os nomes, em 13/12/2026 ([análise](../meus-timbres/avaliacoes/2026-12-13-analise.md)).
- **DS:** `2TS8` · Gain 15 · Level 90 · Bass 35 · Middle 65 · Treble 50 · Reso 0 · Pres 50 · Bright 100.
- **AMP:** `88BOG_SOLO` · Gain 70 · Level 50 · Bass 50 · Middle 62 · Treble 55 · Reso 0 · Pres 50 · Bright 85.
- **CAB:** `5BOG_57` · Level 80 · Low Cut 100 · **High Cut 5.5K**.
- **EQ:** 200 Hz +6 · 400 Hz +4 · 800 Hz +2 · 1.6 kHz +2 · **3.2 kHz −6**. Dá corpo e tira o ardido.
- **GATE:** AI Gate 25.
- **Ambiente:** delay Analog Stereo de 1/4 (Fb 28, Mix 20) e Hall (Decay 45, Mix 15).
- **Pronto:** 042 CV SOLO, com Preset Vol 26.

## Calibrado no meu equipamento

> Lições da revisão de ouvido de 08/12/2026: presets 9–36 tocados na superstrat (humbucker na ponte, mini humbuckers no meio e no braço), ouvidos no fone. Notas por preset no app; transcrição em `meus-timbres/avaliacoes/`. **Valem mais que as receitas genéricas acima.** No PA, confira os volumes de novo.

**Preset Vol de partida.** O "Vol 60 para tudo" das fichas antigas deixava os cleans baixos e os drives altíssimos.

| Tipo | Preset Vol | Exemplos aprovados |
|---|---|---|
| Clean | 70–90 | 009 = 90, 011 = 70, 012 = 80, 021 = 90 |
| Clean com pad/ambiente | 70 | 024 = 70 |
| Crunch (igreja / base) | 40–50 | 013 = 40, 022 = 50 |
| Drive e alto ganho (base, riff) | 20–30 | 014 = 30, 015 = 20, 027 = 25, 029 = 20, 030 = 25 |
| Lead com drive | 20–40 | 017 = 40, 018 = 40, 025 = 20, 028 = 25 (o 042 entrou com 26, estimado) |
| Violão (aço) | 30 | 033 = 30, 035 = 30 |

**Chiado no alto ganho.** Os mini humbuckers e o ambiente geram muito ruído com o ganho alto; o 015 chiava até parado.
- AI Gate entre 50 e 55.
- TS de boost com **Level 85**, não 100.
- AMP Pres e Bright em até 40.
- High Cut em 6.5K.
- Nas pausas, abafar as cordas com a mão da palheta.

> **Revisto em 12/12/2026: essa regra vale para os presets de estudo, não para os de música.** Ela foi aplicada em todos os pesados e tirou a distorção que as músicas pedem. A medição mostrou isso: o 026 SYMPHONY reage como um som quase limpo (inclinação 0,41) e o 038 AD BASE reage como limpo (0,93) (veja [20](20-medicao-dos-presets.md)). Você achou os presets de música só "50% parecidos", e o 026 soava "sem amplificador".
>
> **Nos presets de música e de igreja:**
> - O ganho é o que a música pede. Ele é conferido contra a guitarra separada da referência: saturação (crest) e espectro (veja [21](21-escuta-e-referencias.md)).
> - O chiado se resolve com o gate ajustado (AI Gate 25–40), a mão abafando as cordas e o Low Cut do CAB. Não se resolve tirando a distorção.
> - Nas capturas, Bright alto (85–100, o "como gravada" do doc 07) e o agudo controlado no **High Cut do CAB** (8–9 kHz). No solo do 042 foi preciso fechar mais, em 5.5K, com o EQ devolvendo o corpo. Pres/Bright em 40 junto com High Cut 6.5K abafa demais.
>
> A regra antiga continua para estudo (009–020), onde o silêncio importa mais que a fidelidade.

**Riff rápido embola** com distorção empilhada: DS-1 em cima de um JCM900 saturado virou "massa" no 020.
- Para riff rápido, o drive vem do amp, com um TS-9 ou TS8 de **Gain 0** apenas de boost.

**Gosto no metal:** mais grave e menos médio-agudo, nada "rasgado". O 026 SYMPHONY foi revisado para Treble 50, Middle 55, Bass 58, EQ 1,6 kHz 0 e 3,2 kHz −2.

**Afinação baixa com Pitch shifter** (−3) embola fácil.
- CAB Low Cut 130, AMP Bass 45 e Reso baixo (≈12).
- O médio volta, com EQ 800 Hz +1 e 1,6 kHz +2.

**Wah no pedal:** prefiro o curso invertido no 025 (faixa 100 → 0). ❓ Ainda não se sabe se a pedaleira aceita faixa invertida.

## Receitas para estudo e gravação

| Timbre | AMP | DS/FX | CAB | Ambiência |
|---|---|---|---|---|
| **Blues** | M_BLUES ou FD_CH1_HOT, Gain 45 | BLUES_OD, Gain 30 | FD_TW1971 / DELUXE REV | REV Spring, Mix 20 |
| **Rock clássico** | J800_OD ou PLX/MAR, Gain 55 | — | MAR1960_412 | DLY Analog 1/8, Mix 12 |
| **Hard rock** | J900_DS / JVM_OD_FG, Gain 60 | TS8 boost | JVM_1960_57 | REV Room |
| **Funk** | J120_CL / FD_CH1, Gain 20 | FX Compress (Sustain 60, Attack 40); WAH Cry/Sense | VOX_AC30 | Sem reverb ou com pouco |
| **Jazz** | WS_JZCL_57 ou J120_CL, Gain 15, Treble 40 | — | FD_TW1971 | REV Room, Mix 10 |
| **High gain** | EHV5150_DS / MES_CH2_57, Gain 55, **Reso baixo, Bright ON** | MW-HRZ ou TS8 boost (Gain 0, Level 100); **Hard ou AI Gate** | Pey5150 / MESA_412_57, Low Cut 110 | Sem delay; REV Room baixo |
| **Pop clean** | VXO_CL / J120_CL | Compress | VOX_AC30 | Chorus + Plate |

- **Gravação:** grave com **USB Audio = Dry** (guitarra seca) e, se quiser, simultaneamente o som com efeito, para poder fazer **re-amp** depois ([10](10-configuracoes-globais.md#re-amp-na-daw-passo-a-passo)). Use menos reverb e delay do que ao vivo: na mixagem isso se coloca depois.
- **Estudo:** a bateria (Metronome ou ritmos) + o looper com POS = TAIL, e a música pelo Bluetooth.

## Erros comuns (e como evitar)

| Erro | Solução |
|---|---|
| Ganho demais | Baixe o Gain do amp e use boost. Com banda, menos ganho = mais definição |
| Grave demais ("embolado") | Low Cut 80–120 Hz; Reso 0; baixe o Bass do amp |
| Agudo estridente | High Cut 6–8 kHz; troque o microfone do CAB (MD421/M160) |
| Reverb e delay "afogam" a música | Mix menor; **Duck delay**; corte grave e agudo do reverb |
| Volumes desiguais entre presets | Iguale o Preset Vol no volume real |
| Timbre ótimo em casa e ruim no PA | Ajuste no PA; use o **Global EQ** por ambiente, sem mexer em cada preset |
| CPU no limite | Uma captura pesada por preset; Room/Plate em vez de Hall/Bloom |

## Dicas da comunidade
- Muitos usuários acham que os presets de fábrica de high gain são fracos: **crie os seus**.
- Deixe o **MASTER alto** e o **Level do CAB/IR em ~80**. Controle o volume no PA.
- **A Boost ou F Compress na frente de uma captura** melhora a resposta dinâmica.
- Para metal, alguns preferem **DS (captura de pedal ou amp) + CAB, sem AMP**: soa mais limpo do que empilhar.
- Mantenha **DS → AMP → CAB juntos** na cadeia (menor latência).
- Os **presets Choptones** (pacote pago) são bem avaliados como ponto de partida.

Fontes: documento oficial "Effects Description"; manual; release notes; guitarristas.info (p.8, p.20, p.24, p.60–62, p.76); VGuitarForums; prática geral de timbragem (as receitas são sugestões e não vêm da M-VAVE).
