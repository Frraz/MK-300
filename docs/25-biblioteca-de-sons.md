# 25 · Biblioteca de sons: gravar uma vez, procurar no computador

Cada amp e cada caixa da pedaleira é gravado **uma vez**. Depois o computador combina amp, ganho, boost, caixa e EQ sozinho, sem Import all e sem você tocar. É o que permite comparar milhares de sons com uma música em vez de três.

**Situação (13/12/2026):** **completa.** As duas cargas somam 810 gravações: 100 amps e 80 caixas, 598 MB.

## Por que dá certo
O amp e o drive mudam conforme a força do som, então são gravados na pedaleira. A caixa, o High Cut, o Low Cut e o EQ fazem sempre a mesma coisa: basta medir uma vez e aplicar por conta.

A prova de 13/12 juntou o amp de um preset com a caixa de outro e comparou com a pedaleira de verdade. A diferença ficou em até 0,6 dB por faixa em solo e base, e em até 0,9 dB com EQ e High Cut. No limpo, a faixa do chiado não conta: fica 70 dB abaixo do resto. Os números estão em `referencias/medidas/prova-conta.json` e `prova-cruzada.json`.

## O que é gravado
| O quê | Como | Para quê |
|---|---|---|
| 100 amps de guitarra | frase de 19 s (solo, base pesada, base rock e limpo), em Gain 25, 50 e 80, com e sem boost (2TS8) | o som do amp sozinho |
| 80 caixas de guitarra | varredura baixa, com Low Cut 20 e High Cut "20.0K" | a resposta de cada caixa |
| High Cut e Low Cut | 20 caixas repetidas com outros valores (carga 2) e os knobs, que funcionam (KNOB2 e KNOB3) | a conta dos filtros |
| EQ | cada banda em +6, −6, +3 e −3 dB, e uma mistura | a conta do EQ |
| 18 amps com a caixa ligada e outras frases | `solo-medio`, `base-pesada` e `limpo` | provar a busca com um som que ela nunca viu |

O resto fica no neutro: Bass, Middle, Treble e Pres 50, Reso 0, Bright 100.

**Espaço:** usa os slots 61–128, no lugar da bancada antiga, que continua no git (commit `ce8a079`). Os presets 1–60 e o 160 não mudam.

## O que a carga 1 mostrou (13/12/2026)
- **A biblioteca bate com a pedaleira.** As caixas e o EQ dela, com os amps das provas anteriores, deram até 0,64 dB de diferença por faixa em 8 sons (`provas.py biblioteca calcular`; o chiado do limpo não conta).
- **High Cut 20.0K não é "aberto":** a pedaleira corta como se fosse ~4,73K. Todas as caixas foram gravadas assim, e a conta desconta (`caixa_com_filtros`). A carga 2 explicou por quê (abaixo).
- High Cut e Low Cut são filtros suaves, de 6 dB por oitava.
- Cada banda do EQ entrega quase o valor da tela (6 dB na tela, 4,4 a 6,9 dB medidos; a de 100Hz é a mais fraca). A de 3.2kHz funciona como prateleira: sobe ou desce **tudo** de ~4 kHz para cima. A de 100Hz faz o mesmo para baixo.
- 3 das 549 gravações saíram com 10 ms repetidos e foram refeitas sozinhas.
- A primeira gravação, repetida no fim, saiu idêntica.
- Acima de 10 kHz a medida não é confiável.

## O que a carga 2 mostrou (13/12/2026)
- **O High Cut só funciona de 5.0K a 18.0K.** Com 3.0K, 4.0K, 19.0K ou 20.0K salvos no arquivo, a pedaleira toca como em 5.0K. O KNOB2 faz igual: em 87 (~17,5K) está aberto, em 90 (~18,1K) cai para 5.0K. Para escurecer mais que 5.0K, use o EQ ou outra caixa. ❓ Falta ver na tela se os limites do botão são mesmo 5.0K e 18.0K.
- **O corte real fica um pouco abaixo do número da tela:** 5.0K corta em ~4,73K, 7.0K em ~6,7K e 10.0K em ~9,0K. `high_real`, em `simular.py`, faz essa troca.
- **A conta dos filtros acerta em até 0,35 dB** com High Cut de 5.0K a 10.0K e Low Cut de 20 a 300 (`provas.py filtros calcular`). A tabela saiu dessas mesmas gravações; a prova independente é a `biblioteca`, que continua passando (até 0,70 dB).
- **Acima de 10.0K a conta não está provada:** 12.0K e 18.0K erraram 1,2 e 1,1 dB no chiado do som limpo (o limite é 1 dB). A busca automática usa no máximo 10.0K.
- 1 das 261 gravações foi refeita sozinha. A primeira, repetida no fim, ficou a até 0,1 dB. Nenhum amp tem som repetido.

## Passo a passo
Para cada carga (a 1 são os amps 1–68, ~3h20; a 2 são os amps 69–100, ~1h35):

1. `<python> -I referencias/biblioteca.py montar 1 --gravar` põe os presets no app.
2. **[você]** Share all → app → Pedaleira → **Guardar como backup atual**.
3. O app gera o arquivo com 61–128 (carga 2: 61–92). **[você]** Import all.
4. **[você]** Outro Share all, para conferir que só esses slots mudaram.
5. **[você]** Pedaleira só no USB, **sem fone, amp ou caixa**, M-EFCS fechado, e o "pode".
6. `<python> -I referencias/biblioteca.py gravar 1`. Não mexa na pedaleira nem use som no PC. Se parar, rode de novo: continua de onde estava.
7. `<python> -I referencias/biblioteca.py conferir` mostra o que falta, o que foi refeito e amps com som repetido.

`<python>` é o do ambiente de áudio ([21](21-escuta-e-referencias.md)).

## Proteções
- Começa com um som baixo e para se nada voltar pela USB.
- Toda gravação leva **uma marca no começo e outra no fim**. Se a distância entre elas mudar, sumiu ou sobrou um pedaço, e ela é refeita (até 4 vezes; depois para).
- O PC não dorme durante a gravação.
- A primeira gravação é repetida no fim: se mudou, alguma coisa mudou no caminho.

## Como é usada
`referencias/timbre.py` procura nela o som de um solo e monta os duelos, com o som simulado, sem usar a pedaleira. O passo a passo está no [24](24-da-musica-ao-preset.md).

## Arquivos
- Som: `referencias/audio/_biblioteca/*.flac`, fora do git.
- Medidas: `referencias/medidas/biblioteca.json`, no git.
- Código: `referencias/biblioteca.py` e `simular.py`; testes em `teste_biblioteca.py` e `teste_simular.py`.
