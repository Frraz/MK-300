# Estado do projeto MK-300

*Atualizado em 11/12/2026. Leia isto primeiro ao voltar ao projeto.*

## Regras do projeto
1. **A tela da pedaleira vale mais que o PDF, que vale mais que a internet.** A V076 é nova e quase não há nada online. O que é duvidoso leva ❓ e não vira regra.
2. **Backup antes de qualquer Import all presets:** Share all → app → Pedaleira → **Guardar como backup atual**.
3. **Nada some sem confirmação:** `dzh/amostras/`, `dzh/referencia/`, `packs/` e as gravações de `medicao/` nunca são apagados. (O site antigo e os `Prints/` saíram em 11/12/2026, com a sua aprovação; os prints estão transcritos no doc 18.)
4. **Os presets moram em `presets/presets.json`** e são editados pelo app. Cada salvamento anota só o preset que mudou no diário `presets/historico/mudancas.jsonl` (Presets › **Desfazer a última mudança**) e regenera as fichas `meus-timbres/banco-NN-*.md`.
9. **Backups enxutos:** fica só a **fábrica** (`dzh/referencia/`) e **um** Share all atual (`dzh/backup/`). Guardar um novo manda o anterior para a Lixeira; `dzh/gerados/` tem só o último lote. Versões antigas ficam no histórico do git.
5. **O banco V076 tem uma fonte só:** `docs/base-de-dados/definicoes.js`. Depois de mudar, rode `node docs/base-de-dados/construir-base.js` e `node docs/base-de-dados/validar.js` (tem que dar 0 erros; ele confere as fichas feitas à mão, porque as geradas pelo app já são validadas ao salvar). O doc 18 é gerado: não edite à mão.
6. **Os presets de fábrica 1–8 não mudam.** Servem de consulta e de régua de volume na medição.
7. **Timbre se acerta medindo** (aba Medir), e o lugar (fone, igreja, amp) se acerta no **Global EQ**, nunca no preset. Fone de referência: **KZ EDX Pro X**.
8. Para quem mexe no código: [DESENVOLVIMENTO.md](DESENVOLVIMENTO.md).

## O que está pronto
| Parte | Onde | Situação |
|---|---|---|
| Guia (00–20) | `docs/` e a aba Guia do app | completo; reorganizado em 11/12 (README novo, `start.md` único, doc 20 da medição) |
| Banco de dados V076 (conferido na tela) | `docs/18`, `docs/base-de-dados/` | completo; poucos itens ❓ (checklist no fim do doc 18) |
| App: presets, editor com validação V076, comparar, ajustes, painel | `app/`; ícones **Abrir/Parar MK-300** no Ubuntu (`atalhos/`), `start.cmd` no Windows | em uso; revisão geral em 08/12/2026 (Pedaleira em 3 passos com coluna "Na pedaleira" e sugestão de marcar Montado; Comparar com resumo por bloco, LED, afinação e controles; fábrica só consulta) |
| Modo rede (celular e tablet) | `start-rede.cmd` / `start-rede.sh` | funcionando |
| **Aba Medir** (re-amp pela USB, comandado por MIDI) | `app/src/medir/`, `docs/20`, `medicao/` | **pronta, ainda não usada na pedaleira**: a etapa 1 vai provar os CCs (❓) |
| Formato .dzh: ler e gerar presets, lote seguro | aba **Pedaleira**, `docs/19`, `dzh/` | **provado na pedaleira** (019 RF THRASH no slot 40) |
| Presets | 1–8 fábrica (consulta) · 37–41 **novos (11/12), ainda não importados** · 160 **CALIBRA** (ferramenta da medição, não importado) · 9–36 **na pedaleira** e revisados de ouvido em 08/12 (17 aprovados; 10 ajustados esperando reteste) | `meus-timbres/banco-01…09`, notas no app |
| Testes automáticos | `app/testes/` (170 unitários, incluindo a análise de áudio conferida com gravações reais), `npm run teste:pedaleira` (navegador) | passando |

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

## Pendências
**Com você (na pedaleira):**
- [ ] **Importar 37–41 e o 160 CALIBRA:** Share all novo → app → Pedaleira → marcar 37–41 e 160 → Import all.
- [ ] **Sessão de medição na aba Medir** (~40 min, quase toda automática): 1 Conexão → 2 Calibração → 3 Sua guitarra → 4 Medir presets 1–41. Depois o Claude ajusta volume e agudo dos presets 9–41 e medimos de novo.
- [ ] **Banco 10 (037–040):** Share all novo → app → Pedaleira → marcar 37–40 → Import all. Tocar no fone e anotar no app. Conferir o LED do 039 (laranja, tom aproximado) e o 1/8D do 038/039.
- [ ] **041 FIEL VIDA:** importar junto com o lote 37–40 e comparar com o vídeo (Alef Sousa, "Jó").
- [ ] **Global EQ Fone:** ajustar na pedaleira com `global-eq/EQ-Fone.md`, comparar ligado/desligado com o volume igual e exportar (Share EQ) para `global-eq/`.
- [x] Importar tudo (9–36): feito. O backup das 01h47 já tinha tudo igual às fichas.
- [x] Tocar os presets 9–36 e anotar: revisão de 08/12.
- [ ] **Lote da revisão:** no app → Pedaleira, monte **15, 16, 20, 25, 26, 29, 32, 33, 35 e 36** sobre o backup `2026-12-08 15h15`. **Não mexa na pedaleira antes**; se mexer, faça um Share all novo. Depois: Import all, retestar e anotar no app.
- [ ] **025 BIF SOLO:** confirmar se o wah com faixa invertida (Pedal 1 A = WAH Value 100 → 0) funciona. Se não, avisar o Claude (plano B: calibrar o pedal no Glob ou deixar o Value fixo).
- [ ] Retocar ao ouvido os volumes dos ajustados (eles têm menos ganho e menos agudo, então podem ter ficado mais baixos).
- [ ] Prints que faltam na base (fim do doc 18): Compress Pro, F Compress, Bass EQ 7 e outros.
- [ ] Glob: TAIL em Auto, PEDAL-1 com A/B Convert ON, calibrar o Pedal 1 (o Painel do app lista).

**Com o Claude (depois dos testes):**
- [ ] Com o que você conferir na tela, confirmar a ordem dos knobs do MW-808, Dtype, Duck e Shimmer, e tirar os "confira".
- [ ] Ainda ❓: Pedal 2, o segurar dos footswitches (bytes 4–5) e os delays/reverbs não vistos (Tremolo, Filter, Dual, Lofi, Pattern, Ice, Reverse, Bloom, Cloud, Swell).

**Limpeza:**
- [x] Site antigo (`html/` e scripts) e `Prints/` removidos em 11/12/2026, com a sua aprovação. Estão na Lixeira do Ubuntu até você esvaziar.
- [x] `docs/base-de-dados/validar-presets.js` (legado) removido em 11/12/2026, com a sua aprovação.
- [x] Backups enxutos (11/12/2026): 4 Share all antigos, 39 arquivos gerados e 11 cópias inteiras do `presets.json` foram para a Lixeira (continuam no git). `dzh/` caiu de 1,3 MB para 480 KB e `presets/historico/` de 912 KB para quase nada.

## Próximo passo recomendado
Share all → lote com **37–41 e 160** no app → Pedaleira → Import all. Depois abra a aba **Medir** e siga as etapas 1 a 4 (o app avisa o que falta). O lote da revisão (15, 16, 20…) fica para depois da medição, que vai mexer nesses presets de novo.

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
| Mexer no código do app | `DESENVOLVIMENTO.md` |
| Ver a estrutura das pastas | `README.md` → Estrutura da pasta |
