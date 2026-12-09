# M-VAVE MK-300: guia completo

Base de conhecimento pessoal para **usar a MK-300 e criar timbres** (igreja/ao vivo, estudo e gravação).
Firmware de referência: **V076 (23/11/2026)**, ainda a versão mais recente em **06/12/2026** (conferido no servidor oficial), e a mesma que está em `Downloads/MK300.fwsc`. Editor mais novo: **M-EFCS de 04/12/2026**, em `Downloads/M-EFCS-2026-12-04/`.

> 🎛️ **App MK-300 (estúdio de presets):** duplo clique em `start.cmd` (Windows) ou `bash start.sh` (Ubuntu). Para abrir também no celular/tablet da mesma rede: `start-rede.cmd` / `bash start-rede.sh`. Veja [start.md](start.md) e [stop.md](stop.md).
> No app: **Presets** (blocos e knobs como no app da pedaleira, modo montagem, diário do timbre), **editor** com validação V076 ao vivo, **Comparar**, **Base V076**, **Ajustes** (Glob, EQ global, Preset Vol, Pan, BPM) e este **Guia**, com busca **Ctrl+K**.
> **Pedaleira:** gera os arquivos dos presets para o **Import current preset / Import all presets** do M-EFCS (sem montar knob por knob) e lê o que está na pedaleira para comparar com as fichas. Veja [19 · Arquivos .dzh](docs/19-formato-dzh.md).
> Editou um `.md`? O app mostra na hora. Os presets ficam em `presets/presets.json` e são salvos pelo app (com backup automático).

## Comece por aqui
0. [ESTADO-DO-PROJETO](ESTADO-DO-PROJETO.md): **onde estamos**. O que está pronto, as decisões tomadas, o que falta e o próximo passo.
1. [00 · Resumo rápido](docs/00-resumo-rapido.md): combinações de footswitch, botões e lembretes. **A cola de palco.**
2. [04 · Pedais de expressão](docs/04-pedais-expressao.md): **calibre o pedal primeiro.** Explica Pedal 1/2, A/B, toe switch, Wah, Volume e **Whammy** (a "WAMI").
3. [14 · Organização de presets](docs/14-organizacao-de-presets.md): os 40 bancos e o mapa em uso (bancos 3 a 8 com os seus presets).

## Índice

### Começo
| Doc | Conteúdo |
|---|---|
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
| [10 · Globais e MIDI](docs/10-configuracoes-globais.md) | Menu GLOB, Global EQ, re-amp, tabela de CC |
| [11 · Editor M-EFCS](docs/11-editor-m-efcs.md) | O que o editor faz, backup, comunidade |

### Firmware e presets
| Doc | Conteúdo |
|---|---|
| [12 · Firmware](docs/12-firmware-historico.md) | **Todas as versões (V56 → V76)**, como atualizar, recovery |
| [13 · Presets de fábrica](docs/13-presets-de-fabrica.md) | Listas AM4, AM3 e URM1000; snapshots |

### Criar e organizar timbres
| Doc | Conteúdo |
|---|---|
| [14 · Organização de presets](docs/14-organizacao-de-presets.md) | Bancos, packs, nomes, cores, volume de referência |
| [15 · Guia de criação de timbres](docs/15-guia-criacao-de-timbres.md) | Método passo a passo e receitas (clean, worship, ambient, drive, solo…) |

### Referência
| Doc | Conteúdo |
|---|---|
| [16 · Problemas e FAQ](docs/16-problemas-e-faq.md) | Soluções para os problemas mais comuns |
| [17 · Glossário](docs/17-glossario.md) | Termos explicados |
| [19 · Arquivos .dzh](docs/19-formato-dzh.md) | Formato dos presets do M-EFCS: o que foi decifrado e como importar vários sem mexer no resto |
| [Fontes](docs/fontes.md) | De onde veio cada informação |

### Modelos para preencher
- [Ficha de timbre](templates/ficha-de-timbre.md): documente cada timbre que criar (copie para `meus-timbres/`).
- [Mapa de presets](templates/mapa-de-presets.md): planeje os 40 bancos.

## Estrutura da pasta

```
MK-300/
├─ README.md                 ← este índice
├─ ESTADO-DO-PROJETO.md      ← onde estamos: pronto, decisões, pendências, próximo passo
├─ start.md / stop.md        ← como iniciar e parar o app (Windows e Ubuntu)
├─ start.cmd / start.sh      ← inicia o app em http://127.0.0.1:5300
├─ start-rede.cmd / .sh      ← igual, mas visível no celular/tablet da rede local
├─ stop.cmd / stop.sh        ← para o app
├─ app/                      ← o app (Vite + React + TypeScript); app/shared/validar.ts = regras da V076
├─ presets/presets.json      ← FONTE dos seus presets: o app lê e grava aqui
├─ presets/estado.json       ← situação, passos, diário e pendências (gravado pelo app)
├─ presets/historico/        ← backup automático a cada salvamento
├─ dzh/                      ← arquivos da pedaleira (veja dzh/LEIA-ME.md)
│  ├─ amostras/              ←   presets exportados da pedaleira (Share current preset)
│  ├─ backup/                ←   Share all de segurança, com data no nome
│  ├─ gerados/               ←   o que o app gera para importar
│  └─ referencia/            ←   presets de fábrica e o molde-base
├─ docs/                     ← o guia (Markdown); docs/base-de-dados/ = banco V076 (fonte: definicoes.js)
├─ Prints/                   ← 62 prints do app da pedaleira: a prova do banco V076 (não apagar sem confirmar)
├─ templates/                ← fichas para copiar e preencher
├─ referencias-oficiais/     ← manual oficial, release notes, guia V076, tabela MIDI, lista de DS, white papers
├─ meus-timbres/             ← fichas dos bancos (geradas pelo app) e arquivo/ com as antigas
├─ packs/                    ← conjuntos completos para guardar/compartilhar (com data no nome)
├─ capturas-e-irs/           ← NAM/AM4/IRs que você usar
├─ global-eq/                ← EQs globais por ambiente
├─ backups/                  ← backup completo antes de atualizar o firmware
├─ Downloads/                ← M-EFCS (editor de 30/11), M-EFCS-2026-12-04 (editor mais novo), M-UPGRADE (atualizador) e MK300.fwsc (firmware V076)
└─ html/, atualizar-site.cmd, construir-site.js, gerar-html.ps1 ← site antigo (sai quando você aprovar o app)
```

## Documentos oficiais (em `referencias-oficiais/`)
- `MK-300 Manual oficial.pdf`: manual do usuário (EN/CN, revisão 2025-07-14).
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
