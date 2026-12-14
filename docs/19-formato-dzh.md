# 19 · Arquivos de preset da MK-300 (.dzh e .adzh)

O editor **M-EFCS** (celular ou PC) troca presets com a pedaleira por arquivos:

| No M-EFCS | Arquivo | O que tem |
|---|---|---|
| **Share current preset** / **Import current preset** | `.dzh` (448 bytes) | um preset. Na importação ele vai para o **slot que estiver selecionado** |
| **Share all presets** / **Import all presets** | `.adzh` (71.688 bytes) | **os 160 slots** em sequência + o texto `PATCHEND`. A importação **substitui todos** |

O app (aba **Pedaleira**) lê e gera os dois. Este documento mostra o que já foi decifrado e como cada item foi provado.

> **Regra de segurança:** o app só escreve o que está ✔. O que é provável sai com o aviso "confira na tela". O que ainda é ❓ **bloqueia** a geração do preset, com a mensagem do que falta.

## Como foi decifrado

- **Exportações da sua pedaleira (V076):** `dzh/amostras/` (presets 1–18) e o backup completo de 08/12 (hoje em `dzh/referencia/prova-lote/`). O backup bate byte a byte com as 18 exportações avulsas.
- **Os 160 presets de fábrica** que vêm dentro do M-EFCS (`mk300_am4_preset.bin`), no mesmo formato: `dzh/referencia/`.
- **Comparação com as fichas:** onde a ficha e a pedaleira têm o mesmo valor, a posição e a escala ficam provadas. O preset 17 gerado pelo app é **idêntico byte a byte** à exportação real nos blocos DS, AMP, CAB, EQ, DLY e REV.
- **Ida e volta:** ler e regravar os 320 presets de fábrica e todas as amostras dá o mesmo arquivo, byte a byte (testes em `app/testes/`).
- **Testes A, B e C** (08/12/2026, slots 40–42, em `dzh/amostras/40_TESTE A.dzh` etc.): Pan, LED roxo e vermelho, drives MW, Dtype/Duck/Analog Stereo, Shimmer, Plate e as notas.
- **Prova na pedaleira:** o 019 gerado, importado no slot 40, mostrou todos os valores da ficha. O lote dos slots 9, 13, 15 e 17, importado com Import all, voltou no Share all seguinte **idêntico byte a byte** ao que o app gerou, nos 160 slots.

## Mapa de um preset (448 bytes)

| Posição | Tamanho | Campo | Como é gravado | Situação |
|---|---|---|---|---|
| 0x000 | 20 | Nome | letras sem acento, completado com zeros | ✔ |
| 0x014 | 3 | **Cor do LED** | RGB com os bytes invertidos: **Azul, Verde, Vermelho**. Azul padrão = (30, 144, 255) | ✔ (azul no 040; 9 azul, 13 verde, 17 vermelho conferidos na tela; roxo (158, 30, 255) e vermelho (255, 30, 35) nos Testes A/B). Laranja e ciano: tom aproximado |
| 0x017 | 1 | ? | varia (ff no 15) | mantido do arquivo-base |
| 0x018 | 1 | **Preset Vol** | 0–100 | ✔ (fábrica 60; os seus abaixados 41, 50, 40, 37) |
| 0x01A | 2 | **BPM** | número inteiro | ✔ (90, 80, 120 conferem com as fichas) |
| 0x01C | 2 | **Pan** | inteiro com sinal: L100 = −100, C = 0, R100 = +100 | ✔ (Testes A, B, C); valores intermediários pela mesma escala |
| 0x020 | 11 | Ordem da cadeia | ids dos módulos | ✔ (sempre a mesma até agora) |
| 0x02B | 11 | Liga/desliga | 0/1 por módulo | ✔ |
| 0x036 | 11 | Modelo de cada módulo | índice na lista (abaixo) | ✔ |
| 0x042 | 11 × 24 | Knobs | 12 números por módulo, na ordem da tela | ✔ |
| 0x14A | 4 × 6 | **Footswitches** FS1, FS2, CtrlA, CtrlB | função do clique, função do segurar, máscara dos blocos (2 bytes), 2 bytes ❓ | ✔ (tabela abaixo) |
| 0x162 | 7 × 8 | **Pedais e knobs de controle** | módulo, modelo, parâmetro, mín., máx. | ✔ registro 0 = Pedal 1 A, 4–6 = KNOB1–3 · registro 2 = **Pedal 1 B** (provável: amostra 9) · 1 e 3 = Pedal 2 ❓ |
| 0x19B | 4 | "NGD4" | constante das exportações da V076 | mantido |
| 0x1BF | 1 | 0x45 | marca de fim (não é checksum) | mantido |

**Ids internos dos módulos:** WAH 0 · FX 1 · GATE 2 · DS 3 · AMP 4 · CAB 5 · EQ 6 · MOD 7 · **DLY 8 · REV 9** · VOL 10. Na memória o DLY vem antes do REV; a cadeia toca REV → DLY.

## Modelos

- **AMP, CAB, FX, GATE, MOD, REV, DLY, WAH, EQ:** o índice é a posição na lista da [base V076](18-base-de-dados-mk300.md) (o primeiro é 0). Ex.: 88BOG_SOLO = 87, 32BGN412V30 = 31, Compress = 8, Hall = 1.
- **DS:** na tela os 12 MW vêm primeiro. **Na memória vêm as 40 capturas numeradas (1BLUES_OD = 0, 2TS8 = 1 … 22TS-9 = 21) e depois os MW: MW-808 = 40, MW-GOLD = 41 …** ✔ (Testes A/B). A ordem dos knobs dos MW (Gain, Tone, Level…) é provável: o app avisa para conferir na tela.
- **Conferidos nos testes:** DLY Analog Stereo = 17, Duck Stereo = 18, Dtype Stereo = 19; REV Plate = 2, Shimmer = 4.

## Footswitches (0x14A)

Quatro registros de 6 bytes, nesta ordem: **FS1, FS2, CtrlA, CtrlB**.

| Byte | O que é |
|---|---|
| 0 | função do **clique** |
| 1 | função do **segurar** |
| 2–3 | blocos que o clique liga/desliga: um bit por bloco (bit = id do bloco; MOD = 0x80, DLY = 0x100). Só vale quando a função é 0 |
| 4–5 | ❓ (provavelmente os blocos do segurar) |

| Função | Código |
|---|---|
| liga/desliga blocos | 0 |
| Save | 7 |
| Preset+1 / Preset−1 | 8 / 9 |
| Preset+4 / Preset−4 | 10 / 11 |
| Preset Vol+5 / Vol−5 | 12 / 13 |
| Pedal 1 A/B | 18 |

Prova: o preset 12 tem CtrlA = MOD e CtrlB = DLY no clique, com segurar = Pedal 1 A/B e Save, exatamente o que aparece na tela. Os padrões da pedaleira (FS1 Preset−1 / −4, FS2 Preset+1 / +4, CtrlA Vol−5 / Pedal 1 A/B, CtrlB Vol+5 / Save) batem com a tela do botão Ctrl/volume.

O app grava **só o clique** do CtrlA/CtrlB ("MOD liga/desliga", "DS + DLY liga/desliga"). Se o preset não tem o bloco pedido, o botão fica com o padrão da pedaleira. O segurar e o FS1/FS2 ficam como no padrão.

## Escalas dos knobs

| Knob | Gravado como | Exemplo | Situação |
|---|---|---|---|
| A maioria (0–100) | o próprio número | Gain 55 → 55 | ✔ |
| EQ (Guitar EQ 6) | **dB × 2** (meio dB por passo) | −1 dB → −2 | ✔ (presets 15–18) |
| CAB High Cut | centenas de Hz | 6.5K → 65 | ✔ de 5.0K (50) a 18.0K (180). ⚠️ **Fora disso a pedaleira cai em 5.0K** (medido com 3.0K, 4.0K, 19.0K e 20.0K em 13/12/2026) |
| CAB Low Cut | Hz | 100 → 100 | ✔ |
| GATE Detect | Input = 0 | | ✔ (PreGate = 1 provável) |
| MOD Speed (Chorus) | × 10 | 0.6 → 6 | ✔ |
| Sync | Off = 0, On = 1 | | ✔ |
| DLY Time com Sync On | posição da figura na lista da tela: 1/4 = 0, 1/8D = 1, 1/4T = 2, 1/8 = 3, 1/16D = 4, 1/8T = 5, 1/16 = 6, 1/32D = 7 | 1/8 → 3 | ✔ 1/4 e 1/8 no arquivo · os outros pela ordem da tela (o app avisa "confira"). **Não existem 1/2 nem 1/4D** |
| DLY Time com Sync Off | milissegundos (a tela mostra 0,000–2,000 s) | 0,500 → 500 | ✔ (amostra 18) |
| FX Pitch shifter Semi | com sinal | −3 → −3 | ✔ |

**Valores escondidos:** depois dos knobs da tela, alguns blocos guardam números extras. Com Sync, o BPM do preset é copiado no bloco do MOD e do DLY. O Compress e o Pitch shifter também têm valores escondidos. Por isso o app **parte de um preset real com o mesmo modelo** (seus presets primeiro, depois os de fábrica) e só escreve os knobs da ficha por cima. AMP, DS, CAB, EQ, GATE e VOL nunca têm valores escondidos.

**Ordem dos knobs no arquivo:** a da tela, mas o **Sync vem sempre depois dos knobs visíveis**. Dtype e Duck Stereo: Time, Fb, Mix, os 3 extras, Sync e o BPM escondido (Testes A/C e amostra 18). Analog Stereo e Chorus: o Sync já é o último. A ordem dos 3 extras entre si ainda não foi vista na tela: se a ficha definir um deles, o app avisa "confira". Os outros delays e reverbs "especiais" (Tremolo, Filter, Dual, Lofi, Pattern, Ice, Reverse, Bloom, Cloud, Swell, Shimmer stereo) continuam ❓ e bloqueiam.

## Importar vários presets sem mexer no resto

O M-EFCS só importa **um** preset (no slot selecionado) ou **todos**. Para importar vários de uma vez com segurança, o app:

1. parte do **seu backup** (Share all presets, guardado pelo app em `dzh/backup/`, feito **logo antes**: o que mudou na pedaleira depois do backup volta ao que era). A pasta guarda **um** backup só, o atual; guardar outro manda o anterior para a Lixeira. O nome leva data e hora (`AAAA-MM-DD HHhMM …`), porque o relógio do Windows pode errar;
2. troca **só** os slots escolhidos;
3. **confere** que todos os outros slots e o final do arquivo ficaram idênticos ao backup, byte a byte. Se algo mudou sem querer, ele não gera o arquivo;
4. entrega o arquivo para baixar (`MK300_AllPresets-…-slots-019-028.adzh`). Só o último fica em `dzh/gerados/`; montar outro substitui este. O `.dzh` de um preset avulso é só download.

Se algo der errado na pedaleira, **Import all presets** com o backup original devolve tudo como estava.

**Ordem segura na primeira vez:**
1. um preset avulso num slot de teste (40);
2. confira na tela;
3. um arquivo completo com **um slot só**;
4. depois, o lote.

## O que o app ainda não grava (ajuste na pedaleira depois de importar)

- **Pedal 2** (nenhuma ficha usa) e o **segurar** dos footswitches (fica o padrão).
- Os delays e reverbs ainda não vistos (lista acima) bloqueiam a geração até alguém exportar um preset com eles.
