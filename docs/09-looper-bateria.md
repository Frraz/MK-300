# 09 · Looper e bateria eletrônica

## Looper

- **150 s** de gravação, **estéreo** (V59+). Fica salvo ao desligar. Overdub ilimitado e undo/redo ilimitado da última camada.
  - *História:* o material de lançamento falava em 300 s. Até a V59 o looper era mono, de 300 s; quando ficou estéreo (V60), o tempo caiu para ~150,8 s. A M-VAVE chegou a sugerir voltar à V59 para quem quisesse os 300 s.
- **Entrar:** botão LOOPER, ou **CtrlA + CtrlB** na HOME.
- **Atalho sem entrar na tela:** **segurar LOOPER** grava; segurar de novo para e salva. Com áudio já gravado, segurar toca ou para.

### Footswitches na tela do Looper
| Footswitch | Clique | Segurar |
|---|---|---|
| FS1 | Preset anterior (V074+) | Liga/para a **bateria** |
| FS2 | Próximo preset (V074+) | **Apaga o loop** na hora |
| CtrlA (3º) | **REC → PLAY → DUB** (gravar, tocar, sobrepor) | **CLEAN** (apaga com o loop parado; toca 1,5 s antes de apagar) |
| CtrlB (4º) | **STOP** (para e salva) | Vai para a tela **DRUM** |
| FS1 + FS2 | Sai para a HOME | — |

- **BACK:** desfaz/refaz a última camada.
- **Barra de progresso:** **vermelha** = gravando a 1ª camada, **verde** = tocando, **amarela** = sobrepondo (dub).

### Dials (aperte o PARA para virar a página)
| Parâmetro | Função |
|---|---|
| **REC VOL** | Volume de gravação |
| **PLAY VOL** | Volume de reprodução |
| **AUTO REC** | OFF / **ONCE** (grava sozinho uma vez ao começar a tocar) / **HOLD** (grava sozinho várias vezes) |
| **AUTO GATE** | Limiar do auto-rec (mais alto = precisa tocar mais forte para disparar) |
| **POS** | **HEAD**: grava a guitarra seca, e o loop **muda de timbre** se você trocar de preset. **TAIL**: grava com os efeitos, e o loop **mantém** o timbre gravado |
| **DRUM SYNC** | **ON1**: a bateria começa junto com o loop e **não para** quando o loop para. **ON2**: a bateria **pausa** junto com o loop. Ligue **antes** de gravar a 1ª camada |

**Recomendação:** use **POS = TAIL** para fazer base e solo com timbres diferentes (grave a base com o preset limpo e solte com o preset de solo).

## Bateria eletrônica (DRUM)

- **128 ritmos**, em estilos como 3/4 & 6/8, Rock, Jazz, Latin, Funk, Disco (DICS), **Metronome**, e a lista "All Presets".
- **Tocar/parar:** clique no botão DRUM. **Abrir a tela:** segure DRUM, ou segure CtrlA + CtrlB na HOME.
- **Na tela:** girar o PARA troca o **estilo**; apertar o PARA muda para a lista de **ritmos**.
- **Footswitches:** FS1/FS2 = BPM −/+; **CtrlA** = tocar/parar; **CtrlB** = **TAP**; segurar CtrlB = vai para o Looper; FS1 + FS2 = sai.
- **Dials:** Dial 1 = volume (0–100); Dial 2 = BPM (40–240); Dial 3 = **BPM Sync** (segue o BPM do preset).
- Com o **Global BPM + Global Sync** (V071/V075), a bateria e os efeitos sincronizados seguem um BPM único. Dá também para receber **MIDI Clock**.
- O ritmo e o volume da bateria são salvos como **globais** ao sair da tela.

### Uso no estudo
- **Metronome** como metrônomo com clique.
- Monte um "treino": bateria em **Rock 80 BPM** + looper com **DRUM SYNC ON2** + preset de base. Grave a base e improvise por cima.
- Use a bateria no fone junto com a música do celular via Bluetooth.

## MIDI do Looper e da bateria (para controladores)
Veja a tabela completa em [10 · Globais → MIDI](10-configuracoes-globais.md#midi). Resumo: CC21 = rec/play/dub, CC32 = stop, CC33 = undo/clear, CC22 = bateria play/stop.

Fontes: manual oficial (LOOPER, DRUM); release notes V059, V063, V071, V074, V075; tabela MIDI oficial.
