// Gera as fichas meus-timbres/banco-NN-*.md a partir de presets.json (para ler e imprimir fora do app).
import fs from 'node:fs';
import path from 'node:path';
import type { ArquivoPresets, BaseDB } from '../shared/tipos.ts';
import { mostrar, controleDe, pad3, letraDe, bancoDe } from '../shared/formato.ts';
import { ORDEM_CONTROLES } from '../shared/tipos.ts';
import { controlesParaMostrar } from '../shared/dzh-mapa.ts';

const slugify = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function gerarFichas(raiz: string, arq: ArquivoPresets, base: BaseDB): string[] {
  const pasta = path.join(raiz, 'meus-timbres');
  const porBanco = new Map<number, typeof arq.presets>();
  for (const p of [...arq.presets].sort((a, b) => a.slot - b.slot)) {
    const b = bancoDe(p.slot);
    if (!porBanco.has(b)) porBanco.set(b, []);
    porBanco.get(b)!.push(p);
  }
  const gerados: string[] = [];
  for (const [b, lista] of porBanco) {
    const info = arq.bancos[String(b)] ?? { titulo: 'Banco ' + b, categoria: 'livre' };
    const first = (b - 1) * 4 + 1;
    let md = '<!-- gerado pelo app MK-300: não edite aqui, edite no app (ou em presets/presets.json) -->\n';
    md += `# Banco ${b} · ${info.titulo} (${pad3(first)}–${pad3(first + 3)})\n\n`;
    md += '> Gerado a partir de `presets/presets.json` e validado contra a base V076 (doc 18). Valores são **ponto de partida**: ajuste ao ouvido, no volume real.\n';
    md += '> Parâmetro que não aparece = **deixe no padrão** do modelo. Tail é global (Glob → TAIL).\n\n';
    for (const p of lista) {
      const ctrl = controlesParaMostrar(p, arq.controlesPadrao);
      md += `## ${pad3(p.slot)} · ${p.nome} (${letraDe(p.slot)} · LED ${p.led})\n\n${p.resumo}\n\n`;
      if (p.musica) md += `**Música:** ${p.musica.titulo}, ${p.musica.artista}\n\n`;
      if (p.referencia) md += `**Referência:** ${p.referencia}\n\n`;
      if (p.afinacao) md += `**Afinação:** ${p.afinacao}\n\n`;
      md += `**Preset Vol** ${p.vol} · **Pan** ${p.pan} · **BPM** ${p.bpm}\n\n`;
      md += '| # | Módulo | Ligado? | Modelo (como na tela) | Valores |\n|---|---|---|---|---|\n';
      base.ordemCadeia.forEach((mod, i) => {
        const m = p.modulos[mod];
        const vals = Object.entries(m.p ?? {}).map(([k, v]) => {
          const u = controleDe(mod, k);
          return `${k} ${mostrar(mod, k, v)}${u.unidade === 'Hz' || u.unidade === 'dB' ? ' ' + u.unidade : ''}`;
        }).join(' · ');
        md += `| ${i + 1} | ${mod} | ${m.on ? '**ON**' : 'off'} | ${m.modelo ? '`' + m.modelo + '`' : ''} | ${m.modelo ? vals : ''} |\n`;
      });
      md += `\n**Controles:** ${ORDEM_CONTROLES.filter((k) => ctrl[k]).map((k) => `${k} = ${ctrl[k]}`).join(' · ')}\n\n`;
      if (p.porque?.length) md += `**Por que assim**\n${p.porque.map((t) => '- ' + t).join('\n')}\n\n`;
      if (p.ajustes?.length) md += `| Se… | Faça |\n|---|---|\n${p.ajustes.map(([a, c]) => `| ${a} | ${c} |`).join('\n')}\n\n`;
      if (p.fontes?.length) md += `**Fontes:** ${p.fontes.map((f) => `[${f.t}](${f.u})`).join(' · ')}\n\n`;
    }
    const nome = `banco-${String(b).padStart(2, '0')}-${slugify(info.titulo)}.md`;
    fs.writeFileSync(path.join(pasta, nome), md);
    gerados.push(nome);
  }
  for (const f of fs.readdirSync(pasta)) {
    if (/^banco-\d\d-.*\.md$/.test(f) && !gerados.includes(f)) fs.unlinkSync(path.join(pasta, f));
  }
  return gerados;
}
