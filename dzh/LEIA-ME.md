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
| Pasta | O que é |
|---|---|
| `amostras/` | Presets que **você exportou** (Share current preset). Não apague: é com eles que o formato foi decifrado. |
| `backup/` | Seus **Share all**. Nome: `AAAA-MM-DD HHhMM MK300_AllPresets.adzh`. O app só lê daqui. |
| `gerados/` | O que o app gera para importar. Pode apagar: o app gera de novo. |
| `referencia/` | Presets de fábrica e o molde-base. Não mexa. |

---

## ✔ O que você já fez (08/12/2026)
- [x] Exportou os presets 1–18 para `amostras/`.
- [x] Fez os backups (Share all) → `backup/`. O mais novo é o `2026-12-08 00h29`.
- [x] Importou o **019 RF THRASH** gerado no slot 40. **Todos os valores bateram.**
- [x] Disse as cores do LED (9 azul, 13 verde, 17 vermelho): **batem com os arquivos.**
- [x] Importou o arquivo completo com os slots **9, 13, 15 e 17**. O backup das 00h29 mostra que eles ficaram **idênticos, byte a byte,** ao que o app gerou. **O lote está provado.**
- [x] Conferiu o 9 e o 12 na tela. O 12 revelou como os footswitches são gravados.
- [x] Fez os **Testes A, B e C** (slots 40, 41 e 42) → `amostras/40_TESTE A.dzh`, `41_TESTE B.dzh`, `42_TESTE C.dzh`.

**O que os testes destravaram:** Pan, LED roxo, drives MW, Dtype/Duck/Analog Stereo, Shimmer, Plate, as notas de Time, os footswitches CtrlA/CtrlB e o Pedal 1 B.
**Descoberta:** a V076 **não tem 1/4D**. Os presets 21–24 passaram a usar **1/8D** (colcheia pontuada, o delay clássico de louvor), como você escolheu.

Agora **todos os presets das fichas (9–36) podem ser gerados.** Alguns trazem itens "para conferir" na aba Pedaleira: olhe na tela depois de importar.

**Novos (08/12/2026):** 030 SNUFF · 031 SIMPLE MAN · 032 ONE STEP (banco 8) e o banco 9 de violão: 033 VL JUMBO · 034 VL NYLON · 035 VL 12CORD · 036 VL LOUVOR.
Os bancos 1–2 (fábrica) agora aparecem no app **só para consulta**: o arquivo completo **não** mexe neles.

---

## ▶ Importar tudo (roteiro para amanhã)

### Passo 1: backup novo, logo antes (2 min)
- [ ] M-EFCS → **Share all presets** → salve em `backup/` como `2026-12-09 HHhMM MK300_AllPresets.adzh`. Use a **hora do relógio da parede**: o do Windows está ~3 h errado.
- [ ] Não mexa em nenhum preset da pedaleira entre este passo e o Passo 3.

### Passo 2: montar o arquivo completo no app
- [ ] App → **Pedaleira** → confira se o backup escolhido é o que você acabou de fazer (data e hora).
- [ ] **Marcar todos os prontos** (devem ser os 28 presets, de 9 a 36) → **Montar arquivo completo**.
- [ ] O app mostra quantos slots mudam. Os outros (1–8 e 37–160) ficam **iguais ao backup**.

### Passo 3: importar
- [ ] M-EFCS → **Import all presets** → o arquivo que o app gerou (`gerados/`).

### Passo 4: conferir na tela (10 min)
- [ ] **021 IG CLEAN:** DLY Dtype Stereo, **Time 1/8D**, Sync On, Fb 25, Mix 18 · Pan C · **CtrlA = MOD liga/desliga**.
- [ ] **025 BIF SOLO:** DS **MW-808** com Gain 10, Tone 50, Level 100. Pise na ponta do pedal: o **Pedal 1 B** deve virar VOL.
- [ ] **009 CL CLASSIC:** aperte o botão Ctrl/volume e tire uma foto, como fez no 42. O KNOB2 deve mostrar **REV · Mix**.
- [ ] **030 SNUFF:** o CtrlA liga/desliga o **Pitch shifter** (−3 = C# standard).
- [ ] **036 VL LOUVOR:** DLY 1/8D e o KNOB3 = DLY Mix.
- [ ] Se puder, anote os knobs do **DLY Duck Stereo** (018 LD SHRED) e do **Dtype Stereo** (021): confirma a ordem dos knobs extras.

Me diga o que bateu e o que não bateu. Os timbres em si (gosto, volume) você ajusta tocando; anote no app, na aba do preset.

**Deu errado?** M-EFCS → **Import all presets** com o backup do Passo 1 devolve tudo como estava.
Depois de importar, ajuste à mão só o **Pedal 2**, se quiser (nenhuma ficha usa).
