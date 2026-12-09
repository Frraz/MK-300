# 04 · Pedais de expressão: Pedal 1, Pedal 2, A/B, toe switch, Wah, Volume e Whammy

## Os nomes que aparecem na tela

| Nome | O que é |
|---|---|
| **Pedal 1 / P1** | O **pedal embutido** do lado direito da pedaleira |
| **Pedal 2 / P2** | Um **pedal de expressão externo** ligado na entrada PEDAL 2 (cabo TRS) |
| **A / B** | Cada pedal guarda **duas funções**: estado **A** (azul na tela) e estado **B** (vermelho) |
| **Toe switch** | O "clique" ao **pisar forte na ponta** do Pedal 1 (segurar ~0,3 s). Alterna entre A e B |
| **WAH** | Módulo de wah. O pedal varre a frequência (efeito "uá-uá") |
| **VOL** | Módulo de volume (11º módulo). O pedal funciona como pedal de volume |
| **Whammy** ("WAMI") | Efeito do módulo **FX** que **muda a afinação com o pedal** (sobe ou desce oitavas, "dive bomb"). Veja abaixo |
| **Pitch Shifter / Octave** | Efeitos do FX que mudam a altura da nota de forma **fixa** (não precisam do pedal) |

> A "WAMI" que você viu é o **Whammy**, efeito adicionado na **V071** (abril/2026), inspirado no clássico pedal DigiTech Whammy.

## Como funciona: uma atribuição por preset, dois estados por pedal

Na tela **CTRL** (botão CTRL/VOL, 2º clique) cada preset guarda:
- **Pedal 1 – estado A:** módulo + parâmetro + valor mínimo + valor máximo.
- **Pedal 1 – estado B:** idem.
- **Pedal 2 – estados A e B:** idem.

Padrão de fábrica na maioria dos presets: **P1 A = VOL** (pedal de volume). Isso aparece na HOME como `P1:VOL`.

**Configuração clássica de "volume + wah" num pedal só:**
1. CTRL → Pedal 1 → **A** → módulo **VOL** → parâmetro de volume. Defina Min (ex.: 0) e Max (ex.: 100).
2. CTRL → Pedal 1 → **B** → módulo **WAH** → parâmetro de posição do wah (Min/Max conforme o gosto).
3. GLOB → **Pedal 1 Toe Switch = Resume** (é o padrão).
4. Salve o preset.
5. Tocando: pedal em A = volume. **Pise forte na ponta (~0,3 s):** vai para B, o **WAH liga** e o pedal vira wah. Pise forte de novo: volta para A, e o wah desliga.

Também dá para alternar A/B **com um footswitch** (padrão: **segurar CtrlA**) ou programar FS1/FS2/CtrlA/CtrlB como **Pedal 1 A/B** ou **Pedal 2 A/B**.

## Toe Switch (GLOB → Pedal 1 / Pedal 2 Toe Switch): 3 modos

| Modo | Ao ir para o estado com o efeito | Ao sair dele | Quando usar |
|---|---|---|---|
| **1º (sem ação / Off)** | Não liga nem desliga nada | Não mexe | Quando o pedal só muda parâmetros de efeitos que já estão ligados |
| **2º Resume** (padrão) | **Liga** o módulo do novo estado | Devolve o módulo anterior ao **estado salvo** no preset | **Volume (A) ↔ Wah (B)**: o wah liga em B e o VOL continua ligado |
| **3º Disable** | **Liga** o módulo do novo estado | **Desliga** o módulo que você deixou | Quando você quer que o efeito anterior seja cortado ao trocar |

## Calibração (obrigatória ao receber, e depois de atualizações que zeram as globais)

Caminho: **GLOB → Pedal 1** (ou Pedal 2). Siga as instruções na tela.

### Pedal 1 (embutido), 3 passos, com **A/B Convert = ON**
Faça com a pedaleira **no chão e usando o pé**, como você vai tocar.
1. Aperte **GLOB**, selecione **Pedal 1** e aperte o **PARA**.
2. Confirme que **A/B Convert** está **ligado** (padrão de fábrica). Sem ele, o toe switch não funciona.
3. **Passo 1:** pedal todo para trás (**calcanhar**, mínimo, realmente no 0) → **PARA**.
4. **Passo 2:** pedal à frente (**ponta**, máximo) **sem pressionar forte** → **PARA**.
5. **Passo 3:** **pressione firme a ponta e segure 2–3 s** (não dê um "pisão" rápido) → **PARA**.
6. Deve aparecer **"Correct Successfully"**. Se aparecer **"Correction Failure"**, recomece. O erro mais comum é usar **força parecida nos passos 2 e 3**: no passo 2, só encoste; no passo 3, pressione com força.
7. Aperte **GLOB** de novo para salvar as globais.

*O pedal embutido usa um sensor magnético (Hall), segundo fotos internas publicadas por usuários. Se, depois de calibrado, o pedal "volta" de 100 para ~96, recalibre garantindo que o passo 1 esteja mesmo no mínimo. Vídeo-tutorial indicado na comunidade: https://www.youtube.com/watch?v=ooaNDIdzf0c*

### Sem toe switch
- Com **A/B Convert = OFF**, a calibração tem só 2 passos (mínimo e máximo). Você ainda pode alternar A/B pelos footswitches.

### Pedal 2 (externo)
- Calibração de 2 passos (mínimo e máximo). O Pedal 2 **não tem** A/B Convert nem Sync. Use **cabo TRS**.

### Calibrar pelo editor (M-EFCS)
- O editor também tem **"Pedal calibration → Start calibration"**, com os passos "Move to heel, then capture" (calcanhar) e "Move to toe, then capture" (ponta).

### Problemas de calibração relatados por usuários
- Pedal que **não chega a 0 ou a 100:** um usuário abriu a pedaleira e ajustou o **trimpot azul interno** (todo no sentido anti-horário) para ter uma varredura completa. **Abrir o aparelho é por sua conta e risco e pode afetar a garantia.** Tente antes recalibrar com calma e atualizar o firmware: a V074 deixou o pedal "mais suave, com menos saltos" e mais fácil de chegar aos extremos.
- Desde a **V064**, o modo snapshot usa a **mesma** calibração do modo normal, sem precisar calibrar de novo.

## Outras opções globais dos pedais

| Opção | O que faz | Padrão |
|---|---|---|
| **Sync** (só Pedal 1) | **ON:** ao trocar de preset, a pedaleira lê na hora a posição atual do pedal. **OFF:** o valor salvo no preset vale até você mexer no pedal | OFF. Ligue se o pedal for um **volume geral** para todos os presets |
| **Pedal State** | Atalho para alternar A/B do preset atual (não é uma configuração global) | — |

## Ideias de uso do pedal (para criar timbres)

| Ideia | Pedal 1 A | Pedal 1 B | Observação |
|---|---|---|---|
| **Volume + Wah** (clássico) | VOL | WAH | Toe switch = Resume |
| **Swell / violino** | VOL (Min 0) | — | Faça "volume swell" com delay e reverb longos (ótimo para louvor e ambiente) |
| **Reverb crescente** | VOL | REV Mix (Min 10 → Max 60) | Pad ambiente: aumenta o reverb no final das frases |
| **Delay crescente** | VOL | DLY Mix ou Feedback | Repetições aparecem só quando você empurra o pedal |
| **Whammy** | VOL | FX Whammy (pitch) | Sobe uma oitava ou faz dive bomb ao mover o pedal |
| **Drive progressivo** | DS Gain | — | Do crunch ao lead com o pé |
| **Mod** | MOD Rate/Depth | — | Leslie ou vibrato com velocidade no pé |
| **Pedal 2 como volume fixo** | Pedal 2 A = VOL em todos os presets | — | Assim o Pedal 1 fica livre para wah/whammy/efeitos |

**Entrada e saída "sem estalo" de efeitos (dica de usuário):** em vez de ligar/desligar o módulo, controle o **Mix** do efeito pelo pedal ou pelos knobs. A entrada fica gradual e sem corte.

## Whammy (FX → Whammy), em detalhe

- Adicionado na **V071**. A **V076** corrigiu a exibição dos modos.
- **Modos vistos no firmware:** **Oct1**, **Oct2** e **MBody**. O parâmetro **Mix** só aparece no modo **MBody**.
  - Oct1 / Oct2: mudanças de **uma ou duas oitavas** (sobe ou desce) controladas pelo pedal.
  - MBody: modo com mistura do sinal original (Mix). Os detalhes exatos dos parâmetros não estão documentados oficialmente; confira na tela.
- **Configuração recomendada:**
  1. Ligue o **FX → Whammy** e posicione o FX **antes** do DS/AMP (é a ordem padrão: WAH → FX → GATE → DS…). Pitch funciona melhor com o sinal limpo.
  2. CTRL → Pedal 1 **B** → FX → parâmetro de posição/pitch do Whammy (Min = calcanhar = nota normal; Max = ponta = nota alterada).
  3. Toe Switch = Resume. Pise forte: vira Whammy; pise forte de novo: volta ao volume.
- Também existem no FX: **Pitch Shifter** (V067, de −24 a +24 semitons, fixo), **Octave** e **Pitch Pro** (algoritmo melhorado na V071). Veja [08 · Afinador e transpose](08-afinador-transpose.md).

## WAH: tipos disponíveis (documento oficial de efeitos)

| Modelo | Caráter |
|---|---|
| **X-Wah** | Graves e médios; transparente e liso, claro mesmo no extremo |
| **Funk-Wah** | Age nos agudos; marcante sem atropelar |
| **Slide-Wah** | Com ganho alto, agudo penetrante e "doce" |
| **Cry-Wah** | Graves e médios, neutro, "vocal" (estilo Crybaby). Usuários dizem que é o mais usável |
| **Wah-Wah** | **Auto-wah** (sem pedal): Speed, Q, Mix, Width, Sync |
| **Sense-Wah** | Touch wah: reage à força da palhetada (Sense, Attack, Q, fPeak) |

- Nos 4 primeiros, o parâmetro que o pedal deve controlar é o **Value**. **Gain** = intensidade; **Level** = volume.
- **Wah-Wah e Sense-Wah** não precisam de pedal: são bons para funk e para passagens rítmicas. Use **CtrlB = TAP** no auto-wah.
- Detalhes de todos os parâmetros em [06 · Efeitos](06-efeitos-e-parametros.md#wah-6-modelos).

Fontes: manual oficial (Expression pedal 1, CTRL, Global Settings Pedal 1/2, Toe Switch); release notes V064, V067, V071, V074, V076; strings do editor M-EFCS 3.11 ("P1 Toe Switch", "Pedal calibration", "Move to heel/toe", tipos de wah); thread guitarristas.info p.50 e p.55.
