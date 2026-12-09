# 01 · Visão geral e especificações

## O que é

A **M-VAVE MK-300** é uma pedaleira multiefeitos e simulador de amplificador para guitarra, baixo e violão. Ela tem bateria interna, pedal de expressão embutido, looper, bateria eletrônica, interface de áudio USB, Bluetooth e suporte a capturas de amplificador (AM3, AM4, AM5 e NAM A2) e a IRs de terceiros.

- Começou a ser discutida em fóruns em janeiro de 2025, e as vendas começaram por volta de maio de 2025.
- Firmware de lançamento: V56 (abr/2025). Firmware atual: **V076 (23/11/2026)**. Veja [12 · Firmware](12-firmware-historico.md).
- O mesmo hardware é vendido com outros nomes: **FAME URM1000** (Alemanha/Musicstore) e **CAHAYA TK500**. O editor traz até um arquivo `urm1000_am3_preset.bin` na pasta do MK300. Tutoriais e presets desses "irmãos" costumam servir.
- Usuários relatam que a **bateria interna é substituível** e que o pedal embutido usa **sensor magnético (Hall)**.

## Especificações oficiais (manual, revisão 2025-07-14)

| Item | Valor |
|---|---|
| Processamento | 44,1 kHz / 24 bits; faixa dinâmica de 117 dB |
| Tela | LCD colorido de 3,5" |
| Módulos de efeito | **11**: WAH, FX, GATE, DS, AMP, CAB, EQ, MOD, DLY, REV, VOL. A ordem pode ser mudada |
| Total de efeitos | 320+ (o site diz "300+") |
| Amplificadores (AMP) | **120** modelos ANN (Audio Neural Net): 85 de guitarra, 30 de baixo e 5 de violão |
| Drives (DS) | **40** overdrives, distorções e fuzzes, mais **12** modelos "white-box" MW-xxx adicionados na V073 |
| Gabinetes (CAB) | **100** IRs (1024/2048 pontos): 65 de guitarra, 25 de baixo e 10 de violão. Aceita IR de terceiros |
| Formato de IR | WAV mono, 44,1 kHz / 24 bits, 1024 ou 2048 amostras |
| Capturas | Importa AMP/DS de terceiros (AM3, AM4, AM5 e **NAM A2 nativo** desde a V073) |
| Presets | **160 posições**: 80 de fábrica (1–60 guitarra, 61–80 baixo) e 81–160 vazias ("USER PRESET") |
| Snapshots | 8 (S1–S8): "pontos de salvamento" completos, que incluem as globais |
| Looper | **150 s** (o manual corrige o anúncio antigo de 300 s); estéreo desde a V59; posição HEAD (antes dos efeitos) ou TAIL (depois); fica salvo ao desligar |
| Bateria eletrônica | 128 ritmos (Rock, Jazz, Latin, Funk, Disco, 3/4 e 6/8, Metrônomo…), de 40 a 240 BPM |
| Controle | 4 footswitches (FS1, FS2, CtrlA, CtrlB), 3 knobs programáveis (KNOB1–3), MASTER, encoder PARA e 3 dials sob a tela |
| Pedal de expressão | 1 embutido (**Pedal 1**), com estados A/B e toe switch por pressão. Mais 1 entrada para pedal externo (**Pedal 2**, TRS) |
| MIDI | Só **recebe**: DIN de 5 pinos, USB-MIDI e BLE MIDI. Não envia MIDI |
| Bluetooth | Áudio (tocar música do celular), BLE MIDI e conexão com o app |
| USB-C | Carga, interface de áudio (com Loopback, Re-Amp e Dry), USB-MIDI, editor no PC, firmware e gravação OTG no celular |
| Bateria interna | 5000 mAh, 3,7 V, cerca de 10 h de uso e cerca de 4 h para carregar. Fonte: **5 V / 2 A** |
| Dimensões e peso | 330 × 175 × 55 mm, cerca de 1,55 kg |
| Acompanha | Cabo USB, manual e cabo de gravação para celular (P2) |

> A página do produto no site da M-VAVE mostra "200 presets / looper 150 s / Aux In". Esse texto parece genérico e diverge do manual e do guia oficial V076, que falam em **160 presets** (001–160). Neste guia vale **160**.

## Entradas e saídas (painel traseiro, da esquerda para a direita)

| # | Conector | Uso |
|---|---|---|
| 1 | **PEDAL 2** (P10 estéreo / TRS) | Pedal de expressão externo. **Use cabo TRS** |
| 2 | **INPUT** (P10 mono) | Guitarra, ou saída de outro pedal |
| 3 | **MIDI** (DIN 5 pinos) | MIDI IN |
| 4 | **XLR OUT L/R** | Saída balanceada para a mesa de som. Em mono, use só o **L** |
| 5 | **GND/LIFT** | Chave de terra das saídas XLR. Use LIFT se houver zumbido de terra (ground loop) |
| 6 | Entrada/saída de celular (P2 TRS) | Gravar no celular com o cabo que acompanha (vídeo e áudio) |
| 7 | **PHONES** (P2 estéreo) | Fone de ouvido |
| 8 | **OUTPUT L(MONO)/R** (P10, desbalanceada) | Amplificador ou caixa. Em mono, use só o **L(MONO)** |
| 9 | **USB-C** | Carga, áudio, MIDI e editor |
| 10 | LED de carga | Vermelho enquanto carrega; muda de cor quando a carga termina |
| 11 | Chave liga/desliga | — |

**Dica do manual:** tocar só na bateria interna (sem a fonte conectada) reduz ruído e interferência da fonte externa.

## Fluxo de sinal

```
INPUT → [WAH · FX · GATE · DS · AMP · CAB · EQ · MOD · DLY · REV · VOL] → LOOP (HEAD/TAIL) → DRUM → saídas
          └────────── ordem livre dos 11 módulos ──────────┘
Saídas: OUTPUT L/R · XLR L/R · PHONES · gravação celular · USB (áudio) · BT entra como música de fundo
```

- O **MASTER** age sobre a guitarra, a bateria e o looper. **Não** age sobre a música do USB/BT: para ela, use **GLOB → BT&USB VOL**.
- O **Global EQ** não afeta o áudio que sai pelo USB nem o áudio BT.

Fontes: manual oficial MK-300 (`referencias-oficiais/MK-300 Manual oficial.pdf`); m-vave.com; thread guitarristas.info.
