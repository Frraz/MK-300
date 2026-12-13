# 22 · Plano: chegar perto da música de forma automática

> Criado em 12/12/2026, depois da primeira escuta. **Situação: planejado, nada executado ainda.** Antes dele vem a sessão no Windows ([23](23-sessao-windows-nam.md)).

## Por que mudar
A primeira rodada do [21](21-escuta-e-referencias.md) mostrou dois problemas ([análise das notas](../meus-timbres/avaliacoes/2026-12-12-analise.md)):
1. **A comparação é injusta.** A referência é um solo e a versão toca acordes.
2. **O ranking do computador contrariou o seu ouvido** nos dois alvos que você avaliou.

E pedir para você descrever o que falta não é justo: isso é trabalho do computador.

**A ideia:** o computador procura o ajuste e diz o que falta ou sobra. Você só confirma no fim, escolhendo entre dois sons.

**Regra até a etapa B2 passar:** nenhum preset muda com base no `varrer.py comparar`.

## B1. A frase certa para cada referência
- [ ] **Frases secas prontas.** Baixar a parte de música do [Guitar-TECHS](https://zenodo.org/records/14963133) para `/opt/mk300-audio`. São guitarristas profissionais, com gravação direta, licença CC BY 4.0 (citar os autores). O conjunto todo tem ~4 GB; não precisa baixar tudo. ❓ Conferir se a gravação direta vem em arquivo separado.
- [ ] Escolher frases de **solo**, **base** e **limpo**, e corrigir o brilho delas para o da sua guitarra (`medicao/perfil-guitarra.json`).
- [ ] **As mesmas notas da música.** Transcrever a guitarra separada (ex.: Basic Pitch) e remontar a frase com notas secas. Testar primeiro no Coração Valente e no Rebirth. ❓ Bend e vibrato podem soar artificiais: talvez sirva só para medir, e não para ouvir.
- [ ] **Sua guitarra (~10 min, opcional, mas recomendado).** Cinco frases fáceis, guiadas na tela. Não precisa tocar o solo da música:
  1. notas longas agudas;
  2. frase lenta de solo;
  3. riff abafado com a palma;
  4. acordes limpos;
  5. acordes abertos com drive.
- [ ] Marcar o tipo de frase de cada trecho em `referencias/referencias.json`. Daí em diante só se compara **solo com solo, base com base, limpo com limpo**.

## B2. Medida nova, provada antes de usar
- [ ] Comparar trechos com **notas parecidas**, e não a média de tudo.
- [ ] Separar quatro coisas: equilíbrio grave/médio/agudo, saturação, chiado e ambiência.
- [ ] Descartar trechos de referência contaminados pela banda. Os "limpos" ao vivo são os mais suspeitos.
- [ ] **Prova com resposta conhecida:**
  - fingir que um preset da bancada é a "música", misturar com a banda e separar com o Demucs;
  - ver se o programa acha o preset certo usando **outra** frase.
  - **Passa se** o certo ficar entre os 3 primeiros em pelo menos 80% dos casos.
- [ ] **Prova com as suas notas:** no 021, A e B na frente de C. No 022, A e C não podem ganhar.
- [ ] **Se não passar:** testar uma medida por rede neural, no estilo do [ST-ITO](https://arxiv.org/abs/2410.21233). Os próprios autores acharam guitarra um caso difícil ❓. Sem medida aprovada, a busca automática não começa.

## B3. A busca automática
- [ ] **Ganho:** varrer pela pedaleira com os KNOBs por MIDI (`referencias/varrer.py`, já funciona). Pelo MIDI só se mexe em 3 knobs por preset e no liga/desliga dos blocos.
- [ ] **EQ e cortes da caixa:** calcular no computador sobre o áudio já gravado, sem novo Import all.
- [ ] **Capturas NAM:** rodar as frases pelos arquivos `.nam` no próprio PC e classificar dezenas **antes** de importar. ❓ Falta confirmar uma ferramenta que leia o formato A2 (candidatas: NeuralAmpModelerCore e nam-rs).
- [ ] Os 2 melhores de cada alvo vão para a bancada num só Import all, e a pedaleira confirma a conta.

## B4. A aba Escutar mais simples
- [ ] Uma pergunta só: **"Qual parece mais com a música: 1 ou 2?"**, com a opção "não sei".
- [ ] O app escreve o que falta ou sobra: "falta grave, sobra chiado".
- [ ] A nota passa a guardar o **ajuste** e a **frase** ouvidos. Hoje guarda só o slot. As notas antigas continuam válidas.

## B5. Promover
- [ ] Ordem: **042 Coração Valente → 017 → igreja (021–024, 037–040) → o resto**.
- [ ] Um preset só muda quando a medida **e** a sua escolha concordam, com os freios de volume do [20](20-medicao-dos-presets.md).
- [ ] Import all e escuta de confirmação na pedaleira.

## Arquivos envolvidos
| Para quê | Onde |
|---|---|
| Medir pela pedaleira e comparar | `referencias/varrer.py` (`distancia` é a medida a trocar) |
| Medir e cortar as referências | `referencias/medir_ref.py` |
| Montar a bancada | `referencias/bancada.py` |
| A aba Escutar | `app/src/paginas/Escutar.tsx`, `app/shared/escuta.ts`, `app/server/escuta-api.ts` |
| Ambiente e áudio | `/opt/mk300-audio` (só no Ubuntu) |

Fontes: [Guitar-TECHS (Zenodo)](https://zenodo.org/records/14963133) e [artigo](https://arxiv.org/abs/2501.03720); [ST-ITO](https://arxiv.org/abs/2410.21233); [NAM A2: guia do TONE3000](https://tone3000.com/guides/nam-a2-the-complete-guide); [nam-rs](https://docs.rs/crate/nam-rs/0.4.0).
