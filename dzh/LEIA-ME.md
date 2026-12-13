# Pasta dzh: arquivos de preset da MK-300

Aqui ficam os arquivos que o M-EFCS exporta e importa. Detalhes técnicos em [docs/19-formato-dzh.md](../docs/19-formato-dzh.md).

## Como o M-EFCS importa (entenda isto primeiro)
O M-EFCS tem só dois jeitos de importar:

| Botão no M-EFCS | Arquivo | O que acontece |
|---|---|---|
| **Import current preset** | `.dzh` (um preset) | Troca **só o slot selecionado** na pedaleira. Nada mais muda. |
| **Import all presets** | `.adzh` (os 160) | Troca **a pedaleira inteira** pelo conteúdo do arquivo. |

Não existe "importar só alguns". O "vários de uma vez" do app é um **Import all** feito com cuidado. O app pega o seu backup (Share all), troca **só** os slots escolhidos e mantém o resto igual **ao backup**.

> ⚠️ **Tudo o que você mudou na pedaleira depois do backup volta ao que era.**
> Foi o que aconteceu com o slot 40: o backup era das 02:52 e o RF THRASH foi importado depois. Por isso o 40 voltou ao original.
> **Regra:** faça o Share all **logo antes** de montar o arquivo completo.

## O que cada pasta guarda
O app guarda **só o necessário** (desde 11/12/2026): a fábrica, o estado atual da pedaleira e o último arquivo montado. Versões antigas vão para a **Lixeira** (no Windows, a pasta `dzh/.lixeira/`, fora do git) e continuam no histórico do git.

| Pasta | O que é |
|---|---|
| `backup/` | **Um** Share all: o estado atual da pedaleira (`AAAA-MM-DD HHhMM MK300_AllPresets.adzh`). Guarde-o pelo app (aba Pedaleira › Ler › **Guardar como backup atual**): o anterior vai para a Lixeira. |
| `referencia/` | Os **presets de fábrica** (`fabrica-mk300-am4.bin`), o molde-base e a `prova-lote/` (o teste que provou o lote em 08/12). Não mexa. |
| `gerados/` | Só o **último arquivo completo** montado. Montar outro substitui este. Fica fora do git: o app gera de novo. |
| `amostras/` | Presets que **você exportou** (Share current preset). Não apague: é com eles que o formato foi decifrado. |

**Fábrica para guardar fora do PC:** aba Pedaleira › passo 1 › *baixar a fábrica* (`MK300-fabrica-AM4.adzh`). ❓ O Import all com esse arquivo ainda não foi testado na pedaleira.

**Um preset só (`.dzh`):** o botão *Baixar .dzh* do preset gera o arquivo na hora, direto no download. Nada fica na pasta.

## Importar pelo app (o caminho de sempre)
1. M-EFCS → **Share all presets** → app → Pedaleira → *Ler o que está na pedaleira* → abra o arquivo → **Guardar como backup atual**.
2. Não mexa na pedaleira até o passo 4.
3. Pedaleira → marque os presets → **Montar arquivo completo** → baixe.
4. M-EFCS → **Import all presets** → o arquivo baixado.
5. Confira na tela os itens "para conferir". Depois, um Share all novo, guardado de novo pelo app: a coluna "Na pedaleira" deve dizer "Igual à ficha".

**Deu errado?** M-EFCS → **Import all presets** com o backup do passo 1 devolve tudo como estava.

## Histórico
- **08/12/2026:** o lote foi provado. O Share all feito depois do Import all tinha os slots 9, 13, 15 e 17 **idênticos, byte a byte,** ao que o app gerou (os dois arquivos estão em `referencia/prova-lote/`). Os Testes A, B e C (`amostras/40–42`) destravaram Pan, LED roxo, drives MW, Dtype/Duck/Analog Stereo, Shimmer, Plate, as notas de Time, CtrlA/CtrlB e Pedal 1 B. A V076 **não tem 1/4D**.
- **13/12/2026:** primeiros lotes pelo Windows: 126–128 (04h07) e 042 (04h33). Nos dois, o Share all seguinte voltou **idêntico, byte a byte,** ao arquivo do app.
- **11/12/2026:** a pasta passou a guardar só o atual. Os backups antigos e os arquivos gerados saíram (Lixeira e git).
