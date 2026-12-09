# 18 · Base de dados da MK-300 (firmware V076)

> **Arquivo gerado** por `docs/base-de-dados/construir-base.js` a partir de `definicoes.js` e dos arquivos do editor M-EFCS. Não edite à mão: mude `definicoes.js` e rode o script.

Esta é a lista do que **existe de verdade** na sua MK-300 com a V076: cada módulo, cada modelo com o nome **exatamente como aparece na tela**, e os parâmetros na ordem da tela. **Todo preset deste guia tem que usar só o que está aqui.**

## Como ler o status

| Status | Significa | Pode usar em preset? |
|---|---|---|
| ✔ tela | Visto nos prints do app v76 (07/12/2026) | Sim |
| ✔ aparelho | Você conferiu na pedaleira V076 (06/12/2026) | Sim |
| 📄 oficial | Documento oficial M-VAVE (Effects Description V69+, NEW DS LIST V073, notas de versão), ainda não visto na tela da V076 | Sim, mas confira o nome do knob ao digitar |
| ❓ conferir | Incerto ou contraditório | Só depois de ver na tela |

**Fontes, da mais forte para a mais fraca:** prints da V076 → arquivo de modelos do editor M-EFCS (`mk300_am4_ampCab.bin`, idêntico aos prints letra por letra) → notas de versão oficiais → PDF Effects Description (V69+) → internet (quase nada sobre a V076).

## Resumo: quantos modelos cada módulo tem

| Módulo | Modelos | Observação |
|---|---|---|
| WAH | 6 |  |
| FX | 16 | Pitch shifter e Whammy são os 2 últimos |
| GATE | 8 | **8**: não existe "AI Ms Gate Gen2" |
| DS | 52 | 12 MW (sem número) + 40 capturas (1–40) |
| AMP | 120 | 1–100 guitarra, 101–120 baixo |
| CAB | 100 | 1–80 guitarra, 81–100 baixo |
| EQ | 3 |  |
| MOD | 20 | 14 mono + 6 Stereo |
| REV | 18 | 9 + 9 "stereo" |
| DLY | 27 | 13 + PingPong Stereo + 13 "Stereo" |
| VOL | 1 |  |

**Ordem padrão da cadeia no app:** WAH → FX → GATE → DS → AMP → CAB → EQ → MOD → REV → DLY → VOL. (Ordem padrão mostrada no app; a cadeia pode ser reordenada. No app o REV aparece ANTES do DLY.)

**Por preset:** Preset Vol (0–100) · Pan (L…C…R) · BPM (número, com TAP).

## WAH (6)

| # | Nome na tela | Parâmetros (ordem da tela) | Padrão / faixa / nota | Status |
|---|---|---|---|---|
| 1 | `X-Wah` | Value · Gain · Level | Value 50 · Gain 50 · Level 50 | ✔ tela |
| 2 | `Funk-Wah` | Value · Gain · Level |  | 📄 oficial |
| 3 | `Slide-Wah` | Value · Gain · Level |  | 📄 oficial |
| 4 | `Cry-Wah` | Value · Gain · Level |  | 📄 oficial |
| 5 | `Wah-Wah` | Speed · Q · Mix · Width · Level · Sync | auto-wah | 📄 oficial |
| 6 | `Sense-Wah` | Sense · Attack · Q · fPeak · Mix · Width · Level | touch wah / envelope | 📄 oficial |

## FX (16)

| # | Nome na tela | Parâmetros (ordem da tela) | Padrão / faixa / nota | Status |
|---|---|---|---|---|
| 1 | `Wah-Wah` | Speed · Q · Mix · Width · Level · Sync |  | 📄 oficial |
| 2 | `Lofi` | Bit · filter · Level |  | 📄 oficial |
| 3 | `Sense-Wah` | Sense · Attack · Q · fPeak · Mix · Width · Level |  | 📄 oficial |
| 4 | `Boost` | Gain · Level |  | 📄 oficial |
| 5 | `A Boost` | Gain · Bass · Mid · Treble · Level | ênfase nos agudos | 📄 oficial |
| 6 | `E Boost` | Gain · Bass · Mid · Treble · Level | ênfase nos médios | 📄 oficial |
| 7 | `B Boost` | Gain · Bass · Mid · Treble · Level | ênfase nos graves | 📄 oficial |
| 8 | `Boost ED` | Gain · Grit · Level |  | 📄 oficial |
| 9 | `Compress` | Sustain · Attack · Level · Blend | exemplo na tela: Sustain 27 · Attack 56 · Level 55 · Blend 100 · O PDF antigo chamava Level de "Wet Level"; a tela da V076 mostra Level. | ✔ tela |
| 10 | `Compress Pro` | Ratio · Gain · Knee · Thd · Attack · Level · Blend | PDF: "Wet Level". Pelo Compress, a tela deve mostrar "Level". Confirmar. | ❓ conferir |
| 11 | `F Compress` | Ratio · Gain · Knee · Thd · Attack · Tone · Level · Blend | PDF: "Wet Level". Confirmar o nome na tela. | ❓ conferir |
| 12 | `Pitch` | High Pitch · Low Pitch · High Level · Low Level · Dry Level | harmonizador de 2 vozes | 📄 oficial |
| 13 | `Octave` | High Level · Low Level · Dry Level |  | 📄 oficial |
| 14 | `Ring` | Freq · Mix |  | 📄 oficial |
| 15 | `Pitch shifter` | Semi | Semi: −24 a +24 semitons · V067. Para transpor (ex.: Drop D → Drop B = Semi −3). | 📄 oficial |
| 16 | `Whammy` | Mode · Mix | V071. Mode Oct1 / Oct2 / MBody; Mix só aparece em MBody (nota V076). Posição do pedal via Pedal 1 B. | 📄 oficial |

## GATE (8)

> São 8 modelos. NÃO existe "AI Ms Gate Gen2" (não aparece no app, no editor nem nas notas oficiais). Detect (V075): Input ou PreGate.

| # | Nome na tela | Parâmetros (ordem da tela) | Padrão / faixa / nota | Status |
|---|---|---|---|---|
| 1 | `AI Gate` | Gate · Bias · Detect | Gate 50 · Bias 0 · Detect Input | ✔ tela |
| 2 | `Soft Gate` | Thd · Detect |  | 📄 oficial |
| 3 | `Hard Gate` | Thd · Detect |  | 📄 oficial |
| 4 | `Pro Gate` | Att · Rel · Thd · Kw · Ratio · Detect | V075 mudou a faixa dos tempos (Att/Rel). | 📄 oficial |
| 5 | `Compress` | Sustain · Attack · Level · Blend | igual ao Compress do FX | ✔ tela |
| 6 | `Compress Pro` | Ratio · Gain · Knee · Thd · Attack · Level · Blend | igual ao do FX | ❓ conferir |
| 7 | `F Compress` | Ratio · Gain · Knee · Thd · Attack · Tone · Level · Blend | igual ao do FX | ❓ conferir |
| 8 | `AI Ms Gate` | Gate · Bias · Detect | V060; nas notas aparece também como "AI Gate MS". | 📄 oficial |

## DS (52)

> Na lista, os 12 MW vêm PRIMEIRO (sem número), depois as 40 capturas numeradas 1–40. Total 52. Capturas importadas pelo editor aparecem como item extra ("PC DS").

### DS · white-box MW (12), no topo da lista

| # | Nome na tela | Baseado em | Parâmetros (ordem da tela) | Padrão / faixa | Status |
|---|---|---|---|---|---|
| 1 | `MW-808` | Ibanez TS808 | Gain · Tone · Level | Gain 0 · Tone 50 · Level 100 | 📄 oficial |
| 2 | `MW-GOLD` | Klon Centaur | Gain · Tone · Level | Gain 50 · Tone 50 · Level 70 | 📄 oficial |
| 3 | `MW-OCD` | Fulltone OCD | Gain · Tone · Type · Mode · Level | Gain 50 · Tone 50 · Type LP (LP/HP) · Mode 1 (1–2) · Level 70 | 📄 oficial |
| 4 | `MW-SD1` | BOSS SD-1 | Gain · Tone · Level | Gain 50 · Tone 50 · Level 70 | 📄 oficial |
| 5 | `MW-DS1` | BOSS DS-1 | Gain · Tone · Level | Gain 70 · Tone 50 · Level 50 | 📄 oficial |
| 6 | `MW-RAT` | ProCo RAT | Gain · Filter · Level | Gain 50 · Filter 40 · Level 60 | 📄 oficial |
| 7 | `MW-XEP` | Xotic EP Booster | Gain · Boost · Bright | Gain 50 · Boost OFF · Bright OFF | 📄 oficial |
| 8 | `MW-FACE` | Arbiter Fuzz Face | Fuzz · Level | Fuzz 90 · Level 50 | 📄 oficial |
| 9 | `MW-HRZ` | Horizon Precision Drive | Gain · Attack · Bright · Gate · Gate Mode · Level | Gain 20 · Attack 3 (1–6) · Bright 50 · Gate 0 · Gate Mode 1 (1–2) · Level 100 | 📄 oficial |
| 10 | `MW-EQP` | EarthQuaker Plumes | Gain · Tone · Level · Mode | Gain 0 · Tone 50 · Level 100 · Mode 1 (1–3) | 📄 oficial |
| 11 | `MW-MUFF` | EHX Big Muff Pi | Sustain · Tone · Level | Sustain 80 · Tone 50 · Level 50 | 📄 oficial |
| 12 | `MW-B7000` | Darkglass B7K (baixo) | Gain · Level · Blend · Grunt · Attack · Master · Bass · LoMid Freq · LoMid · HiMid Freq · HiMid · Treble |  | 📄 oficial |

### DS · capturas AM4 (40), depois dos MW

**Parâmetros de todas as capturas:** Gain · Level · Bass · Middle · Treble · Reso · Pres · Bright (✔ aparelho). **Capturas NÃO têm Tone. Equivalente do Tone = Treble (e Bright).** Valores neutros: neutro: Bass/Middle/Treble 50 · Reso 0 · Pres 50 · Bright 100.

| Na tela | Baseado em |
|---|---|
| `1BLUES_OD` | Ibanez BD-2 Blues Driver |
| `2TS8` | Ibanez TS808 Tube Screamer |
| `3DS1` | BOSS DS-1 Distortion |
| `4DS2` | BOSS DS-2 Turbo Distortion, an upgraded version of the BOSS DS-1 |
| `5M-VAVE_OD` | M-VAVE Custom OD |
| `6M-VAVE_DS` | M-VAVE Custom DS |
| `7M-VAVE_TS1` | M-VAVE TS808 Clonerecreation of the original TS808, capturing its classic tube-style core |
| `8M-VAVE_TS2` | M-VAVE TS9 Cloneupgraded TS9 recreation with higher gain, pronounced mids for better cut, and enhanced high-end detail |
| `9SUPA_1` | Xotic EP Booster Original |
| `10SUPA_2` | Xotic EP Booster Upgrade, SUPA_1 Advanced Edition |
| `11RAT` | Pro Co RAT 2 |
| `12RAT_BT` | Pro Co RAT 2 + Mod |
| `13JHS_1` | JHS Morning Glory V1 |
| `14JHS_2` | JHS Angry Charlie V3 |
| `15MT_1` | BOSS MT-2 Metal Zone Simplified Edition |
| `16MT_2` | BOSS MT-2 Metal Zone |
| `17TDS` | TC Electronic Darkglass Ultra (Guitar Version) |
| `18XC_DS` | Extreme Caliber DS (Heavy Custom) |
| `19QC_DS` | Boss QC-10 + DS-1 Mod |
| `20HIGAIN` | Friedman BE-OD Clone |
| `21M-BOOSTER` | Marshall BB-2 Booster |
| `22TS-9` | Ibanez TS9 Tube Screamer |
| `23BIG-DR` | Big Muff Pi Edition |
| `24CL_BOOST` | Cleanslate Booster |
| `25BD` | Ibanez BD-2 Blues Driver Lite Edition |
| `26M90S` | Marshall JCM900 Amp Sim DS |
| `27M2000` | Marshall JCM2000 Amp Sim DS |
| `28DS800` | BOSS DS-800 Distortion |
| `29DS900` | BOSS DS-900 Pro |
| `30MAR-DS` | Marshall Vintage Modern Amp Sim DS |
| `31BOG_DS` | Bogner Uberschall Amp Sim DS |
| `32SONDO` | Sunn O Custom DS (Heavy Collaboration) |
| `33MID-BOST` | BBE Midboost Pro |
| `34RED_DS` | Red Witch Fuzz/DS Combo |
| `35MODEN_DS` | Modern Metal DS Custom |
| `36SuperOD` | Maxon Super OD-9 |
| `37BLUES_DR` | Fender Blues Deluxe Amp Sim OD |
| `38Black-BOX` | Blackstar HT-Drive Clone |
| `39BIG-MUFF` | Electro-Harmonix Big Muff Pi Boost |
| `40PLX` | Lexicon PLX Mod |

## AMP (120)

> 120 capturas: 1–100 guitarra, 101–120 baixo (_BS). Neutro: Reso 0 (padrão desde V075) · Pres 50 · Bright 100. Capturas importadas aparecem como "PC AMP".

**Parâmetros de todos os AMP:** Gain · Level · Bass · Middle · Treble · Reso · Pres · Bright (✔ aparelho).

| Na tela | Baseado em |
|---|---|
| `1J120_CL` | Roland JC-120 Jazz Chorus |
| `2J900_OD` | Marshall JCM 900 |
| `3J900_DS` | Marshall JCM 900 |
| `4J900_HV` | Marshall JCM 900 |
| `5M_BLUES` | BOSS BD-2 Blues Driver |
| `6HORIZON` | Horizon Devices |
| `7M-VAVE_DS` | M-VAVE DS |
| `8ROOM40` | MPF Sounds Room |
| `9FD1_BR` | Fender 65 Twin Reverb |
| `10JOY_OD` | JOYO JF-01 Vintage Overdrive |
| `11M-VAVE_TS3` | M-VAVE TS |
| `12MT100 LEAD` | PRS Mark Tremonti MT100 |
| `13RAT_CL` | Pro Co RAT |
| `14RAT_CR` | Pro Co RAT |
| `15RAT_DS` | Pro Co RAT |
| `16MES_RED` | Mesa Boogie Rectifier |
| `17FD_CH1` | Fender 65 Twin Reverb |
| `18FD_CH1_HOT` | Fender 65 Twin Reverb |
| `19MT80 CL` | PRS MT80 Clean |
| `20M_SUPER OD` | BOSS SD-1 Super OverDrive |
| `21J800_CL_196` | Marshall JCM 800 (paired with 1960 cabinet) |
| `22J800_CL_AMP` | Marshall JCM 800 (amp head direct output) |
| `23J800_OD` | Marshall JCM 800 |
| `24J800_DS` | Marshall JCM 800 |
| `25JOHNS_CH1` | Mesa Boogie JP-2C John Petrucci |
| `26DARK_OD` | TC Electronic Dark Matter |
| `27DARK_OD2` | TC Electronic Dark Matter |
| `28DARK_DS` | TC Electronic Dark Matter |
| `29VXO_CL` | VOX AC30 |
| `30VXO_OD` | VOX AC30 |
| `31VXO_OD2` | VOX AC30 |
| `32VXO_OD3` | VOX AC30 |
| `33OR_CL` | Rockerverb 100 MKIII |
| `34OR_CRUNCH` | Rockerverb 100 MKIII |
| `35HIGIAN` | Mesa Boogie JP-2C John Petrucci |
| `36HIGIAN_RED` | Mesa Boogie Rectifier |
| `37COOL_CL` | COOLMUSIC Unique-25R |
| `38JVMcrunch` | Marshall JVM410H |
| `39JV410_BOOST` | Marshall JVM410H |
| `40AXE` | Danelectro Wasabi AX-1 |
| `41MES_CH1` | Mesa Boogie Lonestar |
| `42M-VAVE_DS3` | M-VAVE DS |
| `43M-VAVE_DS4` | M-VAVE DS |
| `44M-VAVE LEAD` | M-VAVE DS.Lead-style distortion, smooth high frequency, long sustain, moderate grit, suitable for guitar solos. |
| `45LANY_CH1` | Laney Ironheart IRT60H |
| `46LANY_CH1_BR` | Laney Ironheart IRT60H |
| `47LANY_CH2_OD` | Laney Ironheart IRT60H |
| `48LANY_CH3_DS` | Laney Ironheart IRT60H |
| `49ROLANS_CL` | BOSS Katana |
| `50ROLANS_DS` | BOSS Katana |
| `51ROLANS_TDS` | BOSS Katana |
| `52BOOSS_METEL` | BOSS Metal Zone |
| `53J900_CH1` | Marshall JCM 900 |
| `54J900_CH2` | Marshall JCM 900 |
| `55JVM_OD_FG` | Marshall JVM205H+1960A 412 |
| `56JVM_DS_FG` | Marshall JVM205H+1960A 412 |
| `57RADAL_CL_FG` | Randall RG80+Mesa Boogie 412 |
| `58RADAL_DS` | Randall RG80 |
| `59RADAL_TDS` | Randall RG80 |
| `60RADAL_HDS` | Randall RG80 |
| `61DUMBLE_FG` | Dumble Special+1960A 412 |
| `62JAZZ_OD` | Dumble Borderline Special |
| `63M-VAVE_TS1` | M-VAVE TS |
| `64M-VAVE_TS2` | M-VAVE TS |
| `65EHV5150_CH1` | EVH 5150 |
| `66EHV5150_CH2` | EVH 5150 |
| `67EHV5150_DS` | EVH 5150 |
| `68EHV5150_MT` | EVH 5150 |
| `69XC_CL` | Bogner XTC Ecstasy |
| `70XC_OD` | Bogner XTC Ecstasy |
| `71XC_DS` | Bogner XTC Ecstasy |
| `72XC_HV` | Bogner XTC Ecstasy |
| `73J2000_CL_FG` | Marshall JCM2000+1960A 412 |
| `74J2000_CR_FG` | Marshall JCM2000+1960A 412 |
| `75J2000_TR_FG` | Marshall JCM2000+1960A 412 |
| `76J2000_DS_FG` | Marshall JCM2000+1960A 412 |
| `77J900_CL_57` | Marshall JCM 900 |
| `78J900_DS_57` | Marshall JCM 900 |
| `79MAR_METEL` | Marshall 2555 Silver Jubilee |
| `80MAR_HV` | Marshall 2555 Silver Jubilee |
| `81WS_JZCL_57` | Wangs VT-20 |
| `82OR_CL_ECM` | Orange Micro Terror |
| `83OR_CRUNCH` | Orange Micro Terror |
| `84OR_SWEET` | Orange Micro Terror |
| `85BOG_LEAD` | Bogner Shiva |
| `86BOG_LEAD2` | Bogner Shiva |
| `87BOG_LEAD3` | Bogner Shiva |
| `88BOG_SOLO` | Bogner Shiva |
| `89MATTER_DS` | TC Electronic Dark Matter Distortion |
| `90UK_DS` | Marshall DSL Overdrive |
| `91JHS_DS` | JHS 3 Series Distortion |
| `92JHS_TDS` | JHS 3 Series Distortion |
| `93M-VAVE_HOT` | M-VAVE OD |
| `94M-VAVE_RED` | M-VAVE OD |
| `95M-VAVE_MT` | M-VAVE OD |
| `96M-VAVE_BST` | M-VAVE TS |
| `97MES_CH2_57` | Mesa Boogie Triple Rectifier |
| `98MES_CH2_AMP` | Mesa Boogie Triple Rectifier |
| `99MES_CH3_57` | Mesa Boogie Triple Rectifier |
| `100MES_CH3_AM` | Mesa Boogie Triple Rectifier |
| `101AgDb750_BS` | Aguilar DB750 |
| `102ApSVT_BS` | AMPEG SVT400T |
| `103DgM900_BS` | Darkglass Microtubes 900 |
| `104FenRum_BS` | Fender Rumble100 |
| `105GkF550_BS` | Gallien-Krueger Fusion 550 |
| `106HkeHd50_BS` | Hartke HD50 |
| `107MarkLm_BS` | Markbass Little Mark 250 |
| `108OrgAd_BS` | Orange AD200B |
| `109PjBuddy_BS` | Phil Jones Buddy |
| `110RolDb_BS` | Roland D-Bass210 |
| `111Mb400C1_BS` | Mesa Boogie 400+Ch1 |
| `112Mb400C2_BS` | Mesa Boogie 400+Ch2 |
| `113DgXu_BS` | Darkglass X Ultra |
| `114ApSp_BS` | Ampeg SVT-CL |
| `115Mar50_BS` | Marshall Super Bass |
| `116Mark500_BS` | Markbass TTE500 |
| `117PjbCub_BS` | Phil Jones Cub 100 |
| `118Tc21Vt_BS` | Tech21 VT Bass 500 |
| `119WatMod_BS` | Hiwatt DR103Mod |
| `120GKL800_BS` | Gallien Krueger 800RB |

## CAB (100)

> 100 IRs: 1–80 guitarra, 81–100 baixo. O app NÃO mostra IR Mix. Exemplo na tela: Level 68 · Low Cut 20 · High Cut 11.7K.

**Parâmetros de todos os CAB:** Level · Low Cut · High Cut (✔ tela).

| Na tela | Gabinete / falante / microfone |
|---|---|
| `1AC-SeVin` | AC SEVIN-Celestion Vintage 30 with MD421 |
| `2JVM_1960_57` | Marshall 1960A-JVM410 with SM57 |
| `3JVM_G12_ECM` | Marshall 1960A-Celestion G12 Vintage 30 with MD421 |
| `4DELUXE REV` | Fender Deluxe Twin Reverb with U87 |
| `5BOG_57` | Bogner Straight-Celestion Vintage 30 with SM57 |
| `6FD120_7B` | FenderMD421 |
| `7HESS_212DM` | HESS Dual Vintage with MD421 |
| `8HESS_212VTY` | HESS Vintage with MD421 |
| `9HIW412SWF` | Hiwatt with SM57 |
| `10MAR1960_412` | Marshall 1960A Angled with M160 |
| `11MESA_412_57` | Mesa Boogie Recto Standard OS Straight with SM57 |
| `12MESA_412_EC` | Mesa Boogie Recto Standard OS Straight with MD421 |
| `13WANGS112_EC` | WANGS GS112-Celestion Vintage 30 with MD421 |
| `14WANGS212_EC` | WANGS GS212-Celestion Vintage 30 with MD421 |
| `15V30_MC834` | Celestion Vintage 30 with MC834 |
| `16V30_MD421` | Celestion Vintage 30 with MD421 |
| `17VOX_AC30` | VOX AC30 -Celestion Blue with U87 |
| `18FD_TW1971` | Fender Twin Reverb 1971 with U87 |
| `19FD_TW1980` | Fender Twin Reverb 1980 with U87 |
| `20FD_TW1988` | Fender Twin Reverb 1988 with U87 |
| `21FD_TW2000` | Fender Twin Reverb 2000 with U87 |
| `22M160_Center` | Center Standard-Celestion Vintage 30 with M160 |
| `23MD421_Cente` | Center Standard-Celestion Vintage 30 with MD421 |
| `24Chug_L` | Marshall 1960A + Mesa Boogie Recto with M160 |
| `25Chug_R` | Marshall 1960A + Mesa Boogie Recto with M160 |
| `26EV_MIX_B` | Electro-Voice with MD421 |
| `27G12-EVH` | EVH-Celestion G12 with SM57 |
| `28G12-EVH_CT` | EVH-Celestion G12 with U87 |
| `29G12-EVH_i5` | EVH-Celestion G12 with MC834 |
| `30G12-EVH_m16` | EVH-Celestion G12 with M160 |
| `31Marshall_Bo` | Marshall Standard with SM57 |
| `32BGN412V30` | Bogner Straight-Celestion Vintage 30 with SM57 |
| `33MESA_LS` | Mesa Boogie Low Gain with SM57 |
| `34MESA_CS` | Mesa Boogie with SM57 |
| `35MESA_HS` | Mesa Boogie High Gain with SM57 |
| `36Recto_112` | Mesa Boogie Recto with SM57 |
| `37FRMAN112` | Friedman-Celestion Vintage 30 with SM57 |
| `38OR_112` | Orange with SM57 |
| `39HIFI_OK` | HIFI Full Frequency with M160 |
| `40Ranll_412` | Randall Straight with SM57 |
| `41OR_V30_212` | Orange-Celestion Vintage 30 with SM57 |
| `42OR_G75_212` | Orange Guitar-Celestion G75 with MD421 |
| `43RE_SUPER_41` | RE Super with SM57 |
| `44EGNL01_412` | Engel with SM57 |
| `45EGNL02_412` | Engel with SM57 |
| `46EGNL03_412` | Engel with MD421 |
| `47MeOSick-II` | Mesa Boogie OSick-II with SM57 |
| `48MeOSick-III` | Mesa Boogie OSick-III with SM57 |
| `49MesaOSick-I` | Mesa Boogie OSick-I with SM57 |
| `50SoldHor` | Soldano Hot Rod with SM57 |
| `51SoldSC412` | Soldano SC412 with SM57 |
| `52AC-SeTV20` | AC-SEVIN TV20 with MD421 |
| `53Pey5150` | Peavey 5150 with SM57 |
| `54MRSH03` | Marshall classic with SM57 |
| `55VA5153` | EVH 5153 with SM57 |
| `56AC-EmG212` | AC-EmG with MD421 |
| `57AC-Se210` | AC-SEVIN with MD421 |
| `58CeleAt` | Celestion Vintage 30 Artist with SM57 |
| `59AC-SeGol` | AC-SEVIN Gold-Celestion Gold with U87 |
| `60AC-CateEx` | AC-Cateline Extreme with MD421 |
| `61AC-CateFw` | AC-Cateline Fw with MD421 |
| `62DieV30` | DiezelVintage 30 with SM57 |
| `63EAGLProV30s` | Eagle Pro V30s-Celestion Vintage 30 with SM57 |
| `64Sperimental` | Experimental with MD421 |
| `65Peavey115` | Peavey with SM57 |
| `66Peavey112` | Peavey with SM57 |
| `67VxAc15` | VOX AC15 with U87 |
| `68FimanVt` | Friedman Vintage with M160 |
| `69FenDeluX` | Celestion Vintage 30 with MD421 |
| `70FenProJ` | Fender Pro Junior with MD421 |
| `71Alton212` | Alton with SM57 |
| `72OgP412` | Orange PPC with SM57 |
| `73OgV30` | Orange-Celestion Vintage 30 with SM57 |
| `74HaBtonV` | HABTONV with M160 |
| `75MarMfour` | Marshall MF4 with SM57 |
| `76Elctrovoice` | Electro-Voice with SM57 |
| `77J120Rolnd` | Roland JC-120 Jazz Chorus with SM57 |
| `78MessOS` | Mesa Boogie OS with SM57 |
| `79Mar60AV` | Marshall with SM57 |
| `80WS212_57` | WANGS with SM57 |
| `81Agula410` | Aguilar DB 410 with MD421 |
| `82AmpgSVT410` | Ampeg Heritage SVT-410HLF with SM57 |
| `83AmpgSVT810` | Ampeg Heritage SVT-810HLF with MD421 |
| `84AshB115` | Ashdown ABM 115H with MD421 |
| `85Bareface110` | Barefaced 110 with MD421 |
| `86Bstert115` | Blackstar Unity Elite 115 with MD421 |
| `87DavEendD410` | Eden Electronics David Series 410 with MD421 |
| `88DgD210C` | Darkglass DG-210C with MD421 |
| `89DgDG212N` | Darkglass DG212N with MD421 |
| `90FdBman410` | Fender Bassman 410 with SM57 |
| `91FdBmanSf210` | Fender Bassman Silverface 210 with SM57 |
| `92GKRB410A` | GK 410RBH 410 with MD421 |
| `93GKRB410B` | GK 410RBH 410 with MD421 |
| `94Hark410` | Hartke 410XL with MD421 |
| `95MbSubway210` | MesaBoogie Subway 210 with MD421 |
| `96OgOBC212` | Orange OBC212 with M160 |
| `97Pey115` | Peavey MAX 115 with SM57 |
| `98RanRB100` | Randall RB100 with SM57 |
| `99SR115` | SWR WorkingPro 115 with MD421 |
| `100Tace412` | Trace Elliot with SM57 |

## EQ (3)

| # | Nome na tela | Parâmetros (ordem da tela) | Padrão / faixa / nota | Status |
|---|---|---|---|---|
| 1 | `Guitar EQ 6` | 100Hz · 200Hz · 400Hz · 800Hz · 1.6kHz · 3.2kHz | todos: dB, 0.0 = neutro · A tela mostra "100Hz" com valor 0.0 (dB). | 📄 oficial |
| 2 | `Bass EQ 7` | 50Hz · 120Hz · 400Hz · 500Hz · 800Hz · 4.5kHz · 10kHz | Bandas do PDF; 400 e 500 Hz juntas é estranho. Conferir na tela. | ❓ conferir |
| 3 | `Normal EQ 10` | 31.25Hz · 62.5Hz · 125Hz · 250Hz · 500Hz · 1kHz · 2kHz · 4kHz · 8kHz · 16kHz |  | 📄 oficial |

## MOD (20)

> Quase todos têm Sync (velocidade pelo BPM). Speed aparece com casa decimal (tela: 1.0).

| # | Nome na tela | Parâmetros (ordem da tela) | Padrão / faixa / nota | Status |
|---|---|---|---|---|
| 1 | `Chorus` | Speed · Depth · Mix · Sync | Speed 1.0 · Depth 50 · Mix 50 · Sync off | ✔ tela |
| 2 | `Tri Chorus` | Speed · Depth · Mix |  | 📄 oficial |
| 3 | `Flanger` | Speed · Depth · Fb · Mix |  | 📄 oficial |
| 4 | `Tri Flanger` | Speed · Depth · Fb · Mix |  | 📄 oficial |
| 5 | `Tremolo` | Speed · Depth · Level |  | 📄 oficial |
| 6 | `Tri Tremolo` | Speed · Depth |  | 📄 oficial |
| 7 | `Opto Tremolo` | Speed · Depth |  | 📄 oficial |
| 8 | `Phaser` | Speed · MidCut · Reso · Fb |  | 📄 oficial |
| 9 | `Vibrato` | Speed · Depth |  | 📄 oficial |
| 10 | `Tri Vibrato` | Speed · Depth |  | 📄 oficial |
| 11 | `Opto Vibrato` | Speed · Depth |  | 📄 oficial |
| 12 | `Univibe` | Speed · Depth · Mix |  | 📄 oficial |
| 13 | `Tri Univibe` | Speed · Depth · Mix |  | 📄 oficial |
| 14 | `Autofilter` | Speed · Min · Max · Mix · Fb |  | 📄 oficial |
| 15 | `Phaser Stereo` | Speed · Stage · Regen · Mix |  | 📄 oficial |
| 16 | `Flanger Stereo` | Speed · Depth · Regen · Mix · Jet |  | 📄 oficial |
| 17 | `Vibe Stereo` | Speed · Regen · Mix |  | 📄 oficial |
| 18 | `Chorus Stereo` | Speed · Depth · Mode · Mix |  | 📄 oficial |
| 19 | `Tremolo Stereo` | Speed · Depth · Mode |  | 📄 oficial |
| 20 | `Vibrato Stereo` | Speed · Depth · Bits · Mix |  | 📄 oficial |

## REV (18)

> 18 modelos = 9 mono + 9 "stereo" (escrito em minúsculas no app). High Pass e Low Pass aparecem como número 0–100 (tela: 60 e 65), NÃO em Hz. O Tail NÃO é do preset: fica em Glob → TAIL. Time com Sync On (tela, 08/12/2026), nesta ordem: 1/4, 1/8D, 1/4T, 1/8, 1/16D, 1/8T, 1/16, 1/32D (não existem 1/2 nem 1/4D). Com Sync Off, o Time aparece em segundos, de 0,000 a 2,000.

**Parâmetros comuns (ordem da tela):** Decay · Mix · High Pass · Low Pass (✔ tela). Hall stereo na tela: Decay 40 · Mix 12 · High Pass 60 · Low Pass 65 · (há mais um knob abaixo, não visível no print). O PDF cita ainda Mod Depth.

| # | Nome na tela | Parâmetros extras | Status dos extras | Versão estéreo (nome exato) |
|---|---|---|---|---|
| 1 | `Room` | Mod Depth (conferido na tela em 08/12/2026 (preset 040 importado): Decay 20 · Mix 6 · High Pass 80 · Low Pass 80 · Mod Depth 40) | ✔ tela | `Room stereo` |
| 2 | `Hall` | — | — | `Hall stereo` |
| 3 | `Plate` | — | — | `Plate stereo` |
| 4 | `Spring` | Combs | 📄 oficial | `Spring stereo` |
| 5 | `Shimmer` | Tone · Pitch | 📄 oficial | `Shimmer stereo` |
| 6 | `Bloom` | Tone · Lend · Length | 📄 oficial | `Bloom stereo` |
| 7 | `Cloud` | Diff | 📄 oficial | `Cloud stereo` |
| 8 | `Lofi` | Sample Rate · Noise Level (no editor do PC: "Sample" e "Noise") | 📄 oficial | `Lofi stereo` |
| 9 | `Swell` | RiseTime (no editor do PC: "RiseT") | 📄 oficial | `Swell stereo` |

Ordem na lista do app: os 9 mono, depois os 9 com "stereo" na mesma ordem.

## DLY (27)

> 27 modelos = 13 mono + PingPong Stereo + 13 "Stereo" (com S maiúsculo). O 7º é "Tremolo" (o PDF escrevia "Termolo"). O Tail NÃO é do preset: fica em Glob → TAIL.

**Parâmetros comuns (ordem da tela):** Time · Fb · Mix · Sync (✔ tela). Clean na tela: Time 1/4 (com Sync ligado, Time vira figura musical) · Fb 32 · Mix 4 · Sync on.

| # | Nome na tela | Parâmetros extras | Status dos extras | Versão estéreo (nome exato) |
|---|---|---|---|---|
| 1 | `Clean` | — | — | `Clean Stereo` |
| 2 | `Modern` | Mod | 📄 oficial | `Modern Stereo` |
| 3 | `Echo` | — | — | `Echo Stereo` |
| 4 | `Analog` | — | — | `Analog Stereo` |
| 5 | `Duck` | Release · Speed · Depth | 📄 oficial | `Duck Stereo` |
| 6 | `Dtype` | Grit · Speed · Depth | 📄 oficial | `Dtype Stereo` |
| 7 | `Tremolo` | Pattern · Speed · Depth | 📄 oficial | `Tremolo Stereo` |
| 8 | `Filter` | Filter · Speed · Depth | 📄 oficial | `Filter Stereo` |
| 9 | `Dual` | T-Mode · Speed · Depth | 📄 oficial | `Dual Stereo` |
| 10 | `Lofi` | Grit · Speed · Depth | 📄 oficial | `Lofi Stereo` |
| 11 | `Pattern` | Pattern · Speed · Depth (V076 corrigiu travamento do Pattern mono) | 📄 oficial | `Pattern Stereo` |
| 12 | `Ice` | Pitch · Mod | 📄 oficial | `Ice Stereo` |
| 13 | `Reverse` | Phaser | 📄 oficial | `Reverse Stereo` |
| 14 | `PingPong Stereo` | — | — | (já é estéreo) |

Ordem na lista do app: os 13 mono, depois `PingPong Stereo`, depois os 13 com "Stereo" na mesma ordem.

## VOL (1)

| # | Nome na tela | Parâmetros (ordem da tela) | Padrão / faixa / nota | Status |
|---|---|---|---|---|
| 1 | `VOL` | VOL | VOL 100 · normalmente ligado ao Pedal 1 A | ✔ tela |

## Telas globais (não são do preset)

Tudo abaixo vale para a pedaleira inteira, não para um preset. **Não coloque isto numa ficha de preset como se fosse do preset.**

**Glob → PEDAL-1**

- A/B Convert: OFF / ON
- Sync: OFF / ON
- Pedal State: A / B

**Glob → PEDAL-2**

- Pedal State: A / B

**Glob → TAIL (global, vale para todos os presets)**

- Delay: OFF / Auto / Force
- Reverb: OFF / Auto / Force

**Glob → OTHER**

- RCH: Nor / Dry / NoCAB
- USB Audio: NOR / NO / RESAMPLE / DRY
- BT&USB VOL: 0–100
- USB REC VOL: 0–100
- P1 Toe Switch: None / Resume / Disable
- P2 Toe Switch: None / Resume / Disable

**EQ global (aba EQ)**

- EQ liga/desliga
- LC (low cut): OFF ou frequência
- HC (high cut): OFF ou frequência
- 4 bandas paramétricas P1–P4: Freq (padrão 100 / 750 / 1.6k / 4.0k) · Q (padrão 0.7) · Gain (dB, ±20)
- Share EQ / Import EQ

**Looper**

- Rec Vol 0–100
- Play Vol 0–100
- Auto Rec: OFF / ONCE / HOLD
- Auto Gate (número)
- POS: HEAD / TAIL
- Drum Sync: OFF / ON-1 / ON-2

**Drum**

- Play Drum
- VOL 0–100
- Drum BPM (TAP)
- Bpm Sync: off / on

## Regras para montar presets (o que esta base corrigiu)

1. **Use o nome exato da tela.** Capturas sempre com o número na frente: `33MID-BOST`, `100MES_CH3_AM`, `12MESA_412_EC`.
2. **GATE tem 8 modelos.** "AI Ms Gate Gen2" não existe.
3. **Compress:** os knobs são **Sustain · Attack · Level · Blend** (não "Wet Level").
4. **AI Gate / AI Ms Gate:** Gate · Bias · Detect. Bias padrão **0**; Detect **Input** ou **PreGate**.
5. **REV High Pass / Low Pass são números de 0 a 100** na tela, não Hz. Não escreva "HP 200 Hz · LP 5 kHz": escreva o número (ex.: High Pass 60 · Low Pass 65).
6. **Tail não é do preset.** É global: Glob → TAIL → Delay / Reverb (OFF · Auto · Force).
7. **DLY:** Time · Fb · Mix · Sync. Com Sync ligado, Time vira figura (1/4, 1/8…). O 7º modelo é **Tremolo** (não "Termolo").
8. **CAB:** só Level · Low Cut · High Cut (Hz). O app não tem IR Mix.
9. **Capturas (DS e AMP) não têm Tone.** Só os MW-xxx têm.
10. Parâmetro marcado ❓: confira na tela antes de usar.

## Checklist: prints que ainda faltam (só o necessário)

Para tirar as últimas dúvidas, abra o modelo no app e fotografe a tela **com todos os knobs visíveis** (role para baixo se tiver segunda linha):

- [ ] FX → `Compress Pro`: PDF: "Wet Level". Pelo Compress, a tela deve mostrar "Level". Confirmar.
- [ ] FX → `F Compress`: PDF: "Wet Level". Confirmar o nome na tela.
- [ ] GATE → `Compress Pro`: igual ao do FX
- [ ] GATE → `F Compress`: igual ao do FX
- [ ] EQ → `Bass EQ 7`: Bandas do PDF; 400 e 500 Hz juntas é estranho. Conferir na tela.
- [ ] AMP (qualquer modelo) e DS captura: a **segunda linha** de knobs (Treble · Reso · Pres · Bright)
- [ ] REV `Hall stereo`: o 5º knob (abaixo de Decay/Mix/High Pass/Low Pass)
- [ ] REV: mexa no High Pass e veja se a tela mostra número ou Hz
- [ ] FX `Pitch`, `Octave`, `Pitch shifter`, `Whammy`
- [ ] GATE `Pro Gate`, `Soft Gate`
- [ ] DS `MW-808`, `MW-HRZ`, `MW-OCD` (os MW mais usados)
- [ ] DLY `Duck`, `Dtype`, `Analog Stereo`; REV `Plate`, `Shimmer`, `Swell`

## Nomes que não aparecem no editor do PC

O editor M-EFCS usa rótulos próprios (às vezes abreviados). Estes nomes vêm do PDF oficial e não foram achados no editor. Trate como "confira na tela":

- DS: parâmetro "Gate Mode"
- DS: parâmetro "HiMid Freq"
- DS: parâmetro "LoMid Freq"
- FX: parâmetro "Dry Level"
- FX: parâmetro "High Level"
- FX: parâmetro "Low Level"
- REV: parâmetro "Mod Depth"
