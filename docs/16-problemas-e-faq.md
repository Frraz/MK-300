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
| Volume da gravação USB baixo ou alto | **USB Rec Vol**. ❓ A faixa é enorme na sua unidade (50 = fraco, 100 = estoura). Na aba **Medir**, o teste de nível sugere o valor certo |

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
| Salvei um preset errado no app | Aba Presets › **Desfazer a última mudança**. Cada clique volta um passo. |
| O app recusa gerar um preset ("Bloqueado") | O preset usa algo do formato ainda não decifrado (ex.: um modelo de delay ou reverb ainda não visto num arquivo). Monte à mão ou faça os testes de `dzh/LEIA-ME.md` |

## Atualização / conexão

| Problema | Solução |
|---|---|
| "Failed to enter upgrade mode!" | Deixe o M-UPGRADE aberto, desconecte e reconecte o USB |
| A atualização não pega (fica na V60/V61) | Outro cabo, outra porta USB ou outro PC. Reset completo e reinstalar. Use o M-UPGRADE mais recente |
| Pedaleira não liga direito depois da atualização | O 1º boot pode levar ~3 min (autoteste, V059). Se travar: **modo RECOVERY** (segurar CtrlA + CtrlB ao ligar, V076) e reparar pelo M-EFCS |
| O celular não conecta depois da atualização | No Bluetooth do celular, "esqueça" o MK-300 e pareie de novo |
| O app não mostra recursos novos (AM4, NAM, reverbs estéreo) | Atualize o app/editor |

## App e medição (aba Medir)

| Problema | Solução |
|---|---|
| O ícone **Abrir MK-300** não faz nada | Espere uns segundos: na primeira vez ele instala o que precisa. Se aparecer "O app não subiu", veja `app/.mk300.log`. Recrie os ícones com `bash atalhos/instalar-ubuntu.sh` ([start](../start.md)) |
| O ícone tem um X ou abre como texto | Clique direito no ícone → **Permitir execução** |
| "A MK300 não aparece como entrada de áudio" | Cabo USB firme. Recarregue a página. No Ubuntu, a MK300 tem que aparecer em Configurações → Som |
| "O navegador bloqueou o MIDI" | No Brave: cadeado ao lado do endereço → **Dispositivos MIDI** → Permitir, e recarregue. Use Brave, Chrome ou Edge (o Firefox não serve) |
| "Abrir o 160" abre o 32, o 33 ou outro preset | A pedaleira ignorou a troca de **banco** (CC0): os presets 129–160 ficam no segundo banco do MIDI. Digite na etapa 1 o número que apareceu: o app corrige, tenta de novo mais devagar e, se ainda assim não der, passa a **pedir para você escolher o 160 na pedaleira** quando precisar dele |
| O app diz que pôs em Dry, mas a pedaleira não muda | Faça o **teste dos comandos** (etapa 1 da aba Medir). Até 11/12/2026 o app mandava os valores do CC59/CC61 sem a escala 0–127 da tabela oficial, e o Dry caía em Nor. Se mesmo assim não mudar, o app passa a pedir para você trocar à mão (GLOB › Other › USB Audio) |
| Quero mostrar ao Claude o que aconteceu na medição | Painel **Diagnóstico**, no fim da aba Medir: tudo fica salvo em `medicao/diagnostico/`. Diga "veja o último diagnóstico" ou use **Copiar resumo** |
| A tela mostra outro preset no lugar do 160 CALIBRA | O CALIBRA ainda não foi importado: app → Pedaleira → lote com o 160 → Import all |
| A tela mostra Dry, mas o app diz que o som veio "processado" | Até 11/12/2026 o app olhava só o "ar" (acima de 8 kHz), e acorde suave seco também tem pouco "ar": era alarme falso. Agora ele procura o **corte brusco** que a caixa (CAB) faz acima de ~5 kHz. Se o aviso aparecer com a tela em Dry, siga e peça ao Claude para ver o diagnóstico |
| A tela mostra Resample, mas o app diz que a pedaleira "não está em Resample" (etapa 4) | Alarme falso, corrigido em 11/12/2026. Nos presets o chiado de teste volta forte, mas **transformado** pela caixa e pelos efeitos, e o app só aceitava o chiado com a mesma forma (como no CALIBRA). Agora ele também olha a energia: o som sobe quando o chiado toca e cai quando ele para |
| Na aba Resultados não aparece a caixinha "Aplicar" | Falta a **régua dos controles** (card no fim da etapa 4, ~4 min): sem ela o app não sabe quanto vale cada passo do Preset Vol e do AMP Level, e a sugestão sai só em dB |
| O relatório diz "o re-amp não chegou no nível da guitarra" | Na etapa 4, escolha "Continuar …" em **Sessão** e clique em **Completar a sessão**: o app mede a inclinação de cada preset e corrige o volume dos pesados |
| A aba **Escutar** diz que não há nada para escutar | Falta medir a bancada: importe os slots 61–125 e peça ao Claude para rodar `referencias/varrer.py medir` e `comparar` (Windows ou Ubuntu, com o fone fora da pedaleira). Veja [21](21-escuta-e-referencias.md) |
| Na aba **Escutar**, um preset diz "falta gravar neste PC" | O áudio não vai no git: cada PC grava o seu. **Você não precisa tocar:** o Claude grava pela USB com uma frase pronta, depois do seu "pode" |
| O `varrer.py` diz "O som não voltou pela USB" | Feche o M-EFCS e confira se a pedaleira está ligada e num preset com som. ❓ Em 13/12/2026 o chiado no 160 voltou em silêncio, e logo depois o 099 voltou normal. O motivo ainda não foi achado |
| O M-EFCS não abre no Ubuntu (Wine) | Não funciona: ele precisa de partes do Windows que o Wine não tem e fala com a pedaleira direto pelo driver do Windows. Use um Windows de verdade ([07](07-amps-cabs-ir-nam.md#m-efcs-no-linux-wine-não-funciona-com-a-pedaleira-testado-em-12122026)) |
| O teste de nível estourou (pico 0) | Guitarra forte: com a de 11/12 o Rec Vol certo da gravação seca ficou perto de **15**. Depois do teste o app já muda o Rec Vol sozinho; é só testar de novo |
| Os pesados saem "aproximados" no resultado | O som do PC chega na pedaleira mais baixo que a guitarra. Os cleans medem certo; a diferença aparece em [20](20-medicao-dos-presets.md) |
| A guitarra ficou muda depois de medir | A pedaleira ficou em **Resample**. Clique em **Voltar ao normal** na aba Medir, ou GLOB → Other → USB Audio = Nor |

## MIDI

| Pergunta | Resposta |
|---|---|
| A MK-300 envia MIDI? | **Não.** Só recebe (DIN, USB, BLE) |
| Canal MIDI? | A documentação usa o canal 1. Um usuário relata que não está claro se o DIN tem outro canal. Teste |
| Como ligar/desligar efeito por CC? | Veja **GLOB → MIDI → CC References**. Exemplo relatado: **CC 13** (0 off / 127 on). Os CCs 50–57 imitam os footswitches |
| Controlador "liga mas não desliga" | Configure o controlador para enviar **0 e 127** alternados (modo toggle) e não só 127 |

Fontes: manual oficial; release notes V059–V076; thread guitarristas.info (p.20, p.30, p.50, p.55–62, p.80, p.100, p.127).
