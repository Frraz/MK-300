# 21 · Escuta e referências: acertar o timbre comparando com a música

> Criado em 12/12/2026. Até então os timbres saíam de receita e de número, sem comparar com a música. O resultado foi presets "50% parecidos" e um 026 SYMPHONY que soava "sem amplificador". Este doc explica as ferramentas. **O passo a passo para uma música nova está no [24](24-da-musica-ao-preset.md).**

## A ideia, em uma linha
**A guitarra da música** (separada por computador) **× várias versões do preset** (gravadas sozinhas pela USB) **× a sua escolha em "1 ou 2?", sem ver os nomes**. O preset final sai da versão que venceu de ouvido.

```
música de referência ──► guitarra separada (Demucs) ──► medida: espectro + saturação
                                                              │
frase seca pronta ──► bancada (versões A/B/C) pela USB ──► medida ──► previsão do computador (guardada)
                                                                                          │
                                         você escolhe "1 ou 2?" no KZ, sem nomes (aba Escutar)
                                                                                          │
                                         o Claude corrige a melhor ──► novos duelos ──► sua aprovação ──► Import all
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

O ambiente dessas ferramentas fica fora do projeto: `/opt/mk300-audio` no Ubuntu (o `/home` está quase cheio) e `C:\mk300-audio` no Windows. O áudio também fica lá: `referencias/audio` é só um atalho para a pasta `referencias` do ambiente, fora do git e só para uso pessoal.

**Instalar (uma vez em cada sistema, na pasta do projeto; precisa do [uv](https://docs.astral.sh/uv/)):**
```bash
# Ubuntu (a pasta /opt/mk300-audio já tem que existir e ser sua)
uv venv --python 3.12 /opt/mk300-audio/venv
uv pip install --python /opt/mk300-audio/venv/bin/python -r referencias/requisitos.txt
mkdir -p /opt/mk300-audio/referencias && ln -s /opt/mk300-audio/referencias referencias/audio
```
```powershell
# Windows (PowerShell)
uv venv --python 3.12 C:\mk300-audio\venv
uv pip install --python C:\mk300-audio\venv\Scripts\python.exe -r referencias\requisitos.txt
New-Item -ItemType Directory -Force C:\mk300-audio\referencias
New-Item -ItemType Junction -Path referencias\audio -Target C:\mk300-audio\referencias
```
**Separador de guitarra mais novo** (usado pela busca, em ambiente próprio para não mexer no outro). No Ubuntu troque `C:/mk300-audio` por `/opt/mk300-audio` e `Scripts` por `bin` ❓ (ainda não testado lá):
```bash
uv venv --python 3.12 C:/mk300-audio/separador
uv pip install --python C:/mk300-audio/separador/Scripts/python.exe audio-separator==0.49.1 audioread
# BS-Roformer-SW (700 MB)
C:/mk300-audio/separador/Scripts/audio-separator --download_model_only -m BS-Roformer-SW.ckpt --model_file_dir C:/mk300-audio/separador/modelos
```
O becruily (45 MB) são dois arquivos de [huggingface.co/becruily/mel-band-roformer-guitar](https://huggingface.co/becruily/mel-band-roformer-guitar): `becruily_guitar.ckpt` e `config.yaml`, na pasta `C:/mk300-audio/baixados/becruily/`.

Para conferir se a pedaleira aparece, sem tocar nada: `<python do ambiente> -I referencias/plataforma.py`.

## 2. A bancada (slots 61–128)
> **Desde 13/12/2026 esses slots são da [biblioteca de sons](25-biblioteca-de-sons.md).** A bancada descrita aqui está no git (commit `ce8a079`), e as gravações dela continuam no PC.

- `referencias/bancada.py` monta tudo pela API do app, que valida e anota no diário:
  - **3 versões de cada preset** de música e de igreja, incluindo o **042 CV SOLO** novo (solo de "Coração Valente");
  - em cada versão, outro amp, outra caixa e outro boost, escolhidos pela pesquisa de equipamento de cada música (fichas em [`meus-timbres/referencias/`](../meus-timbres/referencias/));
  - o banco é **Bancada** (16–32), categoria "bancada" e LED ciano.
- Nas versões 69–125, **KNOB1 = ganho do amp** e **KNOB2 = agudo do amp**. O Claude varre os dois pelo MIDI (CC 46 e 47) sem precisar de outro Import all. Provado: KNOB1 em 12/12 e os três (CC 46, 47 e 48) em 13/12, nas versões 126–128.
- As capturas ficam no neutro "como gravadas" (Reso 0, Pres 50, Bright 85–100). O agudo é controlado no High Cut do CAB, e não no Bright (veja a revisão da regra anti-chiado no [15](15-guia-criacao-de-timbres.md#calibrado-no-meu-equipamento)).
- **126–128 são a rodada 2 do 042** (13/12/2026): D, E e F, corrigidas pelo que você ouviu ([análise](../meus-timbres/avaliacoes/2026-12-13-analise.md)). Nelas os knobs são outros: KNOB1 = Pres, KNOB2 = Treble, KNOB3 = Bright. Para gravar só alguns slots no app: `bancada.py --gravar 126 127 128`.
- **61–68 são a régua de volume:** cópias do 013 com Preset Vol 20/40/60/80 e AMP Level 40/60/80/100. Elas substituem a medição à mão de 11/12, que saiu sem lógica.
- **Você:** Share all → app → Pedaleira → lote só com os slots novos → Import all.

## 3. A medição sozinha (`referencias/varrer.py`)
Pelo terminal, sem o navegador e sem você clicar em nada:
- **MIDI:** pelo `python-rtmidi` no Windows e pelo `amidi` no Ubuntu (lá o `aseqsend` não chega na pedaleira). O `plataforma.py` escolhe sozinho. O programa manda:
  - USB Audio em Resample (CC59 = 90);
  - Rec Vol da calibração;
  - Program Change para o slot;
  - os knobs.
- **Áudio:** toca uma gravação seca pela USB e grava a volta. No `medir`, é o seu DI (o mesmo da aba Medir); no `frase`, uma frase pronta de `frases.py`.
- **Grade do `medir`:** ganho 35/65/90 com agudo no meio, e agudo 25/75 com ganho 65. A régua e os seus presets atuais são medidos como estão salvos.
- **Ao terminar:** volta o USB Audio para Nor.
- **Atenção:** o som também sai no fone ou no amp ligado na pedaleira. **Tire o fone** enquanto ele mede.

```
<python> -I referencias/varrer.py testar             # prova MIDI + knobs no 026 (2 medidas)
<python> -I referencias/varrer.py medir [slots]      # a bancada inteira + os presets atuais, com o seu DI
<python> -I referencias/varrer.py comparar           # ranking antigo e a lista de alvos da aba Escutar
<python> -I referencias/varrer.py frase 42 solo-cantado 99 126 127 128           # grava com uma frase pronta
<python> -I referencias/varrer.py escutar 42 solo-cantado 126:salvo 126:pres25   # duelo entre gravações prontas
<python> -I referencias/varrer.py prever 42          # refaz a previsão, sem tocar nada
<python> -I referencias/varrer.py calibra            # com a pedaleira no 160: o volume da USB mudou?
```
`<python>` é `C:\mk300-audio\venv\Scripts\python.exe` no Windows e `/opt/mk300-audio/venv/bin/python` no Ubuntu. O `comparar` não mexe nas versões já gravadas com frase.

**O `frase`:**
- toca antes um trecho 20 dB mais baixo e **para** se o som não voltar;
- grava cada versão **como está salva** (a que vai para os duelos) e com os knobs em outras posições, para saber o efeito de cada um;
- não apaga a gravação anterior: ela ganha a data no nome;
- anota a previsão em `referencias/medidas/previsoes.json` **antes** da sua escuta.

**Os arquivos de medida:**

| Arquivo em `referencias/medidas/` | O que tem |
|---|---|
| `<chave da música>.json` | a guitarra separada de cada música |
| `bancada.json` | a bancada e os seus presets com o seu DI (Ubuntu, 12/12) |
| `bancada-frases.json` | as versões com frase pronta: frase → slot → ajuste |
| `previsoes.json` | a ordem que cada medida previu, com data; só cresce |
| `escuta.json` | o que a aba Escutar mostra |

**A medida antiga (`comparar`):**
- olha só a **forma** do espectro entre 100 Hz e 6,3 kHz (o volume não conta);
- soma a diferença de saturação (crest), com peso menor, porque a mix comprime a guitarra da referência;
- para cada versão, escolhe o melhor ponto da grade.

**A medida nova (`medida_notas.py`, em prova):** compara só pedaços com uma nota clara entre o Dó 4 e o Ré 5, em 6 faixas (corpo, médio-grave, médio, médio-agudo, agudo e chiado). O resultado é **versão menos música**, em dB. Só serve para **solo**, e ainda não escolhe nada ([22](22-plano-timbre-automatico.md), etapa B2).

## 4. A aba Escutar
- **"1 ou 2?" (duelos, desde 13/12/2026):** aparece quando as versões tocam a mesma frase. Você ouve a guitarra da música e dois sons sem nome e escolhe o mais parecido, ou "Não sei". No fim vem o placar e o que falta ou sobra em cada um. O botão **1 ou 2?** troca para as notas de 0 a 10.
- **Pergunta de gosto e eliminatória (desde 14/12/2026):** num alvo de gosto (ex.: "013 · Crunch (gosto)") não há música: a pergunta é "De qual você gosta mais?". Quando há 3 versões, é eliminatória: o vencedor enfrenta a próxima ("Pergunta 1 de 2"), e no fim aparece "Ficou: …". O **preset de hoje** (gravado pelo `atuais.py`) sempre entra e, no "Não sei", fica. O botão **Próximas perguntas** leva ao próximo alvo sem resposta. Os duelos de dias anteriores continuam valendo (a data virar não apaga o que já foi respondido).
- **A música:** só a guitarra, a música inteira, ou **"Tocar junto"**, que é a banda sem a guitarra para você tocar pelo preset.
- **As versões:** uma frase pronta, ou o seu DI, passando por cada versão.
  - Tudo no **mesmo volume** (−20 LUFS, sem passar de −1 dBFS de pico), para o mais alto não ganhar só por ser mais alto.
  - **Às cegas:** os nomes viram X1, X2… numa ordem sorteada.
- **A nota de cada versão:**
  - 0–10 de "parece com a música";
  - ganho, grave, médio e agudo (pouco/certo/muito);
  - marcas: embolado, abafado, estridente, chiado…;
  - um comentário.

  Notas e duelos vão para `meus-timbres/avaliacoes/AAAA-MM-DD-escuta.json` (campos `avaliacoes` e `duelos`), e o Claude lê direto.
- **Onde está o fone:** escolha no alto da página, **no PC** ou **na pedaleira**. O que não tem áudio neste PC aparece desligado.

## 5. Escolher, refinar, promover
1. O Claude junta a sua escolha e a medida e corrige a melhor versão. O detalhe está no [24](24-da-musica-ao-preset.md#7-corrigir-e-repetir).
2. Só o que você aprovou de ouvido passa para o slot de verdade. O volume sai da mediana dos seus presets, com os freios do [20](20-medicao-dos-presets.md).
3. **Você:** Import all → tocar com a sua guitarra. O que não convencer ganha outra rodada só para ele.

## Primeira rodada (12/12/2026)
- **83 slots medidos:** a régua 61–68, as 57 versões em 5 pontos de ganho e agudo, e os seus presets atuais. Mais as 18 referências separadas.
- **A régua saiu coerente:** Preset Vol 20 → 80 dá −60 → −48 LUFS, e AMP Level 40 → 100 dá −57 → −49 LUFS. O volume sobe em todos os passos.
- ⚠️ **O ranking não é confiável: a escuta contrariou.** No número, a bancada ganhou dos presets atuais na maioria dos alvos. Mas no 021 a ordem do computador saiu **contrária** à sua, e no 022 ele pôs na frente as duas versões que você achou estridentes ([análise](../meus-timbres/avaliacoes/2026-12-12-analise.md)). Nenhum preset muda com base nele.
- **Motivo provável:** a referência e a versão tocam notas diferentes (solo × acordes), e isso pesa no espectro tanto quanto o amp. A correção está no [22](22-plano-timbre-automatico.md).
- **Exceções:**
  - no **041** o preset atual ficou mais perto que as versões;
  - no **030** os trechos automáticos do Snuff pegaram a parte limpa (crest 17), enquanto as versões são pesadas, então o número engana. Vale a escuta.
- **Agudo:** a melhor posição foi muitas vezes a de agudo baixo (KNOB2 em 25). ❓ O Demucs tende a tirar um pouco do topo da guitarra separada, então o agudo fino quem decide é a escuta, não esse número.
- **Distância** (o número do `comparar`): o formato do espectro, mais 0,4 × a diferença de crest. Serve só de registro até a medida nova ser provada.

## Segunda rodada (13/12/2026): o 042
Seis versões gravadas com a frase `solo-cantado` e duas rodadas de duelos depois, a versão **D** (126) venceu e virou o **042 CV SOLO** ([análise](../meus-timbres/avaliacoes/2026-12-13-analise.md)). Foi o primeiro preset feito pela receita inteira do [24](24-da-musica-ao-preset.md).

## Limites (o que ainda não está resolvido)
- **A frase não é a da música.** Desde 13/12 se compara solo com solo, com frases prontas, e isso já deu certo no 042. Tocar as mesmas notas da música ainda é um plano ([22](22-plano-timbre-automatico.md#b1-a-frase-certa-para-cada-referência)). As versões dos outros presets só foram gravadas com o seu DI de acordes.
- **Capturas NAM e IRs de terceiros** (o maior salto de qualidade possível) só entram pelo editor de Windows. O Wine não serve (veja [07](07-amps-cabs-ir-nam.md#m-efcs-no-linux-wine-não-funciona-com-a-pedaleira-testado-em-12122026)). O roteiro da sessão no Windows está no [23](23-sessao-windows-nam.md).
- O palpite de tipo de som (limpo/base/pesado/solo) é automático e erra às vezes. Um solo bem saturado pode sair como "pesado".
- **Windows e Ubuntu (desde 13/12/2026).** Os scripts de `referencias/` são os mesmos nos dois; o que muda (MIDI, som e pastas) fica só em `referencias/plataforma.py`. No Windows, use `C:\mk300-audio\venv\Scripts\python.exe` no lugar do Python dos exemplos. Provado com a pedaleira no Windows em 13/12. ❓ Falta repetir o `testar` no Ubuntu.
- **O áudio não vai para o git:** cada sistema baixa e separa o seu, ou você copia a pasta por pendrive. Sem ele, a aba Escutar abre, mas não tem o que tocar.

Fontes: Demucs (Meta AI, `htdemucs_6s`); pesquisa de equipamento em `meus-timbres/referencias/`; medições em `referencias/medidas/`.
