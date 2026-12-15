# Estado do projeto MK-300

*Atualizado em 15/12/2026. Leia isto primeiro ao voltar ao projeto.*

**Para onde vamos (sua decisão de 13/12/2026):** você manda uma música e o projeto cria o preset sozinho. O que já anda sozinho e o que falta está no [doc 24](docs/24-da-musica-ao-preset.md).

## Regras do projeto
1. **A tela da pedaleira vale mais que o PDF, que vale mais que a internet.** A V076 é nova e quase não há nada online. O que é duvidoso leva ❓ e não vira regra.
2. **Backup antes de qualquer Import all presets:** Share all → app → Pedaleira → **Guardar como backup atual**.
3. **Nada some sem confirmação:** `dzh/amostras/`, `dzh/referencia/`, `packs/` e as gravações de `medicao/` nunca são apagados. (O site antigo e os `Prints/` saíram em 11/12/2026, com a sua aprovação; os prints estão transcritos no doc 18.)
4. **Os presets moram em `presets/presets.json`** e são editados pelo app. Cada salvamento anota só o preset que mudou no diário `presets/historico/mudancas.jsonl` (Presets › **Desfazer a última mudança**) e regenera as fichas `meus-timbres/banco-NN-*.md`.
5. **O banco V076 tem uma fonte só:** `docs/base-de-dados/definicoes.js`. Depois de mudar, rode `node docs/base-de-dados/construir-base.js` e `node docs/base-de-dados/validar.js` (tem que dar 0 erros; ele confere as fichas feitas à mão, porque as geradas pelo app já são validadas ao salvar). O doc 18 é gerado: não edite à mão.
6. **Os presets de fábrica 1–8 não mudam.** Servem de consulta e de régua de volume na medição.
7. **Timbre se acerta medindo** (aba Medir), e o lugar (fone, igreja, amp) se acerta no **Global EQ**, nunca no preset. Fone de referência: **KZ EDX Pro X**.
8. **Backups enxutos:** fica só a **fábrica** (`dzh/referencia/`) e **um** Share all atual (`dzh/backup/`). Guardar um novo manda o anterior para a Lixeira; `dzh/gerados/` tem só o último lote. Versões antigas ficam no histórico do git.
9. **Medida não escolhe timbre:** quem escolhe é o seu ouvido, sem ver os nomes, até a medida passar nas provas do [doc 22](docs/22-plano-timbre-automatico.md).
10. **O que se aprende fica escrito aqui**, para o projeto um dia criar presets sozinho: receita e lições no [doc 24](docs/24-da-musica-ao-preset.md).
11. Para quem mexe no código: [DESENVOLVIMENTO.md](DESENVOLVIMENTO.md).

## O que está pronto
| Parte | Onde | Situação |
|---|---|---|
| Guia (00–24) | `docs/` e a aba Guia do app | completo; reorganizado em 11/12 (README novo, `start.md` único, doc 20 da medição); docs 21 (escuta e referências), 22 (plano do timbre automático) e 23 (sessão no Windows) em 12/12; doc 24 (da música ao preset) e revisão geral em 13/12 |
| Banco de dados V076 (conferido na tela) | `docs/18`, `docs/base-de-dados/` | completo; poucos itens ❓ (checklist no fim do doc 18) |
| App: presets, editor com validação V076, comparar, ajustes, painel | `app/`; ícones **Abrir/Parar MK-300** no Ubuntu (`atalhos/`), `start.cmd` no Windows | em uso; revisão geral em 08/12/2026 (Pedaleira em 3 passos com coluna "Na pedaleira" e sugestão de marcar Montado; Comparar com resumo por bloco, LED, afinação e controles; fábrica só consulta) |
| Modo rede (celular e tablet) | `start-rede.cmd` / `start-rede.sh` | funcionando |
| **Aba Medir** (re-amp pela USB, comandado por MIDI) | `app/src/medir/`, `docs/20`, `medicao/` | **usada na pedaleira em 11/12**: MIDI provado (escala 0–127, Dry, Resample), primeira medição completa; volume com freios desde 11/12 |
| **Referências + bancada + aba Escutar** | `referencias/`, `meus-timbres/referencias/`, `app/src/paginas/Escutar.tsx`, `docs/21` | **primeiro preset feito pela receita inteira: 042 CV SOLO** (13/12). 18 referências separadas, bancada medida. ⚠️ O ranking automático (`comparar`) contrariou a escuta em 12/12: não usar para escolher. A medida nova está em prova e só serve para solo (`docs/22`). Áudio fora do git, em cada PC (`docs/21`) |
| Formato .dzh: ler e gerar presets, lote seguro | aba **Pedaleira**, `docs/19`, `dzh/` | **provado na pedaleira** (019 RF THRASH no slot 40) |
| Presets | 1–8 fábrica (consulta) · 9–42 e 160 no `presets.json` com o volume de 08/12 (importado em 12/12) · 61–125 **bancada de teste** (12/12, importada) · 126–128 rodada 2 do 042 · no app, 61–128 já são a **biblioteca de sons**, carga 1 (na pedaleira desde 13/12, 05h20) · **042 CV SOLO** na pedaleira desde 13/12, 04h33 | `meus-timbres/banco-*`, notas no app |
| Testes automáticos | `app/testes/` (292 unitários, incluindo a análise de áudio conferida com gravações reais e a API da escuta), `npm run teste:pedaleira` (navegador) | passando |

## Decisões tomadas
| Data | Decisão |
|---|---|
| 07/12 | Bancos: 1–2 = fábrica (não mexer) · 3 clean · 4 base · 5 lead/riffs · 6 igreja · 7–8 músicas (025–032) · 9 violão (033–036; 037+ livres). Os slots 081–109 antigos foram liberados (fichas em `meus-timbres/arquivo/`). |
| 07/12 | O **Tail é global** (Glob → TAIL), não do preset. Na cadeia padrão o **REV vem antes do DLY**. |
| 07/12 | O app (Vite + React) substitui o site antigo. O site sai só depois da sua aprovação. |
| 08/12 | REV **Room** tem um 5º knob, **Mod Depth** (conferido na tela). |
| 08/12 | Cor do LED no arquivo: bytes **B,G,R**. O padrão (30,144,255) aparece azul. |
| 08/12 | O M-EFCS só importa **um** preset ou **todos**. O "vários de uma vez" do app é um Import all: copia o backup, troca **só** os slots escolhidos e confere byte a byte o resto. **O que mudou na pedaleira depois do backup se perde** (o slot 40 voltou ao original assim): faça o Share all **logo antes**. |
| 08/12 | LED confirmado na pedaleira: 9 azul, 13 verde e 17 vermelho, como o app lê. Os slots 9, 13, 15 e 17 foram importados das fichas (lote das 03:15). |
| 08/12 | Os backups levam a **data e a hora no nome** (`packs/`, `dzh/backup/`). O app escolhe o mais novo **pelo nome**, porque o relógio do Windows erra no dual boot. |
| 08/12 | Testes A/B/C: decifrados Pan, drives MW, Dtype/Duck/Analog Stereo, Shimmer, Plate, as notas, os footswitches CtrlA/CtrlB (pelo preset 12) e o Pedal 1 B. **Todos os presets 9–29 podem ser gerados.** |
| 08/12 | **A V076 não tem 1/4D** (a tela mostra 1/4, 1/8D, 1/4T, 1/8, 1/16D, 1/8T, 1/16, 1/32D). Os presets 21–24 passaram a usar **1/8D** (sua escolha). Base, validação, docs 06 e 15 corrigidos. |
| 08/12 | Lote **provado na pedaleira**: os slots 9/13/15/17 voltaram no Share all seguinte idênticos, byte a byte, ao que o app gerou. |
| 08/12 | Presets **sem DLY**: o KNOB3 e o CtrlB ficam com o **padrão da pedaleira** (KNOB3 = AMP Middle, CtrlB = Preset Vol+5, segurar = Save). A ficha mostra isso sem aviso. |
| 08/12 | **Bancos 1–2** preenchidos no app com os presets de fábrica **como estão na sua pedaleira** (só consulta: o lote nunca mexe neles). |
| 08/12 | Novos presets: **030 SNUFF · 031 SIMPLE MAN · 032 ONE STEP** (banco 8) e o **banco 9 = Violão**: 033 VL JUMBO · 034 VL NYLON · 035 VL 12CORD (chorus simulando) · 036 VL LOUVOR. As afinações baixas usam o FX Pitch shifter (CtrlA liga/desliga). |
| 08/12 | Violão na MK-300 = a receita da fábrica (presets 61–64): compressor, AMP clean "direto", **CAB desligado**. Os CABs `AC-…` **não** são IRs de violão (docs 07 e 15 corrigidos). |
| 08/12 | **Revisão de ouvido dos presets 9–36** (áudio e transcrição em `meus-timbres/avaliacoes/`, Share all em `dzh/backup/2026-12-08 15h15`). Na pedaleira só tinha mudado o **Preset Vol**, e ele foi trazido para o app. 016 e 032 foram baixados para 25. |
| 08/12 | Ajustes de timbre a partir da revisão: <br>• 015 e 029: menos chiado <br>• 016: definição <br>• 020: TS-9 de boost no lugar do DS-1, porque embolava riff rápido <br>• 026: mais grave e menos agudo, médio e "rasgado" <br>• 033, 035 e 036: agudo contido <br>• 025: wah com a faixa invertida (100 → 0) ❓ <br>Os 17 aprovados só com volume ficaram **Aprovado** no app. As regras viraram a seção "Calibrado no meu equipamento" do doc 15. |
| 11/12 | **Banco 10 = Igreja pentecostal** (AD raiz, ao vivo), separado do banco 6, que é worship moderno: **037 AD CLEAN · 038 AD BASE · 039 AD PESADO · 040 AD SOLO**. Médio na frente, grave encorpado, drive do amp com TS de boost, CAB High Cut 8–9K e microfone MD421/U87. Substituem os de fábrica Pop-CL/OD/OD2/SOLO nos slots 37–40. |
| 11/12 | **Som "abafado / dentro da caixa"**: ficha `global-eq/EQ-Fone.md` (Low Cut 70, 500 Hz −3, 1 kHz −1,5, 3,2 kHz +2) e seção no doc 10. Parte da causa está nos presets (High Cut 6,5–7,5K, SM57). O lote que abre o High Cut dos presets antigos só sai depois do teste e com aprovação. |
| 11/12 | **041 FIEL VIDA v2** (banco 11 = Músicas 3), refeito a partir da **análise do áudio do vídeo**. A v1 (Marshall DSL, agudo reforçado) soou estridente. O vídeo concentra energia em 250–500 Hz e derruba o agudo depois de 1,6 kHz. A v2 usa Rectifier `16MES_RED` + TS-9 de Gain 0, CAB `24Chug_L` (microfone M160) com High Cut 6.0K e EQ 400 +1 · 3.2k −3. O **CtrlA liga FX (E Boost) + DLY** (modo solo). Hipótese: Eb standard ❓. |
| 11/12 | **Gerador .dzh corrigido:** um bloco desligado com modelo incerto que **um footswitch liga** agora é gravado (com "confira"). Antes ficava o modelo da base sem aviso (o 041 ligaria um "Boost"). Os outros 40 presets saem byte a byte iguais. |
| 11/12 | **Presets passam a ser ajustados por medição**, não por fone. Re-amp pela USB com `medicao/medir.py`: LUFS + espectro de cada preset. Régua de volume = cleans de fábrica 1 e 5; solos +2 dB; fábrica 1–8 não é alterada. **Fone de referência = KZ EDX Pro X** (o Havit H2002d e a caixinha de PC não servem para timbre). A compensação do fone vai no Global EQ, que não afeta a USB. |

| 11/12 | **Aba Medir no app** substitui o `medir.py` (que fica como alternativa). O app comanda a pedaleira por **MIDI USB** (CC59 USB Audio, CC61 Rec Vol, CC60 BT&USB, Program Change) e mede pela USB no navegador (Brave). Cada CC é provado por áudio (o chiado só volta em Resample). Etapas: conexão → calibração automática (curva real do Rec Vol) → guitarra (DI + ganho do caminho medido tocando) → re-amp automático → resultados com "Aplicar Preset Vol". Novo preset **160 CALIBRA** (tudo desligado, banco 40 Ferramentas) é a referência. |
| 11/12 | **Backups enxutos:** o projeto guarda só a **fábrica** e **um** Share all atual. Guardar um novo pelo app manda o anterior para a Lixeira; o lote substitui o anterior em `dzh/gerados/` (fora do git) e o `.dzh` de um preset só vira download. O `presets.json` deixa de ser copiado inteiro a cada salvamento: o app anota **só o preset que mudou** em `presets/historico/mudancas.jsonl` (300 linhas, fora do git) e a aba Presets ganhou **Desfazer a última mudança**. A história longa fica no git. A prova do lote foi para `dzh/referencia/prova-lote/`. |
| 11/12 | **MIDI do 160:** "Abrir o 160" abria o 32/33, porque a pedaleira ignorou o banco (CC0 = 1) com 40 ms até o Program Change. A etapa 1 da aba Medir agora pergunta o **número da tela**, corrige o deslocamento, tenta com **1 s** de pausa e, se o banco continuar ignorado, passa a **pedir o 160 à mão** (só quando a pedaleira não está nele). ❓ Falta saber se a pausa resolve. |
| 11/12 | **Aba Medir mais robusta.** (1) **Escala dos CCs:** a tabela oficial manda 0–127 para os CCs 58–61; o app mandava o valor da tela (3 para Dry), por isso o Dry não entrava. Agora manda Dry = 127, Resample = 90, No = 53 e Rec Vol em 0–127. ❓ A confirmar na tela. (2) A etapa 1 virou o **teste dos comandos**: preset, banco do 160, escala, modos e Rec Vol, cada um provado pela tela ou pelo som, com resultado em `medicao/pedaleira-midi.json`. O que falhar vira **à mão** (o app pede e segue). (3) Antes de medir, o app **confere o modo pelo som**. (4) **Diário de diagnóstico** em `medicao/diagnostico/` com tudo o que acontece (MIDI, áudio, mensagens, respostas) e os áudios dos testes. A calibração de 11/12 12:26 é de antes da correção e precisa ser refeita. |
| 11/12 | **Primeiro diagnóstico (19:14):** o MIDI funcionou. Preset certo, escala 0–127 confirmada (CC61 = 95 → tela 74), Dry confirmado na tela e pelo som. O 160 **não** abre pelo MIDI nem com 1 s de pausa: fica **à mão**. O aviso "não é a guitarra seca" era **alarme falso**: a regra antiga (ar < −48 dB) confundia acorde seco suave com caixa. A regra nova procura o corte brusco acima de ~5 kHz (seco: queda 4k→6,3k de 5–20 dB; pelo preset: 41 dB). O `di/descartados/…02h43-processado-nao-seco.wav` também parece seco pela regra nova (ele estourou). Outras correções: o Rec Vol desta guitarra fica perto de **15** (75 estourava), então o teste de nível agora ajusta o Rec Vol sozinho e estima o pico quando estoura; a calibração mede também o 10 e o 15; o "comece quando ouvir a guitarra" não trava mais se você já estiver tocando; o BT&USB VOL não muda o re-amp (nota, não erro). |
| 11/12 | **Resample nos presets (diagnóstico de 19:36):** na etapa 4 o app dizia "não está em Resample" com a tela em Resample. No preset, o chiado de teste voltava forte (−3,5 dB), mas transformado pela caixa e pelos efeitos (semelhança 0,2 < 0,3). Agora o chiado também conta como "voltou" pela **energia**: sobe ≥ 25 dB quando chega e cai ≥ 10 dB depois, ou parte do silêncio digital, que só o Resample tem. Conferido nas 41 sondas salvas: nenhum erro. |
| 11/12 | **Primeira medição completa (sessão 19h46).** Três achados. (1) A caixinha "Aplicar" não aparecia porque o passo do Preset Vol nunca foi medido. Agora há a **régua dos controles** (Preset Vol no 013 e AMP Level no 009, à mão), em `calibracao.json`. (2) Os cleans 9–12, 21 e 24 ficam 13–22 dB abaixo da régua, e o Preset Vol não alcança: a sugestão passa o resto para o **AMP Level** (a API `/api/presets/volumes` aceita `ampLevel`). (3) O re-amp ficou **5,1 dB abaixo** da guitarra (falta de folga no som do PC). Os pesados comprimem e pareciam ~3 dB mais altos que os cleans. Agora o app mede a **inclinação** de cada preset (trecho em G e G − 6 dB) e corrige: `LUFS + inclinação × falta`. Sessões antigas usam **Completar a sessão**. Decidido com o usuário: tirar a aspereza de 015, 016, 025, 027, 028 e 032 e abrir o agudo de 023, 024, 039 e 041 (abafados no KZ), tudo no mesmo lote do volume. |
| 11/12 | **Volume desfeito.** "Aplicar o volume" (3×) deixou 32 presets em Preset Vol 85 e AMP Level 100: volume absurdo no fone. Foram três erros: a régua era a fábrica alta (001), a régua do Preset Vol medida à mão subia e descia e foi aceita, e não havia freio. Voltou tudo ao Preset Vol de 08/12 pelo diário. **Freios novos:** régua = mediana dos seus presets 9+ (sem solos); no máximo ±4 dB por rodada; régua dos controles recusada se não crescer ou se variar < 3 dB; confirmação com a lista antes de gravar; "Aplicar" travado até medir de novo. **Timbres de música** (~50% parecidos; 026 "sem amp"): a regra anti-chiado de 08/12 virou receita fixa (Gain 48–60, TS Gain 0, High Cut 6,5K). Novo processo, com referência ao vivo quando for o caso: guitarra separada (Demucs), pesquisa por música, bancada de versões (ficou nos slots 61–125, ver 12/12), aba Escutar com notas. Ver `referencias/links.md`. |
| 12/12 | **Referências, bancada e aba Escutar.** Links das músicas em `referencias/links.md`, conforme a sua preferência: Rebirth e Snuff ao vivo; Simple Man ao vivo de 2015; Decode, Débil Metal, One Step Closer, Before I Forget e Symphony de estúdio; 8 vídeos de igreja. O `ax7Mtadt5Zk` ("Jó", Alef Sousa) é a referência do 041 (confirmado). **Novo preset 042 CV SOLO** (solo de "Coração Valente"), o alvo nº 1 de solo de igreja. Ferramentas em `/opt/mk300-audio`, porque o `/home` está com 95%: Python 3.12 (uv), Demucs `htdemucs_6s`, yt-dlp e ffmpeg. **Bancada** nos slots 61–125 (bancos 16–32, categoria "bancada"): 3 versões de cada preset de música e de igreja, mais a régua de volume (61–68, cópias do 013). Em todas, KNOB1 = AMP Gain e KNOB2 = AMP Treble, para varrer pelo MIDI. **Medição sem navegador** (`referencias/varrer.py`): `amidi` + `pw-play`/`pw-record` (o `aseqsend` não chega na pedaleira; o KNOB1 por MIDI mexe no AMP Gain, provado). **Aba Escutar:** referência × versões no mesmo volume, às cegas, com notas em `meus-timbres/avaliacoes/`. A regra anti-chiado do doc 15 passa a valer **só para estudo**. **M-EFCS no Wine: não funciona** (WinRT Bluetooth + Kernel Streaming MIDI); capturas NAM/IR só com Windows de verdade. Ver `docs/21`. |
| 12/12 | **Primeira escuta e mudança de rumo.** Você avaliou 017, 021 e 022. Dois achados: (1) comparar solo com acordes não funciona; (2) o ranking do `comparar` contrariou o seu ouvido nos dois alvos avaliados. Decisões: só se compara **frase do mesmo tipo**; a medida nova tem que passar numa prova com resposta conhecida e nas suas notas **antes** de escolher qualquer coisa; você só escolhe entre dois sons, e o computador diz o que falta ou sobra. Antes disso, sessão no Windows com o M-EFCS. Capturas de terceiros ficam **fora do git** (licença). Ver `meus-timbres/avaliacoes/2026-12-12-analise.md`, `docs/22` e `docs/23`. |
| 13/12 | **Tudo funciona no Windows e no Ubuntu** (sua decisão), menos o M-EFCS, que só existe para Windows. A automação do `docs/22` passa a ser feita no **Windows**, onde estão o NAM e o editor. Os scripts de `referencias/` foram adaptados: o que muda entre os sistemas fica em `referencias/plataforma.py`, com testes que simulam os dois. Ambiente em `C:\mk300-audio`. Provado com a pedaleira no Windows em 13/12 (MIDI, tocar e gravar). ❓ Falta repetir `varrer.py testar` no Ubuntu. |
| 13/12 | **Frases de solo prontas, sem você gravar.** Faltava solo para comparar com as músicas. Em vez de gravar tudo de novo, usamos gravações diretas da Fraunhofer (IDMT): Les Paul com palheta, bend e vibrato, mais bases de rock e metal. `referencias/frases.py` monta 5 frases no nível da sua guitarra. Áudio só para uso pessoal, fora do git. A sua gravação vira confirmação no fim. Ver `docs/22`, etapa B1. |
| 13/12 | **Coração Valente, solo com solo.** Suas notas: 099 A = 8, 101 C = 6, 100 B = 4. O alvo está entre a A (agudo demais, fina) e a C (abafada). Criadas as versões **D, E e F (126–128)**, só para comparar. A aba Escutar agora pergunta "1 ou 2?" sem mostrar os nomes, e a medida nova grava a previsão **antes** da sua resposta. Ver `meus-timbres/avaliacoes/2026-12-13-analise.md`. |
| 13/12 | **042 CV SOLO, o primeiro preset feito da música ao fim.** A versão D venceu os 5 duelos dela, sem você ver os nomes: a A com High Cut 5.5K e EQ com mais corpo e menos agudo. Nos duelos grandes as medidas acertaram 4 e 5 de 5; no ajuste fino erraram as duas. Preset Vol 26, estimado. Importado e conferido byte a byte às 04h33. |
| 13/12 | **O repositório tem que bastar sozinho.** O projeto vai criar presets a partir de músicas, então a receita, as lições e o grau de certeza ficam no `docs/24`. Um teste novo (`documentacao`) acusa link quebrado, doc fora do índice e música sem preset. |
| 13/12 | **Biblioteca de sons: gravar uma vez, procurar no computador.** Você não quer testar centenas de presets por música. Em vez disso, cada amp e cada caixa da pedaleira é gravado **uma vez**, e o computador combina amp, ganho, boost, caixa e EQ e traz os 2 melhores. A sua parte: até 3 perguntas por música e a aprovação. O NAM A2 entra só onde superar os amps da pedaleira, comparado no seu PC (nada da música vai para sites). Cada etapa tem uma prova; se falhar, paramos. |
| 13/12 | **A conta no computador bate com a pedaleira.** O amp gravado sozinho, somado à caixa medida em outro preset, ficou a até 0,6 dB da gravação real em solo e base pesada (5 combinações) e a até 0,9 dB com EQ e High Cut. No limpo, 5 das 6 faixas bateram em 0,2 dB; o chiado deu 2,9 dB, mas está 70 dB abaixo do resto, no limite dos 24 bits. **A regra mudou depois de ver esse resultado:** faixa mais de 60 dB abaixo da mais forte não conta. Detalhes no [doc 24](docs/24-da-musica-ao-preset.md#o-que-já-se-sabe). |
| 13/12 | **O gravador do Windows às vezes perde 10 ms** no meio do som. Agora ele usa mais folga de memória e mostra o aviso do sistema. A biblioteca vai levar uma marca no começo e no fim de cada gravação e regravar se a distância mudar (funcionou na carga 1: 3 de 549 refeitas). |
| 13/12 | **Faixa mais de 60 dB abaixo da mais forte não conta nas provas** (você aprovou). Os slots 61–128 passam a ser da biblioteca de sons; a bancada antiga fica no commit `ce8a079`. |
| 13/12 | **High Cut 20.0K não abre o filtro:** a pedaleira corta como ~4,7K. O app avisa acima de 18.0K. Nenhum preset seu usa mais de 10K. |
| 13/12 | **O High Cut só funciona de 5.0K a 18.0K** (carga 2). Fora disso a pedaleira toca como em 5.0K. O app só oferece essa faixa e avisa se um preset sair dela. Os seus usam de 5.5K a 9.0K: nada muda. A busca automática fica em até 10.0K, onde a conta acerta em até 0,35 dB; em 12.0K e 18.0K ela errou 1,1 a 1,2 dB no chiado do limpo e não passou. |
| 13/12 | **A busca automática já funciona para solo, no computador.** O separador BS-Roformer-SW fez a base pesada passar no exame (89%); o limpo só passou descontando o erro da separação, então ali o computador só sugere. O `timbre.py` procura amp, ganho, boost, caixa, High Cut e EQ: nos 9 solos conhecidos ficou a 1,9 dB do som certo, contra 6,8 de um solo genérico. Falta a prova que vale, o seu ouvido. Ver [doc 22](docs/22-plano-timbre-automatico.md), B2 e B3. |
| 13/12 | **017 Rebirth: a busca automática perdeu.** Nos 3 duelos você preferiu o preset atual aos 2 candidatos, na ordem contrária à do computador. O 017 ficou com o mesmo amp e a mesma caixa; depois ganhou só mais corpo no EQ, aprovado por você na guitarra. A busca não vai para o 023, o 040 nem outra música antes de entendermos o erro (regra do plano: prova que falha, paramos). Ver a [análise](meus-timbres/avaliacoes/2026-12-13-analise.md). |
| 13/12 | **Upgrade geral dos presets 9–42** (plano aprovado). Você acha bons só o 042 e o 017 (~90%), o 029 está em ~70%, e os outros estão ruins no fone KZ: estridentes ou finos, abafados ou embolados, e não parecem a música. Decisões: escolher **por família** (limpo, crunch, pesado, solo); o preset de hoje só sai se perder; a busca corrigida tem que vencer em 2 de 3 provas (028, 029 e 009) antes de ir para os outros; as versões novas entram em **número + 60** para você comparar na pedaleira. O limpo que você quer: estilo Fender Twin, leve ganho, nada estridente. O Global EQ não muda até o fim. |
| 14/12 | **A busca corrigida (`upgrade.py`) passou na prova de ouvido, 3 de 3** (028, 029 e 009): ela pode trazer candidatos para os outros presets, mas quem escolhe continua sendo você. Ela acertou contra o preset de hoje, mas não entre os próprios 2 candidatos. A aba Escutar ganhou a pergunta de gosto (sem música) e a eliminatória (o vencedor enfrenta o próximo). Ver a [análise](meus-timbres/avaliacoes/2026-12-14-analise.md). |

## Pendências
**Upgrade geral (em andamento):**
- [x] Commit local de tudo (13/12).
- [x] **Presets 9–42 gravados como estão** (14/12): 69 gravações, nenhuma muda ou estourada; o 009 repetido no fim bateu em 0,03 dB. Em 4 (016, 025, 030 e 032 com efeitos) o Pitch shifter escondeu as marcas, e o alinhamento foi pelo volume (~5 ms). Global EQ desligado.
  - **O que apareceu:** o 009, o 012, o 021 e o 024 têm ~10 dB a menos de brilho (2,5–5 kHz) que o limpo nota 9 de 12/12 (`9FD1_BR`). O 023, o 039 e o 041 também são escuros; o 027 e o 028, os mais brilhantes. O volume entre os presets varia muito.
- [x] Busca corrigida (`upgrade.py`, 14/12): limites contra abafado e estridente, base pesada e o preset de hoje gravado de verdade.
- [x] **Prova da busca: passou, 3 de 3** (14/12): sons novos venceram o 028, o 029 e o 009 de hoje. Ver a [análise](meus-timbres/avaliacoes/2026-12-14-analise.md).
- [ ] Mapa do gosto por família: crunch, pesado e solo, 2 perguntas cada (eliminatória: o vencedor enfrenta o próximo).
- [x] Músicas: 7 guitarras separadas e 2 candidatos para cada (025, 026, 027, 030, 031, 032 e 041) na aba Escutar (14/12).
- [ ] **Com você: 20 perguntas na aba Escutar** (3 famílias e 7 músicas, 2 cada; podem ser em duas sessões).
  - ⚠️ **Faça no Windows.** Os sons destas perguntas ficam fora do git, em `C:\mk300-audio\referencias` (`_simulado`, `_atuais`, `_cortes` e `upgrade-*`, ~220 MB). No Ubuntu a aba Escutar abre, mas sem esses sons. Para responder no Ubuntu, copie essas pastas para `/opt/mk300-audio/referencias` (mesmos nomes); as respostas vêm pelo git, em `meus-timbres/avaliacoes/`.
  - **Para o Claude, ao voltar:** leia os duelos com a lógica de eliminatória (`app/shared/escuta.ts`, `eliminatoria`) e escreva a análise em `meus-timbres/avaliacoes/`. As previsões ficam em `referencias/medidas/previsoes.json` e não se contam antes dos duelos.
- [ ] Igreja (021–024 e 037–040), pelas famílias.
- [ ] Testar na pedaleira em número + 60 e trocar só os aprovados.
- [ ] Violões (033–036), volume geral e, se preciso, NAM.

**Com você (na pedaleira):**
- [x] Share all → app → Pedaleira → lote **9–41 e 61–125** (o volume de 08/12 + a bancada) → Import all (feito em 12/12).
- [x] **Medição da bancada** (12/12): 83 slots medidos pelo `varrer.py` (MIDI por `amidi`, KNOB1 mexendo no ganho), 18 referências medidas, `comparar` feito. A régua 61–68 saiu coerente (Preset Vol e AMP Level sobem o volume em todos os passos).
- [x] **Primeira escuta** (12/12): 017, 021 e 022, com a [análise](meus-timbres/avaliacoes/2026-12-12-analise.md). **Não precisa avaliar o resto agora:** a aba vai mudar (`docs/22`).
- [x] **Share all no Windows** (13/12, 03h03): 160 slots lidos, nenhuma diferença com as fichas; do backup anterior para cá só mudaram 61–125 (bancada) e 160.
- [ ] **Sessão no Windows 11 (pausada; falta o inventário e a captura de prova)** com o M-EFCS, pelo roteiro do [doc 23](docs/23-sessao-windows-nam.md): Share all, inventário, **uma** captura de prova no AMP 105 e lista de candidatas.
- [x] Ouvir as 5 frases prontas no PC (13/12).
- [x] **Coração Valente, solo com solo:** 099, 100 e 101 comparadas na aba Escutar (13/12).
- [x] **Coração Valente, rodada 2:** lote 126–128 importado e conferido byte a byte no Share all de 13/12, 04h07 (só os 3 mudaram); 099, D, E e F gravadas com `solo-cantado`, e a 099 repetiu a gravação anterior (até 0,1 dB no volume).
- [x] **6 duelos do 042** (13/12): a **126 D venceu as três**, inclusive a 099.
- [x] **3 duelos de ajuste fino da D** (13/12): a D **como está** venceu Treble 30 e Pres 25.
- [x] **042 CV SOLO criado no app** (13/12, com a sua aprovação): a D com Preset Vol 26.
- [x] **042 na pedaleira** (13/12, 04h33): só o 042 mudou, igual ao arquivo do app.
- [x] **042 tocado com a sua guitarra** (13/12): as notas longas seguram. No começo o timbre não dava para julgar; mais tarde, no mesmo dia, a sua opinião foi: "muito bom, bem próximo da referência". Fica como está.
- [ ] **Volume geral alto:** o seu master fica em 5–6 e ainda está alto. Resolver depois da biblioteca de sons, baixando o mesmo tanto em todos os presets 9–42.
- [ ] ❓ **Teste do volume no 160 CALIBRA:** em 13/12 o chiado não voltou (silêncio), mas no 099 o som voltava normalmente. Repetido no mesmo dia, depois do preparo com o 160 na tela: **silêncio de novo** (a volta é o silêncio digital do Resample, então o modo estava certo). Testado e descartado: esperar 3,5 s depois de trocar o modo e ligar o bloco VOL (CC 20) não trouxeram o som. Causa ainda desconhecida. Em 11/12 o mesmo 160 funcionou na aba Medir. Não afeta a biblioteca, que mede o próprio caminho; afeta só a aba Medir.
- [x] **Provas da conta** (13/12): `provas.py conta` e `cruzada` gravadas com a bancada que já estava na pedaleira.
- [x] **Biblioteca, carga 1 importada** (13/12, 05h20): só 61–128 mudaram, e os 160 slots estão iguais ao arquivo do app.
- [x] **Biblioteca, carga 1 gravada** (13/12): 549 gravações, 3 refeitas sozinhas. A prova com as caixas dela passou: até 0,64 dB por faixa.
- [x] **Biblioteca, carga 2** (13/12): importada (só 61–92 mudaram) e gravada, 261 gravações, 1 refeita sozinha.
- [ ] ❓ **Limites do High Cut na tela:** girar o High Cut do CAB até o mínimo e o máximo. A medida diz 5.0K e 18.0K.
- [x] **Prova da busca e dos separadores** (13/12): solo e base pesada passaram; limpo só sugere ([doc 22](docs/22-plano-timbre-automatico.md), B2).
- [x] **017 Rebirth, 3 duelos** (13/12): o preset atual venceu; nada foi para a pedaleira.
- [x] **017 Rebirth, rodada 2** (13/12): os dois sons que perderam estavam "meio abafados". Com o brilho corrigido, um deles venceu o preset atual. O 017 com mais corpo não perdeu nenhum duelo, mas contra o atual deu "não sei".
- [x] **017 com mais corpo** (13/12): na sua guitarra ficou melhor; "satisfatório", ainda não 100%. EQ novo no app: 100Hz +2, 200Hz +6, 400Hz +4.
- [ ] **Salvar o 017 novo na pedaleira:** repetir os três valores no EQ e salvar no 017 (ou ir no próximo Import all).
- [ ] **Pedal (wah?) no 042 e no 017:** há pedal no solo de Coração Valente (certeza sua) e talvez no Rebirth. Descobrir qual e em que momento, e só então pôr no preset.
- [ ] Gravar 5 frases curtas na sua guitarra (~10 min): opcional, só para confirmar no fim.
- [x] Importar 37–41 (foi no lote de 12/12).
- [x] **160 CALIBRA** já está na pedaleira (conferido no Share all de 13/12, 03h03).
- [x] Sessão de medição na aba Medir (11/12, 19h46). A bancada foi medida em 12/12 pelo `varrer.py`.
- [ ] **Banco 10 (037–040):** já importado. Tocar no fone e anotar no app. Conferir o LED do 039 (laranja, tom aproximado) e o 1/8D do 038/039.
- [ ] **041 FIEL VIDA:** já importado. Comparar com o vídeo (Alef Sousa, "Jó").
- [ ] **Global EQ Fone:** ajustar na pedaleira com `global-eq/EQ-Fone.md`, comparar ligado/desligado com o volume igual e exportar (Share EQ) para `global-eq/`.
- [x] Importar tudo (9–36): feito. O backup das 01h47 já tinha tudo igual às fichas.
- [x] Tocar os presets 9–36 e anotar: revisão de 08/12.
- [x] Lote da revisão (15, 16, 20, 25, 26, 29, 32, 33, 35 e 36): entrou no lote 9–41 de 12/12. Falta retestar e anotar no app.
- [ ] **025 BIF SOLO:** confirmar se o wah com faixa invertida (Pedal 1 A = WAH Value 100 → 0) funciona. Se não, avisar o Claude (plano B: calibrar o pedal no Glob ou deixar o Value fixo).
- [ ] Retocar ao ouvido os volumes dos ajustados (eles têm menos ganho e menos agudo, então podem ter ficado mais baixos).
- [ ] Prints que faltam na base (fim do doc 18): Compress Pro, F Compress, Bass EQ 7 e outros.
- [ ] Glob: TAIL em Auto, PEDAL-1 com A/B Convert ON, calibrar o Pedal 1 (o Painel do app lista).

**Com o Claude (depois dos testes):**
- [ ] **Corrigir a busca para solo:** ela aceita som com médio demais e brilho de menos. Provar o conserto em música nova, não no 017.
- [ ] **Timbre automático:** etapas B1 a B5 do [doc 22](docs/22-plano-timbre-automatico.md), pela receita do [doc 24](docs/24-da-musica-ao-preset.md).
- [x] **Script do ajuste de EQ e High Cut** (13/12): faz parte do `timbre.py`, só para solo.
- [ ] **Medida para base e limpo:** a nova só serve para solo.
- [ ] Com o que você conferir na tela, confirmar a ordem dos knobs do MW-808, Dtype, Duck e Shimmer, e tirar os "confira".
- [ ] Ainda ❓: Pedal 2, o segurar dos footswitches (bytes 4–5) e os delays/reverbs não vistos (Tremolo, Filter, Dual, Lofi, Pattern, Ice, Reverse, Bloom, Cloud, Swell).

**Limpeza:**
- [x] Site antigo (`html/` e scripts) e `Prints/` removidos em 11/12/2026, com a sua aprovação. Estão na Lixeira do Ubuntu até você esvaziar.
- [x] `docs/base-de-dados/validar-presets.js` (legado) removido em 11/12/2026, com a sua aprovação.
- [x] Backups enxutos (11/12/2026): 4 Share all antigos, 39 arquivos gerados e 11 cópias inteiras do `presets.json` foram para a Lixeira (continuam no git). `dzh/` caiu de 1,3 MB para 480 KB e `presets/historico/` de 912 KB para quase nada.

## Próximo passo recomendado
1. ~~Provar a conta~~ (feito em 13/12).
2. ~~Gravar a biblioteca~~ de amps e caixas ([doc 25](docs/25-biblioteca-de-sons.md)) (feito em 13/12).
3. ~~Provar o separador e a medida~~ (feito em 13/12: solo e base pesada).
4. **Corrigir a busca** (aceita som abafado) e provar em música nova; depois **023 e 040** e, dando certo, as outras de uma vez.
5. **NAM A2** onde a pedaleira não chegar ([doc 23](docs/23-sessao-windows-nam.md)).

## Relógio do PC (dual boot)
O Windows fica umas 3 h errado depois de usar o Ubuntu: o Linux guarda a hora do computador em UTC e o Windows em hora local. Para resolver, rode uma vez no Ubuntu: `timedatectl set-local-rtc 1 --adjust-system-clock`. Enquanto isso, ponha **data e hora no nome** dos backups: o app usa o nome.

## Onde fica cada coisa
| Quero… | Vá em |
|---|---|
| Ver ou editar um preset | o app → Presets (fonte: `presets/presets.json`) |
| Saber se um modelo ou parâmetro existe na V076 | `docs/18` ou o app → Base V076 |
| Mudar uma regra da V076 | `docs/base-de-dados/definicoes.js` e `app/shared/validar.ts` |
| Entender o arquivo .dzh | `docs/19-formato-dzh.md`; código em `app/shared/dzh.ts` e `dzh-mapa.ts` |
| Gerar arquivos para importar | o app → Pedaleira (vem como download; o último fica em `dzh/gerados/`) |
| Guardar a fábrica fora do PC | o app → Pedaleira → passo 1 → baixar a fábrica |
| Desfazer uma mudança num preset | o app → Presets → **Desfazer a última mudança** |
| Iniciar ou parar o app | ícones **Abrir/Parar MK-300**; detalhes em `start.md` |
| Medir os presets | o app → Medir; guia em `docs/20`; arquivos em `medicao/` |
| Criar o preset de uma música | `docs/24`: a receita, as lições e o que falta automatizar |
| Ver os próximos passos do timbre | `docs/22` (automação) e `docs/23` (Windows e NAM) |
| Comparar com a música e dar nota | o app → Escutar; guia em `docs/21`; referências em `referencias/`, fichas em `meus-timbres/referencias/` |
| Mexer no código do app | `DESENVOLVIMENTO.md` |
| Ver a estrutura das pastas | `README.md` → Estrutura da pasta |
