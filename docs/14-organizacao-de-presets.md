# 14 · Como organizar seus presets (igreja, ao vivo, estudo e gravação)

## Primeiro, a resposta direta

**São 160 presets, não 120.**
- A pedaleira tem **160 posições** (001–160). De fábrica, 1–80 vêm preenchidas e 81–160 vêm vazias.
- No modo **Preset List**, elas viram **40 bancos de 4** (A = FS1, B = FS2, C = CtrlA, D = CtrlB). Há ainda **8 snapshots** (S1–S8) em mais 2 bancos.
- O "120" que você viu provavelmente era o número de **amplificadores** (120 AMPs).

**Dá para ter "vários packs de 160"? Sim, mas um de cada vez na pedaleira.**
- A pedaleira guarda **um conjunto de 160** por vez.
- Pelo **M-EFCS** você **exporta todos os presets** ("Share all presets") para um arquivo no PC e depois **importa** ("Import all presets") quando quiser. Assim você pode ter quantos "packs" quiser **no computador** (pasta `packs/`): *Pack Igreja*, *Pack Estudo*, *Pack Gravação*, *Pack Fábrica AM4*…
- O **app** (aba Pedaleira) gera os presets das fichas em arquivo e monta um "Import all" que troca **só os slots escolhidos** e deixa os outros idênticos ao seu backup. Veja [19](19-formato-dzh.md).
- Os **snapshots** (8) servem como "pontos de salvamento" completos, que incluem as globais.
- O **Global EQ** também pode ser salvo em arquivos diferentes, um por ambiente.
- **Cuidado:** os presets dependem das **capturas e IRs** que estão nos slots de AMP/DS/CAB. Um pack só soa igual se os mesmos amps/IRs estiverem carregados. Mantenha o pack de presets **junto com as capturas/IRs** que ele usa (veja a estrutura de pastas abaixo).

## Princípio 1: posições fixas em todos os bancos

Defina **uma função fixa para cada footswitch** e repita em **todos** os bancos. No palco, o pé sabe onde está cada coisa.

| Slot | Footswitch | Função | Cor do LED sugerida |
|---|---|---|---|
| **A** | FS1 | **CLEAN** (base limpa, dedilhado) | Azul |
| **B** | FS2 | **CRUNCH / DRIVE leve** (base com sujeira) | Verde ou laranja |
| **C** | CtrlA | **LEAD / SOLO** (mais ganho, delay, +volume) | Vermelho |
| **D** | CtrlB | **AMBIENT / PAD** (reverb e delay longos, swell, shimmer) | Roxo ou ciano |

A cor do LED é escolhida ao salvar (**Dial 3** na tela SAVE). Pela cor você sabe o tipo de timbre sem ler a tela.

## Princípio 2: dentro de cada preset, os mesmos controles

Padronize o **CTRL** em todos os presets "de palco":
- **Pedal 1 A = VOL**, **Pedal 1 B = WAH** (ou Whammy, ou mix do reverb), com Toe Switch = Resume.
- **FS1/FS2** = trocar de preset (ou, no Preset List, os slots A/B).
- **CtrlA** = liga/desliga **DS** (boost/drive); **CtrlB** = liga/desliga **DLY**. Ou deixe CtrlB = **TAP**.
- **KNOB1** = Gain do AMP, **KNOB2** = Mix do REV, **KNOB3** = Mix do DLY. São os ajustes rápidos que você faz com a mão na passagem de som.

## Princípio 3: volume de referência (o mais importante na igreja)

Todos os presets devem ter o **mesmo volume percebido** (exceto o LEAD, que deve ficar **+2 a +3 dB**, ou ~**+5 a +10** no Preset Vol).

> **Agora dá para medir em vez de ouvir:** a aba **Medir** do app grava cada preset pela USB e mostra quantos dB ele está acima ou abaixo da régua (os cleans de fábrica 1 e 5), com o Preset Vol sugerido. Veja [20 · Medição dos presets](20-medicao-dos-presets.md). O roteiro de ouvido abaixo continua valendo para o volume real no PA.
1. Escolha um preset de referência (o CLEAN principal) e deixe o **Preset Vol** em ~60.
2. Toque cada preset na mesma dinâmica e iguale o volume pelo **Preset Vol** (Dial 1 na HOME) ou por **CtrlA/CtrlB ±5**.
3. Faça isso **no volume real de uso** (no PA ou no fone), porque o ouvido muda com o volume.
4. Salve cada preset. Truque do manual: segure CtrlB para salvar com o pé.

## Mapa sugerido dos 40 bancos (160 presets)

> **Este é o mapa em uso desde 07/12/2026.** Os presets de cada banco, com todos os valores e o modo montagem, estão na tela **[Presets do app](#/presets)** e nas fichas `meus-timbres/banco-*.md` (geradas a partir de `presets/presets.json`). O pack antigo 081–109 foi substituído e está em `meus-timbres/arquivo/`.

| Bancos | Presets | Uso | Conteúdo |
|---|---|---|---|
| **1–2** | 001–008 | Fábrica | 001 JM-CL · 002 JM-OD · 003 JM-DS · 004 JM-SOLO · 005 M-VAVE-CL · 006 M-VAVE-DS · 007 M-VAVE-SOLO · 008 M-VAVE-SOLO2. Originais (aparecem no app só para consulta). Não mexer |
| **3** | 009–012 | Clean para praticar | 009 CL CLASSIC · 010 CL MODERN · 011 CL SECO · 012 CL AMBIENT |
| **4** | 013–016 | Base e ritmo | 013 BS CRUNCH · 014 BS DRIVE · 015 BS HEAVY · 016 BS DROP B |
| **5** | 017–020 | Solo, lead e riffs | 017 LD MELODIC · 018 LD SHRED · 019 RF THRASH · 020 RF ROCK90 |
| **6** | 021–024 | Igreja e louvor | 021 IG CLEAN · 022 IG CRUNCH · 023 IG LEAD · 024 IG PAD |
| **7–8** | 025–032 | Músicas | 025 BIF SOLO · 026 SYMPHONY · 027 DECODE BS · 028 DECODE LD · 029 DEBIL RIFF · 030 SNUFF · 031 SIMPLE MAN · 032 ONE STEP |
| **9** | 033–036 | Violão (acústicos) | 033 VL JUMBO · 034 VL NYLON · 035 VL 12CORD · 036 VL LOUVOR |
| **10** | 037–040 | Igreja pentecostal | 037 AD CLEAN · 038 AD BASE · 039 AD PESADO · 040 AD SOLO |
| **11** | 041–044 | Músicas 3 | 041 FIEL VIDA (Rose Nascimento) · 042 **CV SOLO** (solo de "Coração Valente", escolhido nos duelos de 13/12) · 043–044 livres |
| **12–15** | 045–060 | Livres | Próximas músicas e presets de verdade |
| **16–32** | 061–128 | **Bancada de teste** | 061–068 régua de volume (cópias do 013) · 069–125 três versões (A/B/C) de cada preset de música e de igreja · 126–128 rodada 2 do 042 (D, E e F). Medidos sozinhos e escutados na aba **Escutar** ([21](21-escuta-e-referencias.md)). Não são presets finais |
| **33–39** | 129–156 | Livres | Estudo, gravação, laboratório de capturas |
| **40** | 157–160 | Ferramentas | 157–159 livres · **160 CALIBRA**: todos os blocos desligados, usado pela aba **Medir** ([20](20-medicao-dos-presets.md)). Não é para tocar nem mudar |

> **Antes de reorganizar:** faça um "Share all presets" e guarde com data no nome (ex.: `packs/2026-12-06 MK300_AllPresets (pedaleira antes das fichas).adzh`, já feito). Eles também podem ser restaurados pelo editor a qualquer momento, e a lista completa está em [13](13-presets-de-fabrica.md).

### Dois jeitos de tocar uma música (escolha por música)

| Jeito | Como | Vantagem | Desvantagem |
|---|---|---|---|
| **1 preset por música** | Um preset com tudo; **CtrlA/CtrlB ligam drive/delay** e o pedal faz volume/wah | Troca de efeito **instantânea**, rastros naturais | Só 2–4 efeitos controláveis com o pé |
| **1 banco por música** | Preset List com 4 presets = 4 partes | Timbres totalmente diferentes por parte | Pequeno corte na troca de preset (use **Tail Control** no DLY/REV para os rastros continuarem) |

Para a igreja, o mais prático costuma ser o **banco 1 (rig principal) + footswitches de efeito**, deixando os bancos de repertório só para as músicas que pedem timbres muito específicos.

## Nomes: padrão curto e legível

A tela mostra o nome grande; nomes curtos leem melhor.
- **Rig:** `IG CLEAN`, `IG DRIVE`, `IG SOLO`, `IG PAD`
- **Repertório:** `BD Intro`, `BD Refrao` (BD = sigla da música)
- **Tom:** `Eb CLEAN`, `D DRIVE`
- **Estudo:** `ES Blues`, `ES Rock70`
- **Gravação:** `REC Clean`
- **Laboratório:** `LAB NAM1`
- Evite acentos (a tela pode não mostrar).

## Estrutura de pastas no PC (nesta pasta MK-300)

A árvore completa está no [README](../README.md#estrutura-da-pasta). As pastas de timbre:

```
MK-300/
├─ presets/presets.json       ← a fonte dos presets (editada pelo app)
├─ meus-timbres/              ← fichas dos bancos (geradas pelo app) e arquivo/ com as antigas
├─ dzh/backup/                ← UM "Share all": o estado atual da pedaleira (o app guarda e troca)
├─ packs/                     ← exports de "todos os presets" para guardar ou compartilhar
├─ capturas-e-irs/            ← NAM/AM4 e IRs (WAV) usados pelos seus presets
├─ global-eq/                 ← um Global EQ por lugar (EQ-Fone, EQ-Igreja, EQ-Amp)
├─ medicao/                   ← gravações e resultados da aba Medir
└─ backups/                   ← backup completo antes de cada atualização de firmware
```

## Rotina de manutenção
- **Antes de cada culto/ensaio:** bateria cheia, afinar, conferir o **Global EQ** do ambiente e o banco 1.
- **Depois de criar ou ajustar timbres:** salve (SAVE), anote na ficha (`templates/ficha-de-timbre.md`) e exporte o pack.
- **Antes de atualizar o firmware:** backup completo em `backups/AAAA-MM-DD/`.
- **A cada mês:** limpe o "Laboratório" e promova os timbres aprovados para os bancos de palco.

Para planejar os bancos, use `templates/mapa-de-presets.md`.
