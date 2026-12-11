// Manda um arquivo para a lixeira em vez de apagar de vez.
// No Ubuntu usa a lixeira do sistema (gio trash): dá para recuperar pelo gerenciador de arquivos.
// Sem gio (Windows) ou nos testes, move para a pasta .lixeira/ ao lado (ignorada pelo git).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export function paraLixeira(arquivo: string, reserva = path.join(path.dirname(arquivo), '.lixeira')): void {
  if (!fs.existsSync(arquivo)) return;
  if (!process.env.VITEST) {
    try { execFileSync('gio', ['trash', arquivo], { stdio: 'ignore' }); return; } catch { /* sem gio: usa a reserva */ }
  }
  fs.mkdirSync(reserva, { recursive: true });
  let destino = path.join(reserva, path.basename(arquivo));
  for (let n = 2; fs.existsSync(destino); n++) destino = path.join(reserva, `${path.parse(arquivo).name} (${n})${path.extname(arquivo)}`);
  fs.renameSync(arquivo, destino);
}
