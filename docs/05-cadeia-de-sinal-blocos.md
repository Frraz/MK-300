# 05 · Cadeia de sinal: os 11 módulos

## A ordem padrão

```
IN → WAH → FX → GATE → DS → AMP → CAB → EQ → MOD → REV → DLY → VOL → [LOOP] → [DRUM] → saídas
```

> Ordem conferida nos prints do app V076 (07/12/2026): **o REV vem antes do DLY** por padrão. Detalhes em [18](18-base-de-dados-mk300.md).

| # | Módulo | Botão | Função | Ícone/cor |
|---|---|---|---|---|
| 1 | **WAH** | WAH | Wah de pedal, auto-wah, sense-wah | — |
| 2 | **FX** | FX | "Multiuso": compressor, boost, pitch (Pitch Shifter, Octave, Pitch Pro, **Whammy**), filtros e outros efeitos de dinâmica. Veja [06](06-efeitos-e-parametros.md) | — |
| 3 | **GATE** | GATE | Noise gate: AI Gate, AI Gate MS, Hard, Soft, Pro Gate | — |
| 4 | **DS** | DS | Overdrive, distorção, fuzz, boost (40 + 12 MW), ou **captura** de pedal (AM3, AM4, AM5, NAM) | — |
| 5 | **AMP** | AMP | Amplificador: 120 modelos ANN, ou **captura** importada | Azul (LED V076) |
| 6 | **CAB** | CAB | Gabinete ou IR: 100 de fábrica, ou **IR importada** | — |
| 7 | **EQ** | EQ | Equalizador do preset | — |
| 8 | **MOD** | MOD | Chorus, flanger, phaser, tremolo, vibrato, rotary… (mono e estéreo) | — |
| 9 | **REV** | REV | Reverbs: room, hall, plate, spring… (mono e estéreo) | — |
| 10 | **DLY** | DLY | Delays: digital, analógico, tape, ping-pong, pattern… (mono e estéreo) | — |
| 11 | **VOL** | CTRL/VOL (segurar) | Volume, normalmente controlado pelo pedal | — |
| — | **LOOP** | LOOPER | Looper (posição **HEAD** ou **TAIL**, global) | — |
| — | **DRUM** | DRUM | Bateria eletrônica (sempre no fim) | — |

## Mudar a ordem

1. Vá para a tela **STOMP** (HOME 2x ou FS1+FS2).
2. Gire o **PARA** até o módulo, aperte para "pegar", gire para mover e aperte para soltar.
3. **Salve** o preset. A ordem é salva **por preset**.

## Ordens que valem a pena conhecer

| Objetivo | Ordem sugerida | Por quê |
|---|---|---|
| **Padrão do app** (a maioria dos timbres) | WAH → FX → GATE → DS → AMP → CAB → EQ → MOD → REV → DLY → VOL | Como um pedalboard real na frente de um amp |
| **Volume que não corta os rastros** | … → MOD → **VOL** → REV → DLY | Com o pedal de volume antes do delay/reverb, ao fechar o volume as repetições continuam soando (ambiente, louvor) |
| **Volume que corta tudo** | … → DLY → **VOL** (padrão) | Fechar o pedal silencia tudo, inclusive os rastros |
| **Swell ("violino")** | VOL **antes** do DS/AMP, ou logo depois do AMP | Ataque suave com o pedal |
| **Wah depois do drive** | GATE → DS → **WAH** → AMP | Wah mais agressivo e vocal (estilo moderno) |
| **Gate depois do drive** | DS → **GATE** → AMP | Corta melhor o chiado gerado pelo drive (high gain) |
| **Mod antes do amp** | **MOD** → DS → AMP | Phaser/vibrato "vintage", como pedal no input do amp |
| **Delay no "loop"** | AMP → CAB → MOD → … → DLY | Repetições limpas, sem distorcer |
| **Delay antes do reverb** | … → MOD → **DLY → REV** | As repetições também ganham reverb (mais "lavado"). Exige mover o DLY para antes do REV |
| **EQ como "boost" antes do amp** | **EQ** → DS → AMP | Molda o que entra no amp (ex.: tira grave antes do drive) |
| **Pitch / Whammy** | **FX** primeiro (antes de tudo) | Pitch rastreia melhor com o sinal limpo |
| **Gravar loop seco e trocar de timbre por cima** | LOOP = **HEAD** | O loop passa pelos efeitos do preset atual |
| **Gravar base e solo com timbres diferentes** | LOOP = **TAIL** | O loop guarda o timbre de quando foi gravado |

## Ligar/desligar módulos durante a música

Veja também [03 · Operação](03-operacao-basica.md#ligardesligar-efeitos).

- **Em CTRL**, programe um footswitch como **Module ctrl** e escolha **um ou mais módulos**. Ex.: CtrlA liga/desliga **DS + DLY** juntos para um "boost de solo com delay". O LED fica **cinza** quando controla vários módulos (V076).
- Combine: **FS1/FS2 = trocar de preset** e **CtrlA/CtrlB = efeitos**. Ou **todos os 4 como efeitos**, trocando de preset pelo Preset List.
- **Snapshots/presets × efeitos:** trocar de preset pode dar um pequeno corte e só tem rastro (spillover) nos delays/reverbs se o **Tail Control** estiver ligado (V075). **Ligar/desligar módulos dentro do mesmo preset é instantâneo.** Para músicas com várias partes, prefira **um preset por música, com footswitches de efeito**.

## Tail Control (V075): rastro de delay e reverb ao trocar/desligar

- Fica na tela **Glob → TAIL**, com uma linha para **Delay** e outra para **Reverb**: **OFF / Auto / Force** (conferido nos prints da V076). É **global**, vale para todos os presets; não é parâmetro do preset.
  - **Off:** o rastro corta.
  - **Auto:** o rastro continua quando possível (por exemplo, ao desligar o módulo ou ao trocar para um preset compatível).
  - **Force Sync:** força o rastro a continuar.
- Ideal para a igreja: o final do reverb não "corta" ao trocar de parte.

## CPU: o limite real

- A HOME mostra a **CPU**. **Acima de ~85–90 %** podem aparecer ruído, cortes ou estalos no áudio USB/BT.
- O que mais pesa: **AMP ou DS com captura AM4/NAM** (cerca de 30–35 % cada; os dois juntos, ~50–55 %), **reverb Hall**, reverbs estéreo, pitch e **Global EQ**.
- Para economizar: use só uma captura pesada (AMP **ou** DS), prefira reverbs mais leves (Room/Plate), e desligue o que não usa. Em presets com captura "full rig" (que já inclui caixa), **desligue o CAB**.

Fontes: manual oficial (Effectors chain diagram, STOMP, CTRL); release notes V063, V075, V076; thread guitarristas.info p.62.
