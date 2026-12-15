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
│  └─ escuta/           aba Escutar: tocador.ts (toca os trechos com volume igualado, no PC ou na MK300) e Duelos.tsx ("1 ou 2?")
├─ shared/              usado pelo navegador, pelo servidor e pelos testes
│  ├─ tipos.ts          Preset, ArquivoPresets, BaseDB…
│  ├─ validar.ts        regras da V076 (a validação de verdade)
│  ├─ formato.ts        banco/letra de um slot, faixas de slots, figuras de tempo
│  ├─ dzh.ts            ler/escrever o formato binário .dzh/.adzh
│  ├─ dzh-mapa.ts       preset ⇄ .dzh, lote seguro sobre um backup
│  ├─ analise-audio.ts  LUFS (BS.1770), espectro em 1/3 de oitava, alinhamento, WAV
│  ├─ medicao.ts        régua de volume, famílias, ganho do re-amp, relatório, CapacidadesMidi, lerTela
│  ├─ midi-mapa.ts      escala dos CCs 58–61 (usr_map 0–127) e leitura da tela no teste dos comandos
│  ├─ escuta.ts         aba Escutar: tipos do manifesto e da nota, volume igualado (LUFS), modo às cegas, duelos (pares, placar, diferença em palavras)
│  └─ aparelho.ts       acha o som e o MIDI da MK-300 pelo nome, no Windows e no Ubuntu
├─ server/
│  ├─ api.ts            /api/dados, /api/presets/:slot, /api/presets/volumes, /api/estado, /api/historico (+ /desfazer)
│  ├─ dzh-api.ts        /api/dzh/* (ler, guardar backup, prévia, lote, fábrica, baixar)
│  ├─ lixeira.ts        paraLixeira(): gio trash no Ubuntu; .lixeira/ no Windows e nos testes
│  ├─ medicao-api.ts    /api/medicao/* (arquivos de medicao/, volumes do Linux)
│  ├─ escuta-api.ts     /api/escuta/* (manifesto, trechos .wav de referencias/audio, notas do dia)
│  └─ fichas.ts         gera meus-timbres/banco-NN-*.md
├─ scripts/             start/stop/servidor (.mjs), gerar-fichas, telas (screenshots), testes de navegador
└─ testes/              vitest: validar, dzh, dzh-mapa, api (numa cópia temporária), analise-audio, escuta, aparelho, documentacao, interface
```

### Scripts de áudio (`referencias/`, em Python)
| Script | Para quê |
|---|---|
| `plataforma.py` | tudo o que muda entre Windows e Ubuntu; rodado sozinho, confere a pedaleira sem tocar |
| `processar.py` | baixa a música e separa a guitarra (Demucs) |
| `medir_ref.py` | mede a guitarra separada e corta os trechos. Passe sempre a chave da música |
| `frases.py` | monta as frases secas de teste |
| `bancada.py` | monta as versões e grava no app pela API. `--gravar 126 127` grava só esses slots |
| `varrer.py` | grava as versões pela USB, mede, prevê e prepara a aba Escutar |
| `medida_notas.py` | a medida nova, por notas (só solo, em prova) |
| `simular.py` | junta no computador um amp gravado com a caixa e o EQ medidos; põe e confere as marcas que acusam gravação com pedaço perdido |
| `provas.py` | provas das contas contra a pedaleira (`conta` e `cruzada`, com `gravar` e `calcular`; `biblioteca` e `filtros`, só `calcular`) |
| `medida_timbre.py` | a medida que procura o timbre na biblioteca, descontando o efeito da frase (em prova) |
| `prova_busca.py` | prova com resposta conhecida: misturas, placar dos separadores e o exame da busca |
| `atuais.py` e `teste_atuais.py` | grava os presets 9–42 como estão, para disputarem com os sons novos (pede o "pode" antes) |
| `upgrade.py`, `upgrade.json` e `teste_upgrade.py` | a busca corrigida (solo e base, com limites de abafado e estridente), as receitas por gosto e os duelos contra o preset de hoje gravado |
| `timbre.py` | procura o timbre de um solo na biblioteca e monta os duelos com som simulado (`provar`, `cortar`, `buscar`, `escutar`) |
| `teste_timbre.py` e `teste_medida_timbre.py` | testes da busca e da medida, com sons inventados |
| `separadores.py` | separa a guitarra com o BS-Roformer-SW ou o becruily (ambiente próprio, `<ambiente>/separador`) |
| `biblioteca.py` | grava todos os amps e caixas, uma vez só, em duas cargas ([docs/25](docs/25-biblioteca-de-sons.md)) |
| `teste_biblioteca.py` | testes do `biblioteca.py` com uma pedaleira de mentira |
| `teste_simular.py` | testes do `simular.py` com sons inventados |
| `teste_plataforma.py` | testes do `plataforma.py`, sem pedaleira |

A ordem de uso está no [docs/24](docs/24-da-musica-ao-preset.md).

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
| `referencias/medidas/escuta.json` | `referencias/varrer.py` (`comparar`, `frase`, `escutar`, `prever`) | o que a aba Escutar toca para cada alvo; os `.wav` ficam em `referencias/audio/` → `<ambiente>/referencias` (`/opt/mk300-audio` no Ubuntu, `C:\mk300-audio` no Windows; fora do git) |
| `meus-timbres/avaliacoes/AAAA-MM-DD-escuta.json` | app (`PUT /api/escuta/avaliacao` e `/duelo`) | as notas da aba Escutar, uma por versão escutada, e os `duelos`, um por par (a resposta nova substitui a antiga) |
| `referencias/medidas/bancada-frases.json` | `referencias/varrer.py frase` | medidas de cada versão com uma frase pronta: `{frase: {slot: {ajuste: …}}}` |
| `referencias/medidas/prova-*.json` (`conta`, `cruzada`, `biblioteca`, `filtros`) | `referencias/provas.py … calcular` | diferença por faixa entre o som calculado e o gravado, e a resposta das caixas e do EQ medidos |
| `referencias/medidas/biblioteca.json` | `referencias/biblioteca.py` | gravações feitas e refeitas, medidas de cada amp e resposta de cada caixa, filtro e EQ |
| `referencias/medidas/previsoes.json` | `referencias/varrer.py frase` ou `prever` | a ordem que as medidas preveem, anotada **antes** da escuta; só acrescenta |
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

## Windows e Ubuntu
Tudo tem que funcionar nos dois (decisão de 13/12/2026). A exceção é o M-EFCS, que só existe para Windows.
- **Python de áudio:** o que depende do sistema fica **só** em `referencias/plataforma.py` (pastas, MIDI, tocar e gravar). Nada de `/opt/…` ou `C:\…` nos outros scripts. Exceção antiga: `medicao/medir.py` grava e toca só no Ubuntu; no Windows use a aba Medir.
- **Nome da pedaleira:** no Windows ela é "USB-Audio" e "USB-Midi"; no Ubuntu, "MK300". No app, use `app/shared/aparelho.ts`, que também descarta o Bluetooth.
- **Node:** caminhos com `path.join` e testes de `process.platform` em `app/scripts/`.
- Arquivos de texto sempre com `encoding="utf-8"` e, ao gravar, `newline="\n"`; nomes de arquivo sem `: ? * " < > |`.
- Mexeu em `plataforma.py`? Rode `<python do ambiente> -I referencias/teste_plataforma.py`: simula os dois sistemas, sem pedaleira.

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
- **Um preset:** pelo app (Presets → Novo). Depois a aba Pedaleira gera o lote para o Import all. Os testes `api` e `validar` contam os presets: atualize o número.
- **Um preset de uma música:** siga a receita do [docs/24](docs/24-da-musica-ao-preset.md).

O teste `documentacao` falha se um link de um `.md` quebrar, se um doc ficar fora do índice do `README.md` ou se uma música cadastrada apontar para um preset que não existe.

## Git
- Ramo `main`, remoto `github.com/Frraz/MK-300`. Commits pequenos, por assunto, com mensagem em português.
- Fora do git:
  - `Downloads/`, `temp/` e `node_modules/`;
  - `app/telas/` e os arquivos `app/.mk300.*`;
  - os `.wav` de `medicao/` (ver `.gitignore`);
  - `referencias/audio/` (músicas, frases e gravações da bancada) e as capturas de terceiros;
  - `dzh/gerados/`, `dzh/.lixeira/` e `presets/historico/`.
