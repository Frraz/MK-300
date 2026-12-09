# 12 · Firmware: histórico completo e como atualizar

**Versão atual: V076, de 23/11/2026.** O arquivo `Downloads/MK300.fwsc` desta pasta **é** a V076: o hash SHA-256 é idêntico ao do download oficial (`ae52fe4d…585b9`). Para ver a versão instalada na pedaleira: **GLOB → About**.

## Histórico de versões (release notes oficiais)

| Versão | Data | Novidades e correções |
|---|---|---|
| **V076** | 23/11/2026 | **LEDs dos footswitches em 3 arcos** (cor = função; veja [03](03-operacao-basica.md#cores-dos-leds-dos-footswitches-v076)). **Novo Preset List:** FS2+CtrlA abre; 4 presets por tela (A–D = FS1, FS2, CtrlA, CtrlB); FS1+FS2 = banco anterior; CtrlA+CtrlB = próximo; modo PENDING (continua tocando enquanto navega); snapshots em grupo separado. **Recovery antes do boot:** segurar CtrlA+CtrlB ao ligar. Melhor desempenho de DLY/REV (corrigido o efeito que ficava mudo sob carga alta). Nome e cor do preset sincronizam com o editor. Modelos **AM5** ganham ícone vermelho (para diferenciar de NAM). Curva do Global EQ alinhada à escala ±20 dB. Correções: Whammy mostrando Mix em Oct1/Oct2; travamento com DLY → Pattern; "restore global" que não recarregava o 001 (agora restaura também a referência do afinador, o volume de bypass e o ritmo da bateria); PARA no snapshot sem chegar às páginas EQ/Drum/Pedal. **Antes de atualizar a partir da V075: faça backup de presets e globais. O BLE pode precisar ser pareado de novo.** |
| **V075** | 12/10/2026 | **Tail Control** (spillover) independente para delay e reverb: **Off / Auto / Force Sync**. **TAP global** (GLOB → Global BPM, pisar várias vezes no FS4). **Recebe MIDI Clock**, com Global Sync. **Parâmetro Detect** nos gates (AI Gate, AI Gate MS, Hard, Soft, Pro Gate): escolhe a fonte que abre e fecha o gate. Gates com ataque, release e threshold melhores. Menos memória no reverb estéreo e no Spring. **Reso padrão de AMP/DS: 50 → 0** |
| **V074** | 28/09/2026 | No **Looper**, clique em FS1/FS2 troca de preset (segurar mantém as funções de looper/bateria). **Pedal e knobs mais suaves**, sem saltos e chegando aos extremos com mais facilidade. Lista de AMP/DS com o tipo do modelo e rolagem de nomes longos. Medidor de entrada mostra o nível **depois do Input Gain**. Correções: importação de snapshot; parâmetros sobrescritos ao atualizar a tela; rajadas de MIDI PC/CC; LED do BLE fixo quando conectado; pop-ups encobertos |
| **V073** | 07/09/2026 | **NAM A2 nativo.** **12 novos drives "white-box"** (MW-808, MW-GOLD…; veja [06](06-efeitos-e-parametros.md#ds--os-12-drives-mw-white-box-v073)). **Input Gain.** Modo **USB Rec Level.** **Comb Key** configurável. ⚠️ **Zera todas as globais** |
| **V072** | 07/05/2026 | Correções de bugs |
| **V071** | 24/04/2026 | **Whammy.** Algoritmo de **Octave/Pitch Pro** melhorado. **Global BPM** (no GLOB). Novas funções MIDI |
| **V069** | jan/2026 (não está no release notes) | Segundo usuários (VGuitarForums), trouxe o **motor AM4** e **renomeou ou removeu amps e efeitos**, então presets antigos podem mudar de som. Os amps de violão do conjunto AM3 não estão na lista atual |
| **V067** | 15/10/2025 | Corrigidos Reso/Pres/Bright em capturas **AM4** (para soar como antes: Reso 0, Pres 50, Bright 100). **Pitch Shifter** no FX. Faixa de pitch passou a 0~24 / −24~0 |
| **V065** | 14/10/2025 | Indicador de bateria melhor; salvar presets pelo EFCS ficou mais confiável |
| **V064** | 18/09/2025 | Ao testar AMP/DS/CAB pelo PC, a pedaleira cria uma entrada **"PC AMP / PC DS / PC CAB"** em vez de sobrescrever o 1º modelo. No modo snapshot, a opção **"Snap Shot"** nos módulos AMP/DS/CAB. O snapshot usa a **mesma calibração do pedal** do modo normal |
| **V063** | 05/09/2025 | **Delay e MOD estéreo** (inclui ping-pong; cerca de 12 delays estéreo segundo usuários). **Snapshots (MK300SnapShot):** presets completos com bateria, looper e Global EQ, que podem ser baixados da comunidade. **Capturas AM4.** Novos parâmetros **Reso** (graves), **Pres** (presença) e **Bright** (brilho). O 1º salvamento demora alguns segundos: não mexa durante ele |
| **V062** | — | Versão de teste (citada em fórum) |
| **V061** | 14/07/2025 | USB Audio **Dry** (ouvir com efeito, gravar seco). **USB Rec Vol.** Removidos os 2 primeiros parâmetros do Pedal 2. Nomes USB: **USB-audio / USB-Midi** |
| **V060** | 06/06/2025 | **AI Ms Gate** no GATE. Noise gate melhorado (sem cortar o ataque da nota) |
| **V059** | 22/05/2025 | Autoteste de hardware no boot (o 1º boot após atualizar leva cerca de 3 min). O editor permite ouvir AMP/IR/DS ao mesmo tempo. **Inversão L/R** no GLOB. **Looper e reverb estéreo.** Menos ruído de rede elétrica |
| **V056** | 11/04/2025 | Correções; o EFCS passa a funcionar no PC e no app |

## Como atualizar (Windows)

**Preparação (obrigatória):**
1. Carregue a bateria (ou deixe na fonte) e use um **cabo USB bom**, de preferência em uma **porta USB traseira** do PC.
2. Abra o **M-EFCS** e faça o **backup**: todos os presets ("Share all presets" / backup), snapshots, Global EQ e capturas/IRs importados. Anote as configurações do GLOB.

**Atualização:**
1. Feche o M-EFCS.
2. Abra o **M-UPGRADE** (`Downloads/M-UPGRADE/M-UPGRADE/m_upgrade.exe`, versão 3.11.1617).
3. Conecte a pedaleira por USB e selecione o arquivo **`MK300.fwsc`**.
4. Inicie e **não desconecte**. Se der **"Failed to enter upgrade mode!"**, deixe o programa aberto, **desconecte e reconecte o USB** e continue (instrução oficial).
5. O primeiro boot pode demorar (autoteste).

**Depois de atualizar:**
1. **GLOB → About:** confira a versão.
2. **Recalibre o Pedal 1** (e o 2).
3. Revise as globais (RCH, USB Audio, Toe Switch, Global EQ, BPM).
4. Bluetooth: no celular, **"esqueça" o dispositivo** e pareie de novo.
5. Atualize também o **M-EFCS** (PC e app). Recursos novos, como AM4, NAM A2 e reverbs estéreo, só aparecem com o editor atualizado.
6. Opcional: se algo ficou estranho, faça um reset das globais pelo editor ("Factory Restore").

**Se travar em "OTA upgrade in progress":** pare o programa e abra de novo **sem desligar a pedaleira**; a atualização completa (relato de usuários).
**Windows 11:** a atualização **KB5077181** quebrou o USB MIDI/SysEx e a conexão com o editor para alguns usuários. Se o editor não conectar, verifique se ela está instalada.
**Arquivo:** o firmware sempre se chama `MK300.fwsc` (sem a versão no nome). Guarde cada versão numa pasta datada se quiser poder voltar.

**Os usuários conseguiram resolver uma atualização que "não pega" (travada em V60/V61) assim:**
- Trocar de porta e de cabo USB, ou usar outro PC.
- Receita de usuário: reset completo → instalar a nova versão → reiniciar → abrir o M-EFCS mais recente → reset global.

## Modo de recuperação (pedaleira travada ou "brickada")

- **V076+:** com a pedaleira desligada, **segure CtrlA + CtrlB e ligue**. Solte quando aparecer **RECOVERY** na tela.
- Abra o **M-EFCS** (ele tem `firmware_tools/repair_core.exe` e firmwares de recuperação na pasta `fix/`). O editor mostra "Put the target device in RECOVERY mode, release its buttons and scan again". O M-UPGRADE também funciona.
- O editor pode pedir um **"repair code"** em casos especiais: fale com o suporte da M-VAVE.

## Downloads oficiais

| O quê | Onde |
|---|---|
| Firmware MK300 (V076) | `https://yms-file-store.oss-cn-hongkong.aliyuncs.com/software/firmware/MK300.fwsc` |
| Release notes | `…/software/releaseNote/firmware/MK300.txt` (cópia em `referencias-oficiais/MK300.txt`) |
| M-EFCS Windows | `…/software/pc/M-EFCS.zip` |
| M-EFCS Android | Google Play `com.digAmp.m_efcs`, ou APK em `resource.m-vave.com/software/app/M-EFCS.apk` |
| M-EFCS iOS/Mac | App Store, id6470352068 |
| M-UPGRADE Windows/Mac | `…/software/pc/M-UPGRADE.zip` / `.dmg` |
| "Major update" (pacote NTFS/AM4) | Página de downloads → MK-300 (links MEGA, Baidu ou `community.m-vave.com/bbs/api/software?file=MK300.zip`) |
| Página de downloads | https://www.m-vave.com/download.html |

Fontes: `referencias-oficiais/MK300.txt`; m-vave.com/download.html; manual oficial; thread guitarristas.info p.30, p.55–p.59, p.127.
