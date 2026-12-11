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
- **Nada é apagado sem confirmação.** `dzh/amostras/`, `dzh/backup/`, `presets/historico/` e as gravações de `medicao/` nunca são apagados.
- **Presets 1–8 são de fábrica:** só consulta e régua de volume. Nunca mude.
- **Os presets moram em `presets/presets.json`.**
  - Mude pelo app ou pela API, que valida e faz backup.
  - Se for preciso editar à mão, copie antes para `presets/historico/presets-AAAA-MM-DD-motivo.json`.
  - Depois rode `npm run fichas`, `npm test` e `npm run check` (em `app/`).
- **Lugar ≠ timbre:** fone, igreja e amp se corrigem no Global EQ (`global-eq/`), não no preset.
- **Base V076:** a fonte é `docs/base-de-dados/definicoes.js`. O doc 18 e o `mk300-v076.json` são gerados por `node docs/base-de-dados/construir-base.js`.

## Antes de encerrar uma tarefa
- `npm test` e `npm run check` passando (em `app/`).
- Atualizar a documentação que mudou: o doc do assunto, o `README.md` se for índice ou estrutura, e o `ESTADO-DO-PROJETO.md` (decisões e pendências, com data).
- Commit só quando o usuário pedir; push só com autorização explícita.
