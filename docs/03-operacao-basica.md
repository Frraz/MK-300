# 03 · Operação básica

## As telas principais

| Tela | Como chegar | Para que serve |
|---|---|---|
| **HOME** (tela principal) | Botão HOME, ou FS1+FS2 para sair de quase qualquer tela | Mostra número e nome do preset, CPU, função de CtrlA/B, função dos pedais P1/P2, BPM, bateria e looper |
| **STOMP** | HOME 2x, ou FS1+FS2 na HOME | Cadeia dos 11 módulos: ver, ligar/desligar e **mudar a ordem** (com o PARA) |
| **MODULE** (edição) | Clicar no botão do módulo (WAH, FX…) | Escolher o modelo e ajustar parâmetros |
| **CTRL** | Botão CTRL/VOL (1º clique = visão; 2º = edição) | Atribuir Pedal 1/2, KNOB1–3 e FS1/FS2/CtrlA/CtrlB **por preset** |
| **GLOB** | Botão GLOB | Configurações globais: pedais, saídas, USB, BT, Global EQ, BPM global, MIDI, About |
| **TUNER** | Segurar HOME ou segurar FS1+FS2 | Afinador |
| **LOOPER** | Botão LOOPER ou CtrlA+CtrlB | Looper |
| **DRUM** | Segurar DRUM ou segurar CtrlA+CtrlB | Bateria eletrônica |
| **PRESET LIST** | FS2+CtrlA | Modo bancos: 4 presets por banco |

### O que a HOME mostra
- **Número** (001–160) e **nome** do preset.
- Medidores de **entrada (IN)** e de **saída**.
- **CPU**: acima de 90 % pode dar ruído ou corte.
- **A:/B:** a função do clique em CtrlA/CtrlB.
- **P1:/P2:** o que cada pedal controla agora. **Azul = estado A, vermelho = estado B.**
- **BPM** do preset (40–240) e ícone da bateria.
- **Dials sob a tela (HOME):** Dial 1 = **volume do preset**, Dial 2 = **BPM**, Dial 3 = **PAN** (−100 = só no lado esquerdo).

## Navegar e trocar de preset

- **Girar o PARA** na HOME pré-seleciona um preset; **apertar o PARA** carrega.
- **FS1 / FS2:** preset anterior / próximo. Segurando: pula 4.
- **Preset List (modo bancos):** veja abaixo.
- **Na tela STOMP ou MODULE:** segure FS1 ou FS2 e o número fica piscando ("o que você vê ≠ o que você ouve"). Depois um **clique em FS2 carrega** e um **clique em FS1 cancela**.

### Preset List (modo bancos), V076
- **Entrar/sair:** FS2 + CtrlA juntos.
- **4 presets por banco:** A = FS1, B = FS2, C = CtrlA, D = CtrlB.
- **Banco anterior:** FS1 + FS2. **Próximo banco:** CtrlA + CtrlB.
- Ao navegar para outro banco, a tela mostra **PENDING** e os 4 anéis piscam em azul. **Você continua tocando o som atual** e ele só muda quando você pisa no slot desejado.
- Presets 001–160 formam **40 bancos**. Os snapshots S1–S8 formam mais **2 bancos**, navegados à parte.
- Não use o Preset List dentro das telas LOOPER ou DRUM, porque as funções dos footswitches entram em conflito.

## Ligar/desligar efeitos

- **Botões do painel:** clique = abre o módulo; 2º clique = liga/desliga; **segurar = liga/desliga direto**.
- **Com o pé, sem programar nada:** na tela STOMP, **CtrlB seleciona** o módulo e **CtrlA liga/desliga**. A posição do "quadradinho branco" é **salva com o preset**. Assim, você pode deixar o preset salvo com o cursor em cima do Delay, entrar no STOMP (FS1+FS2) e ligar/desligar com CtrlA.
- **Programado:** em CTRL, defina FS1/FS2/CtrlA/CtrlB como **Module ctrl** de um ou mais módulos (ex.: CtrlA liga DS + DLY de uma vez). Veja [05 · Cadeia](05-cadeia-de-sinal-blocos.md).
- **Bypass total:** com os 10 botões de módulo apagados, o sinal passa limpo.

## Editar parâmetros

- Na tela do módulo: o **PARA** escolhe o modelo/item; os **3 dials** sob a tela ajustam os 3 parâmetros mostrados.
- Quando aparecem **"pontinhos"** na tela, há mais de 3 parâmetros. **Aperte o PARA** de novo para **virar a página**.
- Em módulos com tempo (MOD/DLY/FX/WAH), **CtrlB faz TAP** (tempo batido).

## Salvar

- **SAVE** (1 clique) abre a tela de salvar: escolha o **destino** (PARA), o **nome** e a **cor do LED** do preset (**Dial 3**). SAVE de novo confirma.
- **Segurar SAVE** em qualquer tela salva direto no lugar atual.
- **Segurar PARA na tela de salvar** troca para **SWAP**, que troca dois presets de posição.
- **Luz do SAVE piscando** = há alterações não salvas. Se você trocar de preset antes de salvar, **perde as alterações**.
- **Salvar com o pé:** CtrlB segurado (padrão de fábrica) ou um footswitch programado como "save".
- **Renomear:** é mais fácil no editor M-EFCS (PC ou celular).

### Preset × Global: dois mundos separados
| Fica salvo no **preset** (SAVE) | Fica salvo nas **globais** (GLOB 2x ou ao sair das telas GLOB/TUNER/LOOPER/DRUM) |
|---|---|
| Módulos, modelos, parâmetros e ordem | Calibração dos pedais, toe switch, Sync do pedal |
| Atribuições de CTRL (pedais A/B, knobs, footswitches) | RCH, USB Audio, BT&USB VOL, USB Rec Vol, Input Gain |
| Volume, BPM e PAN do preset | Global EQ, Global BPM / Sync |
| Cor e nome do preset, posição do cursor do STOMP | Referência do afinador, volume de bypass do afinador |
| | **Tail do DLY/REV** (Glob → TAIL; conferido na tela V076), Looper (áudio e ajustes), bateria (ritmo, volume) |
| | **Último preset usado** (para ligar nele da próxima vez) |

> **Dica:** antes de desligar, aperte **GLOB duas vezes** ("Global Save OK"). Assim a pedaleira liga no último preset que você usou.

## TAP / BPM

- Cada preset tem seu **BPM** (Dial 2 na HOME, ou um footswitch programado como **tap** / BPM−/BPM+).
- **Global BPM** (V071+): em GLOB → Global BPM. Com **Global Sync** ligado, os efeitos sincronizados e a bateria seguem um BPM único. **TAP global: pise várias vezes no FS4 (CtrlB)** nessa tela (V075).
- A pedaleira também segue **MIDI Clock** externo (V075).

## Cores dos LEDs dos footswitches (V076)

O anel de LED de cada footswitch é dividido em três arcos (topo, inferior esquerdo e inferior direito):
- **Só o topo aceso:** o footswitch liga/desliga um módulo; a cor indica o módulo. **Azul = AMP.** **Cinza = vários módulos.**
- **Inferior esquerdo + topo:** função com estado. Ex.: bateria = laranja embaixo; o topo fica **verde tocando** e **cinza escuro parado**.
- **Os dois arcos de baixo da mesma cor:** atalho de tela. **Laranja = abre DRUM; verde = abre o afinador.**

Fontes: manual oficial; `referencias-oficiais/MK300_Ver076_Footswitch_Guide.pdf`; release notes V071–V076.
