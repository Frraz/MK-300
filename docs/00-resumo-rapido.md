# 00 · Resumo rápido (cola de palco)

> Firmware de referência deste guia: **V076 (23/11/2026)**, o mesmo arquivo que está em `Downloads/MK300.fwsc` (conferido por hash com o download oficial).
> Nomes dos footswitches, da esquerda para a direita: **FS1 · FS2 · CtrlA · CtrlB**.

## Combinações de footswitch (fixas, não dá para mudar)

| Onde | Ação | O que faz |
|---|---|---|
| Tela principal (HOME) | Pisar **FS1 + FS2** juntos | Entra no modo **STOMP** (liga/desliga módulos) / sai para HOME na maioria das telas |
| Tela principal | **Segurar FS1 + FS2** | **Afinador** |
| Tela principal | Pisar **FS2 + CtrlA** juntos | **Preset List** (modo bancos: 4 presets por banco) – entrar/sair |
| Preset List | **FS1 + FS2** / **CtrlA + CtrlB** | Banco anterior / próximo banco |
| Tela principal | Pisar **CtrlA + CtrlB** juntos | Tela do **LOOPER** |
| Tela principal | **Segurar CtrlA + CtrlB** | Tela da **bateria (DRUM)** |
| Ligando o aparelho | **Segurar CtrlA + CtrlB** ao ligar | **Modo RECOVERY** (recuperação de firmware, V076+) |
| Snapshot | **Segurar FS2 + CtrlA por ~2 s** | Entra/sai do modo snapshot (relato de usuário, não está no manual) |

## Footswitch sozinho (padrão de fábrica, personalizável por preset em CTRL)

| Footswitch | Clique (< 1,5 s) | Segurar (> 1,5 s) |
|---|---|---|
| FS1 | Preset −1 | Preset −4 |
| FS2 | Preset +1 | Preset +4 |
| CtrlA | Volume do preset −5 | Alterna Pedal 1 entre A/B |
| CtrlB | Volume do preset +5 | Salvar preset (com o pé) |

## Botões do painel

| Botão | Clique | Segurar |
|---|---|---|
| **HOME** | Tela principal; 2º clique = tela STOMP | **Afinador** |
| **SAVE** | Abre a tela de salvar; 2º clique salva | Salva direto sem sair da tela. **Luz piscando = preset alterado e não salvo** |
| **DRUM** | Toca/para a bateria | Abre a tela da bateria |
| **GLOB** | Configurações globais; 2º clique = **salva as globais** ("Global Save OK") | Liga/desliga Bluetooth |
| **WAH, FX, GATE, DS, AMP, CAB, EQ, MOD, DLY, REV** | Abre a edição do módulo; 2º clique liga/desliga | Liga/desliga direto |
| **LOOPER** | Tela do looper | Começa a gravar / para / toca |
| **CTRL/VOL** | Tela CTRL (atribuições de pedal, knobs e footswitches) | Liga/desliga o módulo VOL |
| **PARA** (encoder grande) | Girar = navegar/escolher; apertar = confirmar / virar página de parâmetros | Na tela de salvar: troca para **SWAP** (trocar posição de presets) |

## Lembretes que evitam dor de cabeça

1. **Calibre o Pedal 1 antes de tudo** (GLOB → Pedal 1). Veja [04 · Pedais de expressão](04-pedais-expressao.md).
2. **Salvar o preset (SAVE) ≠ salvar as globais (GLOB 2x).** A posição do preset atual só fica guardada ao desligar se você der GLOB duas vezes.
3. **CPU acima de ~85–90 %** = risco de ruído/cortes. Reverb Hall e capturas AM4/NAM pesam mais.
4. **Antes de atualizar firmware:** faça backup dos presets e das globais no M-EFCS. A V073 zerou as globais; depois de atualizar, **recalibre o pedal** e reemparelhe o Bluetooth.
5. **Afinador:** Dial 1 = volume durante a afinação (0 = mudo), Dial 3 = referência do Lá (430–450 Hz, padrão 440).
6. **Baixar o tom:** não existe "transpose global" documentado. Use o módulo **FX → Pitch Shifter** (−24 a +24 semitons) no começo da cadeia. Veja [08 · Afinador e transpose](08-afinador-transpose.md).
