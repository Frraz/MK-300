# 07 · Amps, gabinetes, IRs e capturas (AM3, AM4, AM5, NAM e Tone3000)

## Conceitos rápidos

| Termo | O que é |
|---|---|
| **AMP (ANN)** | Os 120 amps internos são "capturas" feitas com rede neural (**ANN – Audio Neural Net**, tecnologia da M-VAVE) |
| **Captura AM3 / AM4 / AM5** | Gerações do formato de captura da M-VAVE. AM4 (V063) soa mais claro e com mais grave que o AM3. AM5 aparece com **ícone vermelho** desde a V076 |
| **NAM** | *Neural Amp Modeler*: formato aberto e popular de capturas (arquivos `.nam`). Há milhares gratuitos no **TONE3000** |
| **NAM A2** | Variante de NAM que o MK-300 roda **nativamente** desde a **V073** |
| **NAM → ANN / NAN** | Conversões de NAM para o formato da M-VAVE. A 1ª geração gerava áudio e treinava um modelo novo. A "NAN" (white paper de ago/2026, **pré-lançamento**) converte direto da estrutura do modelo, sem treinar de novo |
| **Full rig** | Captura que já inclui a caixa/microfone. **Desligue o CAB** quando usar uma |
| **CAB / IR** | Resposta de impulso de gabinete + microfone. O MK-300 aceita **WAV mono 44,1 kHz / 24 bits, 1024 ou 2048 amostras** |
| **Reso / Pres / Bright** | Parâmetros de AMP/DS (V063) para capturas: **Reso** = resposta de grave (padrão 0 desde a V075), **Pres** = presença, **Bright** = brilho. Para capturas AM4 soarem "como gravadas": **Reso 0, Pres 50, Bright 100** |

## Onde cada coisa entra

- **AMP:** captura de amplificador (ou amp + pedal).
- **DS:** captura de **pedal** (overdrive/distorção) **ou** de amp. O editor bloqueia combinações pesadas demais (há uma regra "DS import blocked by NAM amp").
- **CAB:** IR de terceiros.
- **Dica de usuário:** juntar uma captura AM3 e uma IR "num arquivo só" não funciona bem. Use **AMP + CAB separados**.

## Importar (pelo M-EFCS no PC; o app de celular também importa AM4, mas com relatos de falhas ao salvar)

1. Conecte por USB e abra o M-EFCS (sempre a versão mais recente).
2. Vá ao módulo **AMP**, **DS** ou **CAB** → **Import** (o editor tem "Import as CAB", "ImportNamAmp", "ImportNamDs").
3. Para **ouvir antes de gravar**: use o teste do editor ("trial listening", V059/V064). A pedaleira cria **PC AMP / PC DS / PC CAB** sem apagar a lista.
4. Para **gravar num slot**: escolha o número do slot (o conteúdo antigo é substituído).
5. Salve o preset que usa o novo modelo.

### NAM / TONE3000 dentro do editor
- A M-VAVE tem **parceria com o TONE3000**: dá para **navegar, baixar e ouvir capturas NAM direto no M-EFCS** (aba T3K/TONE3000; pede login).
- **Caminho no editor (V073+):** Import → aba **AMP** (ou CAB para IR) → **"Load AMX/NAM File to List"** → **Audition** (ouvir) → **Save to Device**, escolhendo o slot que será substituído.
- **Restrições relatadas por usuários:**
  - O suporte nativo é **NAM A2 "Lite"**. Capturas **A2 Full** aparecem como "temporariamente indisponível", e capturas **NAM A1** (o formato clássico) **não são aceitas** nativamente. Para elas, existe a conversão (antes era o SincoANN 2.0 → `.am3data`; agora o editor tem a conversão/otimização "NAM optimized" e "A2 Lite").
  - **NAM vai no bloco AMP.** No DS, só aparece "A2 Full".
  - Arquivos inválidos são recusados ("Invalid NAM file"). Capturas NAM pesam na CPU.
  - **Não há slots extras:** cada importação **substitui** um dos slots de fábrica (AMP 1–120, DS 1–40, CAB 1–100). Anote quais você substituiu e guarde os arquivos em `capturas-e-irs/`: algumas atualizações de firmware apagaram capturas importadas.
- Depois da V074, um usuário notou que capturas antes marcadas como "NAN" passaram a aparecer como "NAM".

### Restaurar os conjuntos de fábrica (M-EFCS → Factory Restore)
O editor tem restaurações separadas:
- **Restore Factory Presets / All Presets** (presets 1–80 ou todos os 160).
- **Restore AM3 Amp/Cab**, **Restore AM4 Amp/Cab**, **Restore Choptones Amp/Cab**, **Restore NAM Amp/Cab**.
- **Restore All AM3 / AM4 / Choptones / NAM Presets** e **Restore Speaker Mode Presets**.
- **Restore Factory Drum Data**, **Global settings**.
- **Restore All NAM (Full Factory Reset)**: volta **tudo** (presets, amp/cab, bateria, MIDI drum, globais) ao padrão NAM de fábrica e **apaga todos os dados do usuário**.

> Cada conjunto de presets de fábrica casa com um conjunto de Amp/Cab. **Se você restaurar presets AM4 com amps AM3 carregados (ou ao contrário), os presets vão soar errado.** Restaure o par.

### M-EFCS no Linux (Wine): não funciona com a pedaleira (testado em 12/12/2026)
- O editor de 04/12/2026 é um app **Flutter de Windows**. No Wine 10 (Ubuntu 26.04) a janela até começa a abrir, mas ele **fecha logo**: pede uma parte do Windows (rádio Bluetooth do WinRT, `Windows.Devices.Radios`) que o Wine não tem.
- Mesmo que a tela abrisse, ele não veria a pedaleira: a conversa com a MK-300 é por **Kernel Streaming MIDI** (`mefcs_ks_bridge.exe`, chamadas diretas ao driver do Windows) e, no modo de atualização, por **WinUSB** (`mefcs_usb_io.dll`). O Wine não faz nenhum dos dois.
- **Para importar capturas NAM e IRs, é preciso um Windows de verdade**: outro PC ou uma máquina virtual com a USB da pedaleira repassada. ❓ A máquina virtual ainda não foi testada. O roteiro da sessão no Windows, com os **slots livres** para importar, está no [23](23-sessao-windows-nam.md).
- Os presets normais não dependem disso: o app gera o arquivo e o Import all é feito como sempre ([19](19-formato-dzh.md)).

## Escolher amp e cab: guia prático

| Estilo | AMP (procure por…) | CAB (procure por…) |
|---|---|---|
| **Clean cristalino / worship** | Fender (Fen65, FenTwin, FD_TW…, Deluxe), Roland JC (J120), Vox (VXO_CL, UKC30), Matchless | 2x12 ou 1x12 Fender/Vox (FD_TW…, VOX_AC30, FenDeluX), Celestion Blue/Alnico |
| **Edge of breakup / crunch** | Vox AC30 OD, Marshall Plexi (PLX, Mar59/69), Matchless, Dumble | AC30 2x12, Greenback 4x12 |
| **Rock clássico** | Marshall JCM800/900 (J800_OD, J900_OD), JVM crunch | 1960 4x12 (MAR1960_412, Mar60) |
| **Drive moderno / louvor rock** | Bogner, Friedman, JVM OD, Mesa Mark | V30 4x12 (MESA_412, BGN412V30) |
| **High gain** | 5150/EVH (EHV5150, Pey5150), Mesa Rectifier, Diezel, Engl | V30 4x12, Recto, EVH |
| **Violão** | No AM4 não há amps de violão (o AM3 tinha AC-Petrucci, AC-D45 etc.). A fábrica (presets 61–64) usa um clean "direto": 22J800_CL_AMP, 37COOL_CL ou 25JOHNS_CH1, com pouco grave e Pres/Bright altos. Prontos no banco 9 (033–036) | **CAB desligado.** Os CABs `AC-…` **não** são IRs de violão: são caixas Celestion com MD421/U87 (doc 15, seção 6) |
| **Baixo** | Ampeg SVT, GK, Darkglass, Markbass (sufixo _BS) | Ampeg 8x10/4x10, SR115 |

A lista completa, com números, está em [07a · Lista de modelos de fábrica](07a-lista-de-modelos-de-fabrica.md).

### Ajuste fino com IR/CAB
- O CAB tem parâmetros de **Level, Low Cut, High Cut** e **mix de IR** ("IR Mix"). Exemplo de usuário: CAB Level 56, Low Cut 76.
- **Low cut 70–100 Hz** e **High cut 6–8 kHz** no CAB (ou no Global EQ) resolvem a maior parte do som "embolado" ou "com areia".
- IRs de terceiros recomendados por usuários: **Celestion V30**. Lembre-se de converter para **mono, 44,1 kHz, 24 bits, 1024/2048 amostras** (ex.: com o Reaper/Audacity, cortando o arquivo).

## Fontes de capturas e IRs
- **TONE3000** (tone3000.com): capturas NAM gratuitas, integradas ao M-EFCS.
- **Comunidade M-VAVE** (community.m-vave.com, também dentro do M-EFCS): presets, capturas e snapshots compartilhados.
- **Choptones**: pacote pago (≈ €25) com 18 presets, 12 perfis de amp AM3, 3 de pedal e 6 IRs, feito para o MK-300.
- IRs gratuitas: muitas fabricantes e sites oferecem pacotes WAV. Converta para o formato aceito.

Fontes: manual oficial (Features, Technical Specifications); release notes V059–V076; `referencias-oficiais/NAM to NAN white paper.pdf`; `referencias-oficiais/ANN white paper.pdf`; strings do editor M-EFCS 3.11 (Restore…, Import…, TONE3000); m-vave.com (parceria TONE3000); thread guitarristas.info p.20, p.55–p.62, p.80, p.127.
