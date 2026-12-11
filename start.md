# Iniciar e parar o app MK-300

O app roda **no seu computador**: nada vai para a internet. Ele abre em **http://127.0.0.1:5300**.

Nele você:
- vê e **edita** os presets (knobs, troca de modelo, validação V076 ao vivo);
- anota o diário de cada timbre;
- compara presets;
- gera os arquivos para a pedaleira;
- **mede** os presets pela USB;
- consulta a base V076, os ajustes globais e este guia.

## Ubuntu (o jeito principal)

### Pelos ícones
- **Abrir MK-300** (área de trabalho ou menu de aplicativos): liga o app, se ainda não estiver ligado, e abre numa janela própria do Brave.
- **Parar MK-300**: desliga o app. No menu de aplicativos, é o clique direito em **MK-300** → **Parar MK-300**.
- Ao clicar, aparece uma notificação dizendo o que aconteceu.

**Os ícones sumiram ou você mudou a pasta de lugar?** Recrie com:
```bash
bash atalhos/instalar-ubuntu.sh
```
Se um ícone da área de trabalho aparecer com um X ou não abrir: clique direito → **Permitir execução**.

### Pelo terminal (na pasta MK-300)
```bash
bash start.sh        # liga e abre no navegador padrão
bash stop.sh         # desliga
bash atalhos/mk300.sh            # o mesmo do ícone Abrir
bash atalhos/mk300.sh --parar    # o mesmo do ícone Parar
```

### Só na primeira vez: Node.js 20 ou mais novo
O `nodejs` do `apt` costuma ser antigo; use o NodeSource:
```bash
sudo apt update && sudo apt install -y curl
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
node -v    # tem que mostrar v20 ou mais
```
Na primeira vez que abrir, o app instala as dependências (precisa de internet, 1–2 minutos). Das próximas vezes ele sobe em poucos segundos.

## Windows 11
1. **Só na primeira vez:** instale o Node.js. No PowerShell, rode `winget install OpenJS.NodeJS.LTS`, depois feche e abra o PowerShell de novo.
2. **Ligar:** duplo clique em **`start.cmd`**, na pasta MK-300. O navegador abre sozinho; se não abrir, entre em http://127.0.0.1:5300.
3. **Desligar:** duplo clique em **`stop.cmd`**.

> A aba **Medir** precisa do Brave, Chrome ou Edge (Web MIDI). No Windows, o app não mexe no volume do sistema: deixe a entrada e a saída "MK300" em 100%.

## Ver no celular, tablet ou outro PC (rede local)
Use o **start-rede** no lugar do start: **`start-rede.cmd`** no Windows, `bash start-rede.sh` no Ubuntu. O app continua no seu computador, mas os aparelhos **no mesmo Wi-Fi/roteador** também abrem e editam os presets.

A janela mostra o endereço para os outros aparelhos, por exemplo `http://192.168.1.4:5300/`. Salve nos favoritos do celular. O número muda se o roteador der outro IP ao PC: rode o start-rede de novo para ver o atual.

Para voltar a ficar só no seu computador: **stop** e depois o **start** normal.

**Não abre no celular?**
- O celular está no **mesmo Wi-Fi** que o PC? Não pode ser 4G/5G nem uma rede de visitantes.
- **Windows:**
  - na primeira vez ele pede permissão de administrador para liberar a porta 5300 no Firewall: clique em **Sim**;
  - a rede do PC precisa ser **Privada** (Configurações → Rede e Internet → Wi-Fi → sua rede → Tipo de perfil de rede);
  - se você recusou o aviso do Firewall, vá em "Permitir um aplicativo pelo Firewall do Windows" e marque **Node.js** em **Privada**.
- **Ubuntu com `ufw` ligado:** `sudo ufw allow 5300/tcp`, uma vez.

> **Cuidado:** no modo rede, **qualquer pessoa no mesmo Wi-Fi** pode abrir e **alterar** seus presets, porque não tem senha. Em casa, tudo bem. Em rede pública ou de visitantes (igreja, café, hotel), use o start normal. Se algo for alterado sem querer, use Presets › **Desfazer a última mudança** (um passo por clique).

## Bom saber
**Ligar e desligar**
- O app **continua rodando** depois que você fecha a janela do navegador ou do terminal. Ele só para com **Parar MK-300** ou com o stop.
- Abrir com o app já ligado só abre a janela de novo.
- **Antes de parar:** se estiver no meio de uma edição, clique em **Salvar**. O que não foi salvo no editor se perde. O que foi salvo já está nos arquivos: parar não apaga nada.
- "O app não estava rodando" quer dizer que não havia nada para parar.

**O que o app grava**
- `presets/presets.json`: seus presets. O app valida contra a V076 **antes** de gravar; com erro, não grava.
- `presets/historico/mudancas.jsonl`: o diário das mudanças, só com o preset que mudou (as 300 últimas). É dele que sai o **Desfazer a última mudança** da aba Presets.
- `presets/estado.json`: situação (a montar / montado / aprovado), passos marcados, diário e pendências.
- `meus-timbres/banco-NN-*.md`: as fichas dos bancos, refeitas a cada salvamento.
- `medicao/`: gravações e resultados da aba Medir.

**Problemas**
- O registro fica em `app/.mk300.log`.
- A porta 5300 continua ocupada depois do stop (raro)? Reinicie o computador, ou rode `pkill -f scripts/servidor.mjs` no Ubuntu.
- Copiou a pasta do Windows para o Ubuntu, ou o contrário? Não precisa fazer nada: o start percebe e reinstala a pasta `app/node_modules` do jeito certo para aquele sistema.

**Atalhos**
- **Ctrl+K** (ou `/`) busca presets, modelos e capítulos.
- No editor: **Ctrl+S** salva e **Ctrl+Z** desfaz.
- Editou um `.md` do guia? O app mostra a mudança na hora.
