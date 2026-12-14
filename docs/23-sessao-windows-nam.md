# 23 · Sessão no Windows 11: M-EFCS e capturas NAM

> Criado em 12/12/2026. **Situação em 13/12/2026: preparo e backup feitos; inventário começado; a captura de prova ainda não foi feita.** Objetivo: descobrir o que o M-EFCS oferece, provar **uma** importação com segurança e juntar capturas candidatas. Melhorar os presets vem depois, no [22](22-plano-timbre-automatico.md).

## Para começar, cole isto no Claude do Windows
> Leia o CLAUDE.md, o ESTADO-DO-PROJETO.md e o docs/23-sessao-windows-nam.md. Estamos no Windows 11, com a MK-300 e o M-EFCS. Me guie passo a passo pela sessão do doc 23, sem importar nada antes do Share all.

## O que o Claude precisa saber (a memória dele não vem junto)
**Sobre o som:**
- Igreja é **pentecostal / Assembleia de Deus ao vivo**, não worship moderno: médio forte, grave encorpado, solo pesado e definido.
- Para pesado, ele prefere **escuro e encorpado**. Agudo áspero não serve.
- O alvo nº 1 é o solo de **Coração Valente**: médio na frente, pouco grave, agudo caindo depois de 5 kHz ([ficha](../meus-timbres/referencias/042-coracao-valente.md)).
- O fone de referência é só o **KZ EDX Pro X**.

**Sobre o que já deu errado:**
- Em 11/12 o volume explodiu no fone. **Antes de tocar qualquer som do computador pela pedaleira, peça para tirar o fone.**
- O ranking automático (`varrer.py comparar`) **contrariou o ouvido**. Não use para escolher nada.
- Ele é iniciante: um passo por vez, dizendo o que deve aparecer na tela.

**Sobre a pedaleira agora:** os slots 9–42 têm os presets dele e os **61–128 têm a bancada de teste** (a [biblioteca de sons](25-biblioteca-de-sons.md) vai entrar no lugar). O backup de 13/12 às 04h33 (`dzh/backup/`) já inclui tudo isso. Os slots **43–60 são livres no projeto, mas ainda têm presets de fábrica** (conferido no backup de 13/12); os **129–159** estão vazios (`USER PRESET`) e servem para teste.

## 1. Preparar
- [x] No Ubuntu: `git push` (você).
- [x] No Windows: `git clone` do repositório. Se a pasta já existir, veja o `git status` antes do `git pull`.
- [x] Node.js instalado e `start.cmd` abrindo o app ([start.md](../start.md#windows-11)).
- [x] M-EFCS aberto e conectado pela USB. **A pasta `Downloads/` não vai no git:** use o que já está no Windows ou baixe em [m-vave.com](https://www.m-vave.com/download.html). Anote a versão (a última conferida é a de 04/12/2026).
- [ ] **Não conectou?** A atualização KB5077181 do Windows 11 quebrou o USB MIDI de alguns usuários ([12](12-firmware-historico.md)). Feche também outros programas que usem MIDI.

**Não vão no git:** os áudios das músicas, as gravações da bancada e as suas gravações secas. A aba **Escutar** fica sem som até as músicas serem baixadas aqui. Desde 13/12/2026 os scripts de `referencias/` são feitos para os dois sistemas ([21](21-escuta-e-referencias.md)).

## 2. Backup (antes de qualquer importação)
- [x] M-EFCS → **Share all presets**, com data e hora no nome.
- [x] App → **Pedaleira** → **Guardar como backup atual** (13/12, 03h03; refeito às 04h07 e às 04h33, depois de cada importação).

> O Share all guarda os **presets**. Não temos prova de que ele guarde as **capturas** ❓. O caminho de volta de um amp trocado é o **Factory Restore**, que restaura o conjunto inteiro de amps e caixas.

## 3. Inventário: só olhar, sem salvar nada
- [x] Versão do M-EFCS e do firmware (13/12: V076). Menu da esquerda: Param, TONE3000, Community, **Import**, AI Tone e Audio separation. O Import fica nesse menu, e não dentro do bloco AMP.
- [ ] Qual conjunto de amps está carregado. O nosso é o **AM4**: o AMP 21 aparece como `21J800_CL_196`.
- [ ] As opções do **Import** em AMP, DS e CAB, e os formatos que cada uma aceita.
- [ ] A aba **TONE3000**: pede login? Dá para filtrar por A2? O arquivo fica salvo no PC? Em qual pasta?
- [ ] A **comunidade**: há presets ou capturas de Bogner, Mesa, JVM, 5150 ou de igreja?
- [ ] O **Audition** (ouvir sem gravar): funciona com a guitarra ligada?
- [ ] Dá para **exportar** o amp de um slot antes de trocar? Se der, exporte antes do passo 4.
- [ ] Como se **restaura** um amp: um slot só, ou só o conjunto inteiro?

## 4. Uma importação de prova
**Slots livres.** Conferido em 12/12/2026: nenhum preset do projeto usa estes slots, nem os 160 do Share all de 11/12. São amps de **baixo**:

| Tipo | Slots livres, na ordem de uso |
|---|---|
| AMP (baixo) | **105, 106, 107, 109, 110, 111, 112, 114, 115, 117, 119, 120** |
| CAB (baixo) | **83, 84, 85, 86, 87, 90, 91, 93, 94, 95, 97** |

- [ ] Escolher **uma** captura NAM **A2** de que você goste (a pedaleira roda a versão **Lite**).
- [ ] **Audition** primeiro, com o Master baixo.
- [ ] Gravar no **AMP 105** (hoje `105GkF550_BS`).
- [ ] Anotar na tabela de [`capturas-e-irs/LEIA-ME.md`](../capturas-e-irs/LEIA-ME.md).
- [ ] Testar num preset **vazio ou de teste**, nunca nos 1–8 nem num preset aprovado. Se a captura já tiver a caixa (*full rig*), desligue o CAB.
- [ ] Desligar e ligar a pedaleira. A captura continua lá? Os outros presets soam iguais?
- [ ] O nome que aparece na tela: anote igual.

**Se algo der errado:** pare e anote. **Não** use "Restore All NAM (Full Factory Reset)": ele apaga todos os seus dados.

## 5. Juntar candidatas
De 3 a 5 capturas A2 por timbre, sem importar. Os amps vêm da pesquisa já feita ([fichas](../meus-timbres/referencias/LEIA-ME.md)):

| Prioridade | Timbre | Procurar no TONE3000 |
|---|---|---|
| 1 | 042 Coração Valente | Bogner Shiva (lead): o amp que venceu os duelos de 13/12. Mesa JP-2C e EVH 5150 perderam |
| 2 | 017 Rebirth | Bogner Shiva (lead), Mesa JP-2C, PRS Tremonti MT |
| 3 | Igreja: base, pesado e solo | Marshall JVM, Bogner Ecstasy, Mesa Rectifier |
| 4 | Igreja: limpo | Fender limpo. Foi o que você mais gostou na escuta (021A) |

- [ ] Para cada uma, anotar: nome, link, autor, licença, se é A2 e se já inclui a caixa.
- [ ] Guardar os arquivos em `capturas-e-irs/nam/` e as IRs em `capturas-e-irs/ir/`. **Eles ficam fora do git**, porque muitas licenças não deixam redistribuir. Leve para o Ubuntu por **pendrive**. A tabela vai pelo git.

## 6. Investigação: controle total pela USB ❓
Pelo MIDI conhecido só dá para mexer em 3 knobs. O editor mexe em tudo. Se soubermos como, a busca automática do [22](22-plano-timbre-automatico.md#b3-a-busca-automática) dispensa a maioria dos Import all.
- [ ] Mexer num parâmetro no editor (ex.: EQ 400 Hz) e ver se o som muda **na hora**, sem salvar.
- [ ] Se mudar: gravar a conversa da USB enquanto **um** parâmetro muda (USBPcap + Wireshark) e guardar em `temp/`.
- [ ] Nesta sessão, só observar e anotar. **Não** mandar comandos desconhecidos para a pedaleira.

## 7. Encerrar
- [ ] Preencher "Resultados" abaixo e atualizar o `ESTADO-DO-PROJETO.md`.
- [ ] Novo **Share all** se algum preset mudou.
- [ ] `git status` sem nenhum `.nam` na lista, commit e push.
- [ ] No Ubuntu: `git pull`, copiar as capturas do pendrive e continuar pela lista do [22](22-plano-timbre-automatico.md).

## Resultados
*(preencher na sessão)*

| Pergunta | Resposta |
|---|---|
| Versão do M-EFCS / firmware | Programa 3.12.0415 (o do site, de 04/12/2026) / firmware **V076** (o editor mostra "v76") |
| Formatos aceitos em AMP / DS / CAB | |
| Onde o TONE3000 salva os arquivos | |
| Dá para exportar ou restaurar um amp só? | |
| A captura de prova sobreviveu ao desligar? | |
| O editor muda o som ao vivo? | |

Fontes: [07](07-amps-cabs-ir-nam.md) e [11](11-editor-m-efcs.md); slots livres calculados do `presets/presets.json` e de `dzh/backup/2026-12-11 02h17 MK300_AllPresets.adzh`.
