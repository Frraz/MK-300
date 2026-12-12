# Igreja (021–024 e 037–040): os vídeos ao vivo

Todos agradam e quase todos são **solo**, com pouco limpo. Você destacou o solo de "Coração Valente" ([ficha 042](042-coracao-valente.md)).

| Vídeo | Tipo |
|---|---|
| "Deus dos Deuses", cover de Tiago Guitarra (`VKuYHvjQ7js`) | cover de guitarra |
| "Deus dos Deuses", Eula Cris, IEADCG 2023 (`tRQHHDxu0-w`) | ao vivo |
| "Igual Não Há", Eula Cris, IEADPE (`__8FYJ9vzqI`) | ao vivo |
| "Abra os Meus Olhos", Jozyanne, DVD Herança (`nCPb3244hqc`) | ao vivo |
| "Redenção", Fernanda Brum (`WpNlDiOEP9Q`) | estúdio |
| "Rei e Santo", Canção & Louvor, UMADEB 2022 (`Y-9BGthcxxA`) | ao vivo |
| "O Leão e o Cordeiro", Cassiane & Coral ADalpha (`PvZS9IplTlk`) | ao vivo |
| "Fidelidade", cover de Otávio Ferraz (`eS8hZkVR5_w`) | cover, a partir de 2:32 |

## Como cada vídeo vira alvo
O `medir_ref.py` separa a guitarra e escolhe sozinho os melhores trechos de cada tipo: **limpo**, **base** (drive), **pesado** e **solo**. Cada preset compara com o tipo dele:

| Tipo | Presets |
|---|---|
| limpo | 021 IG CLEAN, 024 IG PAD, 037 AD CLEAN |
| base | 022 IG CRUNCH, 038 AD BASE |
| pesado | 039 AD PESADO |
| solo | 023 IG LEAD, 040 AD SOLO (e o Coração Valente) |

O palpite de tipo é automático e erra às vezes: você confirma na aba Escutar.

## Versões na bancada
| Alvo | A | B | C |
|---|---|---|---|
| 037 AD CLEAN | `25JOHNS_CH1` (102) | `33OR_CL` (103) | `69XC_CL` (104) |
| 038 AD BASE | `71XC_DS` + TS8 (105) | `38JVMcrunch` + TS8 (106) | `98MES_CH2_AMP` (107) |
| 039 AD PESADO | `16MES_RED` (108) | `67EHV5150_DS` (109) | `72XC_HV` (110) |
| 040 AD SOLO | `85BOG_LEAD` (111) | `99MES_CH3_57` (112) | `12MT100 LEAD` (113) |
| 021 IG CLEAN | `9FD1_BR` (114) | `29VXO_CL` (115) | `19MT80 CL` (116) |
| 022 IG CRUNCH | `31VXO_OD2` (117) | `38JVMcrunch` (118) | `70XC_OD` (119) |
| 023 IG LEAD | `62JAZZ_OD` (120) | `88BOG_SOLO` (121) | `35HIGIAN` (122) |
| 024 IG PAD | `17FD_CH1` (123) | `69XC_CL` (124) | `25JOHNS_CH1` (125) |
