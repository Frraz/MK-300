# 21 · Escuta e referências: acertar o timbre comparando com a música

> Criado em 12/12/2026. Até então os timbres saíam de receita e de número, sem comparar com a música. O resultado foi presets "50% parecidos" e um 026 SYMPHONY que soava "sem amplificador". Este doc explica o processo novo.

## A ideia, em uma linha
**A guitarra da música** (separada por computador) **× várias versões do preset** (medidas sozinhas pela USB) **× a sua escuta às cegas com nota**. O preset final sai da versão que você aprovou de ouvido.

```
música de referência ──► guitarra separada (Demucs) ──► medida: espectro + saturação
                                                              │
bancada (versões A/B/C) ──► re-amp automático pela USB ──► medida ──► comparação ──► melhores versões
                                                                                          │
                                         você escuta no KZ, às cegas, e dá nota (aba Escutar)
                                                                                          │
                                         o Claude refina a melhor ──► slot de verdade ──► Import all
```

## 1. As referências
- Os links ficam em [`referencias/links.md`](../referencias/links.md): é a versão que **você** usa (as de igreja quase sempre ao vivo). Os trechos ficam em `referencias/referencias.json`.
- `referencias/processar.py` baixa o áudio e separa a guitarra com o **Demucs** (`htdemucs_6s`, modelo de 6 instrumentos). Saem três faixas: a música, só a guitarra e o resto da banda.
- `referencias/medir_ref.py` mede a guitarra separada, em janelas de 3 s:
  - o **crest**, que diz o quanto ela está saturada: limpo ~16–22, drive ~13–15, high gain ~9–12;
  - o espectro em 1/3 de oitava, a centróide e as faixas;
  - um palpite do tipo de som (limpo, base, pesado, solo).

  Nos vídeos de igreja, ele separa os melhores trechos de cada tipo. Depois corta os trechos para a aba Escutar.
- **Ao vivo e cover valem como tendência.** A guitarra separada vem com o som da sala e a mix comprime tudo. Grave, médio e ganho dá para confiar; o agudo fino decide a sua escuta.

O ambiente dessas ferramentas fica em `/opt/mk300-audio` (o `/home` está quase cheio). O áudio também fica lá: `referencias/audio` é só um atalho para `/opt/mk300-audio/referencias`, fora do git e só para uso pessoal.

## 2. A bancada (slots 61–125)
- `referencias/bancada.py` monta tudo pela API do app, que valida e anota no diário:
  - **3 versões de cada preset** de música e de igreja, incluindo o **042 CV SOLO** novo (solo de "Coração Valente");
  - em cada versão, outro amp, outra caixa e outro boost, escolhidos pela pesquisa de equipamento de cada música (fichas em [`meus-timbres/referencias/`](../meus-timbres/referencias/));
  - o banco é **Bancada** (16–32), categoria "bancada" e LED ciano.
- Em todas as versões, **KNOB1 = ganho do amp** e **KNOB2 = agudo do amp**. O Claude varre os dois pelo MIDI (CC 46 e 47) sem precisar de outro Import all. ❓ Que o CC dos knobs mexe no parâmetro, o `varrer.py testar` prova antes.
- As capturas ficam no neutro "como gravadas" (Reso 0, Pres 50, Bright 85–100). O agudo é controlado no High Cut do CAB, e não no Bright (veja a revisão da regra anti-chiado no [15](15-guia-criacao-de-timbres.md#calibrado-no-meu-equipamento)).
- **61–68 são a régua de volume:** cópias do 013 com Preset Vol 20/40/60/80 e AMP Level 40/60/80/100. Elas substituem a medição à mão de 11/12, que saiu sem lógica.
- **Você:** Share all → app → Pedaleira → lote → Import all, **uma vez**.

## 3. A medição sozinha (`referencias/varrer.py`)
Pelo terminal, sem o navegador e sem você clicar em nada:
- **MIDI pelo ALSA** (`aseqsend`, funciona com o Brave aberto):
  - USB Audio em Resample (CC59 = 90);
  - Rec Vol da calibração;
  - Program Change para o slot;
  - os knobs.
- **Áudio:** toca o seu DI (o mesmo da aba Medir, com o ganho do perfil) pela USB e grava a volta.
- **Grade de cada versão:** ganho 35/65/90 com agudo no meio, e agudo 25/75 com ganho 65. A régua e os seus presets atuais são medidos como estão salvos.
- **Ao terminar:** volta o USB Audio para Nor.
- **Atenção:** o som também sai no fone ou no amp ligado na pedaleira. **Tire o fone** enquanto ele mede.

```
/opt/mk300-audio/venv/bin/python -I referencias/varrer.py testar     # prova MIDI + knobs no 026 (2 medidas)
/opt/mk300-audio/venv/bin/python -I referencias/varrer.py medir      # a bancada inteira + os presets atuais
/opt/mk300-audio/venv/bin/python -I referencias/varrer.py comparar   # ranking e o manifesto da aba Escutar
```

**A comparação:**
- olha só a **forma** do espectro entre 100 Hz e 6,3 kHz (o volume não conta);
- soma a diferença de saturação (crest), com peso menor, porque a mix comprime a guitarra da referência;
- para cada versão, escolhe o melhor ponto da grade.

## 4. A aba Escutar
- **A música:** só a guitarra, a música inteira, ou **"Tocar junto"**, que é a banda sem a guitarra para você tocar pelo preset.
- **As versões:** o seu DI passando por cada versão, incluindo o seu preset atual.
  - Tudo no **mesmo volume** (−20 LUFS, sem passar de −1 dBFS de pico), para o mais alto não ganhar só por ser mais alto.
  - **Às cegas:** os nomes viram X1, X2… numa ordem sorteada.
- **A nota de cada versão:**
  - 0–10 de "parece com a música";
  - ganho, grave, médio e agudo (pouco/certo/muito);
  - marcas: embolado, abafado, estridente, chiado…;
  - um comentário.

  Tudo vai para `meus-timbres/avaliacoes/AAAA-MM-DD-escuta.json`, e o Claude lê direto.
- O som sai pela USB da MK-300, de preferência no mesmo fone de sempre. Se o navegador não deixar escolher a saída, ele usa a saída padrão do sistema.

## 5. Escolher, refinar, promover
1. O Claude junta a sua nota e a medida e refina a melhor versão, ou combina duas.
2. Só o que você aprovou de ouvido passa para o slot de verdade. O volume sai da mediana dos seus presets, com os freios do [20](20-medicao-dos-presets.md).
3. **Você:** Import all → escuta de confirmação às cegas. **Meta: nota ≥ 8 em cada um.** O que não chegar ganha outra rodada só para ele.

## Limites (o que ainda não está resolvido)
- **O DI é genérico.** As versões tocam acordes e riffs da sua gravação seca, e não o riff de cada música. Para o solo de Coração Valente, por exemplo, um DI com frase solada seria melhor. Próximo passo: gravar o riff de cada música seco (fluxo da etapa 3 da aba Medir).
- **Capturas NAM e IRs de terceiros** (o maior salto de qualidade possível) só entram pelo editor de Windows. O Wine não serve (veja [07](07-amps-cabs-ir-nam.md#m-efcs-no-linux-wine-não-funciona-com-a-pedaleira-testado-em-12122026)). Fica para uma máquina virtual ou outro PC.
- O palpite de tipo de som (limpo/base/pesado/solo) é automático e erra às vezes. Um solo bem saturado pode sair como "pesado".
- **Só no Ubuntu.** Os scripts de `referencias/` usam `/opt/mk300-audio`, `pw-play`/`pw-record` e `aseqsend`, e o áudio não vai para o git. No Windows a aba Escutar abre, mas não tem o que tocar. No Windows a utilidade é outra: o M-EFCS, para capturas NAM e IRs.

Fontes: Demucs (Meta AI, `htdemucs_6s`); pesquisa de equipamento em `meus-timbres/referencias/`; medições em `referencias/medidas/`.
