# MK-300: instruções para o Claude

Antes de tudo, leia o `ESTADO-DO-PROJETO.md`: onde estamos, decisões e pendências.
Para mexer no código, leia o `DESENVOLVIMENTO.md`: arquitetura, comandos e convenções.

## Quem é o usuário
- Guitarrista iniciante, brasileiro: escreva em **português**, simples, sem jargão sem explicação.
- Não confie só na descrição de som dele. "Agudo demais" pode ser médio-agudo. Prefira **medir** (aba Medir, `docs/20`) e analisar áudio de referência.
- Fone de referência: KZ EDX Pro X.

## Regras do projeto
- **Tela da pedaleira > PDF oficial > internet.** O que é duvidoso leva ❓ e não vira regra.
- **Backup (Share all) antes de qualquer Import all** na pedaleira.
- **Nada é apagado sem confirmação.** `dzh/amostras/`, `dzh/referencia/`, `packs/` e as gravações de `medicao/` nunca são apagados.
- **Backups enxutos (decisão de 11/12/2026):** só a fábrica (`dzh/referencia/`) e **um** Share all atual em `dzh/backup/`. O app manda o anterior para a Lixeira; `dzh/gerados/` guarda só o último lote. Não crie cópias inteiras da pedaleira nem do `presets.json`.
- **Presets 1–8 são de fábrica:** só consulta e régua de volume. Nunca mude.
- **Os presets moram em `presets/presets.json`.**
  - Mude pelo app ou pela API, que valida e anota a mudança no diário `presets/historico/mudancas.jsonl` (só o preset que mudou; dá para desfazer).
  - Se for preciso editar à mão: com o `git status` do `presets/presets.json` limpo, o git é o "antes". Se não estiver limpo, copie antes para `presets/historico/antes-da-edicao-manual.json` (um arquivo só, sobrescrito).
  - Depois rode `npm run fichas`, `npm test` e `npm run check` (em `app/`).
- **Lugar ≠ timbre:** fone, igreja e amp se corrigem no Global EQ (`global-eq/`), não no preset.
- **Base V076:** a fonte é `docs/base-de-dados/definicoes.js`. O doc 18 e o `mk300-v076.json` são gerados por `node docs/base-de-dados/construir-base.js`.

## Antes de encerrar uma tarefa
- `npm test` e `npm run check` passando (em `app/`).
- Atualizar a documentação que mudou: o doc do assunto, o `README.md` se for índice ou estrutura, e o `ESTADO-DO-PROJETO.md` (decisões e pendências, com data).
- Commit só quando o usuário pedir; push só com autorização explícita.
