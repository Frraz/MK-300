# Global EQ · Fone (contra o som "abafado / anasalado / dentro da caixa")

*Criado em 11/12/2026. Ponto de partida para ajustar de ouvido no fone. O app não lê nem gera o Global EQ: ajuste na pedaleira (**GLOB → Global EQ**) e depois exporte pelo M-EFCS (**Share EQ**) para esta pasta, como `EQ-Fone`.*

## Os valores

| Item | Valor inicial | Para quê |
|---|---|---|
| Global EQ | **ON** | |
| Low Cut | **70 Hz** | Tira o "estrondo" de grave que o fone exagera |
| High Cut | **OFF** (ou 16K) | Não fechar o agudo no global: os CABs já cortam |
| P1 | **250 Hz · Q 1.0 · −1,5 dB** | "Lama" no grave-médio |
| P2 | **500 Hz · Q 1.4 · −3 dB** | **O "som dentro da caixa"** (papelão) |
| P3 | **1.0 kHz · Q 2.0 · −1,5 dB** | **O "anasalado"**. É opcional: se a base perder força, volte a 0 |
| P4 | **3.2 kHz · Q 1.0 · +2 dB** | Definição e ataque da palhetada, sem "fizz" |

> ❓ Confira na tela as faixas reais de **Q** e de **frequência** de cada banda (padrões vistos: P1 100 · P2 750 · P3 1.6k · P4 4.0k, Q 0.7). Se o Q não chegar a 1.4 ou 2.0, use o mais perto.

## Por que esses pontos
- **300–600 Hz** é onde mora o "caixa de papelão": corte de 2–4 dB com Q médio é o remédio clássico. Cortar é melhor que reforçar agudo, porque o agudo reforçado traz chiado.
- **800 Hz–1,2 kHz** é o "fanhoso / anasalado". Corte pouco: é também o médio que faz a guitarra aparecer.
- **2,5–4 kHz** é a definição. Um reforço pequeno ali "abre" o som sem a areia de 5–8 kHz.
- **No fone**, IR de microfone colado na caixa soa mais "dentro da caixa" que num PA. Por isso este EQ é só para o fone; para a igreja vale outro (veja abaixo).

## Parte da causa está nos presets
O Global EQ ajuda, mas o som abafado também vem dos presets:
- quase todos usam **CAB High Cut de 6,5–7,5K**;
- muitos usam **SM57**, um microfone de médio "nasal";
- a regra anti-chiado deixa **Pres/Bright ≤ 40**.

O banco 10 (037–040) já foi feito do outro jeito: **High Cut 8,0–9,0K** e microfone **MD421/U87**. Compare com ele.

## Roteiro de teste (15 min)
1. Escolha 3 presets: **037 AD CLEAN**, **038 AD BASE** e **040 AD SOLO**. Depois repita com um antigo, por exemplo o 022.
2. Toque com o Global EQ **desligado** e depois **ligado**. **Iguale o volume no MASTER**: os cortes baixam o nível um pouco, e o mais alto sempre parece "melhor".
3. Mexa **uma banda por vez**. Zere a banda e ouça o que ela fazia.
4. Se ficar fino ou sem peso: P2 para −2 e P3 para 0.
5. Se ficar áspero ou chiando: P4 para +1.
6. Gostou? Exporte (**Share EQ**) para `global-eq/EQ-Fone` e anote aqui o que mudou.

## Para a igreja (EQ-Igreja, depois)
Parta deste e mude:
- Low Cut **90 Hz** (deixa o grave para o baixo e o teclado);
- P4 **+1 dB**;
- teste no PA, no volume real.

O salão já tem reverb e o PA soa diferente do fone: não use o EQ-Fone na igreja sem testar.

## Anotações
| Data | O que mudou | Resultado |
|---|---|---|
| | | |
