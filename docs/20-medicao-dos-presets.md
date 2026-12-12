# 20 · Medição dos presets (aba Medir)

Cada fone, caixa ou PA muda o som: um soa "encaixotado", outro "estridente". Por isso os presets são acertados **medindo**, e não só ouvindo.

A aba **Medir** do app:
1. grava a sua guitarra seca **uma vez**;
2. faz a pedaleira processar essa mesma gravação em cada preset (re-amp);
3. mede o resultado pela USB.

Assim, a comparação entre os presets não depende do fone, da mão nem do dia.

> O que se ajusta medindo: **volume** (todos iguais, solos um pouco acima) e **equilíbrio tonal** (nenhum preset com agudo ou "caixa" sobrando em relação aos parecidos). A correção para cada lugar (fone, igreja, amp) fica no **Global EQ** ([10](10-configuracoes-globais.md)), que não entra na medição.

## Como o app faz sozinho
A pedaleira aparece no PC também como **MIDI**, pelo mesmo cabo USB. Por ele o app manda:
- **CC59**: USB Audio (Nor / No / Resample / Dry);
- **CC61**: USB Rec Vol;
- **CC60**: BT&USB VOL;
- **Program Change**: troca de preset.

Você não precisa mexer no GLOB: só toca quando o app pedir. O medidor no topo da aba mostra o nível ao vivo.

> ❓ Esses comandos vêm da tabela oficial ([10 · MIDI](10-configuracoes-globais.md#midi)). A etapa 1 prova cada um pelo som que volta antes de medir qualquer coisa.

## Antes de começar
- **Navegador:** Brave, Chrome ou Edge (o Firefox não tem o MIDI necessário). Abra pelo ícone **Abrir MK-300** ([start](../start.md)).
- **Preset 160 CALIBRA na pedaleira.** É um preset com todos os blocos desligados: a pedaleira vira um fio. Para colocá-lo: app → **Pedaleira** → Share all (backup) → lote com o **160** → Import all.
- **No PC:** feche músicas e vídeos, porque durante a medição o som do PC vai para a pedaleira.
- **Na guitarra:** captador da **ponte**, volume no máximo.

## As 5 etapas
| Etapa | Você faz | O app faz | Tempo |
|---|---|---|---|
| **1. Conexão** | Clica em **Conectar**, permite microfone e MIDI e faz o **teste dos comandos**, dizendo o que a tela mostra | Acha a MK300 (entrada, saída e MIDI), põe os volumes do Ubuntu em 100% e prova cada comando (veja abaixo) | 3 min |
| **2. Calibração** | Nada (não toque) | Mede quanto o som do PC chega na pedaleira e volta, e a curva real do USB Rec Vol e do BT&USB VOL | 1 min |
| **3. Sua guitarra** | Testa o nível (5 s tocando forte), grava as 3 partes com os acordes na tela e toca **Em sem parar por 20 s** | Escolhe o Rec Vol (depois de cada teste fora da faixa ele já muda para o valor calculado), junta a gravação seca e mede com que volume a guitarra chega no processador: alterna seco e CALIBRA a cada 2 s, enquanto você toca | 5–10 min |
| **4. Medir presets** | Nada (não mexa na pedaleira). Uma vez só: a **régua dos controles** (~4 min, à mão) | Troca o preset, toca a gravação, grava o retorno, refaz o que estourar e salva. Se o re-amp não chega no nível da guitarra, mede também a **inclinação** de cada preset | ~35–50 s por preset |
| **5. Resultados** | Confere e clica em **Aplicar o volume** | Compara com a régua, sugere Preset Vol e AMP Level, mostra o equilíbrio tonal e salva o relatório | — |

### O teste dos comandos (etapa 1)
O app confere, um por um, o que ele manda pela USB. Você olha a tela da pedaleira e responde:

| # | Comando | O app faz | Você responde | Se não funcionar |
|---|---|---|---|---|
| 1 | Trocar de preset | abre o **9** | o número que aparece | ele corrige o "1 a mais / 1 a menos" sozinho |
| 2 | Abrir o **160 CALIBRA** | manda o banco 2 + o preset | o número que aparece | tenta com 1 s de pausa; se ainda abrir outro, passa a **pedir o 160 à mão** |
| 3 | Escala dos comandos | muda o **USB Rec Vol** | o número em GLOB › Other › USB Rec Vol | segue com a escala da tabela oficial (❓) |
| 4 | Modos do USB Audio e Rec Vol | toca um chiado curto em Nor, No, Resample e Dry e vê o que volta; termina em **Dry** | o que GLOB › Other › USB Audio mostra | passa a **pedir para você trocar o modo** quando precisar |

O que der "à mão" não trava nada: o app mostra o que fazer na pedaleira (menu e valor), você clica em **Pronto** e ele segue. Antes de medir, ele **confere o modo pelo som** (um chiado curto) e, se não bater, pede de novo. O resultado fica em `medicao/pedaleira-midi.json`; **Refazer o teste do zero** apaga e começa de novo.

### Como o app sabe que a gravação é seca
1. **Antes de gravar**, um chiado curto: em Dry o som do PC **não volta** pela USB (em Nor e Resample volta). É a prova principal. "Voltou" quer dizer: voltou com a mesma forma (no CALIBRA) **ou** o som subiu ≥ 25 dB quando o chiado tocou e caiu ≥ 10 dB quando ele parou (num preset, que transforma o chiado com caixa e efeitos).
2. **Depois de gravar**, o espectro: a caixa (CAB) corta o agudo **de repente** acima de ~5 kHz (de 4 kHz para 6,3 kHz cai ~40 dB). A guitarra seca cai devagar (5 a 20 dB), mesmo em acordes suaves. Até 11/12/2026 o app olhava só o "ar" acima de 8 kHz e chamava de "processado" acorde seco tocado suave: foi o alarme falso daquele dia.

A calibração mede a curva do USB Rec Vol de **10 a 100**. Se o Rec Vol da guitarra ficar fora do que foi medido, o app avisa que o valor é estimado e pede para calibrar de novo.

### Diagnóstico
No fim da aba fica o painel **Diagnóstico**: tudo o que o app mandou para a pedaleira (cada byte MIDI e o que ele significa), cada gravação (nível, pico, atraso), cada mensagem e cada resposta sua, com a hora. Fica salvo sozinho em `medicao/diagnostico/AAAA-MM-DD-HHhMMmSS.jsonl`, e os áudios curtos dos testes na pasta de mesmo nome. O app guarda os 10 mais novos (os outros vão para a Lixeira) e eles ficam fora do git.

**Algo deu errado?** Diga ao Claude: *veja o último diagnóstico*. Ou use **Copiar resumo** e cole no chat.

- **Parar** (no topo) pausa a etapa 4. O que já foi medido fica salvo, e "Continuar" segue de onde parou.
- **Voltar ao normal** devolve a pedaleira para USB Audio = Nor e Rec Vol 50. O app também faz isso ao sair da aba.

### Régua dos controles (etapa 4, uma vez só)
Para sugerir números, o app precisa saber quanto cada controle muda o volume. No card **Régua dos controles**:
1. **Preset Vol, no 013:** clique em **Abrir o 013**. Para cada valor (20, 40, 60, 80, 100), mude o Preset Vol na pedaleira **sem salvar** e clique no botão do valor.
2. **AMP Level, no 009:** o mesmo com o Level do bloco AMP (40, 60, 80, 100). ❓ Medido no Twin limpo; outros amps podem variar um pouco, e a medição de conferência acerta o resto.
3. No fim, troque de preset sem salvar.

O resultado fica em `calibracao.json` (`curvaPresetVol` e `curvaAmpLevel`) e sobrevive a uma calibração nova. Sem a régua, a aba Resultados avisa e as sugestões saem só em dB, sem caixinha.

Uma régua que não cresce com o valor, ou que varia menos de 3 dB, é **recusada**. A de 11/12/2026 subia e descia e tinha sido aceita. **A partir de 12/12/2026 a régua sai sem mão humana:** os slots 61–64 (cópias do 013 com Preset Vol 20/40/60/80) e 65–68 (AMP Level 40/60/80/100) são medidos sozinhos pelo `referencias/varrer.py` (veja [21](21-escuta-e-referencias.md)).

### Quando o re-amp não chega no nível da guitarra
Com guitarra forte, o som do PC não tem folga para entrar na pedaleira tão alto quanto ela (em 11/12/2026 faltaram 5,1 dB). Os cleans reagem linearmente: medem 5 dB mais baixos, mas a comparação entre eles (régua inclusive) não muda. Os pesados comprimem e perdem bem menos. Por isso o app mede a **inclinação** de cada preset: toca um trecho de ~7 s no ganho máximo e 6 dB abaixo, e vê quanto o LUFS mudou (clean ≈ 1; pesado ≈ 0,2–0,5). O volume corrigido é `medido + inclinação × falta`. Uma sessão medida sem isso ganha o botão **Completar a sessão** (~17 s por preset): escolha "Continuar …" em **Sessão** e clique nele.

## Como ler os resultados
**Volume (LUFS).** É o volume como o ouvido percebe.
- A **régua** é a **mediana dos seus presets** (9 em diante, sem solos, sem a bancada e sem o 160). Assim o volume geral fica onde você deixou de ouvido em 08/12. Até 11/12/2026 eram os cleans de fábrica 001 e 005, altos demais: foi isso que fez o volume explodir.
- Bases, cleans e pads miram a régua; **solos miram +2 dB**.
- Até **±1 dB** de diferença está bom. **No máximo ±4 dB por rodada**: depois de aplicar, meça de novo.
- A sugestão usa primeiro o **Preset Vol** (de 20 a 85). O que não couber vai para o **AMP Level**, que é como os cleans de fábrica ganham volume (AMP Level 74–91).
- Se nem o AMP Level alcançar, a sugestão diz quanto falta (subir o Level da CAB ou do DS). Essa linha não vem marcada: você decide se aplica o que dá.
- **Aplicar o volume** muda o `presets.json` com uma linha no diário (dá para desfazer na aba Presets). Depois: Share all (backup) → Pedaleira → lote → Import all, e meça de novo só os mudados.

**Equilíbrio tonal.** Energia em cada faixa, comparada com a mediana da **família** do preset (clean, crunch, drive, solo, violão). Vermelho = sobra mais de 2 dB; azul = falta.

| Faixa | Hz | O que você costuma sentir |
|---|---|---|
| Grave | 80–150 | peso, "bumbo" |
| Lama | 150–300 | embolado |
| Caixa | 300–600 | "dentro de uma caixa", papelão |
| Médio | 600–1200 | corpo; "anasalado" se sobrar |
| Presença | 1,2–2,5k | a guitarra aparece na banda |
| Aspereza | 2,5–5k | **estridente, ardido** |
| Fizz | 5–8k | chiado, "areia" na distorção |
| Ar | 8–14k | brilho, chiado fino |

> "Agudo demais" muitas vezes é **aspereza** (2,5–5k), e não o agudo de cima. A tabela mostra qual faixa está sobrando.

**Correções de timbre.** O Claude faz a partir do `relatorio.md`:
- mudanças pequenas (no máximo ±3 dB por banda);
- uma causa por vez;
- nunca nos presets de fábrica 1–8;
- nunca cortando o médio de 800 Hz–1,6k, que é o que faz a guitarra aparecer.

Depois, uma segunda medição confere.

**"Re-amp abaixo do nível da guitarra".** Se o som do PC chega na pedaleira mais baixo que a guitarra, o app avisa:
- o volume dos **cleans** continua certo;
- os **pesados** saem com um pouco menos de ganho que ao vivo, então o resultado deles é aproximado.

A etapa 3 mostra quantos dB faltaram.

## Onde ficam os arquivos
Pasta `medicao/`:
- `calibracao.json`: o resultado da etapa 2.
- `perfil-guitarra.json`: o resultado da etapa 3, com o Rec Vol, o brilho do captador, a afinação média e o ganho do re-amp.
- `di/AAAA-MM-DD-HHhMM.wav`: as gravações secas. Ficam só no disco, fora do git.
- `sessoes/<data>/`:
  - `NNN.wav`: o retorno de cada preset, só no disco;
  - `medidas.json` e `relatorio.md`: esses vão para o git.

Problemas comuns: [16 · Problemas e FAQ](16-problemas-e-faq.md#app-e-medição-aba-medir). Pelo terminal, sem o app, há o roteiro alternativo em `medicao/LEIA-ME.md`.
