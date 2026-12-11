# 02 · Conexões e cenários de uso

A tabela de conectores está em [01 · Visão geral](01-visao-geral-specs.md). Este capítulo mostra **como ligar** a pedaleira em cada situação.

## 1. Igreja / ao vivo, direto na mesa de som (o mais comum)

```
Guitarra → INPUT   |   XLR OUT L (mono) → canal da mesa
```
- Use o **XLR L** com cabo balanceado. Se a mesa tiver dois canais livres, use L e R para ter efeitos estéreo (delay ping-pong, chorus e reverb estéreo).
- **CAB ligado** (é a simulação da caixa). Sem o CAB, o som fica áspero e "zumbindo" no PA.
- Se houver zumbido ou ronco de terra, mude a chave **GND/LIFT** para LIFT.
- Ajuste **MASTER** e o **volume de cada preset** para chegarem à mesa num nível parecido (veja [14 · Organização](14-organizacao-de-presets.md): "volume de referência").
- **Monitor:** se o técnico mandar retorno pelo fone in-ear, use a saída **PHONES** só como backup. O retorno normal vem da mesa.
- **Global EQ** é útil para adaptar todos os presets à sala ou ao PA de uma vez (corte de grave e de agudo). Veja [10 · Globais](10-configuracoes-globais.md).

## 2. Mesa + "dry" para o técnico (RCH)

Em **GLOB → Other → RCH** você escolhe o que sai no canal direito (R):

| Opção | L | R | Uso |
|---|---|---|---|
| **Nor** | Som completo | Som completo (estéreo) | Padrão |
| **Dry** | Som completo (wet) | Guitarra seca | Mandar o sinal seco para gravar ou fazer re-amp depois |
| **NorCAB / NoCAB** | Com CAB | Sem CAB | L para a mesa e R para um amplificador de guitarra de verdade (que já tem caixa) |

> A opção 3 aparece como "NorCAB" na tabela MIDI oficial e como "NoCAB" no editor. A função é a mesma.

## 3. No amplificador de guitarra

- **Entrada normal do amp (na frente):** desligue o **CAB** e, de preferência, também o **AMP**. Use a pedaleira só como pedalboard: drives, mod, delay e reverb. Se usar os amps internos, desligue o CAB e baixe o ganho do amp real.
- **Return do loop do amp ou entrada de power amp:** use AMP ligado e CAB desligado. A caixa real faz o papel do gabinete.
- **Amp "full range" / FRFR / caixa ativa / PA:** use tudo ligado (AMP + CAB).

## 4. Fones (estudo em casa)

- **PHONES** (P2). Deixe CAB ligado. A música do celular pode vir pelo **Bluetooth**; o volume dela é ajustado em **GLOB → BT&USB VOL** (o MASTER não mexe nela).
- **Cuidado com o volume** ao conectar BT ou USB: baixe primeiro o volume do celular ou do PC.

## 5. Gravar no computador (interface de áudio USB)

- Conecte o USB-C ao PC. Não precisa de driver: a pedaleira aparece como **USB-audio** e **USB-Midi**. No Windows, se a DAW pedir ASIO, os usuários recomendam o **ASIO4ALL**.
- **GLOB → Other → USB Audio** tem quatro modos:

| Modo | O que vai para o PC |
|---|---|
| **Nor** (padrão) | Guitarra processada **+** o que toca no PC/BT (loopback). Ótimo para live e para gravar no celular |
| **No** | Só a guitarra processada (sem loopback). Melhor para gravar em faixas separadas na DAW |
| **Resample** | Modo **Re-Amp**: o PC manda uma faixa seca, a pedaleira processa e devolve. A entrada INPUT fica muda |
| **Dry** | Você **ouve** o som com efeito, mas **grava** a guitarra seca. Serve para fazer re-amp depois |

- **USB Rec Vol** (GLOB): o manual diz que 50 = 0 dB (ganho unitário). ❓ Na sua unidade, em 11/12/2026, 50 deu a guitarra seca muito baixa (pico −36 dBFS) e 100 estourou: a faixa é bem maior do que parece. A calibração da aba **Medir** mede a curva real.
- O roteiro completo de re-amp está em [10 · Globais](10-configuracoes-globais.md#re-amp-na-daw-passo-a-passo). Para **medir os presets**, use a aba Medir do app, que faz o re-amp sozinha: [20 · Medição dos presets](20-medicao-dos-presets.md).

## 6. Gravar no celular

- **Opção A:** cabo de gravação que acompanha a pedaleira (P2), ligado na entrada "celular" do painel traseiro e no fone do celular. Abra qualquer app de vídeo ou áudio.
- **Opção B:** USB-C + adaptador **OTG** (vendido separadamente) até o celular. A qualidade é digital.
- Em USB Audio = **Nor**, a música que toca no celular também entra na gravação (bom para vídeos tocando junto com a música).

## 7. Pedal de expressão externo e controlador MIDI

- **PEDAL 2:** qualquer pedal de expressão passivo, com cabo **TRS**. Calibre em GLOB → Pedal 2.
- **MIDI:** controladores como o M-VAVE Chocolate funcionam via BLE, USB ou DIN. A pedaleira **só recebe** MIDI. Veja a tabela de CC em [10 · Globais](10-configuracoes-globais.md#midi).

## Energia

- Fonte **5 V / 2 A** USB. Carga completa em cerca de 4 h; autonomia de cerca de 10 h.
- Ao vivo: chegue com a bateria **cheia** e leve a fonte como reserva. Se a fonte causar ruído, toque só na bateria.

Fontes: manual oficial (Back Panel, Global Settings, Re-Amp); tabela MIDI oficial; thread guitarristas.info (ASIO4ALL, uso de USB/BT).
