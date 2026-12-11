# Medição dos presets (re-amp pela USB)

> **Use a aba Medir do app** (http://127.0.0.1:5300/medir). Ela faz tudo isto sozinha, comandando a pedaleira por MIDI pelo mesmo cabo USB: troca o preset, o USB Audio (Nor/Dry/Resample) e o USB Rec Vol, com medidor ao vivo e os acordes na tela. O roteiro pelo terminal abaixo continua valendo como alternativa.
>
> **Na aba Medir:**
> 1. **Conexão:** permitir microfone e MIDI no navegador (Brave/Chrome/Edge). O app abre o preset 160: confirme o que aparece na tela. Depois faça o teste do USB Audio, sem tocar.
> 2. **Calibração** (1 min, sem tocar): mede o caminho PC → pedaleira → PC e a curva real do Rec Vol.
> 3. **Sua guitarra:**
>    - teste o nível e use o Rec Vol que o app sugerir;
>    - grave as 3 partes;
>    - toque o Em sem parar por 20 s, enquanto o app mede o caminho.
> 4. **Medir presets:** automático, cerca de 35 s por preset. "Parar" pausa, e o que já foi medido fica salvo.
> 5. **Resultados:** volume contra a régua, equilíbrio tonal e o botão "Aplicar Preset Vol". O `relatorio.md` fica em `sessoes/<data>/`.
>
> Precisa do preset **160 CALIBRA** (todos os blocos desligados) na pedaleira: faça o lote no app → Pedaleira.
> Arquivos: `calibracao.json`, `perfil-guitarra.json`, `di/*.wav`, `sessoes/<data>/` (NNN.wav, `medidas.json`, `relatorio.md`).

## Alternativa: pelo terminal (`medir.py`)

Aqui os presets são **medidos**, e não ouvidos: o volume (LUFS) e o equilíbrio entre grave, médio e agudo de cada um. Você grava a guitarra seca **uma vez**. Depois a pedaleira processa essa mesma gravação em cada preset. Assim o resultado não depende do fone, da mão nem do dia.

> O Global EQ **não** afeta o áudio USB, então a medição mostra só o preset.

## Antes (5 min)
1. Ligue a MK-300 no PC pela USB, no Ubuntu.
2. **Share all** → `dzh/backup/AAAA-MM-DD HHhMM MK300_AllPresets.adzh`.
3. Se os slots 37–41 ainda não estão na pedaleira, faça o lote no app (Pedaleira → 37–41 → Import all).
4. **GLOB → Other:**
   - `BT&USB VOL` = **100** o tempo todo;
   - `USB Rec Vol` = **100 só para gravar a guitarra seca** e **50 em todo o resto**, para os presets pesados não estourarem. A diferença de nível é medida e corrigida no passo 1b.
5. **GLOB → Global EQ:** **desligado** durante a medição.
6. Abra um terminal na pasta do projeto.

## 1. Gravar a guitarra seca (no seu ritmo)
- **GLOB → Other → USB Audio = Dry.**
- **Primeiro ache o USB Rec Vol:** rode `python3 medicao/medir.py nivel-entrada`, comece em **75**, toque forte uns 5 s e siga a dica. O alvo é um pico entre −12 e −4 dBFS.
  - O controle tem uma faixa enorme: em 11/12/2026, 50 deu pico de −36 (fraco) e 100 deu 0 dBFS, estourado.
- Use o **captador da ponte** e o volume da guitarra no máximo.
- Rode `python3 medicao/medir.py gravar-di`.
- O navegador abre o **roteiro com o desenho dos acordes** (`medicao/roteiro-gravacao.html`): onde vai cada dedo e quais cordas tocar.
- São 3 partes, **sem cronômetro**:
  1. acordes abertos: Em, G, C, D;
  2. power chords: E5, A5, G5, com palm mute;
  3. notas soltas.
- Em cada parte: **Enter** começa, você toca no seu tempo, **Enter** termina. O silêncio entre um acorde e outro não atrapalha.
- Depois de cada parte ele mostra o pico e pergunta se quer **regravar** (`r`).
- Se avisar "quase estourou", baixe o **Input Gain** e regrave a parte.
- No fim ele junta as 3 partes num arquivo só, em `medicao/di/`.

> **Em Resample a guitarra fica muda: é normal.** Nesse modo a pedaleira processa o som que vem do PC, e não o da guitarra.
> O script põe o volume da MK-300 no Ubuntu em **100%** antes de tocar. Em 11/12/2026 ele estava em 0%, e por isso o re-amp voltava mudo.

## 1b. Conferir o nível (5 min)
O re-amp só vale se a pedaleira receber a gravação como se fosse a sua guitarra. O que mais importa é a **diferença de volume entre clean e distorcido** ficar igual à de quando você toca.
- **USB Rec Vol = 50** (e fica assim até o fim).
- Rode `python3 medicao/medir.py conferir-nivel`.
- **Passo A**, em **USB Audio = Nor**:
  - toque Em, G, C, D uma vez no preset **009** e outra no **015**, com a mesma força;
  - Enter começa e Enter termina cada um.
- **Passo B**, em **USB Audio = Resample**: preset 009, não toque. O script calcula a correção de nível da gravação seca.
- **Passo C**, ainda em Resample: 009 e depois 015.
- Ele compara "pesado − clean" ao vivo com o re-amp:
  - erro de até 2 dB: a medição vale;
  - mais que isso: mande a saída para o Claude antes de medir tudo.

## 2. Calibrar o Preset Vol (2 min)
- Continue em **USB Audio = Resample**. Não toque na guitarra daqui em diante.
- Rode `python3 medicao/medir.py calibrar`.
- Ele pede o preset 013 com Preset Vol **40** e depois **60** (mude sem salvar). Assim descobrimos quantos dB vale cada passo de Preset Vol.
- No fim, volte o 013 ao valor dele: troque de preset sem salvar.

## 3. Medir todos os presets (~30 min)
- Rode `python3 medicao/medir.py reamp --slots 1-41`.
- Para cada preset: selecione-o na pedaleira e aperte **Enter**. A gravação toca sozinha (~50 s: a versão curta da sua gravação seca, sem os vazios entre os acordes).
  - `p` pula o preset;
  - `s` sai.
  - Rodando de novo, ele continua de onde parou.
- **Não mexa em nada** além de trocar de preset: knobs, pedal de expressão e footswitches ficam como o preset abre.

## 4. Fim
- **GLOB → Other → USB Audio = Nor.**
- Rode `python3 medicao/medir.py analisar` e avise o Claude. O relatório fica em `medicao/sessoes/<data>/relatorio.md`.

## O que sai no relatório
- **Volume:** LUFS de cada preset comparado com a régua.
  - A régua é a mediana dos cleans de fábrica **1 JM-CL** e **5 M-VAVE-CL**.
  - Os solos miram **+2 dB**. Tolerância de ±1 LU.
  - Com a calibração, a sugestão já sai em Preset Vol.
- **Equilíbrio tonal:** energia em cada faixa, comparada com a mediana da família do preset (clean, crunch, drive, solo, violão):

| Faixa | Hz | O que você costuma sentir |
|---|---|---|
| grave | 80–150 | peso, "bumbo" |
| lama | 150–300 | embolado |
| caixa | 300–600 | "dentro de uma caixa", papelão |
| médio | 600–1200 | corpo, "anasalado" se sobrar |
| presença | 1,2–2,5k | guitarra aparece na banda |
| aspereza | 2,5–5k | **estridente, ardido** |
| fizz | 5–8k | chiado, "areia" na distorção |
| ar | 8–14k | brilho, chiado fino |

## Arquivos
- `di/`: suas gravações secas (vão para o git).
- `sessoes/<data>/`:
  - `NNN.wav`, só no disco (grande);
  - `relatorio.md` e `medidas.json`, que vão para o git.
- `python3 medicao/medir.py teste` confere o medidor de LUFS.
