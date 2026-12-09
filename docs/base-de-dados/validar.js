// Valida fichas de preset (.md) contra a base mk300-v076.json.
// Uso: ELECTRON_RUN_AS_NODE=1 Code.exe docs/base-de-dados/validar.js [arquivos.md ...]
// Sem argumentos: valida todos os .md de meus-timbres/.
'use strict';
const fs = require('fs');
const path = require('path');

const AQUI = __dirname;
const RAIZ = path.resolve(AQUI, '..', '..');
const BASE = JSON.parse(fs.readFileSync(path.join(AQUI, 'mk300-v076.json'), 'utf8'));
const MODS = Object.keys(BASE.modulos);

// ---------- índice de nomes de modelos ----------
const norm = (s) => s.toLowerCase().replace(/[\s`*]/g, '');
const indice = {}; // modulo -> Map(nomeNormalizado -> modelo)
for (const id of MODS) {
  const mapa = new Map();
  for (const m of BASE.modulos[id].modelos) {
    const nomes = [m.tela, m.nome, m.tela.replace(/^\d+/, '')];
    for (const n of nomes) if (n) mapa.set(norm(n), m);
  }
  indice[id] = mapa;
}
// apelidos usados nas fichas → nome de parâmetro na tela
const ALIAS = { mid: 'middle', hp: 'high pass', lp: 'low pass', 'wet level': null };

function acharModelo(id, texto) {
  const t = norm(texto.replace(/\(.*?\)/g, ''));
  if (!t) return null;
  return indice[id].get(t) || null;
}

function moduloDaCelula(c) {
  const m = c.replace(/\*/g, '').trim().match(/^([A-Z]+)\b/);
  return m && MODS.includes(m[1]) ? m[1] : null;
}

// ---------- validação ----------
const problemas = [];
function erro(arq, ln, nivel, msg, trecho) { problemas.push({ arq, ln, nivel, msg, trecho: trecho.trim().slice(0, 140) }); }

function validarSegmentos(arq, ln, id, celula, modeloAtual) {
  let modelo = modeloAtual;
  const limpo = celula.replace(/\((?:[^()]|\([^()]*\))*\)/g, ' '); // ignora comentários entre parênteses
  if (/^\s*(off|—|-|igual|\(igual)/i.test(celula.trim())) return modelo;
  const segs = limpo.split(/\s+·\s+|;\s+/).map((s) => s.trim()).filter(Boolean);
  for (let seg of segs) {
    const negrito = seg.match(/\*\*(.+?)\*\*/);
    const crase = seg.match(/`(.+?)`/);
    const semMarca = seg.replace(/[*`]/g, '').trim();
    // 1) segmento é um nome de modelo?
    const candidato = crase ? crase[1] : negrito && !/\d/.test(negrito[1].replace(/[0-9]+[A-Z_]/, '')) ? negrito[1] : semMarca;
    const mod = acharModelo(id, candidato) || acharModelo(id, semMarca);
    if (mod) { modelo = mod; continue; }
    if ((negrito || crase) && !/\s[-−+]?\d/.test(semMarca) && !/^(on|off)$/i.test(semMarca)) {
      // negrito sem número: provavelmente nome de modelo desconhecido
      if (!/^[A-Z][a-z]+ [A-Z]/.test(semMarca) || id !== 'EQ') {
        if (!['ON', 'OFF'].includes(semMarca.toUpperCase()) && semMarca.length > 1 && !/^(Sync|Time|Mix|Fb)\b/.test(semMarca)) {
          erro(arq, ln, 'ERRO', `${id}: modelo "${semMarca}" não existe na V076`, celula);
        }
      }
      continue;
    }
    // 2) parâmetro "Nome valor"
    const pm = semMarca.match(/^([A-Za-z][A-Za-z .\-/]*?)\s+([-−+]?[\d.,]+|1\/\d+D?T?|Input|PreGate|On|Off|ON|OFF|Auto|Force|Oct1|Oct2|MBody|LP|HP)\b/);
    if (!pm) continue;
    let nome = pm[1].trim();
    const resto = semMarca.slice(pm[0].length);
    const nl = nome.toLowerCase();
    if (nl === 'wet level') erro(arq, ln, 'ERRO', `${id}: "Wet Level" não existe na tela da V076; o knob se chama "Level"`, celula);
    if (nl === 'tail') { erro(arq, ln, 'ERRO', `${id}: Tail não é parâmetro do preset; é global (Glob → TAIL → Delay/Reverb)`, celula); continue; }
    if (nl === 'ir mix') erro(arq, ln, 'ERRO', 'CAB: o app não tem IR Mix', celula);
    if (id === 'REV' && /^(hp|lp|high pass|low pass)$/.test(nl) && /hz/i.test(resto + pm[2] + ' ' + semMarca)) {
      erro(arq, ln, 'ERRO', 'REV: High Pass / Low Pass são números de 0 a 100 na tela, não Hz', celula);
    }
    if (!modelo || id === 'EQ') continue;
    const permitidos = (modelo.params || []).map((p) => p.toLowerCase());
    const alvo = ALIAS[nl] !== undefined ? ALIAS[nl] : nl;
    if (alvo && !permitidos.includes(alvo)) {
      if (nl === 'tone' && modelo.tipo === 'captura') erro(arq, ln, 'ERRO', `${id} ${modelo.tela}: capturas não têm Tone (use Treble/Bright)`, celula);
      else if (!(nl === 'sync' && /DLY|MOD/.test(id))) erro(arq, ln, 'ERRO', `${id} ${modelo.tela}: parâmetro "${nome}" não existe neste modelo (tem: ${modelo.params.join(', ')})`, celula);
    } else if (modelo.ps === 'duvida') {
      erro(arq, ln, 'AVISO', `${id} ${modelo.tela}: modelo com parâmetros ainda não confirmados na tela (❓)`, celula);
    }
  }
  return modelo;
}

function validarArquivo(arq) {
  const linhas = fs.readFileSync(arq, 'utf8').split(/\r?\n/);
  const nomeArq = path.relative(RAIZ, arq);
  linhas.forEach((linha, i) => {
    const ln = i + 1;
    if (/Gen2/i.test(linha)) erro(nomeArq, ln, 'ERRO', '"AI Ms Gate Gen2" não existe (GATE tem 8 modelos)', linha);
    if (/Termolo/.test(linha)) erro(nomeArq, ln, 'ERRO', 'o delay se chama "Tremolo", não "Termolo"', linha);
    if (!linha.trim().startsWith('|')) return;
    const cel = linha.split('|').slice(1, -1).map((c) => c.trim());
    if (cel.length < 2) return;
    // formato largo: | MÓDULO | preset A | preset B |...
    let id = moduloDaCelula(cel[0]);
    let inicio = 1;
    // formato detalhado: | nº | MÓDULO | ON | modelo | params |
    if (!id && cel.length >= 3 && /^\d+$/.test(cel[0])) { id = moduloDaCelula(cel[1]); inicio = 2; }
    if (!id) return;
    if (/^\s*(ON|OFF)\s*$/i.test(cel[inicio].replace(/\*/g, ''))) {
      if (/OFF/i.test(cel[inicio])) return;
      inicio++;
    }
    if (inicio === 1) {
      for (let k = 1; k < cel.length; k++) validarSegmentos(nomeArq, ln, id, cel[k], null);
    } else {
      let modelo = null;
      for (let k = inicio; k < cel.length; k++) modelo = validarSegmentos(nomeArq, ln, id, cel[k], modelo);
    }
  });
}

let arquivos = process.argv.slice(2).filter((a) => a.endsWith('.md'));
if (!arquivos.length) {
  const pasta = path.join(RAIZ, 'meus-timbres');
  arquivos = fs.readdirSync(pasta).filter((f) => f.endsWith('.md') && !/LEIA-ME/i.test(f)).map((f) => path.join(pasta, f));
}
// fichas geradas por construir-site.js já foram validadas na fonte (presets/presets.js, validar-presets.js)
arquivos = arquivos.filter((a) => { const t = fs.readFileSync(a, 'utf8'); return !t.startsWith('<!-- gerado por construir-site.js') && !t.startsWith('<!-- gerado pelo app MK-300'); });
arquivos.forEach((a) => validarArquivo(path.resolve(a)));

const erros = problemas.filter((p) => p.nivel === 'ERRO');
const avisos = problemas.filter((p) => p.nivel === 'AVISO');
for (const p of problemas) console.log(`${p.nivel}  ${p.arq}:${p.ln}  ${p.msg}`);
console.log(`\n${arquivos.length} arquivo(s) · ${erros.length} erro(s) · ${avisos.length} aviso(s)`);
process.exitCode = erros.length ? 1 : 0;
