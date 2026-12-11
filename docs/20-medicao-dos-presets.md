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
| **1. Conexão** | Clica em **Conectar**, permite microfone e MIDI, diz o que a tela mostra | Acha a MK300 (entrada, saída e MIDI), põe os volumes do Ubuntu em 100%, abre o 160 e testa o USB Audio: o chiado não pode voltar em "No" e tem que voltar em "Resample" | 1 min |
| **2. Calibração** | Nada (não toque) | Mede quanto o som do PC chega na pedaleira e volta, e a curva real do USB Rec Vol e do BT&USB VOL | 1 min |
| **3. Sua guitarra** | Testa o nível (5 s tocando forte), grava as 3 partes com os acordes na tela e toca **Em sem parar por 20 s** | Escolhe o Rec Vol, junta a gravação seca e mede com que volume a guitarra chega no processador: alterna seco e CALIBRA a cada 2 s, enquanto você toca | 5–10 min |
| **4. Medir presets** | Nada (não mexa na pedaleira) | Troca o preset, toca a gravação, grava o retorno, refaz o que estourar e salva | ~35 s por preset |
| **5. Resultados** | Confere e clica em **Aplicar Preset Vol** | Compara com a régua, mostra o equilíbrio tonal e salva o relatório | — |

- **Parar** (no topo) pausa a etapa 4. O que já foi medido fica salvo, e "Continuar" segue de onde parou.
- **Voltar ao normal** devolve a pedaleira para USB Audio = Nor e Rec Vol 50. O app também faz isso ao sair da aba.
- O botão **Opcional: quanto vale o Preset Vol**, na etapa 4, mede o 013 com Preset Vol 40 e 60. Com isso, a sugestão sai em número de Preset Vol, e não só em dB.

## Como ler os resultados
**Volume (LUFS).** É o volume como o ouvido percebe.
- A **régua** é a mediana dos cleans de fábrica **001 JM-CL** e **005 M-VAVE-CL**.
- Bases, cleans e pads miram a régua; **solos miram +2 dB**.
- Até **±1 dB** de diferença está bom.
- Quando o Preset Vol passaria de 85, a sugestão é **subir o AMP Level** e deixar o Preset Vol perto de 70. É o que os cleans de fábrica fazem: AMP Level 74–91.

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
