# 10 · Configurações globais (GLOB) e MIDI

As globais **valem para todos os presets** e são salvas com **GLOB 2x** ("Global Save OK") ou ao sair das telas GLOB, TUNER, LOOPER e DRUM.

> ⚠️ A **V073 zerou todas as globais**, e outras atualizações também podem zerar. Depois de atualizar o firmware, **revise tudo isto e recalibre o pedal**. No editor, exporte o **Global EQ** como backup.

## Mapa do menu GLOB

| Seção | Item | Opções / faixa | O que faz | Sugestão |
|---|---|---|---|---|
| **Pedal 1** | Calibração | 3 passos | Veja [04](04-pedais-expressao.md#calibração-obrigatória-ao-receber-e-depois-de-atualizações-que-zeram-as-globais) | Faça ao receber e após cada update |
| | A/B Convert | ON/OFF | Liga o toe switch por pressão | ON |
| | Sync | ON/OFF | Lê a posição do pedal ao trocar de preset | OFF (ON se o pedal for volume geral) |
| | Pedal State | A/B | Atalho de A/B do preset atual | — |
| **Pedal 2** | Calibração | 2 passos | Pedal externo TRS | — |
| **Other** | **RCH** | Nor / Dry / NorCAB | Conteúdo do canal R: estéreo, R seco, ou L com CAB e R sem CAB | Nor |
| | **USB Audio** | Nor / No / Resample / Dry | Loopback ligado / desligado / Re-Amp / ouvir com efeito e gravar seco | Nor (celular); No (DAW) |
| | **BT&USB VOL** | 0–100 | Volume da música vinda do BT/USB | Ajuste ao gosto; 100 no re-amp |
| | **USB Rec Vol / USB Rec Level** | 0–100 (50 = 0 dB) | Volume de gravação via USB/OTG (V061). A V073 acrescentou o modo "USB Rec Level" | 50 |
| | **Pedal 1 / Pedal 2 Toe Switch** | 1º (nenhum) / Resume / Disable | Veja [04](04-pedais-expressao.md#toe-switch-glob--pedal-1--pedal-2-toe-switch-3-modos) | Resume |
| | **Inverter L/R** | — | Inverte os canais esquerdo e direito (V059) | — |
| | **Input Gain** | dB | Ganho de entrada (V073). O medidor de entrada mostra o nível **depois** do Input Gain (V074) | Ajuste para os picos não chegarem ao topo. Captadores ativos e humbuckers quentes pedem menos ganho |
| | **Comb Key** | configurável | Combinação de teclas/footswitches configurável (V073) | Conferir na tela |
| | **BT** | ON/OFF | Bluetooth (o mesmo que segurar GLOB) | — |
| **Global BPM** | BPM / Global Sync / TAP | 40–240 | BPM único para todos os presets; TAP com **FS4 (CtrlB)** na tela; recebe MIDI Clock | Sync ON para tocar com bateria e delay sincronizados |
| **Global EQ** | EQ paramétrico | ±20 dB | EQ final de toda a pedaleira (não afeta o áudio USB/BT) | Veja abaixo |
| **MIDI** | Info / CC References | — | Informações de MIDI e lista de CCs | — |
| **About** | Versão | — | Mostra a versão do firmware | Confira depois de atualizar |

> "Bypass Vol", "Preset Vol" e "Master Volume" aparecem no editor. O "Bypass VOL" do afinador é global.

## Global EQ: como usar

É o recurso mais útil para **adaptar todos os presets a um lugar**: a igreja, o fone, outro PA.
- **Estrutura:** liga/desliga, **Low Cut (20–200 Hz)**, **High Cut (4–20 kHz)** e **4 bandas paramétricas** (frequência, Q e ganho, escala de ±20 dB; a curva foi corrigida na V076).
- **Paramétrico** (os EQs dentro dos amps não são).
- Dica de usuário para tocar com banda: um corte de **−3 dB em 4 kHz com Q 3** tira o "fizz" sem perder clareza.
- Cortes que usuários recomendam:
  - **Low cut (HPF):** 75–132 Hz. Tira o "embolado" no PA e o excesso de grave nos palm mutes.
  - **High cut (LPF):** 5–6 kHz (mais escuro), 7,5–8 kHz (equilibrado) ou ~10 kHz (meio-termo para high gain). Tira a "areia" e o chiado.
  - Exemplo citado: HPF 132 Hz + LPF 5000 Hz.
- No editor dá para **exportar e importar** o Global EQ. **Crie um EQ por ambiente:** `EQ-Igreja.json`, `EQ-Fone.json`, `EQ-Amp.json`.
- O Global EQ consome CPU: em presets pesados (reverb + capturas), pode sobrecarregar.

### Som "abafado", "anasalado" ou "dentro de uma caixa"
É uma queixa comum da MK-300, sobretudo no **fone**. Não há relato específico da MK-300 online. O que vale para qualquer modelador:

| Sensação | Faixa | O que fazer |
|---|---|---|
| "Caixa de papelão", dentro de uma caixa | **300–600 Hz** | Corte de 2–4 dB, Q ~1,4 |
| Anasalado, fanhoso | **800 Hz–1,2 kHz** | Corte pequeno (−1 a −2 dB). É também o médio que faz a guitarra aparecer |
| Sem definição, sem ataque | **2,5–4 kHz** | Reforço pequeno (+1 a +2 dB) |
| Abafado "por cima" | High Cut baixo | Abrir o High Cut do CAB para 8–9K (e deixar o do Global EQ em OFF) |

**Causas no preset**, antes de mexer no global:
- CAB High Cut em 6,5–7,5K;
- microfone SM57 (médio "nasal"): troque por MD421 ou U87;
- Pres/Bright muito baixos.

O banco 10 (037–040) já segue isso. Valores de partida para o fone e roteiro de teste: [`global-eq/EQ-Fone.md`](../global-eq/EQ-Fone.md).

## Re-Amp na DAW, passo a passo

> Para **medir os presets** (volume e equilíbrio tonal), não precisa de DAW: a aba **Medir** do app faz todo o re-amp sozinha, comandando a pedaleira por MIDI. Veja [20 · Medição dos presets](20-medicao-dos-presets.md).

1. Na DAW: faixa 1 = playback. Deixe **BT&USB VOL = 100** e controle o volume pela DAW.
2. **GLOB → Other → USB Audio = Dry.** A pedaleira manda a guitarra **seca** para o PC enquanto você ouve com efeitos.
3. **USB Rec Vol = 50.** Grave a guitarra seca na faixa 2.
4. **USB Audio = Resample.** Silencie a faixa 1, toque a faixa 2 para a pedaleira e grave o retorno na faixa 3. **Não mexa** no preset nem no MASTER durante o re-amp.
5. **USB Audio = Nor** para ouvir a mixagem (faixas 1 + 3).
6. Quer outro timbre? Ajuste o preset e repita o passo 4 gravando na faixa 4.

## MIDI

- Entradas: **DIN de 5 pinos, USB-MIDI e BLE MIDI.** **Só recebe** (não envia).
- **Canal 1** nos exemplos oficiais (status B0 = CC no canal 1).
- **Program Change:** troca de preset. Um preset por número de PC é o comportamento esperado; confirme o deslocamento 0/1 no seu controlador.
- **O app usa o MIDI pela USB** na aba Medir: CC59 (USB Audio), CC60 (BT&USB VOL), CC61 (USB Rec Vol), CC0 + Program Change (preset). A etapa 1 da aba (**teste dos comandos**) prova cada um pela tela e pelo som.
- **CCs 58–61 em escala 0–127.** A tabela oficial diz: *"Continuous values 0–127 are mapped via usr_map to the target parameter range"*. Então o Dry (3 na tela) é mandado como **127**, o Resample como 90, o No como 53, e o Rec Vol 75 como 95. ❓ Até 11/12/2026 o app mandava o valor da tela (3 para Dry), o que explica o Dry não entrar. O teste dos comandos confirma na sua unidade (código em `app/shared/midi-mapa.ts`).
- Valores: **≥64 = ON / executar, <64 = OFF.**

### Tabela oficial de CC (MK300 MIDI Control Mapping Table)

| CC | Função | Valores |
|---|---|---|
| 21 | Looper: alterna Rec → Play → Dub / Stop | 127 = alterna; 0 = stop |
| 22 | Bateria Play/Stop | 64–127 play; 0–63 stop |
| 23 | Bateria segue BPM | 64–127 on; 0–63 off |
| 32 | Looper Stop imediato | 127 |
| 33 | Looper Undo / Clear | 127 |
| 34 | AutoRecord OneShot | 127 on / 0 off |
| 35 | AutoRecord Hold | 127 on / 0 off |
| 36 | Loop Point (Head/Tail) | 127 = Tail / 0 = Head |
| 37 | Drum Sync modo 1 | 127 / 0 |
| 39 | Drum Sync modo 2 | 127 / 0 |
| 50 | FS1 clique | ≥64 |
| 51 | FS2 clique | ≥64 |
| 52 | CtrlA clique | ≥64 |
| 53 | CtrlB clique | ≥64 |
| 54 | FS1 segurar | ≥64 |
| 55 | FS2 segurar | ≥64 |
| 56 | CtrlA segurar | ≥64 |
| 57 | CtrlB segurar | ≥64 |
| 58 | RCH (canal R) | 0 = Nor / 1 = Dry / 2 = NorCAB |
| 59 | Tipo de USB Audio | 0 = Nor / 1 = No / 2 = Resample / 3 = Dry |
| 60 | Volume BT & USB | 0–100 |
| 61 | USB Rec Vol | 0–100 (50 = 0 dB) |

### CCs adicionais (lista "CC References" da pedaleira, publicada por usuários no VGuitarForums)

| CC | Função |
|---|---|
| 0 | Bank select: **0** = presets 1–128 (PC 0–127); **1** = presets 129–160 (PC 0–31). ❓ Na sua unidade (11/12/2026) o 160 abriu o 32/33: o banco foi ignorado com 40 ms entre o CC0 e o PC. A aba Medir testa com 1 s e, se não der, pede o 160 à mão |
| 10 | WAH on/off |
| 11 | FX on/off |
| 12 | GATE on/off |
| 13 | DS on/off |
| 14 | AMP on/off |
| 15 | CAB on/off |
| 16 | EQ on/off |
| 17 | MOD on/off |
| 18 | REV on/off |
| 19 | DLY on/off |
| 20 | VOL on/off |
| 25 | Afinador |
| 26 | Preset List |
| 41 / 42 | Pedal 1 / Pedal 2 (valor contínuo) |
| 46 / 47 / 48 | Knob 1 / 2 / 3 |
| 49 | Master |

- **Program Change:** PC 0–127 + Bank Select (CC0) escolhe qualquer um dos 160 presets.
- Confira a lista na sua unidade em **GLOB → MIDI → CC References**: ela pode variar com o firmware.
- Com os CC 50–57 dá para fazer **um controlador externo imitar os footswitches** (ótimo para ter mais botões). Com os CC 10–20, um controlador liga/desliga os módulos diretamente.
- Usuários relatam que a pedaleira responde em **qualquer canal** MIDI. A documentação usa o canal 1.

Fontes: manual oficial (Global Settings, Re-Amp); `referencias-oficiais/MK300 MIDI Control Mapping Table.docx`; release notes V059–V076; thread guitarristas.info p.20, p.50, p.55, p.60–62.
