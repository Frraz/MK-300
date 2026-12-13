// A documentação não pode apodrecer: links que existem, todo doc no índice e toda música ligada a um preset.
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..', '..');
const ler = (f: string) => fs.readFileSync(path.join(RAIZ, f), 'utf8');

/** Os .md do projeto (sem node_modules, rascunhos e arquivos baixados). */
function documentos(pasta = ''): string[] {
  const fora = new Set(['node_modules', 'temp', 'Downloads', 'audio', 'Prints']);
  return fs.readdirSync(path.join(RAIZ, pasta), { withFileTypes: true }).flatMap((e) => {
    const rel = path.join(pasta, e.name);
    if (e.isDirectory()) return fora.has(e.name) || e.name.startsWith('.') ? [] : documentos(rel);
    return e.name.endsWith('.md') ? [rel] : [];
  });
}

describe('documentação', () => {
  it('nenhum link para arquivo quebrado', () => {
    const quebrados: string[] = [];
    for (const f of documentos()) {
      for (const [, link] of ler(f).matchAll(/\]\((?!https?:|mailto:|#)([^)\s]+)\)/g)) {
        const alvo = decodeURI(link).split('#')[0];
        if (!fs.existsSync(path.join(RAIZ, path.dirname(f), alvo))) quebrados.push(`${f} → ${link}`);
      }
    }
    expect(quebrados).toEqual([]);
  });

  it('todo doc numerado está no índice do README', () => {
    const readme = ler('README.md');
    const faltam = fs.readdirSync(path.join(RAIZ, 'docs')).filter((f) => /^\d+.*\.md$/.test(f) && !readme.includes(`docs/${f}`));
    expect(faltam).toEqual([]);
  });

  it('toda música cadastrada tem preset e chave única', () => {
    const refs: { chave: string; presets: number[] }[] = JSON.parse(ler('referencias/referencias.json')).referencias;
    const slots = new Set(JSON.parse(ler('presets/presets.json')).presets.map((p: { slot: number }) => p.slot));
    expect(new Set(refs.map((r) => r.chave)).size).toBe(refs.length);
    expect(refs.filter((r) => !r.presets.length || r.presets.some((s) => !slots.has(s))).map((r) => r.chave)).toEqual([]);
  });

  it('todo preset com música tem ficha de referência no índice das fichas', () => {
    const pasta = 'meus-timbres/referencias';
    const indice = ler(`${pasta}/LEIA-ME.md`);
    const fora = fs.readdirSync(path.join(RAIZ, pasta)).filter((f) => f !== 'LEIA-ME.md' && !indice.includes(`(${f})`));
    expect(fora).toEqual([]);
  });
});
