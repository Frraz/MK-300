# M-VAVE MK-300: guia completo e estúdio de presets

Projeto pessoal para **usar a MK-300 e criar timbres** para igreja/ao vivo, estudo e gravação.

**Objetivo:** receber uma música e criar o preset dela sozinho. O que já funciona e o que falta está no [24](docs/24-da-musica-ao-preset.md).

Tem duas partes:
- um **guia** em Markdown, nesta pasta;
- um **app** local, que edita, gera, mede e compara os presets, com scripts de áudio em `referencias/`.

Firmware de referência: **V076 (23/11/2026)**. Editor: **M-EFCS de 04/12/2026** (em `Downloads/`).

## Abrir o app
- **Ubuntu:** ícone **Abrir MK-300** na área de trabalho, ou no menu de aplicativos. Para desligar: **Parar MK-300**.
- **Windows:** duplo clique em `start.cmd` (para parar, `stop.cmd`).
- Tudo sobre iniciar, parar, primeira instalação e uso no celular: [start.md](start.md).

O app abre em http://127.0.0.1:5300 e tem estas abas:

| Aba | Para quê |
|---|---|
| **Painel** | Onde você está: progresso, pendências, próximo passo |
| **Presets** | Os 160 slots por banco, com blocos e knobs como no app da pedaleira, modo montagem e diário de cada timbre |
| **Comparar** | Dois presets lado a lado |
| **Pedaleira** | Gera os arquivos para o **Import all** do M-EFCS e lê o que está na pedaleira para comparar com as fichas ([19](docs/19-formato-dzh.md)) |
| **Medir** | Grava a guitarra e mede o volume e o equilíbrio tonal de cada preset pela USB; o app comanda a pedaleira por MIDI ([20](docs/20-medicao-dos-presets.md)) |
| **Escutar** | Toca a guitarra da música de referência e as versões da bancada no mesmo volume, às cegas se quiser, pergunta "1 ou 2?" e guarda as suas respostas ([21](docs/21-escuta-e-referencias.md)) |
| **Base V076** | Todos os modelos e parâmetros do firmware, com o grau de certeza |
| **Ajustes** | O que cada opção do GLOB e do preset faz |
| **Guia** | Estes documentos, com busca (**Ctrl+K**) |

## Comece por aqui
1. [ESTADO-DO-PROJETO](ESTADO-DO-PROJETO.md): **onde estamos**. O que está pronto, as decisões tomadas, o que falta e o próximo passo.
2. [00 · Resumo rápido](docs/00-resumo-rapido.md): combinações de footswitch, botões e lembretes. **A cola de palco.**
3. [04 · Pedais de expressão](docs/04-pedais-expressao.md): **calibre o pedal primeiro.**
4. [14 · Organização de presets](docs/14-organizacao-de-presets.md): os 40 bancos e o mapa em uso.

## Índice do guia

### Começo
| Doc | Conteúdo |
|---|---|
| [Iniciar e parar o app](start.md) | Ícones do Ubuntu, Windows, rede local, problemas |
| [00 · Resumo rápido](docs/00-resumo-rapido.md) | Atalhos, combinações e lembretes |
| [01 · Visão geral e specs](docs/01-visao-geral-specs.md) | O que é, especificações, painel traseiro, fluxo de sinal |
| [02 · Conexões e cenários](docs/02-hardware-conexoes.md) | Mesa de som, amp, fone, PC, celular, RCH, USB Audio |
| [03 · Operação básica](docs/03-operacao-basica.md) | Telas, trocar e salvar presets, Preset List, STOMP, preset × global, LEDs |

### Recursos da pedaleira
| Doc | Conteúdo |
|---|---|
| [04 · Pedais de expressão](docs/04-pedais-expressao.md) | Pedal 1/2, A/B, toe switch, calibração, Wah, Volume, Whammy |
| [05 · Cadeia de sinal](docs/05-cadeia-de-sinal-blocos.md) | Os 11 módulos, ordens úteis, Tail Control, CPU |
| [06 · Efeitos e parâmetros](docs/06-efeitos-e-parametros.md) | Cada módulo: modelos e o que cada parâmetro faz |
| [07 · Amps, cabs, IRs e NAM](docs/07-amps-cabs-ir-nam.md) | AM3/AM4/AM5/NAM A2, TONE3000, importar, restaurar |
| [07a · Lista de modelos de fábrica](docs/07a-lista-de-modelos-de-fabrica.md) | Os 40 DS, 120 AMP e 100 CAB (conjuntos AM4 e AM3) |
| [08 · Afinador e transpose](docs/08-afinador-transpose.md) | Onde fica o afinador e como baixar o tom |
| [09 · Looper e bateria](docs/09-looper-bateria.md) | Looper de 150 s e 128 ritmos |
| [10 · Globais e MIDI](docs/10-configuracoes-globais.md) | Menu GLOB, Global EQ, som abafado, re-amp, tabela de CC |
| [11 · Editor M-EFCS](docs/11-editor-m-efcs.md) | O que o editor faz, backup, comunidade |

### Firmware e presets
| Doc | Conteúdo |
|---|---|
| [12 · Firmware](docs/12-firmware-historico.md) | **Todas as versões (V56 → V76)**, como atualizar, recovery |
| [13 · Presets de fábrica](docs/13-presets-de-fabrica.md) | Listas AM4, AM3 e URM1000; snapshots |

### Criar e organizar timbres
| Doc | Conteúdo |
|---|---|
| [14 · Organização de presets](docs/14-organizacao-de-presets.md) | Bancos, nomes, cores, volume de referência, mapa em uso |
| [15 · Guia de criação de timbres](docs/15-guia-criacao-de-timbres.md) | Método passo a passo e receitas (clean, worship, pentecostal, drive, solo…) |
| [20 · Medição dos presets](docs/20-medicao-dos-presets.md) | A aba Medir: volume e equilíbrio tonal medidos pela USB |
| [21 · Escuta e referências](docs/21-escuta-e-referencias.md) | Guitarra separada das músicas, bancada de versões medida sozinha e a aba Escutar |
| [22 · Plano do timbre automático](docs/22-plano-timbre-automatico.md) | O que falta construir: medida provada e busca automática |
| [23 · Sessão no Windows](docs/23-sessao-windows-nam.md) | Roteiro do M-EFCS: backup, slots livres, capturas NAM e o que anotar |
| [24 · Da música ao preset](docs/24-da-musica-ao-preset.md) | **A receita completa**: do link da música ao preset na pedaleira, o que já se sabe e o que falta automatizar |
| [25 · Biblioteca de sons](docs/25-biblioteca-de-sons.md) | Cada amp e cada caixa gravado uma vez, para o computador procurar o timbre sozinho |

### Referência
| Doc | Conteúdo |
|---|---|
| [16 · Problemas e FAQ](docs/16-problemas-e-faq.md) | Soluções para os problemas mais comuns, incluindo o app e a medição |
| [17 · Glossário](docs/17-glossario.md) | Termos explicados |
| [18 · Base de dados V076](docs/18-base-de-dados-mk300.md) | Todos os modelos e parâmetros, com o grau de certeza de cada um |
| [19 · Arquivos .dzh](docs/19-formato-dzh.md) | O formato dos presets do M-EFCS e como importar vários sem mexer no resto |
| [Fontes](docs/fontes.md) | De onde veio cada informação |

### Modelos para preencher
- [Ficha de timbre](templates/ficha-de-timbre.md): para documentar um timbre feito fora do app.
- [Mapa de presets](templates/mapa-de-presets.md): para planejar os 40 bancos.

## Estrutura da pasta
```
MK-300/
├─ README.md                 ← este índice
├─ ESTADO-DO-PROJETO.md      ← onde estamos: pronto, decisões, pendências, próximo passo
├─ DESENVOLVIMENTO.md        ← para quem mexe no código: arquitetura, comandos, convenções
├─ CLAUDE.md                 ← regras do projeto para as sessões com o Claude
├─ start.md                  ← como iniciar e parar o app (Ubuntu, Windows, rede)
├─ start.sh / stop.sh        ← iniciar/parar pelo terminal (Ubuntu); start-rede.sh = visível no celular
├─ start.cmd / stop.cmd      ← o mesmo no Windows; start-rede.cmd
├─ atalhos/                  ← ícones do Ubuntu: mk300.sh (abrir/parar) e instalar-ubuntu.sh
├─ app/                      ← o app (Vite + React + TypeScript), veja DESENVOLVIMENTO.md
├─ presets/presets.json      ← FONTE dos seus presets: o app lê e grava aqui
├─ presets/estado.json       ← situação, passos, diário e pendências (gravado pelo app)
├─ presets/historico/        ← diário das mudanças (só o preset que mudou; dá para desfazer), fora do git
├─ meus-timbres/             ← fichas dos bancos (geradas pelo app) e arquivo/ com as antigas
├─ dzh/                      ← arquivos da pedaleira (veja dzh/LEIA-ME.md)
│  ├─ amostras/              ←   presets exportados da pedaleira (Share current preset)
│  ├─ backup/                ←   UM Share all: o estado atual da pedaleira (o anterior vai para a Lixeira)
│  ├─ gerados/               ←   só o último arquivo completo montado (fora do git)
│  └─ referencia/            ←   presets de fábrica, molde-base e prova-lote/
├─ medicao/                  ← gravações e resultados da aba Medir (os .wav ficam fora do git)
├─ referencias/              ← músicas de referência: links, scripts (baixar, separar a guitarra, medir a bancada) e medidas;
│                               o áudio fica em referencias/audio → pasta do ambiente, no docs/21 (fora do git)
├─ global-eq/                ← um Global EQ por lugar (fone, igreja, amp)
├─ docs/                     ← o guia; docs/base-de-dados/ = banco V076 (fonte: definicoes.js)
├─ templates/                ← fichas para copiar e preencher
├─ referencias-oficiais/     ← manual, release notes, guia V076, tabela MIDI, lista de DS, white papers
├─ packs/                    ← conjuntos completos de presets para guardar/compartilhar
├─ capturas-e-irs/           ← tabela das NAM/AM4/IRs que você usar (os arquivos ficam fora do git)
├─ backups/                  ← backup completo antes de atualizar o firmware
├─ Downloads/                ← M-EFCS, M-UPGRADE e firmware (só no PC, fora do git)
└─ temp/                     ← rascunhos locais (fora do git)
```

## Documentos oficiais (em `referencias-oficiais/`)
- `MK-300 Manual oficial.pdf`: manual do usuário (EN/CN, revisão 2025-07-14).
- `MK-300 Effects Description (oficial).pdf`: descrição oficial dos efeitos.
- `MK300.txt`: release notes oficiais de todas as versões de firmware.
- `MK300_Ver076_Footswitch_Guide.pdf`: guia dos LEDs e do Preset List (V076).
- `MK300 MIDI Control Mapping Table.docx`: tabela de CC MIDI.
- `MK300 NEW DS LIST.pdf`: os 12 drives MW (V073) com parâmetros.
- `NAM to NAN white paper.pdf`, `ANN white paper.pdf`, `ATTI Forward White-Box Modeling.pdf`: tecnologia de modelagem.
- `M-VAVE-WARRANTY.pdf`: garantia.

## Como manter este guia atualizado
- Novas versões de firmware: https://www.m-vave.com/download.html (release notes em `…/releaseNote/firmware/MK300.txt`).
- Comunidade em espanhol (muito ativa): thread "Comunidad M-VAVE MK-300 / MK-20" no guitarristas.info.
- Peça ao Claude: *"verifique se saiu firmware novo da MK-300 e atualize o docs/12"*.
