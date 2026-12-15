# 24 · Da música ao preset: a receita completa

> Criado em 13/12/2026, depois do primeiro preset feito assim do começo ao fim: o **042 CV SOLO**. **Para onde vamos:** você manda o link de uma música e o projeto cria o preset sozinho. Este doc é a receita que já funciona, o que se aprendeu e o que falta automatizar.

Se você é o Claude e recebeu "crie o preset da música X", siga os passos na ordem. Onde está **[você]**, é o usuário quem faz.

## Onde estamos: o que já anda sozinho
| Etapa | Hoje | O que falta para andar sozinha |
|---|---|---|
| 1. Baixar a música e separar a guitarra | **sozinha** | escolher sozinha o vídeo certo |
| 2. Achar o trecho e o tipo de som | meio a meio: o palpite erra | marcar limpo, base, pesado ou solo com confiança |
| 3. Pesquisar o equipamento | o Claude faz | nada: é leitura |
| 4. Montar as versões | **solo: sozinha** (`timbre.py`, entre 100 amps e 80 caixas). O resto o Claude escolhe | passar na prova de ouvido; base e limpo |
| 5. Levar para a pedaleira | **[você]** no M-EFCS | controle pela USB ❓ (seção 6 do [23](23-sessao-windows-nam.md)) |
| 6. Gravar as versões | **sozinha**, depois do seu "pode" | nada |
| 7. Medir a distância até a música | **sozinha, só para solo** | medida para base e limpo; provas da etapa B2 do [22](22-plano-timbre-automatico.md) |
| 8. Corrigir o que falta e sobra | **solo: sozinha**, junto com a busca (EQ e High Cut) | base e limpo |
| 9. Escolher a melhor | **[você]**, em perguntas "1 ou 2?" | a medida acertar em várias músicas |
| 10. Criar o preset | o Claude, com a sua aprovação | fica assim de propósito |

## O atalho para solo: a busca (em teste desde 13/12/2026)
> **A primeira versão (`timbre.py`) perdeu no 017 (13/12); a corrigida (`upgrade.py`) passou na prova em 14/12, 3 de 3** ([22](22-plano-timbre-automatico.md), B2). Use a corrigida: ponha o alvo em `referencias/upgrade.json` (trecho, tipo, separador), grave os presets de hoje (`atuais.py`) e rode `upgrade.py buscar <slot>` e `upgrade.py escutar <slot>`. O preset de hoje sempre entra na disputa. A receita de baixo, com a escuta em rodadas, continua sendo a que funciona.

Troca os passos 3 a 7 da receita abaixo por uma procura na [biblioteca de sons](25-biblioteca-de-sons.md), **sem Import all antes da escuta**. O trecho `solo` tem que estar marcado em `referencias.json` (passo 1), de preferência com 20 s ou mais.
```
<python> -I referencias/timbre.py cortar 017-rebirth
<python do separador> -I referencias/separadores.py becruily <pasta> <arquivo>    # o comando pronto aparece no passo anterior
<python> -I referencias/timbre.py buscar 017-rebirth
<python> -I referencias/timbre.py escutar 017-rebirth
```
- O `buscar` leva ~2 min e guarda o resultado em `referencias/medidas/timbre-<chave>.json`. O `escutar` monta 3 duelos: 2 candidatos e o preset atual. **Não conte a previsão.**
- **Outra rodada:** escreva as mudanças em `rodada2`, no mesmo arquivo, e rode `timbre.py escutar <chave> rodada2`. Mude uma coisa por vez.
- Todos os sons levam o mesmo delay e a mesma sala. O preset atual é **aproximado**: ganho mais perto de 25, 50 ou 80, e os botões de tom do amp no neutro.
- Só o vencedor vira preset (passo 8), com Import all. Depois compare a gravação da pedaleira com a simulação.
- O separador muda o resultado: no 017, o becruily e o SW concordaram em parte dos amps e das caixas, não em todos. Confira com os dois quando houver dúvida.

## A receita
`<python>` é `C:\mk300-audio\venv\Scripts\python.exe` no Windows e `/opt/mk300-audio/venv/bin/python` no Ubuntu. Rode da pasta do projeto, com o app aberto. A instalação está no [21](21-escuta-e-referencias.md).

### 1. Cadastrar a música
1. Anote o link em [`referencias/links.md`](../referencias/links.md): a versão que o usuário escuta, o preset e o trecho.
2. Inclua em `referencias/referencias.json`:
   ```json
   { "chave": "043-nome-da-musica", "presets": [43], "musica": "Artista - Música",
     "versao": "estúdio", "id": "código do vídeo no YouTube",
     "trechos": { "solo": [61, 90] } }
   ```
   - `versao`: estúdio, ao vivo ou cover.
   - `trechos`: em segundos. O nome começa com o tipo: `solo`, `base`, `pesado` ou `limpo`.
   - Vazio = o programa escolhe os trechos, e às vezes erra. **Marcar à mão é melhor.**
3. Baixe, separe e meça:
   ```
   <python> -I referencias/processar.py 043-nome-da-musica
   <python> -I referencias/medir_ref.py 043-nome-da-musica
   ```
   **Sempre com a chave:** sem ela, o `medir_ref.py` mede todas de novo e troca as medidas já salvas.

### 2. Pesquisar o equipamento
- Crie a ficha `meus-timbres/referencias/043-nome.md`: amp, caixa, pedais, afinação e fontes. O que não tiver prova leva ❓.
- Procure o amp equivalente na pedaleira: [07a](07a-lista-de-modelos-de-fabrica.md) e [18](18-base-de-dados-mk300.md).

### 3. Montar três versões bem diferentes
- Acrescente o alvo em `referencias/bancada.py`. Cada versão usa **outro amp e outra caixa**: nesta hora se procura a família, não o detalhe.
- Parta das lições de "O que já se sabe", mais abaixo.
- **Slots:** a bancada vai de 61 a 128, porque **o MIDI desta pedaleira não passa do 128**, e ela está cheia. Para uma música nova, reutilize os slots de um alvo já fechado (os do 042: 099–101 e 126–128), com a aprovação do usuário.
- **Não** insira nada no meio da lista `ALVOS`: todos os slots seguintes mudariam de lugar.
- Grave no app só os slots novos e valide:
  ```
  <python> -I referencias/bancada.py --gravar 126 127 128
  node docs/base-de-dados/validar.js
  ```

### 4. Levar para a pedaleira **[você]**
1. M-EFCS → **Share all presets**; no app, **Pedaleira** → **Guardar como backup atual**.
2. Lote **só com os slots novos**. O app tem que dizer que os outros estão idênticos.
3. **Import all presets** e outro **Share all**, guardado no app.
4. O Claude compara os dois backups: só os slots do lote podem ter mudado.

### 5. Gravar
- **Antes de qualquer som, peça e espere o "pode", a cada vez:** M-EFCS fechado e a pedaleira **sem fone, amp ou caixa**. Em 11/12 o volume explodiu no fone.
- Escolha a frase do **mesmo tipo** do trecho: `solo-cantado`, `solo-medio`, `base-pesada`, `base-rock` ou `limpo`.
- **Para melhorar um preset que já existe**, grave também o atual, com o número dele: `frase 17 solo-cantado 17 69 70 71`. Ele entra nos duelos e vira a régua.
- Um alvo novo só entra na aba Escutar depois do `medir` e do `comparar`:
  ```
  <python> -I referencias/varrer.py medir 126 127 128
  <python> -I referencias/varrer.py comparar
  <python> -I referencias/varrer.py frase 43 solo-cantado 126 127 128
  ```
- O `frase` grava cada versão como está salva e com os knobs em outras posições. Antes ele confere o retorno com som baixo, e no fim anota a previsão em `referencias/medidas/previsoes.json`. Em base e limpo não há previsão, mas os duelos funcionam igual.
- **Não conte a previsão ao usuário antes dos duelos**, para não influenciar.

### 6. Escutar **[você]**
- Aba **Escutar** → **1 ou 2?**. Com 3 versões são 3 perguntas; com 4, são 6. "Não sei" é resposta boa.
- As respostas ficam em `meus-timbres/avaliacoes/AAAA-MM-DD-escuta.json`, no campo `duelos`.

### 7. Corrigir e repetir
1. Veja a `diferenca` de cada versão em `previsoes.json`: é **versão menos música**, em dB, em 6 faixas.
2. Traduza em ajuste:

   | Diferença | O que se ouve | Onde mexer primeiro |
   |---|---|---|
   | corpo (150–400 Hz) negativo | fino | EQ 200 Hz e 400 Hz para cima |
   | médio-grave (400 Hz–1 kHz) positivo | embolado | EQ 400 e 800 Hz para baixo |
   | médio-agudo e agudo (2–5,5 kHz) positivo | estridente, ardido | EQ 3.2 kHz para baixo, depois o High Cut |
   | agudo negativo | abafado | trocar a caixa: na conta, o EQ sozinho não resolveu |
   | chiado (5,5–9 kHz) positivo | areia, chiado | High Cut da caixa |

3. Monte 2 ou 3 versões corrigidas a partir da vencedora e volte ao passo 3. Inclua a vencedora nos duelos: ela é a régua.
4. **Ajuste fino sem novo Import all:** `varrer.py escutar 42 solo-cantado 126:salvo 126:pres25` compara ajustes já gravados.
5. **Pare** quando a versão como está vencer as variações dela.

### 8. Criar o preset
1. Mostre ao usuário o som, o volume e os knobs, e **espere a aprovação**.
2. Crie pela API do app (`PUT /api/presets/43`), com `resumo`, `referencia`, `porque` e `ajustes`. Um preset de verdade **não** leva os `controles` da bancada: sem eles valem os padrões do projeto (KNOB1 = ganho, KNOB2 = reverb, KNOB3 = delay).
3. **Volume:** compare o LUFS com um preset do mesmo tipo, medido no **mesmo sistema e com a mesma gravação**. Entre 20 e 40, cada 10 pontos de Preset Vol valem uns 2,7 dB (régua 061–062).
4. Leve para a pedaleira (passo 4) e peça para ele tocar com a guitarra dele. **É o teste que vale.**

### 9. Registrar (sem isto a próxima música não aprende)
- [ ] Análise em `meus-timbres/avaliacoes/AAAA-MM-DD-analise.md`: o que se ouviu, o que se mediu, a previsão × a escolha e o que mudou.
- [ ] Ficha da música com a versão escolhida.
- [ ] Neste doc: uma linha em "Músicas feitas" e as lições novas em "O que já se sabe".
- [ ] Placar da medida na etapa B2 do [22](22-plano-timbre-automatico.md).
- [ ] [14](14-organizacao-de-presets.md) (mapa dos bancos) e [ESTADO-DO-PROJETO](../ESTADO-DO-PROJETO.md).
- [ ] `npm run fichas`, `npm test` e `npm run check`, em `app/`. Os testes que contam os presets precisam do número novo.

## Músicas feitas
| Preset | Música | Duelos | Som escolhido | Situação |
|---|---|---|---|---|
| **042 CV SOLO** | Coração Valente, solo (cover de Paulo Vitor) | venceu 5 de 5 | `2TS8` (Gain 15) → Bogner Shiva `88BOG_SOLO` (Gain 70) → `5BOG_57`, High Cut 5.5K; EQ com mais corpo e menos 3.2 kHz; delay 1/4 e Hall. Valores na [receita 8 do doc 15](15-guia-criacao-de-timbres.md) | na pedaleira desde 13/12. **Opinião tocando (13/12): "muito bom, bem próximo da referência"**. [Análise](../meus-timbres/avaliacoes/2026-12-13-analise.md) |
| **017 LD MELODIC** (melhorado) | Angra, "Rebirth" ao vivo, 2º solo | 1 vitória e 1 "não sei" | o preset que já existia, com mais corpo no EQ: 100Hz +2, 200Hz +6, 400Hz +4 | no app desde 13/12; falta salvar na pedaleira. **Opinião tocando:** melhor, "satisfatório", ainda não 100%. Os 2 candidatos da busca perderam. [Análise](../meus-timbres/avaliacoes/2026-12-13-analise.md) |

Próximas, na ordem: corrigir a busca, que aceita som abafado → solos de igreja (**023** e **040**) → igreja base e limpo → o resto.

## O que já se sabe
Só entra aqui o que veio de escuta ou medida neste projeto. A coluna da direita diz o quanto confiar.

| Lição | De onde veio |
|---|---|
| Só se compara **solo com solo, base com base, limpo com limpo** | escuta de 12/12: solo × acordes deu a ordem errada |
| Solo cantado: **Bogner Shiva lead + TS8 + caixa Bogner** é boa partida | 042, uma música |
| As capturas "como gravadas" saíram **finas e com agudo demais** perto da música. High Cut 5.5K e EQ com mais corpo e menos 3.2 kHz corrigiram | 042: a correção venceu a original |
| Corrigir **no EQ e na caixa** funcionou melhor que no amp e no drive | 042: D venceu E, uma comparação |
| Som abafado pede **outra caixa**; só o EQ não bastou | conta feita sobre a 101. A versão com a caixa trocada (128) ainda ficou escura |
| O **ganho** do amp (35 a 90) quase não muda o equilíbrio grave/agudo | medido em 099 e 100 |
| Pres e Treble do amp mudam o agudo e **também o volume**, até uns 3 dB | medido em 126–128 |
| **Distância menor na busca não quer dizer som mais parecido para o ouvido.** Sempre incluir o preset atual nos duelos | 017: a busca errou os 3 duelos |
| **"Abafado" = médio sobrando (630–1250 Hz) e brilho faltando (2,5–5 kHz).** Corrigir os dois no EQ e no High Cut fez o mesmo amp passar de perdedor a vencedor | 017, rodada 2, um amp |
| Perguntar se há **pedal** (wah, volume) no solo antes de medir: ele muda o brilho no meio da nota | 042 e 017, observação do usuário |
| A busca precisa de limite **dos dois lados** da distorção (`crest_max` e `crest_min`): sem o mínimo, trouxe amp de metal para uma música de crunch | 031 Simple Man, 14/12 |
| Onde a guitarra toca sozinha na gravação (introdução, parada), **não separe**: use a própria gravação | 029 Débil Metal, 1:48 a 1:55 |
| A descrição do usuário é boa pista: "fino", "estridente" e "abafado" apareceram nas medidas | 042, três versões |
| As medidas acham o **caminho** (diferença grande), mas erram no **ajuste fino** (~1 dB) | 042: 4 e 5 acertos em 5 nos duelos grandes; as duas erraram a vencedora no ajuste fino |
| Gravar a mesma versão duas vezes dá o mesmo resultado (volume até 0,1 dB; distância nova até 0,2) | 099 gravada duas vezes em 13/12 |
| **Amp e caixa podem ser gravados separados e juntados no computador** (até 0,6 dB por faixa; com EQ, até 0,9 dB) | provas de 13/12: 5 combinações em solo e base, 1 no limpo |
| Essa conta erra abaixo de 125 Hz (até 3 dB) e de 8 kHz para cima (2 a 18 dB a menos) nos sons com drive. São regiões fracas nesses sons | provas de 13/12 |
| A caixa se mede com varredura **baixa** (−26 dB). A forte (−9 dB) deu até 6 dB de erro perto de 1 kHz, causa desconhecida ❓ | preset 083, uma gravação |
| O gravador do Windows pode perder 10 ms no meio do som | 13/12: achado comparando a gravação com a conta |

As regras de volume, chiado e afinação baixa estão em "Calibrado no meu equipamento", no [15](15-guia-criacao-de-timbres.md#calibrado-no-meu-equipamento).

## Limites de hoje
- **A medida nova só serve para solo:** ela usa notas soltas entre o Dó 4 e o Ré 5. Nas frases de base e de limpo quase não há notas assim: os duelos funcionam, mas sem previsão e sem "o que falta e sobra".
- A guitarra separada pode ter menos agudo do que a música ❓, e ao vivo traz o som da sala. Por isso a última palavra é do ouvido.
- A frase de teste não é o solo da música, e quem toca é outra pessoa, numa Les Paul.
- Medidas do Windows e do Ubuntu **não se misturam** até o teste do volume no 160 CALIBRA dar certo.
- Um preset só foi feito assim. As lições de uma música são pistas, não regras.

## O caminho até "sozinho"
1. **Repetir a receita** em mais 3 solos (017, 023 e 040), sempre anotando previsão × escolha.
2. **Ajustar sozinho o EQ e o High Cut:** um script que simula sobre a gravação e propõe a versão corrigida.
3. **Medida para base e limpo**, com as provas da etapa B2.
4. **Escolher o amp por medida**, com os amps gravados uma vez com as mesmas frases.
5. **Só então** o computador escolhe, e o usuário confirma com um duelo contra o preset atual.

**O que nunca vai ser automático:** tocar som sem avisar, mexer nos presets 1–8, importar sem backup e criar ou trocar um preset sem a sua aprovação.
