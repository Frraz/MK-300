# 08 · Afinador e como baixar o tom (transpose / pitch)

## Afinador (TUNER)

**Como abrir:**
- Na HOME, **segure FS1 + FS2**; ou
- **Segure o botão HOME** (a luz fica acesa enquanto o afinador está aberto); ou
- Programe um footswitch como **tuner** em CTRL. Desde a V076, um anel de LED com os **dois arcos de baixo verdes** indica o atalho do afinador.

**Na tela:**
- A nota aparece embaixo. **À esquerda do centro = baixo (aperte a corda); à direita = alto (afrouxe).**
- **Dial 1 = Bypass VOL** (0–100): volume da guitarra **seca** durante a afinação. **0 = mudo**, o ideal para afinar no culto ou no palco sem ninguém ouvir.
- **Dial 3 = Freq (Hz):** referência do Lá, de **430 a 450 Hz** (padrão 440).
- **Sair:** pise em qualquer outro footswitch.
- **Atenção:** usuários relatam que o afinador **não abre de dentro do Preset List**. Saia do Preset List (FS2 + CtrlA) ou segure o botão HOME. Também abre por **MIDI CC 25**.
- Os ajustes do afinador são salvos como globais ao sair da tela. Um "restore global" de fábrica volta a referência para 440 (corrigido na V076).

## Baixar ou subir o tom pela pedaleira

### O que existe (e o que não existe)
- **Não há um "Transpose global"** documentado no manual nem nas release notes do MK-300. A mudança de altura é feita **por preset**, com efeitos do módulo **FX**.
- Efeitos de pitch disponíveis no **FX**:

| Efeito | Desde | Para que serve |
|---|---|---|
| **Pitch Shifter** | V067 | Transpor de forma **fixa**: de **−24 a +24 semitons** (a V067 mudou as faixas para 0~24 e −24~0) |
| **Octave** | — (melhorado na V071) | Adiciona oitava acima ou abaixo |
| **Pitch Pro** | — (melhorado na V071) | Harmonizador/pitch com algoritmo melhor |
| **Whammy** | V071 | Pitch **controlado pelo pedal** (Oct1, Oct2, MBody) |

### Receita: tocar meio tom abaixo (Eb), sem mexer nas tarraxas
1. No preset, ligue o **FX** e escolha o **Pitch Shifter**.
2. Ajuste o parâmetro **Semi** em **−1** (para D: −2; para C#: −3). O Pitch Shifter tem só esse parâmetro e já sai 100 % transposto.
3. Deixe o **FX no início da cadeia**, antes do DS e do AMP. É a posição padrão: WAH → **FX** → GATE → DS → AMP…
4. Salve o preset com um nome claro, por exemplo `Eb CLEAN`.

### Receita: afinações "drop" (Drop C#, Drop B…) partindo do E padrão
O Pitch Shifter abaixa **todas** as cordas por igual, então ele não cria uma afinação drop sozinho. Combine:
- **Afine só a 6ª corda** um tom abaixo (E → **D**, Drop D) e use o **Semi** para descer o resto:
  - Drop D + Semi −1 = **Drop C#** · Drop D + Semi −2 = **Drop C** · Drop D + Semi −3 = **Drop B** · Drop D + Semi −5 = **Drop A**
- Exemplo: *Before I Forget* (Slipknot) = Drop B = Drop D + **Semi −3**. Veja os presets **016 BS DROP B** (base) e **025 BIF SOLO** (solo), na tela Presets do site.
- Quanto maior a transposição, mais "sintético" fica. Suba o **Low Cut do CAB** (110–120 Hz) para o grave não embolar.

**Alternativa com o efeito "Pitch" do FX** (dica de usuário, com vídeo: https://youtu.be/_6Jes7ftkQ0): Low Pitch = **−1**, High Pitch = 1, **Low Level = 100**, **High Level = 0**, **Dry Level = 0**. Segundo o autor, "ondula" um pouco em clean e funciona melhor com distorção.

**Limites, sem ilusões:**
- Pitch shift digital adiciona um pouco de **latência** e um timbre levemente "sintético", sobretudo em acordes e em transposições grandes. Para 1–2 semitons costuma funcionar bem; usuários de fórum acham o pitch do MK-300 "fraco" para transposições grandes.
- **Para tocar uma música inteira num tom diferente, afinar a guitarra de verdade (ou usar capotraste para subir) ainda soa melhor.** Use o Pitch Shifter para emergências, para uma música no meio do repertório ou para efeitos.
- O Pitch Shifter ocupa CPU. Fique de olho no medidor.

### Dica para a igreja
- Crie uma **cópia** dos seus presets principais com o Pitch Shifter em −1 ou −2 (ex.: bancos "−1 tom"). Assim você troca de "tom" só trocando de banco. Veja [14 · Organização](14-organizacao-de-presets.md).

### Mudar o tom da música de estudo (editor)
- O editor **M-EFCS** (versão 3.11) traz ferramentas de estudo com áudio: importar uma música (WAV/MP3/MP4/MOV), separar faixas (stems) e mudar **tempo e pitch** da música para tocar junto ("TimePitchControls", "A-B loop"). Isso muda a **música**, não a guitarra: é útil para treinar uma música num tom mais confortável. Os nomes vêm das telas do editor e é preciso conferir na prática onde ficam.

Fontes: manual oficial (TUNER); release notes V067, V071, V076; strings do editor M-EFCS; thread guitarristas.info p.20.
