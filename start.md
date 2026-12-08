# Iniciar o app MK-300

O app roda **no seu computador** (nada vai para a internet) e abre no navegador em **http://127.0.0.1:5300**.
Nele você vê e **edita** os presets (knobs, troca de modelo, validação V076 ao vivo), anota o diário de cada timbre, compara presets, consulta a base V076, os ajustes globais e o guia.

## Windows 11

1. **Só na primeira vez:** instale o Node.js (versão 20 ou mais nova). Abra o PowerShell e rode:
   ```
   winget install OpenJS.NodeJS.LTS
   ```
   Feche e abra o PowerShell de novo depois de instalar. *(Neste PC ele já está instalado.)*
2. Dê **duplo clique em `start.cmd`** (na pasta MK-300).
   Ou, no terminal, dentro da pasta MK-300:
   ```
   .\start.cmd
   ```
3. O navegador abre sozinho. Se não abrir, entre em **http://127.0.0.1:5300**.

Na primeira vez ele instala as dependências (precisa de internet, 1–2 minutos). Das próximas vezes, sobe em poucos segundos.

## Ubuntu

1. **Só na primeira vez:** instale o Node.js 20 ou mais novo. O `nodejs` do `apt` do Ubuntu costuma ser antigo; use o NodeSource:
   ```bash
   sudo apt update && sudo apt install -y curl
   curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
   sudo apt install -y nodejs
   node -v    # tem que mostrar v20 ou mais
   ```
2. Na pasta MK-300:
   ```bash
   bash start.sh
   ```
   (ou `./start.sh`; se reclamar de permissão: `chmod +x start.sh stop.sh` uma vez)
3. O navegador abre sozinho (`xdg-open`). Se não abrir, entre em **http://127.0.0.1:5300**.

## Ver no celular, tablet ou outro PC (rede local)

Use o **start-rede** no lugar do start. O app continua no seu computador, mas os aparelhos **conectados ao mesmo Wi-Fi/roteador** passam a abrir e editar os presets também.

- **Windows:** duplo clique em **`start-rede.cmd`**.
  - Na primeira vez o Windows pede permissão de administrador para liberar a porta 5300 no Firewall: clique em **Sim**.
  - Se aparecer o aviso do Firewall sobre o "Node.js", marque **Redes privadas** e clique em **Permitir**.
- **Ubuntu:** `bash start-rede.sh`
  - O Ubuntu de desktop costuma vir com o firewall desligado. Se você ligou o `ufw`, libere a porta uma vez: `sudo ufw allow 5300/tcp`

A janela mostra o endereço para os outros aparelhos, por exemplo:
```
Nos outros aparelhos da mesma rede (celular, tablet, outro PC), abra no navegador:
   http://192.168.1.4:5300/
```
Digite esse endereço no navegador do celular (dica: salve nos favoritos ou "Adicionar à tela inicial"). O número muda se o roteador der outro IP ao PC; rode o start-rede de novo para ver o atual. No Windows, `ipconfig` também mostra (linha "Endereço IPv4").

Para voltar a ficar só no seu computador: rode o **stop** e depois o **start** normal.

**Não abre no celular?**
- O celular está no **mesmo Wi-Fi** que o PC (não no 4G/5G, nem numa rede de visitantes)?
- Windows: a rede do PC precisa ser **Privada** (Configurações → Rede e Internet → Wi-Fi → sua rede → Tipo de perfil de rede → Privada). Em rede Pública o Firewall bloqueia, de propósito.
- Se você clicou em "Cancelar" no aviso do Firewall, o Windows criou um bloqueio para o Node.js: abra "Permitir um aplicativo pelo Firewall do Windows" e marque **Node.js** em **Privada**.

> **Cuidado:** no modo rede, **qualquer pessoa no mesmo Wi-Fi** pode abrir e **alterar** seus presets (não tem senha). Em casa, tudo bem. Em rede pública ou de visitantes (igreja, café, hotel), use o start normal. Se algo for alterado sem querer, as cópias ficam em `presets/historico/`.

> Copiou a pasta do Windows para o Ubuntu (ou o contrário)? Apague a pasta `app/node_modules` antes do primeiro start no outro sistema: ela é reinstalada sozinha, do jeito certo para aquele sistema.

## Bom saber

- O app **continua rodando** depois que você fecha a janela do terminal. Para parar, veja [stop.md](stop.md).
- Rodar o start com o app já aberto só abre o navegador de novo.
- Para não abrir o navegador: `start.cmd --sem-navegador` (Windows) ou `bash start.sh --sem-navegador` (Ubuntu).
- O app grava em arquivos da pasta:
  - `presets/presets.json`: seus presets (o app valida contra a V076 **antes** de gravar; com erro, não grava);
  - `presets/historico/`: uma cópia automática a cada salvamento (guarda as 60 últimas);
  - `presets/estado.json`: situação (a montar / montado / aprovado), passos marcados, diário e pendências;
  - `meus-timbres/banco-NN-*.md`: as fichas dos bancos, refeitas a cada salvamento (para ler e imprimir fora do app).
- Editou um `.md` do guia? O app mostra a mudança na hora, sem reiniciar.
- Atalhos: **Ctrl+K** (ou `/`) busca presets, modelos e capítulos; no editor, **Ctrl+S** salva e **Ctrl+Z** desfaz.
- Deu problema? O registro fica em `app/.mk300.log`.
- `app/node_modules` é de cada computador (Windows e Ubuntu têm binários diferentes) e não vai para o git. Se você copiar a pasta de um sistema para o outro, o start percebe e reinstala as dependências sozinho.
- Ficam só no computador, fora do GitHub: `Downloads/` (apps M-EFCS e M-UPGRADE), `Prints/` e `temp/` (veja `.gitignore`).
