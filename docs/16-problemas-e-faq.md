# 16 · Problemas comuns e perguntas frequentes

## Pedal de expressão

| Problema | Solução |
|---|---|
| Pedal 1 não funciona, ou o volume não chega a zero / ao máximo | **Calibre** em GLOB → Pedal 1 (3 passos com A/B Convert ON). Faça isso também **depois de cada atualização** |
| "Correction Failure" | No passo 2 (ponta) só encoste; no passo 3 pise **forte**. Forças parecidas fazem a calibração falhar |
| O pedal troca A/B sem querer | O toe switch dispara com pressão forte segurada por 0,3 s. Se incomodar, desligue o **A/B Convert** e use um footswitch para A/B |
| Ao trocar de preset, o volume "pula" | Ajuste o **Sync** do Pedal 1: OFF (o preset usa o valor salvo até você mexer) ou ON (lê o pedal na hora) |
| O wah não liga ao alternar para B | Confira **Toe Switch = Resume** (GLOB) e se o estado B está atribuído ao **módulo WAH** em CTRL |
| O volume (VOL) desliga ao ir para o wah | O Toe Switch está em **Disable**. Mude para **Resume** |
| Pedal externo (Pedal 2) funciona errado | Use cabo **TRS** e calibre o Pedal 2 |

## Som

| Problema | Solução |
|---|---|
| Som áspero, "zumbindo", com areia | **CAB ligado** (indo para mesa/fone); **High Cut** de 6–8 kHz no CAB ou no Global EQ |
| Som abafado, anasalado, "dentro de uma caixa" | CAB **High Cut 8–9K** e microfone **MD421/U87** em vez de SM57; no Global EQ, corte em **500 Hz** e um pouco em **1 kHz**, reforço leve em **3,2 kHz**. Veja [10](10-configuracoes-globais.md#som-abafado-anasalado-ou-dentro-de-uma-caixa) e `global-eq/EQ-Fone.md` |
| Som embolado, grave demais no PA | **Low Cut** de 80–130 Hz (CAB ou Global EQ). Baixe o **Reso** das capturas (o padrão passou a 0 na V075) |
| Palm mute embolado em high gain | Tire grave **antes** do amp (EQ ou drive na frente com pouco grave, estilo Tube Screamer); Low Cut mais alto |
| Captura AM4 não muda com Reso/Pres/Bright | Era bug, corrigido na **V067**. Para soar neutro: Reso 0, Pres 50, Bright 100 |
| Ruído/chiado | Ligue o **GATE** (AI Gate / Pro Gate; desde a V075 tem o parâmetro **Detect**). Toque só na bateria (sem a fonte). Use GND/LIFT no XLR |
| Cortes, estalos, som some | Veja a **CPU** (acima de 85–90 % há problemas). Tire reverb Hall, use uma captura pesada só, desligue o Global EQ para testar. A V076 corrigiu o DLY/REV que ficava mudo sob carga |
| Pedaleira travou ao escolher DLY → Pattern | Bug corrigido na **V076** |
| Delay com subdivisão corta o som | Bug relatado na V063. Atualize |
| O efeito "estala" ao ligar/desligar | Controle o **Mix** pelo pedal ou knob em vez de ligar/desligar. No DLY/REV, use **Tail Control** |

## Volume / saídas

| Problema | Solução |
|---|---|
| O MASTER não muda o volume da música do celular | Correto: a música BT/USB é controlada por **GLOB → BT&USB VOL** |
| Não sai som pelo lado R | Confira **RCH** (Nor = estéreo; Dry ou NoCAB mudam o R). Em mono, use **só o L** |
| Nada soa ao tocar a guitarra, gravando no PC | O **USB Audio está em Resample** (Re-Amp bloqueia a entrada). Volte para Nor ou No |
| A gravação no PC sai com a música junto | USB Audio = **Nor** (loopback). Para gravar só a guitarra, use **No** |
| Volume da gravação USB baixo ou alto | **USB Rec Vol** (50 = 0 dB) |

## Presets e globais

| Problema | Solução |
|---|---|
| Perdi as alterações | A luz do **SAVE piscando** avisa que nada foi salvo ainda. Salve antes de trocar de preset |
| A pedaleira liga sempre no preset 001 | Antes de desligar, aperte **GLOB 2x** ("Global Save OK") |
| Depois de atualizar, tudo do GLOB mudou | A V073 zera as globais. Refaça as configurações e recalibre |
| Salvar pelo editor falhou | Salve pela pedaleira (SAVE). Atualize o M-EFCS |
| Presets restaurados soam errados | Restaure o **Amp/Cab do mesmo conjunto** (AM3 com AM3, AM4 com AM4) |
| Presets de outras pedaleiras (Tank-G, Blackbox) não carregam | Não são compatíveis diretamente |
| Importei um lote e algo ficou errado | **Import all presets** com o backup feito antes (`dzh/backup/`) devolve tudo como estava. Veja [19](19-formato-dzh.md) |
| O app recusa gerar um preset ("Bloqueado") | O preset usa algo do formato ainda não decifrado (ex.: um modelo de delay ou reverb ainda não visto num arquivo). Monte à mão ou faça os testes de `dzh/LEIA-ME.md` |

## Atualização / conexão

| Problema | Solução |
|---|---|
| "Failed to enter upgrade mode!" | Deixe o M-UPGRADE aberto, desconecte e reconecte o USB |
| A atualização não pega (fica na V60/V61) | Outro cabo, outra porta USB ou outro PC. Reset completo e reinstalar. Use o M-UPGRADE mais recente |
| Pedaleira não liga direito depois da atualização | O 1º boot pode levar ~3 min (autoteste, V059). Se travar: **modo RECOVERY** (segurar CtrlA + CtrlB ao ligar, V076) e reparar pelo M-EFCS |
| O celular não conecta depois da atualização | No Bluetooth do celular, "esqueça" o MK-300 e pareie de novo |
| O app não mostra recursos novos (AM4, NAM, reverbs estéreo) | Atualize o app/editor |

## MIDI

| Pergunta | Resposta |
|---|---|
| A MK-300 envia MIDI? | **Não.** Só recebe (DIN, USB, BLE) |
| Canal MIDI? | A documentação usa o canal 1. Um usuário relata que não está claro se o DIN tem outro canal. Teste |
| Como ligar/desligar efeito por CC? | Veja **GLOB → MIDI → CC References**. Exemplo relatado: **CC 13** (0 off / 127 on). Os CCs 50–57 imitam os footswitches |
| Controlador "liga mas não desliga" | Configure o controlador para enviar **0 e 127** alternados (modo toggle) e não só 127 |

Fontes: manual oficial; release notes V059–V076; thread guitarristas.info (p.20, p.30, p.50, p.55–62, p.80, p.100, p.127).
