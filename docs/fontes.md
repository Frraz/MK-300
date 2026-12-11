# Fontes

Pesquisa feita em **30/11/2026**. Firmware mais recente nessa data: **V076 (23/11/2026)**.

## Oficiais (M-VAVE), com cópias locais em `referencias-oficiais/`
| Documento | Origem |
|---|---|
| Manual do usuário MK-300 (EN/CN, rev. 2025-07-14) | https://manualf.oss-cn-hongkong.aliyuncs.com/manual/Combined-Effect-Pedals/MK-300.pdf |
| Effects Description (83 p., mar/2026) | https://manualf.oss-cn-hongkong.aliyuncs.com/manual/Combined-Effect-Pedals/Effects-Description.pdf |
| Release notes do firmware (V56–V76) | https://yms-file-store.oss-cn-hongkong.aliyuncs.com/software/releaseNote/firmware/MK300.txt |
| Guia de footswitches V076 | https://yms-file-store.oss-cn-hongkong.aliyuncs.com/software/releaseNote/firmware/MK300_Ver076_Footswitch_Guide.pdf |
| Tabela MIDI CC | https://yms-file-store.oss-cn-hongkong.aliyuncs.com/software/releaseNote/firmware/MK300%20MIDI%20Control%20Mapping%20Table.docx |
| Lista dos novos DS (V073) | https://yms-file-store.oss-cn-hongkong.aliyuncs.com/software/releaseNote/firmware/MK300%20NEW%20DS%20LIST.pdf |
| White paper NAM → NAN | https://yms-file-store.oss-cn-hongkong.aliyuncs.com/software/releaseNote/firmware/NAM%20%E2%86%92%20NAN%20white%20paper.pdf |
| White paper ANN | https://yms-file-store.oss-cn-hongkong.aliyuncs.com/manual/white-paper/ANN.pdf |
| White paper ATTI (white-box) | https://yms-file-store.oss-cn-hongkong.aliyuncs.com/software/releaseNote/firmware/ATTI%20Forward%20White-Box%20Modeling.pdf |
| Garantia | https://yms-file-store.oss-cn-hongkong.aliyuncs.com/software/releaseNote/firmware/M-VAVE-WARRANTY.pdf |
| Página de downloads | https://www.m-vave.com/download.html |
| Página do produto | https://www.m-vave.com/product.html?id=mk-300 |
| Firmware MK300.fwsc | https://yms-file-store.oss-cn-hongkong.aliyuncs.com/software/firmware/MK300.fwsc |

## Prints do app (fonte principal da base de dados, 07/12/2026)
- 62 capturas de tela do app MK300 v76, com todas as listas de modelos (WAH, FX, GATE, DS, AMP, CAB, EQ, MOD, REV, DLY, VOL) e as telas Glob, EQ global, Looper e Drum. Transcritas em [18 · Base de dados](18-base-de-dados-mk300.md) (as imagens foram removidas em 11/12/2026, depois de transcritas). **Quando houver conflito, a tela vence** o PDF oficial, o editor e a internet.

## Arquivos locais analisados
- `Downloads/M-EFCS/` (editor 3.11): dados de fábrica `mk300_am3/am4_preset.bin`, `mk300_am3/am4_ampCab.bin`, `mk300_drum.bin`, `urm1000_am3_preset.bin`; textos da interface (calibração, toe switch, restore, TONE3000, estudo).
- `Downloads/M-UPGRADE/release-version.json`: M-UPGRADE 3.11.1617 (16/11/2026).
- `Downloads/MK300.fwsc`: hash idêntico ao do download oficial (V076). O conteúdo é **criptografado**: não dá para tirar a lista de modelos dele.
- `Downloads/M-EFCS/M-EFCS` (07/12/2026): mesmo `app.so` (hash idêntico) da cópia `M-EFCS-2026-12-04`. Os nomes de AMP/DS/CAB foram conferidos registro a registro em `mk300_am4_ampCab.bin` (120 / 40 / 100, iguais aos prints). O resto das strings do editor (app Flutter) só serve para confirmar **se um nome existe**, não a qual modelo pertence. Ex.: "AI Ms Gate Gen2" não existe.

## Comunidade (informação de usuários: confira na prática)
- guitarristas.info, "Comunidad M-VAVE MK-300 / MK-20" (127 páginas, em espanhol): https://www.guitarristas.info/foros/comunidad-m-vave-mk-300-mk-20/343739
- VGuitarForums, thread MK-300 (CPU por bloco, latência, lista de CC, dicas de atualização): https://www.vguitarforums.com/smf/index.php?topic=38717.0
- GitHub (upload de NAM/IR): https://github.com/jpfaria/mvave/issues/1
- Blog japonês (carregar NAM): https://note.com/fair_aster3196/n/n5a2d214671c5
- Vídeo sobre a V076 (novidades: LEDs, Preset List, modo de recuperação, otimização de DLY/REV; o GLOB pode voltar ao padrão ao atualizar): https://www.youtube.com/watch?v=Qz6BnoVE3s0
- Vídeos citados pela comunidade: calibração https://www.youtube.com/watch?v=ooaNDIdzf0c · pitch para baixar o tom https://youtu.be/_6Jes7ftkQ0 · EQ para banda https://youtu.be/aeyac4ahoME

## Não confirmado / a verificar na pedaleira
- **Checklist de prints que faltam:** veja o fim do [doc 18](18-base-de-dados-mk300.md) (parâmetros de Compress Pro/F Compress, 2ª linha de knobs de AMP/DS, REV High Pass/Low Pass em Hz, Pitch/Octave/Whammy, Pro Gate/Soft Gate, MW-xxx, Duck/Dtype, Plate/Shimmer/Swell, Bass EQ 7).
- O passo a passo exato para renomear ou copiar presets **na própria pedaleira** (no editor é simples).
- Detalhes do menu **Comb Key** (V073) e a posição exata de cada item do GLOB nas versões atuais.
- A combinação para entrar/sair do **modo snapshot** pelos footswitches (relato: segurar FS2 + CtrlA por ~2 s).
- Comprimento máximo de IR (a especificação diz 1024/2048 amostras; IRs mais longas provavelmente são cortadas).
- Parâmetros detalhados do **Whammy** (Oct1/Oct2/MBody).
- Se o conjunto de presets "URM1000" pode ser restaurado no MK-300.
