# 07a · Lista de modelos de fábrica: DS, AMP e CAB

Estas listas foram **extraídas dos arquivos de fábrica que o editor M-EFCS usa para restaurar a pedaleira** (`Downloads/M-EFCS/.../resources/bin/mk300/`). Existem **dois conjuntos de fábrica**:

- **Conjunto AM3** (`mk300_am3_ampCab.bin`): o conjunto original. Os nomes são códigos curtos (ex.: `OD-KlonC` = Klon Centaur, `DS-EV5150Com` = EVH 5150).
- **Conjunto AM4** (`mk300_am4_ampCab.bin`): o conjunto mais novo, com capturas AM4 (V063+). É instalado pelo "major update" / "Restore AM4 Amp/Cab" no editor.

**Qual está na sua pedaleira?** Abra o módulo AMP: se os nomes forem do tipo `J800_CL_AMP`, `MES_CH1`, `EHV5150_CH1`, é o AM4; se forem do tipo `CL-Fen65`, `DS-MarJ900+`, é o AM3. O editor permite trocar com **Restore AM3 Amp/Cab** ou **Restore AM4 Amp/Cab**, e também tem os conjuntos **Choptones** e **NAM**.

> Importante: os slots são **substituíveis**. Ao importar uma captura ou IR sua para um slot, o nome muda. Desde a V064, o teste pelo PC cria entradas "PC AMP / PC DS / PC CAB" sem sobrescrever a lista.
> Como ler os nomes: `CL` = clean, `OD` = overdrive/crunch, `DS` = distorção, `FZ` = fuzz, `BT` = booster, prefixo `B…` / sufixo `_BS` / `Bass…` = baixo, `AC-` = violão, `FG`/`57`/`ECM`/`AMP` = variações de captura (microfone, "full rig" etc.), `+` = versão com mais ganho.
> Os 12 drives **MW-xxx** (V073) entram como modelos extras do DS. Veja [06](06-efeitos-e-parametros.md).

## Como decifrar os nomes (pistas)

| Código | Provável referência |
|---|---|
| Fen / FD / FenBM / FenTwed / FenDvCom | Fender (Bassman, Twin, Deluxe, Princeton, Tweed…) |
| Mar / MAR / JVM / J800 / J900 / J2000 / Plx / PLX | Marshall (Plexi, JCM800, JCM900, JCM2000, JVM) |
| Mess / Mesa / MES / Recto | Mesa/Boogie (Mark, Rectifier, Lone Star…) |
| Bog / BOG | Bogner |
| Sold / SOL | Soldano |
| Eng / ENG | Engl |
| Pey / EV5150 / EHV5150 | Peavey 5150 / EVH 5150 |
| Die | Diezel |
| Fman / FRMAN | Friedman |
| Og / OR | Orange |
| Vx / VXO / UKC30 / AC30 | Vox AC30/AC15 |
| J120 / JC120 | Roland JC-120 |
| Dum / DUMBLE | Dumble |
| Mat / MATTER | Matchless |
| Sur | Suhr |
| Ranll | Randall |
| Lny / LANY | Laney |
| TwoR / Two-Rock | Two-Rock |
| Ag / Ampg / AG / Ap SVT | Ampeg (baixo) |
| GK | Gallien-Krueger (baixo) |
| Dark / Dg | Darkglass (baixo) |
| KlonC / GOLD | Klon Centaur |
| TS / TSTenn / TS8 / TS-9 / Eight0E | Ibanez Tube Screamer |
| ProRat / RAT | ProCo RAT |
| BigMff / BIG-MUFF | Big Muff |
| JHS | Pedais JHS |

*As referências acima são interpretações dos nomes, não uma lista oficial da M-VAVE.*

## Conjunto AM4 (atual): com a referência oficial de cada modelo

> **Conferido em 06/12/2026** (firmware V076, M-EFCS de 04/12/2026 e a própria pedaleira): os **40 DS, 120 AMP e 100 CAB** abaixo estão na mesma ordem e com os mesmos nomes da tela. O CAB nº 1 é `AC-SeVin` e o nº 100 é `Tace412`.
>
> **Como os nomes aparecem na tela:** com o **número na frente**, colado ao nome (`3DS1`, `32BGN412V30`, `88BOG_SOLO`). Para achar um modelo, procure pelo **número**. A tela guarda no máximo **13 caracteres** contando o número, então alguns nomes aparecem **cortados**:
>
> | Nome completo | Na tela |
> |---|---|
> | J800_CL_1960 (AMP 21) | `21J800_CL_196` |
> | MES_CH3_AMP (AMP 100) | `100MES_CH3_AM` |
> | MESA_412_ECM (CAB 12) | `12MESA_412_EC` |
> | WANGS112_ECM (CAB 13) | `13WANGS112_EC` |
> | WANGS212_ECM (CAB 14) | `14WANGS212_EC` |
> | MD421_Center (CAB 23) | `23MD421_Cente` |
> | G12-EVH_m160 (CAB 30) | `30G12-EVH_m16` |
> | Marshall_Box (CAB 31) | `31Marshall_Bo` |
> | RE_SUPER_412 (CAB 43) | `43RE_SUPER_41` |
>
> Os 12 **MW-xxx** não estão nesta lista, porque vêm do firmware (V073), e não do arquivo de fábrica do editor.

Os textos "Baseado em" e "Característica" vêm do documento oficial **MK-300 Effects Description** (março/2026, `referencias-oficiais/MK-300 Effects Description (oficial).pdf`). Eles foram mantidos em inglês, como no original. O campo "Tipo" (clean/overdrive/distortion) está no PDF.

### DS (40) – AM4

> Estes 40 são **capturas**: os parâmetros são **Gain · Level · Bass · Middle · Treble · Reso · Pres · Bright** (sem Tone). Na tela aparecem com o número na frente (ex.: `3DS1`). Só os 12 **MW-xxx** têm Tone. Veja [06](06-efeitos-e-parametros.md).

| # | Nome | Baseado em | Característica (texto oficial, EN) |
|---|---|---|---|
| 1 | BLUES_OD | Ibanez BD-2 Blues Driver | A classic blues-style overdrive with a warm, smooth tone. Excellent dynamic response at low gain,natural breakup, ideal for rhythm and lead playing in blues and classic rock. |
| 2 | TS8 | Ibanez TS808 Tube Screamer | A faithful recreation of theclassic TS808 tube-style overdrive, featuring prominent, sweet, and transparent mids. Moderate gain, suitable for lead overdrive or as a boost to enhance the amp's distortion character. |
| 3 | DS1 | BOSS DS-1 Distortion | A classic Japanese high-gain distortion with a tight, aggressive tone. Bright and sharp in the upper mids and highs, with direct dynamic response, perfect for punk, classic rock, and hard rock rhythm guitar. |
| 4 | DS2 | BOSS DS-2 Turbo Distortion, an upgraded version of the BOSS DS-1 | Features dual modes: Normal and Turbo. Turbo mode delivers higher gain, longer sustain, and brighter highs, ideal for high-gain rhythms and light metal. |
| 5 | M-VAVE_OD | M-VAVE Custom OD | M-VAVE's original classic overdrive, balanced and smooth with no exaggerated frequency emphasis. Wide gain range, great value, versatile for pop, rock, and easy to pair with other pedals. |
| 6 | M-VAVE_DS | M-VAVE Custom DS | M-VAVE's original medium-gain distortion, tight and solid with moderate dynamics. Natural transition between lows and highs without harshness, suitable for pop-rock and light metal rhythm and simple leads. |
| 7 | M-VAVE_TS1 | M-VAVE TS808 Clonerecreation of the original TS808, capturing its classic tube-style core | Lower gain for a smoother response, warm mids, great as an amp boost or light-overdrive lead. |
| 8 | M-VAVE_TS2 | M-VAVE TS9 Cloneupgraded TS9 recreation with higher gain, pronounced mids for better cut, and enhanced high-end detail | Perfect for rock lead solos and boosting, also works as a high-gain overdrive on its own. |
| 9 | SUPA_1 | Xotic EP Booster Original | A classic clean boost that enhances only volume and dynamics without coloration, preserving your core tone. Ideal for pushing amp breakup and balancing section volumes. |
| 10 | SUPA_2 | Xotic EP Booster Upgrade, SUPA_1 Advanced Edition | Adds subtle warm coloring, boosts volume while thickening the mids, retaining clear highs. Works as both a clean boost and gentle tone shaper for lead solos. |
| 11 | RAT | Pro Co RAT 2 | A classic "Rat" distortion clone, blending fuzz and distortion for a raw character. Strong mid-high grit, sensitive dynamics, and variable breakup via guitar volume. Suits alternative, garage, and hard rock.  |
| 12 | RAT_BT | Pro Co RAT 2 + Mod | A modified RAT 2 with a built-in clean boost. One-touch enhancement of cut and volume fortones onstage. |
| 13 | JHS_1 | JHS Morning Glory V1 | JHS's iconic low-gain overdrive, warm and transparent, preserving guitar dynamics and detail withgentle breakup. Great for fingerstyle, arpeggios, and light rock rhythm. |
| 14 | JHS_2 | JHS Angry Charlie V3 | JHS's medium-to-high-gain distortion, smooth and full with long, smooth sustain and balanced lowsand highs. Perfect for rock and melodic metal leads, as well as high-gain rhythms. |
| 15 | MT_1 | BOSS MT-2 Metal Zone Simplified Edition | A streamlined version of the legendary MT-2 metal distortion. High-gain and tight, solid lows, slightly emphasized mids, simple controls. Suits heavy metal and thrash rhythm guitar. |
| 16 | MT_2 | BOSS MT-2 Metal Zone | A faithful recreation of the Japanese metal distortion benchmark. Ultra-high gain with widefrequency response, independent low and high controls, aggressive and sharp. For all styles of heavy metal, metalcore, and thrash. |
| 17 | TDS | TC Electronic Darkglass Ultra (Guitar Version) | Modern high-gain distortion, tight and sharp, with bright, detailed highs and moderate sustain. Ideal for fast rhythms and tapping in nu-metal and progressive metal. |
| 18 | XC_DS | Extreme Caliber DS (Heavy Custom) | Extreme high-gain distortion for heavy styles. Ultra-high output, deep, thick lows, extremely long sustain, compressed mids. For death metal, hardcore, djent, and extreme genres. |
| 19 | QC_DS | Boss QC-10 + DS-1 Mod | High-gain distortion with noise-reduction optimization, modified from the DS-1. Built-in light noise circuit for quiet, clean distortion, balancing tone and stage practicality for live performance. |
| 20 | HIGAIN | Friedman BE-OD Clone | All-around high-gain distortion with an extremely wide gain range, covering hard rock to heavy metal. Balanced, versatile, and responsive. Suits many rock and metal styles. |
| 21 | M-BOOSTER | Marshall BB-2 Booster | Genuine Marshall-style boost with subtle British distortion coloring. Adds volume and thickness, perfect for British rock and hard rock, especially for pushing amplifiers. |
| 22 | TS-9 | Ibanez TS9 Tube Screamer | A classic TS9 tube-style overdrive. Brighter highs and slightly tighter mids than the TS808, more open tone, wide gain range. Dual-use as boost or lead, versatile for rock. |
| 23 | BIG-DR | Big Muff Pi Edition | A distortion-focused version of the Electro-Harmonix Big Muff Pi, with reduced fuzz and enhanced distortion character. Full, expansive tone with long sustain, ideal for classic rock and psychedelic rock leads.  |
| 24 | CL_BOOST | Cleanslate Booster | The benchmark pure clean boost, zero coloration, ultra-high-fidelity signal enhancement. Accurately preservesyour guitar's natural tone, only increasing volume and dynamics. A universal boost for all genres. |
| 25 | BD | Ibanez BD-2 Blues Driver Lite Edition | A streamlined recreation of the BD-2 blues overdrive, retaining its core warm, smooth character with simpler controls. Great for beginners and daily playing in blues and classic rock. |
| 26 | M90S | Marshall JCM900 Amp Sim DS | Marshall JCM900 amp head distortion emulation. British high-gain distortion, thick and aggressive, prominent mids, natural amp-like compression. Suits British rock and hard rock. |
| 27 | M2000 | Marshall JCM2000 Amp Sim DS | Marshall JCM2000 amp head distortion emulation. Higher gain, tighter lows, and brighter highsthan the JCM900. For British metal and high-gain hard rock. |
| 28 | DS800 | BOSS DS-800 Distortion | BOSS's premium high-gain distortion with multi-mode selection. Tight, precise tone, independent low and high controls, long sustain and great dynamics. For modern rock and metal rhythm and lead. |
| 29 | DS900 | BOSS DS-900 Pro | Professional upgraded version of the DS-800, adding noise reduction and advanced tone shaping. Refined distortion character for professional stage high-gain use. |
| 30 | MAR-DS | Marshall Vintage Modern Amp Sim DS | Emulates Marshall's Vintage Modern amp head, blending classic British distortion with modern high-gain. Warm yet cutting, covering classic rock to modern hard rock. |
| 31 | BOG_DS | Bogner Uberschall Amp Sim DS | Emulates the Bogner Uberschall amp head. Ultra-high gain, aggressive yet refined, bright highs and solid lows. Suits thrash, melodic metal, and modern metal. |
| 32 | SONDO | Sunn O Custom DS (Heavy Collaboration) | High-gain distortion designed for heavy styles. Extremely thick lows, scooped mids, long sustain, subtle reverb-like character. For drone metal, hardcore, and extreme heavy music. |
| 33 | MID-BOST | BBE Midboost Pro | Dedicated midrange boost, able to independently enhance mid frequencies for improved cut and definition. Perfect for emphasizing mids in lead solos or compensating for thin mids in guitars/amps. |
| 34 | RED_DS | Red Witch Fuzz/DS Combo | Red Witch's fuzz-distortion hybrid with warm red-style coloring. Subtle fuzz texture blended into distortion, smooth and characterful. Suits psychedelic rock and classic rock. |
| 35 | MODEN_DS | Modern Metal DS Custom | Modern high-gain distortion with sculpted highs, sharp and tight. Designed for djent, progressive metal, and nu-metal.  |
| 36 | SuperOD | Maxon Super OD-9 | Classic Maxon overdrive, with tighter lows and softer highs than TS-style pedals. Balanced tone, dual-use asboost or lead. Versatile for rock, blues, and more. |
| 37 | BLUES_DR | Fender Blues Deluxe Amp Sim OD | Emulates the Fender Blues Deluxe tube amp overdrive. Natural, warm tube-like feel, loose,organic breakup. Ideal for pure blues and country rock. |
| 38 | Black-BOX | Blackstar HT-Drive Clone | Recreation of Blackstar's tube-driven overdrive. British tube character, thick and full, prominent mids, natural amp compression. Suits British rock and hard rock. |
| 39 | BIG-MUFF | Electro-Harmonix Big Muff Pi Boost | Boost-optimized version of the classic Big Muff fuzz. Moderate gain, expansive and dynamic tone. Perfect for shaping and boosting rock leads. |
| 40 | PLX | Lexicon PLX Mod | Modified Lexicon distortion, modern digital-style, clean and precise with detailed highs. Pairs well with effects, suitable for modern rock and fusion. AMP |

Os **12 drives MW-xxx** (V073) estão em [06 · Efeitos](06-efeitos-e-parametros.md#ds--os-12-drives-mw-white-box-v073).

### AMP (120) – AM4: 1–100 guitarra, 101–120 baixo

| # | Nome | Baseado em | Característica (texto oficial, EN) |
|---|---|---|---|
| 1 | J120_CL | Roland JC-120 Jazz Chorus | Classic jazz clean tone, open and transparent soundstage, excellent stereo texture, and delicate dynamics. |
| 2 | J900_OD | Marshall JCM 900 | Classic British overdrive, clear grit, solid midrange, and natural, non-shrill distortion. |
| 3 | J900_DS | Marshall JCM 900 | Classic British distortion, moderate gain,tight timbre, and balanced sustain performance. |
| 4 | J900_HV | Marshall JCM 900 | High-gain British distortion, thick low frequency, strong impact, suitable for hard rock style. |
| 5 | M_BLUES | BOSS BD-2 Blues Driver | Classic blues overdrive, warm and mellow, rich blues flavor, and sensitive dynamic response. |
| 6 | HORIZON | Horizon Devices | Modern high-pass overdrive, clean timbre,adjustable gain range, suitable for single notes/chords. |
| 7 | M-VAVE_DS | M-VAVE DS | Compact classic distortion, prominent midrange,strong grit, suitable for rhythm guitar playing. |
| 8 | ROOM40 | MPF Sounds Room | Ambient distortion, soft and non-abrasive timbre with a slight sense of space, ideal for melodic playing. |
| 9 | FD1_BR | Fender 65 Twin Reverb | Classic American clean tone, bright and transparent, smooth high frequency, and excellent dynamic performance. |
| 10 | JOY_OD | JOYO JF-01 Vintage Overdrive | Retro American overdrive, warm and mellow, simulating the overdrive texture of classic tube amps. |
| 11 | M-VAVE_TS3 | M-VAVE TS | Classic TS-style booster overdrive, enhanced midrange, full timbre, suitable for both amp boosting and standalone use. |
| 12 | MT100 LEAD | PRS Mark Tremonti MT100 | Modern high-gain lead distortion, long sustain, smooth high frequency, perfect for solos. |
| 13 | RAT_CL | Pro Co RAT | Tube-like clean tone, solid timbre, stable low frequency, no redundant harshness, suitable for rock rhythm. |
| 14 | RAT_CR | Pro Co RAT | Classic fuzz overdrive. rough timbre, strong grit with a slight fuzz texture, rich rock flavor. |
| 15 | RAT_DS | Pro Co RAT | Classic distortion, tough timbre, sensitive dynamics, high compatibility with both high and low gain settings, versatile for various styles. |
| 16 | MES_RED | Mesa Boogie Rectifier | Classic rectifier distortion, tight high gain, thick low frequency, prominent midrange, suitable for metal style. |
| 17 | FD_CH1 | Fender 65 Twin Reverb | Standard American clean tone, mild timbre, natural dynamics, suitable for a variety of playing styles. |
| 18 | FD_CH1_HOT | Fender 65 Twin Reverb | Hot clean texture, fuller than standard clean tone with a slight edge of break-up, excellent dynamics. |
| 19 | MT80 CL | PRS MT80 Clean | Modern American clean tone, transparent, soft high frequency, moderate midrange, suitable for pop/rock.  |
| 20 | M_SUPER OD | BOSS SD-1 Super OverDrive | Classic Japanese-style overdrive, bright timbre, moderate gain, excellent for amp boosting. |
| 21 | J800_CL_1960 | Marshall JCM 800 (paired with 1960 cabinet) | British clean tone, solid timbre, full midrange, tight soundstage. |
| 22 | J800_CL_AMP | Marshall JCM 800 (amp head direct output) | Pure British clean tone, sensitive dynamics, restoring the original character of tube amps. |
| 23 | J800_OD | Marshall JCM 800 | Classic British hard overdrive, relativelyhigh gain, tough timbre, suitable for classic rock. |
| 24 | J800_DS | Marshall JCM 800 | Classic British distortion, rough timbre, strong impact, an iconic tone of 1980s rock. |
| 25 | JOHNS_CH1 | Mesa Boogie JP-2C John Petrucci | Signature clean tone, transparent and wide, excellent dynamics, smooth high frequency. |
| 26 | DARK_OD | TC Electronic Dark Matter | Dark-toned overdrive, thick midrange, stable low frequency, suitable for heavy metal rhythm guitar. |
| 27 | DARK_OD2 | TC Electronic Dark Matter | High-gain dark-toned overdrive, thicker than the basic version with fuller distortion. |
| 28 | DARK_DS | TC Electronic Dark Matter | Dark-toned distortion, tight timbre, solid low frequency, suitable for metal rhythm guitar. |
| 29 | VXO_CL | VOX AC30 | Classic British clean tone, sweet and mellow, prominent midrange, strong woody texture. |
| 30 | VXO_OD | VOX AC30 | Classic British sweet overdrive, full midrange, warm timbre, suitable for British rock/folk rock. |
| 31 | VXO_OD2 | VOX AC30 | High-gain British overdrive, richer than the basicversion, more distinct edge of break-up, and strong grit. |
| 32 | VXO_OD3 | VOX AC30 | Ultimate British overdrive, close to light distortion, thick timbre, suitable for high-dynamic playing. |
| 33 | OR_CL | Rockerverb 100 MKIII | Modern British clean tone, transparentand wide, sensitive dynamics, balanced high and low frequencies. |
| 34 | OR_CRUNCH | Rockerverb 100 MKIII | British crunch overdrive, rough timbre, clear grit, rich rock flavor. |
| 35 | HIGIAN | Mesa Boogie JP-2C John Petrucci | Signature distortion, smooth high gain, long sustain, perfect for solos. |
| 36 | HIGIAN_RED | Mesa Boogie Rectifier | Rectifier-style distortion, prominent midrange, tight timbre, suitable for metalcore/hard rock. |
| 37 | COOL_CL | COOLMUSIC Unique-25R | Portable clean tone, crisp timbre, natural dynamics, suitable for practice/small-scale gigs. |
| 38 | JVMcrunch | Marshall JVM410H | Modern British crunch overdrive, rich tonal layers, adjustable gain, suitable for various styles. |
| 39 | JV410_BOOST | Marshall JVM410H | with boost, full timbre, strong impact, excellent performance in high-gain scenarios. |
| 40 | AXE | Danelectro Wasabi AX-1 | Fun Japanese-style distortion, bright timbre, unique grit.  |
| 41 | MES_CH1 | Mesa Boogie Lonestar | Classic American clean tone, transparent and wide, excellent dynamics, suitable for country/blues. |
| 42 | M-VAVE_DS3 | M-VAVE DS | High-gain version distortion, higher gain and longer sustain than the basic version, suitable for melodic metal. |
| 43 | M-VAVE_DS4 | M-VAVE DS | Compact high-gain distortion, solid low frequency, narrowed midrange, suitable for rhythm metal. |
| 44 | M-VAVE LEAD | M-VAVE DS.Lead-style distortion, smooth high frequency, long sustain, moderate grit, suitable for guitar solos. | — |
| 45 | LANY_CH1 | Laney Ironheart IRT60H | Modern British clean tone, solid timbre, stable low frequency, sensitive dynamics. |
| 46 | LANY_CH1_BR | Laney Ironheart IRT60H | Bright clean tone, boosted high frequency, transparent timbre, suitable for melodic playing. |
| 47 | LANY_CH2_OD | Laney Ironheart IRT60H | Modern British overdrive, tough timbre, moderate gain, suitable for hard rock. |
| 48 | LANY_CH3_DS | Laney Ironheart IRT60H | High-gain British distortion, tight timbre, strong impact, suitable for heavy metal. |
| 49 | ROLANS_CL | BOSS Katana | Modern digital clean tone, crisp timbre, high adaptability, compatible with various effect pedals. |
| 50 | ROLANS_DS | BOSS Katana | Digital classic overdrive, warm timbre, adjustable gain, suitable for both practice and gigs. |
| 51 | ROLANS_TDS | BOSS Katana | Digital classic distortion, tight timbre, strong grit, versatile for various styles. |
| 52 | BOOSS_METEL | BOSS Metal Zone | Classic Japanese heavy metal distortion, high gain, prominent high and low frequencies, suitable for thrash metal/death metal. |
| 53 | J900_CH1 | Marshall JCM 900 | Channel 1 standard clean tone, classic British style, solid timbre, full midrange. |
| 54 | J900_CH2 | Marshall JCM 900 | Channel 2 bright clean tone, boosted high frequency, wider soundstage, suitable for melodic playing. |
| 55 | JVM_OD_FG | Marshall JVM205H+1960A 412 | Cabinet-matched overdrive, full timbre, wide soundstage, rich rock flavor. |
| 56 | JVM_DS_FG | Marshall JVM205H+1960A 412 | Cabinet-matched distortion, strong impact, clear grit, suitable for classic rock. |
| 57 | RADAL_CL_FG | Randall RG80+Mesa Boogie 412 | Hybrid cabinet clean tone, wide timbre, excellent dynamics, balanced high and low frequencies. |
| 58 | RADAL_DS | Randall RG80 | Classic American distortion, rough timbre, moderate gain, suitable for hard rock/southern rock. |
| 59 | RADAL_TDS | Randall RG80 | High-gain American distortion, thicker and with longer sustain than the basic version, suitable for metal styles. |
| 60 | RADAL_HDS | Randall RG80 | Ultra-high-gain distortion, tight timbre, extremely strong impact, suitable for extreme metal. |
| 61 | DUMBLE_FG | Dumble Special+1960A 412 | Classic handwired amp clean tone, transparent and silky, ultimate dynamics.  |
| 62 | JAZZ_OD | Dumble Borderline Special | Jazz-style overdrive, warm timbre, sensitive dynamics, suitable for jazz/fusion. |
| 63 | M-VAVE_TS1 | M-VAVE TS | Basic TS-style overdrive, boosted midrange, full timbre, classic booster tone, compatible with various amp heads. |
| 64 | M-VAVE_TS2 | M-VAVE TS | High-transparency TS-style overdrive, brighter and with smoother high frequency than the basic version,excellent for boosting lead tones. |
| 65 | EHV5150_CH1 | EVH 5150 | Classic American clean tone, bright timbre,dynamics, suitable for hard rock/metal intros. |
| 66 | EHV5150_CH2 | EVH 5150 | Classic American overdrive, tough timbre, strong grit, the foundation of Van Halen's iconic tone. |
| 67 | EHV5150_DS | EVH 5150 | Classic American high-gain distortion, smooth timbre, long sustain, suitable for classic hard rock solos. |
| 68 | EHV5150_MT | EVH 5150 | Metal-style distortion, higher gain, solid lowfrequency, suitable for modern hard rock/metal. |
| 69 | XC_CL | Bogner XTC Ecstasy | Handwired amp clean tone, transparent and wide, ultimate dynamics, silky and warm timbre. |
| 70 | XC_OD | Bogner XTC Ecstasy | Handwired amp overdrive, mellow timbre, sensitive dynamics, suitable for jazz/rock. |
| 71 | XC_DS | Bogner XTC Ecstasy | Classic handwired distortion, moderate gain, rich tonal layers, versatile for various styles. |
| 72 | XC_HV | Bogner XTC Ecstasy | High-gain handwired distortion, long sustain, smooth high frequency, suitable for professional solo playing. |
| 73 | J2000_CL_FG | Marshall JCM2000+1960A 412 | Cabinet-matched clean tone, modern British style, solid timbre, suitable for various styles. |
| 74 | J2000_CR_FG | Marshall JCM2000+1960A 412 | Cabinet-matched crunch, rough timbre, clear grit. |
| 75 | J2000_TR_FG | Marshall JCM2000+1960A 412 | Cabinet-matched distortion, moderate gain, wide soundstage, rich rock flavor. |
| 76 | J2000_DS_FG | Marshall JCM2000+1960A 412 | Cabinet-matched high-gain distortion, thick low frequency, strong impact. |
| 77 | J900_CL_57 | Marshall JCM 900 | 57 pickup-matched clean tone, warm timbre, strong woody texture, suitable for single-coil guitars. |
| 78 | J900_DS_57 | Marshall JCM 900 | 57 pickup-matched distortion, soft grit, warm timbre, suitable for melodic rock. |
| 79 | MAR_METEL | Marshall 2555 Silver Jubilee | Silver Jubilee series distortion, classic British metal, tight timbre, excellent sustain. |
| 80 | MAR_HV | Marshall 2555 Silver Jubilee | Silver Jubilee high-gain distortion, strong impact, suitable for classic heavy metal. |
| 81 | WS_JZCL_57 | Wangs VT-20 | 57 pickup-matched jazz clean tone, warm timbre, wide soundstage, suitable for jazz guitar playing. AMP |
| 82 | OR_CL_ECM | Orange Micro Terror | Portable British clean tone, sweet timbre, prominent midrange, suitable for practice/small-scale gigs. |
| 83 | OR_CRUNCH | Orange Micro Terror | Portable British crunch, rough timbre, strong grit, rich rock flavor. |
| 84 | OR_SWEET | Orange Micro Terror | Portable sweet distortion, soft timbre, full midrange, suitable for melodic playing. |
| 85 | BOG_LEAD | Bogner Shiva | Classic lead distortion, smooth high gain, bright high frequency, long sustain, suitable for solos. |
| 86 | BOG_LEAD2 | Bogner Shiva | High-gain lead distortion, fuller and with solid low frequency than the basic version, suitable for high-dynamic solos. |
| 87 | BOG_LEAD3 | Bogner Shiva | Ultimate lead distortion, ultra-smooth high frequency, extra-long sustain, suitable for professional guitar solos. |
| 88 | BOG_SOLO | Bogner Shiva | Solo-specific distortion, rich tonal layers, sensitive dynamics, suitable for solo playing of various styles. |
| 89 | MATTER_DS | TC Electronic Dark Matter Distortion | Pure dark-toned distortion, stable low frequency, suitable for heavy metal rhythm. |
| 90 | UK_DS | Marshall DSL Overdrive | Modern British distortion, adjustable gain, versatile timbre, suitable for rock/metal. |
| 91 | JHS_DS | JHS 3 Series Distortion | Minimalist classic distortion, crisp timbre, strong grit, suitable for both practice and gigs. |
| 92 | JHS_TDS | JHS 3 Series Distortion | High-gain version distortion, thicker and with longer sustain than the basic version. |
| 93 | M-VAVE_HOT | M-VAVE OD | Hot overdrive version, rich timbre, distinct edge of break-up, sensitive dynamics, suitable for rock rhythm. |
| 94 | M-VAVE_RED | M-VAVE OD | Red-toned overdrive version, thick midrange, warm timbre, suitable for blues/rock. |
| 95 | M-VAVE_MT | M-VAVE OD | Metal-oriented overdrive, solid low frequency, slightly higher gain, capable of boosting metal distortion amp heads. |
| 96 | M-VAVE_BST | M-VAVE TS | Boosted TS-style overdrive, significantly enhanced midrange, full timbre, ultimate effect for boosting high-gain amp heads. |
| 97 | MES_CH2_57 | Mesa Boogie Triple Rectifier | 57 pickup-matched distortion, warm timbre, soft grit. |
| 98 | MES_CH2_AMP | Mesa Boogie Triple Rectifier | Amp head direct-output distortion, pure timbre, restoring the classic rectifier texture. |
| 99 | MES_CH3_57 | Mesa Boogie Triple Rectifier | 57 pickup-matched high-gain distortion, long sustain, suitable for melodic solos. |
| 100 | MES_CH3_AMP | Mesa Boogie Triple Rectifier | Amp head direct-output high-gain distortion, strong impact, suitable for extreme metal. |
| 101 | AgDb750_BS | Aguilar DB750 | Classic professional bass head, solid low frequency with deep extension, clear midrange, excellent dynamic performance. |
| 102 | ApSVT_BS | AMPEG SVT400T | Legendary bass head, full and thick low frequency, wide soundstage, the iconic tone for rock bass.  |
| 103 | DgM900_BS | Darkglass Microtubes 900 | Modern high-gain bass head, tightlow frequency with slight overdrive, suitable for metal bass.106HkeHd50_BS |
| 104 | FenRum_BS | Fender Rumble100 | Portable bass head, crisp timbre, moderatelow frequency, suitable for practice/small-scale gigs.109PjBuddy_BS |
| 105 | GkF550_BS | Gallien-Krueger Fusion 550 | Fusion-style bass head, transparenttimbre, balanced high and low frequencies, suitable for fusion/funk.112Mb400C2_BS |
| 106 | HkeHd50_BS | Hartke HD50 | Portable bass head, solid low frequency, naturaltimbre, suitable for beginners/practice.115Mar50_BS |
| 107 | MarkLm_BS | Markbass Little Mark 250 | Lightweight professional bass head,clear timbre, balancing portability and sound quality.118Tc21Vt_BS |
| 108 | OrgAd_BS | Orange AD200B | British bass head, sweet and full low frequency,prominent midrange, suitable for British rock bass. |
| 109 | PjBuddy_BS | Phil Jones Buddy | Mini bass head, crisp timbre, suitable for portable practice/acoustic guitar matching. |
| 110 | RolDb_BS | Roland D-Bass210 | Digital bass head, versatile timbre with subtle effects, suitable for various playing styles. |
| 111 | Mb400C1_BS | Mesa Boogie 400+Ch1 | Channel 1 standard bass tone, solid low frequency, clear midrange. |
| 112 | Mb400C2_BS | Mesa Boogie 400+Ch2 | Channel 2 bright bass tone, boosted high frequency, more transparent timbre. |
| 113 | DgXu_BS | Darkglass X Ultra | Modern pedal-style bass tone, high-gain overdrive, tight low frequency, suitable for extreme metal bass. |
| 114 | ApSp_BS | Ampeg SVT-CL | Classic reissue bass head, thick low frequency, wide soundstage, restoring vintage rock bass texture. |
| 115 | Mar50_BS | Marshall Super Bass | British rock bass head, solid low frequency, prominent midrange, rich rock flavor. |
| 116 | Mark500_BS | Markbass TTE500 | Professional stage bass head, rich tonal layers, ultimate dynamics, suitable for large-scale gigs. |
| 117 | PjbCub_BS | Phil Jones Cub 100 | Portable professional bass head, clear timbre, moderate low frequency, suitable for small-scale gigs/acoustic sets. |
| 118 | Tc21Vt_BS | Tech21 VT Bass 500 | Tube-amp-simulated bass tone, warm and mellow, sensitive dynamics, suitable for various styles. |
| 119 | WatMod_BS | Hiwatt DR103Mod | Modified British bass head, stable low frequency, solid timbre, suitable for classic rock bass. |
| 120 | GKL800_BS | Gallien Krueger 800RB | Classic stage bass head, transparent timbre, excellent dynamics, versatile, a staple for professional bassists. |

> No conjunto AM4 **não há amps de violão** (o AM3 tinha 5: AC-Petrucci, AC-FenRa, AC-Bens, AC-BClassic, AC-D45). Os nomes `_FG`, `_57`, `_ECM` indicam capturas com caixa e microfone ("full rig"): **desligue o CAB** ou use um CAB leve.

### CAB (100) – AM4: 1–80 guitarra, 81–100 baixo

| # | Nome | Gabinete / falante / microfone |
|---|---|---|
| 1 | AC-SeVin | AC SEVIN-Celestion Vintage 30 with MD421 |
| 2 | JVM_1960_57 | Marshall 1960A-JVM410 with SM57 |
| 3 | JVM_G12_ECM | Marshall 1960A-Celestion G12 Vintage 30 with MD421 |
| 4 | DELUXE REV | Fender Deluxe Twin Reverb with U87 |
| 5 | BOG_57 | Bogner Straight-Celestion Vintage 30 with SM57 |
| 6 | FD120_7B | FenderMD421 |
| 7 | HESS_212DM | HESS Dual Vintage with MD421 |
| 8 | HESS_212VTY | HESS Vintage with MD421 |
| 9 | HIW412SWF | Hiwatt with SM57 |
| 10 | MAR1960_412 | Marshall 1960A Angled with M160 |
| 11 | MESA_412_57 | Mesa Boogie Recto Standard OS Straight with SM57 |
| 12 | MESA_412_ECM | Mesa Boogie Recto Standard OS Straight with MD421 |
| 13 | WANGS112_ECM | WANGS GS112-Celestion Vintage 30 with MD421 |
| 14 | WANGS212_ECM | WANGS GS212-Celestion Vintage 30 with MD421 |
| 15 | V30_MC834 | Celestion Vintage 30 with MC834 |
| 16 | V30_MD421 | Celestion Vintage 30 with MD421 |
| 17 | VOX_AC30 | VOX AC30 -Celestion Blue with U87 |
| 18 | FD_TW1971 | Fender Twin Reverb 1971 with U87 |
| 19 | FD_TW1980 | Fender Twin Reverb 1980 with U87 |
| 20 | FD_TW1988 | Fender Twin Reverb 1988 with U87 |
| 21 | FD_TW2000 | Fender Twin Reverb 2000 with U87 |
| 22 | M160_Center | Center Standard-Celestion Vintage 30 with M160 |
| 23 | MD421_Center | Center Standard-Celestion Vintage 30 with MD421 |
| 24 | Chug_L | Marshall 1960A + Mesa Boogie Recto with M160 |
| 25 | Chug_R | Marshall 1960A + Mesa Boogie Recto with M160 |
| 26 | EV_MIX_B | Electro-Voice with MD421 |
| 27 | G12-EVH | EVH-Celestion G12 with SM57 |
| 28 | G12-EVH_CT | EVH-Celestion G12 with U87 |
| 29 | G12-EVH_i5 | EVH-Celestion G12 with MC834 |
| 30 | G12-EVH_m160 | EVH-Celestion G12 with M160 |
| 31 | Marshall_Box | Marshall Standard with SM57 |
| 32 | BGN412V30 | Bogner Straight-Celestion Vintage 30 with SM57 |
| 33 | MESA_LS | Mesa Boogie Low Gain with SM57 |
| 34 | MESA_CS | Mesa Boogie with SM57 |
| 35 | MESA_HS | Mesa Boogie High Gain with SM57 |
| 36 | Recto_112 | Mesa Boogie Recto with SM57 |
| 37 | FRMAN112 | Friedman-Celestion Vintage 30 with SM57 |
| 38 | OR_112 | Orange with SM57 |
| 39 | HIFI_OK | HIFI Full Frequency with M160 |
| 40 | Ranll_412 | Randall Straight with SM57 |
| 41 | OR_V30_212 | Orange-Celestion Vintage 30 with SM57 |
| 42 | OR_G75_212 | Orange Guitar-Celestion G75 with MD421 |
| 43 | RE_SUPER_412 | RE Super with SM57 |
| 44 | EGNL01_412 | Engel with SM57 |
| 45 | EGNL02_412 | Engel with SM57 |
| 46 | EGNL03_412 | Engel with MD421 |
| 47 | MeOSick-II | Mesa Boogie OSick-II with SM57 |
| 48 | MeOSick-III | Mesa Boogie OSick-III with SM57 |
| 49 | MesaOSick-I | Mesa Boogie OSick-I with SM57 |
| 50 | SoldHor | Soldano Hot Rod with SM57 |
| 51 | SoldSC412 | Soldano SC412 with SM57 |
| 52 | AC-SeTV20 | AC-SEVIN TV20 with MD421 |
| 53 | Pey5150 | Peavey 5150 with SM57 |
| 54 | MRSH03 | Marshall classic with SM57 |
| 55 | VA5153 | EVH 5153 with SM57 |
| 56 | AC-EmG212 | AC-EmG with MD421 |
| 57 | AC-Se210 | AC-SEVIN with MD421 |
| 58 | CeleAt | Celestion Vintage 30 Artist with SM57 |
| 59 | AC-SeGol | AC-SEVIN Gold-Celestion Gold with U87 |
| 60 | AC-CateEx | AC-Cateline Extreme with MD421 |
| 61 | AC-CateFw | AC-Cateline Fw with MD421 |
| 62 | DieV30 | DiezelVintage 30 with SM57 |
| 63 | EAGLProV30s | Eagle Pro V30s-Celestion Vintage 30 with SM57 |
| 64 | Sperimental | Experimental with MD421 |
| 65 | Peavey115 | Peavey with SM57 |
| 66 | Peavey112 | Peavey with SM57 |
| 67 | VxAc15 | VOX AC15 with U87 |
| 68 | FimanVt | Friedman Vintage with M160 |
| 69 | FenDeluX | Celestion Vintage 30 with MD421 |
| 70 | FenProJ | Fender Pro Junior with MD421 |
| 71 | Alton212 | Alton with SM57 |
| 72 | OgP412 | Orange PPC with SM57 |
| 73 | OgV30 | Orange-Celestion Vintage 30 with SM57 |
| 74 | HaBtonV | HABTONV with M160 |
| 75 | MarMfour | Marshall MF4 with SM57 |
| 76 | Elctrovoice | Electro-Voice with SM57 |
| 77 | J120Rolnd | Roland JC-120 Jazz Chorus with SM57 |
| 78 | MessOS | Mesa Boogie OS with SM57 |
| 79 | Mar60AV | Marshall with SM57 |
| 80 | WS212_57 | WANGS with SM57 |
| 81 | Agula410 | Aguilar DB 410 with MD421 |
| 82 | AmpgSVT410 | Ampeg Heritage SVT-410HLF with SM57 |
| 83 | AmpgSVT810 | Ampeg Heritage SVT-810HLF with MD421 |
| 84 | AshB115 | Ashdown ABM 115H with MD421 |
| 85 | Bareface110 | Barefaced 110 with MD421 |
| 86 | Bstert115 | Blackstar Unity Elite 115 with MD421 |
| 87 | DavEendD410 | Eden Electronics David Series 410 with MD421 |
| 88 | DgD210C | Darkglass DG-210C with MD421 |
| 89 | DgDG212N | Darkglass DG212N with MD421 |
| 90 | FdBman410 | Fender Bassman 410 with SM57 |
| 91 | FdBmanSf210 | Fender Bassman Silverface 210 with SM57 |
| 92 | GKRB410A | GK 410RBH 410 with MD421 |
| 93 | GKRB410B | GK 410RBH 410 with MD421 |
| 94 | Hark410 | Hartke 410XL with MD421 |
| 95 | MbSubway210 | MesaBoogie Subway 210 with MD421 |
| 96 | OgOBC212 | Orange OBC212 with M160 |
| 97 | Pey115 | Peavey MAX 115 with SM57 |
| 98 | RanRB100 | Randall RB100 with SM57 |
| 99 | SR115 | SWR WorkingPro 115 with MD421 |
| 100 | Tace412 | Trace Elliot with SM57 |

## Conjunto AM3 (original)

### DS – AM3

1. OD-BDTWOOW
2. OD-ONEE
3. OD-THREEE
4. OD-SDONEE
5. OD-AngChar
6. OD-DarkF
7. OD-DarkF+
8. OD-KlonC
9. OD-MrSug
10. OD-TSTenn
11. OD-XBBP
12. OD-Eight0E
13. OD-Mvave1
14. OD-Mvave2
15. OD-ProRat
16. DS-ONEE
17. DS-DATWOO
18. DS-MZTWOO
19. DS-HMTWOO
20. DS-MLTWOO
21. DS-MTTWOO
22. DS-ONEEW
23. DS-DodG69
24. DS-Mvave
25. DS-WalALH
26. FZ-FIVEE
27. FZ-TFourr
28. FZ-BigMff
29. BT-FBTWOO
30. BT-Mvave
31. BOD-BTK
32. BOD-BTK+
33. BOD-GuyFlip
34. BOD-Ffd2M
35. BOD-DCXX
36. BFZ-MxrrD
37. BFZ-EhxxGB
38. BFZ-ImppS2
39. BBT-Sat4HA
40. BBT-StuMin

### AMP – AM3

1. CL-UweTwins
2. CL-UKC30
3. OD-MarVM410
4. OD-MarVicto
5. DS-RandSanat
6. DS-MarsFD100
7. DS-EagleS
8. DS-DiselHgn
9. DS-EV5150Com
10. CL-FORTIN
11. CL-MessMkt
12. CL-CA-tweed
13. OD-BogSV20
14. DS-JuiceJIM
15. DS-SurSL68
16. BassADAtube
17. BassAlmbic
18. BassGKmb21
19. BassTrTrad
20. BassMaT501
21. CL-BogBlue
22. CL-BogSh20
23. DS-BogSh20+
24. DS-BogES20
25. CL-MesaMk35
26. CL-MesaStar
27. DS-MesaDR
28. DS-MesaDR+
29. CL-FenDvCom
30. CL-Fen65
31. OD-Fen65p
32. CL-Fen66
33. CL-Fen94
34. CL-FenRed
35. OD-Fenftman
36. CL-FenBM59
37. CL-FenBM67
38. DS-MarJpCom
39. OD-MarJ900
40. DS-MarJ900+
41. DS-MarJ2000
42. DS-Mar2555
43. DS-Mar59
44. DS-Mar69
45. OD-MarSV20
46. DS-MarSV20+
47. DS-CusPT50
48. CL-OgTB50.a
49. DS-OgRB100+
50. OD-TKGemCom
51. DS-LnyG100L
52. OD-SurSL68
53. DS-SurSL68+
54. CL-SurBr35
55. DS-SurBr35+
56. OD-EngPB2
57. DS-EngPB2+
58. DS-EngMK60
59. CL-Pey6534
60. DS-Pey6505
61. DS-Pey5150
62. OD-Sold100
63. DS-Sold100+
64. OD-SoldH25
65. DS-SoldH25+
66. CL-DieV4C2
67. DS-DieV4C3
68. DS-DieV2
69. CL-TwoRB
70. CL-TwoRC
71. OD-Fman100
72. DS-Fman100+
73. CL-GojaX
74. DS-GojaX
75. DS-RanllDia
76. DS-RanllSat
77. CL-MatDC30
78. OD-MatLG15
79. CL-Brit1
80. OD-Brit2
81. DS-Brit3
82. OD-SuperCom
83. CL-Magan50
84. OD-FenBDVL
85. CL-J120Com
86. OD-DumOD
87. OD-TimHson
88. DS-SplNito
89. DS-DwodNig
90. DS-Omga
91. AC-Petrucci
92. AC-FenRa
93. AC-Bens
94. AC-BClassic
95. AC-D45
96. BassSVTCL
97. BassAG751
98. BassAGTH
99. BassT21VT
100. BassT21VT+
101. BassSan1
102. BassSan2
103. BassSan3
104. BassMaTA
105. BassMaLM4
106. BassMaLMV
107. BassPJ200
108. BassPJ400
109. BassPJCUB
110. BassMes400
111. BassMes400
112. BassBman10
113. BassBman70
114. BassFenRum
115. BassDark7k
116. BassDarkVT
117. BassHiwaDR
118. BassHake
119. BassOgAD
120. BassRlan

### CAB – AM3

1. EAGLProV30s
2. Sperimental
3. Juice4x12V30
4. Mess Bog
5. FdChamp
6. FdPrJunir
7. Mar960BV30
8. DizzlV30
9. Elctrovoice
10. MessRectV30
11. TwinJensenC
12. TwedDlx1X12
13. FendShowman
14. J120Rolnd
15. AC30Silvers
16. BassAgula25
17. BassJensn10
18. BassStdio22
19. BassAmpg410
20. BassEDN300
21. FenTwed
22. FenChap
23. FenDelu
24. FenBface
25. FenMnTw
26. FenTwin
27. FenBman
28. FenPrin2
29. FenProJ
30. FenTChap
31. MessOS
32. MessBRO
33. MessIM24
34. MessREC
35. MessStdio
36. MessStito
37. MessNom
38. Mar60
39. Mar36
40. MarMG15R
41. MarJ2000
42. MarMfour
43. MarPlx
44. MarVal4
45. MarVal2
46. MarVS412
47. ENG412
48. ENG412+
49. ENG412P
50. OgP412
51. OgP212
52. OgV30
53. Pey5150
54. PeyDeBlu
55. PeyDeBlu+
56. SoldHor
57. SoldSC412
58. SoldSC212
59. SoldAng412
60. Alton212
61. BogUX
62. DieV30
63. FimanVt
64. HaBtonV
65. Ranll
66. VHTDeli
67. VxAc15
68. VxAc30
69. CeleAt
70. CeleBlue
71. AC-CeCrm
72. AC-CeVine
73. AC-EmG112
74. AC-EmG212
75. AC-Se210
76. AC-SeTV20
77. AC-SeGol
78. AC-SeVin
79. AC-CateEx
80. AC-CateFw
81. BassAm210
82. BassAm410
83. BassAm810
84. BassSR15
85. BassPeyTS
86. BassEbPro
87. BassHake
88. BassTcBc
89. BassSuns
90. BassMessRR
91. BassCeleV
92. BassSunVin
93. BassEleVoEv
94. BassOgPPC
95. BassEdn
96. BassMaMM
97. BassAshMag
98. BassGKbx
99. BassRlanMc
100. BassUdio


Fonte: arquivos de fábrica do M-EFCS 3.11 (`mk300_am3_ampCab.bin`, `mk300_am4_ampCab.bin`); contagens conferem com o manual (40 DS, 120 AMP, 100 CAB).
