# 11 · Editor M-EFCS (PC e celular) e M-UPGRADE

## O que tem na pasta `Downloads/`

| Pasta/arquivo | O que é |
|---|---|
| `M-EFCS-2026-12-04/M-EFCS/m_efcs.exe` | **Editor mais novo** (publicado no site em 04/12/2026). Mudou só o programa; as listas de fábrica (DS/AMP/CAB, presets, bateria) são **idênticas** às da versão de 30/11 (conferido byte a byte em 06/12/2026). Use este. |
| `M-EFCS/M-EFCS/m_efcs.exe` | **Editor** (Windows), versão baixada em 30/11/2026. Edita presets, importa capturas/IRs, faz backup/restore, comunidade, TONE3000, ferramentas de estudo, reparo |
| `M-EFCS/M-EFCS/firmware_tools/` | `upgrade_core.exe`, `repair_core.exe` e a pasta `fix/` (firmwares de recuperação por chip: 636, 791, 792) |
| `M-EFCS/.../resources/bin/mk300/` | Dados de fábrica do MK-300: presets AM3/AM4, amp/cab AM3/AM4, bateria, MIDI drum, presets URM1000 |
| `M-EFCS/.../assets/model` (~114 MB) | Modelo de IA local, provavelmente do separador de faixas (stems) da área de estudo |
| `M-UPGRADE/M-UPGRADE/m_upgrade.exe` | **Atualizador de firmware**, v3.11.1617 (build de 16/11/2026). Idêntico ao do site em 06/12/2026 |
| `MK300.fwsc` | **Firmware V076** (idêntico ao oficial) |

## Conectar

- **PC:** cabo USB e abrir o M-EFCS. Ele detecta sozinho ("Search USB Devices"). Use um cabo de dados (não só de carga).
- **Celular (Android/iOS):** ligue o **BT** na pedaleira (segurar GLOB) e no celular. Abra o app M-EFCS → **☰** → **Current Device** → **MK-300** → buscar e conectar.
- **Depois de cada atualização de firmware**, "esqueça" a pedaleira no Bluetooth do celular e pareie de novo.

## Principais funções (pelo que o editor mostra)

| Função | Para que usar |
|---|---|
| **Edição do preset** | Todos os módulos na tela, com arrastar a ordem, nomes e cores. Mudanças no nome/cor aparecem na pedaleira na hora (V076) |
| **"Select a preset to edit. Activate it separately to use it on the pedal."** | Você pode **editar um preset sem ativá-lo** na pedaleira. Atenção a isso |
| **Rename / Save preset to / Swap preset** | Renomear, salvar em outra posição, trocar de posição |
| **Share current preset / Share all presets** | **Exportar** um preset (`.dzh`, 448 bytes) ou **todos** (`.adzh`, os 160 slots). Formato decifrado em [19](19-formato-dzh.md) |
| **Import current preset / Import all presets** | **Importar** um preset no slot selecionado, ou **todos** (substitui os 160 slots; `Incomplete preset bank` = arquivo incompleto). O app gera esses arquivos na aba **Pedaleira** (veja [19](19-formato-dzh.md)) |
| **Preset backup** | Backup com verificação ("Preset backup saved / integrity check") |
| **Snapshot** | **Export Snapshot / Import Snapshot To: / Generate Snapshot / Save as Snapshot File / Use Snapshot**. Formato relatado: `.kz300`. Os snapshots são criados pelo editor no PC |
| **Import AMP / DS / CAB / NAM** | Capturas e IRs (veja [07](07-amps-cabs-ir-nam.md)) |
| **TONE3000** | Navegar e baixar capturas NAM direto no editor |
| **Comunidade** | Baixar presets/snapshots de outros usuários ("Tones & Presets": AM3, AM4, NAM, Choptones) |
| **Global EQ** | Editar, **exportar e importar** o EQ global (crie um por ambiente) |
| **Factory Restore** | Restaurar presets, amp/cab, bateria e globais, separadamente (veja [07](07-amps-cabs-ir-nam.md#restaurar-os-conjuntos-de-fábrica-m-efcs--factory-restore)) |
| **Pedal calibration** | Calibrar o pedal pelo PC |
| **Tuner** | Afinador na tela |
| **Looper / Drum** | Controle do looper e da bateria, incluindo sincronização |
| **Estudo (áudio)** | Importar WAV/MP3/MP4/MOV, separar faixas, mudar **tempo e pitch**, **A-B loop** para repetir trechos, gravar pelo microfone |
| **Import Game** | Joguinhos na tela da pedaleira (curiosidade da comunidade; não oficial) |
| **Recovery / Repair** | Recuperar a pedaleira em modo RECOVERY |
| **AI (comunidade)** | Há recursos de IA na comunidade ("AiSnapshot", "community AI"), que pedem login. Funções exatas a conferir |

## Boas práticas com o editor

1. **Sempre a versão mais nova** do M-EFCS, compatível com o firmware atual.
2. **Backup antes de mexer:** "Share all presets" salvo em `dzh/backup/AAAA-MM-DD HHhMM MK300_AllPresets.adzh` (antes de importar presets) ou em `backups/AAAA-MM-DD antes-V0xx/` (antes de atualizar o firmware).
3. **Importar presets gerados pelo app:** primeiro um avulso, depois um lote com um slot só e só então lotes maiores. A ordem completa está em [19](19-formato-dzh.md) e em `dzh/LEIA-ME.md`.
4. Se **salvar pelo editor falhar**, salve **pela própria pedaleira** (SAVE). Usuários relatam que salvar no aparelho é mais confiável.
5. Ao importar um **snapshot sobre o atual**, confira se nome, cor, cadeia e mapeamentos foram atualizados (o bug foi corrigido na V074).
6. Ao restaurar presets de fábrica, restaure também o **Amp/Cab correspondente** (AM3 com AM3, AM4 com AM4).

## M-UPGRADE

- Programa **só para firmware**. Passo a passo em [12 · Firmware](12-firmware-historico.md#como-atualizar-windows).
- Se aparecer "Failed to enter upgrade mode!": deixe o programa aberto, desconecte e reconecte o USB.

Fontes: manual oficial (Other); m-vave.com/download.html; strings do editor M-EFCS 3.11; thread guitarristas.info p.60, p.80.
