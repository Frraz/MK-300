// Gera os dados do site e as fichas dos bancos a partir de presets/presets.js.
// Uso (o atualizar-site.cmd já faz isto):
//   ELECTRON_RUN_AS_NODE=1 "%LOCALAPPDATA%\Programs\Microsoft VS Code\Code.exe" construir-site.js
// 1) valida todos os presets contra a base V076 (para se houver erro);
// 2) escreve html/assets/presets-data.js e html/assets/db-data.js;
// 3) escreve uma ficha por banco em meus-timbres/banco-NN-*.md.
'use strict';
const fs = require('fs');
const path = require('path');

const RAIZ = __dirname;
const { validarTodos, BASE } = require('./docs/base-de-dados/validar-presets.js');
const _J = JSON.parse(fs.readFileSync(path.join(__dirname, 'presets', 'presets.json'), 'utf8'));
const DADOS = { categorias: _J.categorias, bancos: _J.bancos, presets: _J.presets, CTRL_PADRAO: _J.controlesPadrao };

// ---------- 1. validar ----------
const r = validarTodos(DADOS.presets);
r.avisos.forEach((a) => console.log('AVISO ' + a));
if (r.erros.length) {
  r.erros.forEach((e) => console.log('ERRO  ' + e));
  console.log(`\n${r.erros.length} erro(s). Nada foi gerado: corrija presets/presets.js e rode de novo.`);
  process.exit(1);
}

// ---------- 2. dados do site ----------
const cab = (s) => `/* Gerado por construir-site.js em ${new Date().toISOString().slice(0, 10)}. Não edite à mão. */\n`;
const js = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const presets = DADOS.presets.slice().sort((a, b) => a.slot - b.slot).map((p) => ({
  ...p,
  banco: Math.ceil(p.slot / 4),
  letra: 'ABCD'[(p.slot - 1) % 4],
  controles: { ...DADOS.CTRL_PADRAO, ...(p.controles || {}) },
}));
fs.writeFileSync(path.join(RAIZ, 'html', 'assets', 'presets-data.js'),
  cab() + 'window.MK_PRESETS = ' + js({ categorias: DADOS.categorias, bancos: DADOS.bancos, presets }) + ';\n');

// a base inteira vai para o site (o explorador e os knobs usam a lista de parâmetros de cada modelo)
fs.writeFileSync(path.join(RAIZ, 'html', 'assets', 'db-data.js'), cab() + 'window.MK_DB = ' + js(BASE) + ';\n');

// ---------- 3. fichas por banco ----------
function fmt(mod, param, v) {
  if (mod === 'EQ') return (v > 0 ? '+' : '') + v + ' dB';
  if (mod === 'CAB' && param === 'Low Cut') return v + ' Hz';
  return String(v);
}
const pad = (n) => String(n).padStart(3, '0');
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const porBanco = {};
presets.forEach((p) => (porBanco[p.banco] = porBanco[p.banco] || []).push(p));
const gerados = [];
for (const [b, lista] of Object.entries(porBanco)) {
  const info = DADOS.bancos[b] || { titulo: 'Banco ' + b };
  const first = (b - 1) * 4 + 1;
  let md = `<!-- gerado por construir-site.js: não edite aqui, edite presets/presets.js -->\n`;
  md += `# Banco ${b} · ${info.titulo} (${pad(first)}–${pad(first + 3)})\n\n`;
  md += `> Gerado a partir de \`presets/presets.js\` e validado contra a base V076 (doc 18). Valores são **ponto de partida**: ajuste ao ouvido, no volume real.\n`;
  md += `> Parâmetro que não aparece = **deixe no padrão** do modelo. Tail é global (Glob → TAIL).\n\n`;
  for (const p of lista) {
    md += `## ${pad(p.slot)} · ${p.nome} (${p.letra} · LED ${p.led})\n\n${p.resumo}\n\n`;
    if (p.musica) md += `**Música:** ${p.musica.titulo}, ${p.musica.artista}\n\n`;
    if (p.referencia) md += `**Referência:** ${p.referencia}\n\n`;
    if (p.afinacao) md += `**Afinação:** ${p.afinacao}\n\n`;
    md += `**Preset Vol** ${p.vol} · **Pan** ${p.pan} · **BPM** ${p.bpm}\n\n`;
    md += `| # | Módulo | Ligado? | Modelo (como na tela) | Valores |\n|---|---|---|---|---|\n`;
    BASE.ordemCadeia.forEach((mod, i) => {
      const m = p.modulos[mod];
      const vals = Object.entries(m.p || {}).map(([k, v]) => `${k} ${fmt(mod, k, v)}`).join(' · ');
      md += `| ${i + 1} | ${mod} | ${m.on ? '**ON**' : 'off'} | ${m.modelo ? '`' + m.modelo + '`' : ''} | ${m.modelo ? vals : ''} |\n`;
    });
    md += `\n**Controles:** ${Object.entries(p.controles).map(([k, v]) => `${k} = ${v}`).join(' · ')}\n\n`;
    md += `**Por que assim**\n${p.porque.map((t) => '- ' + t).join('\n')}\n\n`;
    if (p.ajustes && p.ajustes.length) md += `| Se… | Faça |\n|---|---|\n${p.ajustes.map(([a, c]) => `| ${a} | ${c} |`).join('\n')}\n\n`;
    if (p.fontes && p.fontes.length) md += `**Fontes:** ${p.fontes.map((f) => `[${f.t}](${f.u})`).join(' · ')}\n\n`;
  }
  const nome = `banco-${String(b).padStart(2, '0')}-${slugify(info.titulo)}.md`;
  fs.writeFileSync(path.join(RAIZ, 'meus-timbres', nome), md);
  gerados.push(nome);
}
// remove fichas de banco antigas que não foram geradas desta vez
for (const f of fs.readdirSync(path.join(RAIZ, 'meus-timbres'))) {
  if (/^banco-\d\d-.*\.md$/.test(f) && !gerados.includes(f)) fs.unlinkSync(path.join(RAIZ, 'meus-timbres', f));
}

console.log(`${presets.length} presets válidos · ${r.avisos.length} aviso(s)`);
console.log('Gerado: html/assets/presets-data.js, html/assets/db-data.js, ' + gerados.map((g) => 'meus-timbres/' + g).join(', '));
