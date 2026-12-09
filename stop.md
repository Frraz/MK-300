# Parar o app MK-300

## Windows 11
Dê **duplo clique em `stop.cmd`** (na pasta MK-300), ou no terminal:
```
.\stop.cmd
```

## Ubuntu
Na pasta MK-300:
```bash
bash stop.sh
```

## Bom saber
- Ele mostra **"App MK-300 parado."** quando termina.
- Se aparecer "O app não estava rodando.", não há nada para parar.
- Tudo o que você salvou no app já está nos arquivos (`presets/`, `meus-timbres/`). Parar não apaga nada.
- **Antes de parar:** se você estiver no meio de uma edição, clique em **Salvar** primeiro. Mudanças não salvas no editor se perdem.
- Se mesmo assim a porta 5300 continuar ocupada (raro), reinicie o computador ou feche o processo `node` no Gerenciador de Tarefas (Windows) / `pkill -f scripts/servidor.mjs` (Ubuntu).
- O stop para o app nos dois modos (normal e rede); depois dele, os outros aparelhos não abrem mais o app.
