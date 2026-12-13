# 22 · Plano: chegar perto da música de forma automática

> Criado em 12/12/2026, depois da primeira escuta. **Situação em 13/12/2026:** B1 e B4 funcionando para solo; o primeiro preset (042) foi promovido; a medida (B2) ainda está em prova e a busca (B3) não começou.
>
> **Este doc é a lista do que falta construir.** O passo a passo que já funciona está no [24](24-da-musica-ao-preset.md).

## Por que mudar
A primeira rodada do [21](21-escuta-e-referencias.md) mostrou dois problemas ([análise das notas](../meus-timbres/avaliacoes/2026-12-12-analise.md)):
1. **A comparação é injusta.** A referência é um solo e a versão toca acordes.
2. **O ranking do computador contrariou o seu ouvido** nos dois alvos que você avaliou.

E pedir para você descrever o que falta não é justo: isso é trabalho do computador.

**A ideia:** o computador procura o ajuste e diz o que falta ou sobra. Você só confirma no fim, escolhendo entre dois sons.

**Regra até a etapa B2 passar:** nenhum preset muda só com base em medida, nem a antiga (`varrer.py comparar`) nem a nova. Quem escolhe são os seus duelos.

## B1. A frase certa para cada referência
- [x] **Frases secas prontas (13/12/2026).** `referencias/frases.py` monta 5 frases em `referencias/audio/_frases/`, no nível da sua guitarra: **solo-cantado**, **solo-medio**, **base-pesada**, **base-rock** e **limpo**. Fontes avaliadas:
  - **[IDMT-SMT-Guitar](https://zenodo.org/records/7544110) (Fraunhofer): a escolhida.** Guitarra ligada direto na placa. Tem frases de uma nota por vez com bend, vibrato e slide, tocadas com palheta numa Gibson Les Paul, e bases de metal e rock. Licença CC BY-NC-ND: só uso pessoal, fora do git.
  - **[Guitar-TECHS](https://zenodo.org/records/14963133):** a gravação direta vem separada, mas na parte de música muitas notas soam juntas e não há sinal de bend nas notas anotadas. Fica de reserva para base e limpo.
  - **[Universidade de Oslo](https://zenodo.org/records/24484125):** improvisos de 32 guitarristas, mas passam por um amp Roland e alguns já têm distorção. Descartado.
- [x] Você ouviu as frases no PC (13/12): soam limpas, como esperado.
- [x] **`solo-cantado` gravado nas versões do 042** (13/12, no Windows; 3 ganhos por versão, medidas em `referencias/medidas/bancada-frases.json`).
- [x] Você comparou as três na aba Escutar (13/12): A = 8, C = 6, B = 4 ([análise](../meus-timbres/avaliacoes/2026-12-13-analise.md)).
- [x] **Rodada 2 do 042:** versões D, E e F (slots 126–128) importadas, gravadas e comparadas (13/12): a **D venceu as três**. No ajuste fino, a D como está venceu. O **042 CV SOLO** foi criado com ela e já está na pedaleira (13/12, 04h33). Falta a sua opinião tocando.
- [ ] ❓ **Volume da volta:** no Windows, as versões 099–101 voltaram 13 a 17 dB mais altas que no Ubuntu. A frase é outra, e não sabemos se a diferença está na ida ou na volta. Se for na ida, a bancada do Ubuntu recebeu guitarra fraca, o que explicaria o "pouco ganho" no 021. Testar com a pedaleira no 160 CALIBRA (`varrer.py calibra`) antes de misturar medidas dos dois sistemas.
- [ ] Conferir se o brilho delas precisa ser corrigido para o da sua guitarra (`medicao/perfil-guitarra.json`). O perfil foi medido com acordes; comparar com solo direto seria injusto.
- [ ] **As mesmas notas da música.** Transcrever a guitarra separada (ex.: Basic Pitch) e remontar a frase com notas secas. Testar primeiro no Coração Valente e no Rebirth. ❓ Bend e vibrato podem soar artificiais: talvez sirva só para medir, e não para ouvir.
- [ ] **Sua guitarra (~10 min, opcional; só no fim, para confirmar).** As frases prontas dispensam gravar agora. Se for gravar, são cinco frases fáceis, guiadas na tela. Não precisa tocar o solo da música:
  1. notas longas agudas;
  2. frase lenta de solo;
  3. riff abafado com a palma;
  4. acordes limpos;
  5. acordes abertos com drive.
- [ ] Marcar o tipo de frase de cada trecho em `referencias/referencias.json`. Daí em diante só se compara **solo com solo, base com base, limpo com limpo**.

## B2. Medida nova, provada antes de usar
- [x] Comparar trechos com **notas parecidas**, e não a média de tudo: `referencias/medida_notas.py` (13/12/2026). Deu a mesma ordem das suas 3 notas no 042, mas foi criada depois delas: **não é prova**.
- [ ] **Prova com previsão:** a medida anota a ordem das versões antes dos seus duelos. No 042 (13/12), em 5 duelos decididos, a nova acertou 4 e a antiga 5. **No ajuste fino as duas erraram** (previam a vencedora em último): não servem para diferenças de ~1 dB. Falta repetir em outros alvos.
- [ ] **Medida para base e limpo:** a nova só serve para solo, porque precisa de notas soltas.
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
- [ ] **EQ e cortes da caixa:** calcular no computador sobre o áudio já gravado, sem novo Import all. No 042 o Claude fez essa conta com filtros aproximados e achou o caminho (a D venceu). Falta virar um script de `referencias/`.
- [ ] **Capturas NAM:** rodar as frases pelos arquivos `.nam` no próprio PC e classificar dezenas **antes** de importar. ❓ Falta confirmar uma ferramenta que leia o formato A2 (candidatas: NeuralAmpModelerCore e nam-rs).
- [ ] Os 2 melhores de cada alvo vão para a bancada num só Import all, e a pedaleira confirma a conta.

## B4. A aba Escutar mais simples
- [x] Uma pergunta só: **"Qual parece mais com a música: 1 ou 2?"**, com a opção "não sei" (13/12/2026).
- [x] O app escreve o que falta ou sobra: "falta corpo, sobra chiado" (só no fim dos duelos).
- [x] A nota guarda o **ajuste** e a **frase** ouvidos (13/12/2026). As notas antigas continuam válidas.

## B5. Promover
- [x] **042 Coração Valente** (13/12/2026).
- [ ] Depois: **017 → solos de igreja (023 e 040) → igreja base e limpo (021, 022, 024, 037–039) → o resto**.
- [ ] Um preset só muda com a sua escolha nos duelos **e** a sua aprovação, com os freios de volume do [20](20-medicao-dos-presets.md).
- [ ] Import all e escuta de confirmação na pedaleira.

## Arquivos envolvidos
| Para quê | Onde |
|---|---|
| Medir pela pedaleira e comparar | `referencias/varrer.py` (`distancia` é a medida antiga) |
| A medida nova, por notas | `referencias/medida_notas.py` |
| Previsões e gravações | `referencias/medidas/previsoes.json` e `bancada-frases.json` |
| Medir e cortar as referências | `referencias/medir_ref.py` |
| Montar as frases secas de teste | `referencias/frases.py` |
| Montar a bancada | `referencias/bancada.py` |
| A aba Escutar | `app/src/paginas/Escutar.tsx`, `app/src/escuta/Duelos.tsx`, `app/shared/escuta.ts`, `app/server/escuta-api.ts` |
| O que muda entre Windows e Ubuntu | `referencias/plataforma.py` (testes em `teste_plataforma.py`) |
| Ambiente e áudio | `/opt/mk300-audio` no Ubuntu, `C:\mk300-audio` no Windows (instalação no [21](21-escuta-e-referencias.md)) |

Fontes: [Guitar-TECHS (Zenodo)](https://zenodo.org/records/14963133) e [artigo](https://arxiv.org/abs/2501.03720); [ST-ITO](https://arxiv.org/abs/2410.21233); [NAM A2: guia do TONE3000](https://tone3000.com/guides/nam-a2-the-complete-guide); [nam-rs](https://docs.rs/crate/nam-rs/0.4.0).
