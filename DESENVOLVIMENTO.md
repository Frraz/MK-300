# Desenvolvimento

Como o projeto é montado, como rodar e testar, e as convenções a seguir. Para **usar** o app, veja [start.md](start.md). Para saber **em que pé está** o projeto, veja [ESTADO-DO-PROJETO.md](ESTADO-DO-PROJETO.md).

## Visão geral
- O app é **Vite + React 19 + TypeScript**, em `app/`. Roda só na máquina, em http://127.0.0.1:5300.
- **Não há banco de dados.** A API é um plugin do Vite (`app/server/api.ts`) que lê e grava arquivos da pasta do projeto: JSON e Markdown.
- O guia é a pasta `docs/`, lida direto pelo app: editou um `.md`, a aba Guia mostra na hora.

```
app/
├─ src/                 interface (navegador)
│  ├─ main.tsx          rotas
│  ├─ dados.tsx         contexto: presets + estado, pedir(), salvarPreset()
│  ├─ docs.ts           quais .md entram na aba Guia e em que grupo (grupoDe)
│  ├─ paginas/          uma página por aba (Painel, Presets, PresetVer, Editor, Comparar, Pedaleira, Medir, Escutar, Base, Globais, Guia)
│  ├─ componentes/      Layout (abas do topo), Pecas, Knob, Paleta (Ctrl+K), Medidor, DiagramaAcorde…
│  └─ medir/            aba Medir: audio.ts (Web Audio + AudioWorklet), midi.ts (Web MIDI), passos.ts (procedimentos,
│                       garantirModo/garantirRecVol: confere pelo som e cai para "à mão"), registro.ts (diário de
│                       diagnóstico), roteiro.ts, servidor.ts
│  └─ escuta/           aba Escutar: tocador.ts (toca os trechos com volume igualado, pela saída USB da MK300)
├─ shared/              usado pelo navegador, pelo servidor e pelos testes
│  ├─ tipos.ts          Preset, ArquivoPresets, BaseDB…
│  ├─ validar.ts        regras da V076 (a validação de verdade)
│  ├─ formato.ts        banco/letra de um slot, faixas de slots, figuras de tempo
│  ├─ dzh.ts            ler/escrever o formato binário .dzh/.adzh
│  ├─ dzh-mapa.ts       preset ⇄ .dzh, lote seguro sobre um backup
│  ├─ analise-audio.ts  LUFS (BS.1770), espectro em 1/3 de oitava, alinhamento, WAV
│  ├─ medicao.ts        régua de volume, famílias, ganho do re-amp, relatório, CapacidadesMidi, lerTela
│  ├─ midi-mapa.ts      escala dos CCs 58–61 (usr_map 0–127) e leitura da tela no teste dos comandos
│  └─ escuta.ts         aba Escutar: tipos do manifesto e da nota, volume igualado (LUFS), modo às cegas
├─ server/
│  ├─ api.ts            /api/dados, /api/presets/:slot, /api/presets/volumes, /api/estado, /api/historico (+ /desfazer)
│  ├─ dzh-api.ts        /api/dzh/* (ler, guardar backup, prévia, lote, fábrica, baixar)
│  ├─ lixeira.ts        paraLixeira(): gio trash no Ubuntu; .lixeira/ no Windows e nos testes
│  ├─ medicao-api.ts    /api/medicao/* (arquivos de medicao/, volumes do Linux)
│  ├─ escuta-api.ts     /api/escuta/* (manifesto, trechos .wav de referencias/audio, notas do dia)
│  └─ fichas.ts         gera meus-timbres/banco-NN-*.md
├─ scripts/             start/stop/servidor (.mjs), gerar-fichas, telas (screenshots), testes de navegador
└─ testes/              vitest: validar, dzh, dzh-mapa, api (numa cópia temporária), analise-audio, interface
```

## Dados: quem lê e quem grava
| Arquivo | Grava | Observação |
|---|---|---|
| `presets/presets.json` | app (`PUT`/`DELETE /api/presets/:slot`, `POST /api/presets/volumes`, `POST /api/historico/desfazer`) | valida com `validar.ts` antes; anota a mudança no diário |
| `presets/historico/mudancas.jsonl` | app | diário: uma linha por ação, `{quando, acao, itens:[{slot, antes, depois}]}`, só os presets que mudaram; 300 linhas no máximo; fora do git. O desfazer volta a última linha e a tira do diário (recusa se o preset mudou fora do app) |
| `presets/estado.json` | app (`PUT /api/estado`) | situação, passos, diário, pendências |
| `meus-timbres/banco-NN-*.md` | app, a cada salvamento (`npm run fichas` refaz) | não editar à mão |
| `docs/base-de-dados/mk300-v076.json` e `docs/18-…md` | `node docs/base-de-dados/construir-base.js` | fonte: `definicoes.js` |
| `dzh/backup/` | app (`POST /api/dzh/backup`) | **um** Share all, o atual; guardar outro manda o anterior para a lixeira (`paraLixeira`) |
| `dzh/gerados/` | app (`POST /api/dzh/lote`) | só o último lote; fora do git. O `.dzh` de um preset (`/api/dzh/preset/:slot`) é só download |
| `dzh/amostras/`, `dzh/referencia/` | à mão | vêm da pedaleira e do M-EFCS; **nunca** são apagados. `referencia/prova-lote/` é usado no teste `dzh-mapa` |
| `medicao/` | app (aba Medir) e `medicao/medir.py` | `.wav` fora do git (`medicao/.gitignore`) |
| `medicao/pedaleira-midi.json` | app (teste dos comandos) | o que o MIDI desta pedaleira aceita; os passos leem pelo `Ctx.cap` |
| `referencias/medidas/escuta.json` | `referencias/varrer.py comparar` | o que a aba Escutar toca para cada alvo; os `.wav` ficam em `referencias/audio/` → `/opt/mk300-audio/referencias` (fora do git) |
| `meus-timbres/avaliacoes/AAAA-MM-DD-escuta.json` | app (`PUT /api/escuta/avaliacao`) | as notas da aba Escutar; uma por versão escutada (a nova substitui a antiga) |
| `medicao/diagnostico/` | app (`registro.ts`) | diário `.jsonl` (um evento por linha: app, usuario, midi, audio, passo, mensagem, erro, teste) e áudios curtos dos testes; o servidor guarda os 10 mais novos; fora do git |

## Comandos (dentro de `app/`)
| Comando | Para quê |
|---|---|
| `npm run dev` | servidor de desenvolvimento em primeiro plano (o mesmo da porta 5300) |
| `npm start` / `npm run stop` | o mesmo do start/stop da raiz, em segundo plano |
| `npm test` | todos os testes (vitest). **Precisa passar antes de cada commit** |
| `npm run check` | TypeScript sem emitir (tsc). **Precisa passar antes de cada commit** |
| `npm run fichas` | refaz as fichas de `meus-timbres/` |
| `npm run telas [rota…]` | screenshots desktop/celular com o Playwright (app rodando); saem em `app/telas/`, fora do git |
| `npm run teste:interface` / `teste:pedaleira` | testes de navegador (app rodando) |

- Node 20 ou mais novo.
- Os testes de áudio usam as gravações reais de `medicao/di/` quando elas existem; sem elas, esses casos são pulados.

## Convenções
- **Português** nos nomes (funções, variáveis, arquivos) e em todos os textos. Termos da pedaleira ficam como na tela: Gain, Level, High Cut, Preset Vol.
- **A tela vence.** A ordem é tela da pedaleira > PDF oficial > internet. O que é duvidoso leva ❓ na documentação e `ps: 'duvida'` na base, e não vira regra.
- **Nada de presets de fábrica:** os slots 1–8 são só consulta (o servidor recusa mudanças em lote neles).
- **Toda escrita em `presets/` passa pelo servidor**, que valida e anota no diário. Para escrever o JSON à mão, deixe o `git status` dele limpo antes (o git é o "antes") ou copie para `presets/historico/antes-da-edicao-manual.json` (um arquivo só).
- **Sem cópias inteiras:** nada de guardar a pedaleira toda ou o `presets.json` inteiro a cada mudança. Fica a fábrica, um Share all atual e o último lote; a história longa é o git.
- **Nada é apagado sem a aprovação do usuário:** amostras, referência, `packs/` e gravações nunca. O que o app substitui vai para a lixeira, não some.
- **Interface para iniciante:** texto curto e direto, sem jargão sem explicação, e o app faz e prova o passo em vez de pedir para o usuário configurar.
- Acessibilidade: alvos de 44 px, `aria-*` nos medidores e nas abas, foco visível.
- Estilo: `app/src/estilo.css` (variáveis de cor em `:root`, tema claro/escuro). Reaproveite `.btn`, `.callout`, `.passo-card`, `.tabela-rolar`, `.pilula`…

## Como adicionar…
- **Um capítulo do guia:**
  1. crie `docs/NN-nome.md`, começando com `# NN · Título`;
  2. ponha no índice do `README.md`;
  3. se o grupo não sair certo sozinho, ajuste `grupoDe` em `app/src/docs.ts`.
- **Uma aba:**
  1. página em `app/src/paginas/`;
  2. rota em `app/src/main.tsx`;
  3. item em `ABAS` de `app/src/componentes/Layout.tsx`.
- **Uma rota da API:**
  1. num módulo de `app/server/`, ligado em `api.ts`;
  2. documente no comentário do topo;
  3. teste em `app/testes/api.test.ts`, que roda numa cópia temporária.
- **Um preset:** pelo app (Presets → Novo). Depois a aba Pedaleira gera o lote para o Import all.

## Git
- Ramo `main`, remoto `github.com/Frraz/MK-300`. Commits pequenos, por assunto, com mensagem em português.
- Fora do git:
  - `Downloads/`, `temp/` e `node_modules/`;
  - `app/telas/` e os arquivos `app/.mk300.*`;
  - os `.wav` de `medicao/` (ver `.gitignore`).
