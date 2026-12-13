# Meus timbres

- **`banco-NN-*.md`**: as fichas dos bancos em uso (1–2 de fábrica, 3 a 11, 16 a 32 da bancada e 40). São **geradas** pelo app a partir de `presets/presets.json`, a cada vez que você salva um preset. Não edite aqui: edite no app (veja `start.md`), que valida tudo contra a base V076 antes de gravar.
- **`referencias/`**: uma ficha por música, com o equipamento, as medidas e a versão escolhida.
- **`avaliacoes/`**: o que você ouviu. O `AAAA-MM-DD-escuta.json` é gravado pela aba Escutar (notas e duelos); o `AAAA-MM-DD-analise.md` é a leitura do Claude.
- **`arquivo/`**: fichas antigas (Pack Rock/Metal 081–104, Débil Metal 105–106, LD Cherry 107, BIF 108–109). Os slots 081–109 foram liberados em 07/12/2026; as ideias boas foram para os bancos novos.
- Fichas feitas à mão (opcional): copie `templates/ficha-de-timbre.md` com o nome `NNN-NOME.md` e rode `docs/base-de-dados/validar.js` para conferir.
