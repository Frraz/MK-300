// Gera mk300-v076.json e docs/18-base-de-dados-mk300.md a partir de definicoes.js
// + nomes reais de AMP/DS/CAB lidos de mk300_am4_ampCab.bin + referências de docs/07a.
//
// Rodar (não há Python/Node instalados; usa o Electron do VS Code como Node):
//   $env:ELECTRON_RUN_AS_NODE=1; & "$env:LOCALAPPDATA\Programs\Microsoft VS Code\Code.exe" docs\base-de-dados\construir-base.js
'use strict';
const fs = require('fs');
const path = require('path');

const AQUI = __dirname;
const RAIZ = path.resolve(AQUI, '..', '..');
const DEF = require('./definicoes.js');
const BIN = path.join(RAIZ, 'Downloads', 'M-EFCS-2026-12-04', 'M-EFCS', 'data', 'flutter_assets', 'lib', 'resources', 'bin', 'mk300', 'mk300_am4_ampCab.bin');
const APPSO = path.join(RAIZ, 'Downloads', 'M-EFCS-2026-12-04', 'M-EFCS', 'data', 'app.so');

// ---------- nomes de captura direto do binário do editor ----------
function lerNomes() {
  const b = fs.readFileSync(BIN);
  const ler = (off, passo, n) => Array.from({ length: n }, (_, i) => {
    let o = off + i * passo, s = '';
    while (b[o] && s.length < 40) s += String.fromCharCode(b[o++]);
    return s;
  });
  return { DS: ler(4, 12288, 40), AMP: ler(491524, 12288, 120), CAB: ler(1966084, 8192, 100) };
}

// ---------- referências reais (docs/07a, conjunto AM4) ----------
function lerReferencias() {
  const md = fs.readFileSync(path.join(RAIZ, 'docs', '07a-lista-de-modelos-de-fabrica.md'), 'utf8');
  const fim = md.indexOf('## Conjunto AM3');
  const am4 = fim > 0 ? md.slice(0, fim) : md;
  const sec = (titulo) => {
    const i = am4.indexOf(titulo);
    if (i < 0) return {};
    const resto = am4.slice(i + titulo.length);
    const j = resto.search(/\n###? /);
    const bloco = j > 0 ? resto.slice(0, j) : resto;
    const ref = {};
    for (const linha of bloco.split('\n')) {
      const m = linha.match(/^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/);
      if (m) ref[+m[1]] = { nome: m[2], ref: m[3] };
    }
    return ref;
  };
  return { DS: sec('### DS (40) – AM4'), AMP: sec('### AMP (120)'), CAB: sec('### CAB (100)') };
}

// ---------- strings do editor (para checar nomes) ----------
function lerStringsEditor() {
  if (!fs.existsSync(APPSO)) return null;
  const b = fs.readFileSync(APPSO);
  const set = new Set();
  let cur = '';
  for (const c of b) {
    if (c >= 32 && c < 127) cur += String.fromCharCode(c);
    else { if (cur.length >= 2) set.add(cur); cur = ''; }
  }
  return set;
}

// Aliases: rótulo do app do celular → rótulo abreviado do editor do PC
const ALIAS_EDITOR = { 'High Pass': 'HPass', 'Low Pass': 'LPass', 'RiseTime': 'RiseT', 'Sample Rate': 'Sample', 'Noise Level': 'Noise' };

// ---------- montar a base ----------
const nomesBin = lerNomes();
const refs = lerReferencias();
const editor = lerStringsEditor();
const avisos = [];

function capturas(tipo, params, ps, extra) {
  return nomesBin[tipo].map((tela, i) => {
    const n = i + 1;
    const nome = tela.replace(/^\d+/, '');
    const r = refs[tipo][n];
    if (r && r.nome.replace(/\s+/g, '') !== nome.replace(/\s+/g, '') && !tela.startsWith(String(n) + r.nome.slice(0, 8))) {
      avisos.push(`${tipo} ${n}: tela "${tela}" × 07a "${r.nome}"`);
    }
    return Object.assign({ n, tela, nome: r ? r.nome : nome, referencia: r ? r.ref : '', tipo: 'captura', params, ps }, extra || {});
  });
}

const base = { firmware: DEF.firmware, data: DEF.data, legendaStatus: {
  tela: 'visto nos prints do app MK300 v76 (07/12/2026)',
  aparelho: 'conferido pelo usuário na pedaleira V076 (06/12/2026)',
  oficial: 'documento oficial M-VAVE, ainda não visto na tela da V076',
  duvida: 'incerto: conferir na tela antes de usar',
}, ordemCadeia: DEF.ordemCadeia, porPreset: DEF.porPreset, modulos: {}, global: DEF.global };

for (const m of DEF.modulos) {
  const saida = { status: m.status, nota: m.nota || '', modelos: [] };
  if (m.id === 'DS') {
    for (const g of m.grupos) {
      if (g.tipo === 'MW') g.modelos.forEach((x) => saida.modelos.push(Object.assign({ tela: x.nome, tipo: 'MW' }, x)));
      else capturas('DS', g.params, g.ps, { padrao: g.padrao, nota: g.nota }).forEach((x) => saida.modelos.push(x));
    }
  } else if (m.id === 'AMP' || m.id === 'CAB') {
    saida.modelos = capturas(m.id, m.params, m.ps, m.faixas ? { faixas: m.faixas } : null);
  } else if (m.modelosBase) {
    const mono = m.modelosBase.map((x) => ({ nome: x.nome, tela: x.nome, params: m.paramsComuns.concat(x.extras), ps: x.ps, psComuns: m.paramsComunsStatus, nota: x.nota || '' }));
    const st = m.modelosBase.map((x) => ({ nome: x.nome + m.sufixoStereo, tela: x.nome + m.sufixoStereo, params: m.paramsComuns.concat(x.extras), ps: x.ps === 'tela' ? 'tela' : 'oficial', psComuns: m.paramsComunsStatus, nota: x.nota || '' }));
    if (m.id === 'REV') { st.find((x) => x.nome === 'Hall stereo').ps = 'tela'; }
    saida.modelos = mono.concat(m.pingPong ? [{ nome: m.pingPong, tela: m.pingPong, params: m.paramsComuns.slice(), ps: 'oficial', psComuns: m.paramsComunsStatus }] : [], st);
    saida.paramsComuns = m.paramsComuns;
    saida.paramsComunsNota = m.paramsComunsNota;
  } else {
    saida.modelos = m.modelos.map((x) => Object.assign({ tela: x.nome }, x));
  }
  saida.modelos.forEach((x, i) => { if (x.n === undefined) x.ordem = i + 1; else x.ordem = i + 1; });
  saida.contagem = saida.modelos.length;
  base.modulos[m.id] = saida;
}

// ---------- verificações ----------
const esperado = { WAH: 6, FX: 16, GATE: 8, DS: 52, AMP: 120, CAB: 100, EQ: 3, MOD: 20, REV: 18, DLY: 27, VOL: 1 };
for (const [k, v] of Object.entries(esperado)) {
  if (base.modulos[k].contagem !== v) avisos.push(`Contagem ${k}: ${base.modulos[k].contagem} (esperado ${v}, conforme prints)`);
}
const naoNoEditor = new Set();
if (editor) {
  for (const [id, mod] of Object.entries(base.modulos)) {
    for (const x of mod.modelos) {
      if (x.tipo !== 'captura' && !editor.has(x.tela)) naoNoEditor.add(`${id}: modelo "${x.tela}"`);
      if (x.tipo === 'captura') continue;
      for (const p of x.params || []) {
        if (/Hz$/.test(p) || p === 'Q') continue;
        if (!editor.has(p) && !editor.has(ALIAS_EDITOR[p] || '')) naoNoEditor.add(`${id}: parâmetro "${p}"`);
      }
    }
  }
}
base.verificacao = { nomesNaoEncontradosNoEditor: [...naoNoEditor].sort(), avisos };
fs.writeFileSync(path.join(AQUI, 'mk300-v076.json'), JSON.stringify(base, null, 1) + '\n');

// ---------- markdown (doc 18) ----------
const ICONE = { tela: '✔ tela', aparelho: '✔ aparelho', oficial: '📄 oficial', duvida: '❓ conferir' };
const L = [];
const p = (s = '') => L.push(s);
p('# 18 · Base de dados da MK-300 (firmware V076)');
p();
p('> **Arquivo gerado** por `docs/base-de-dados/construir-base.js` a partir de `definicoes.js` e dos arquivos do editor M-EFCS. Não edite à mão: mude `definicoes.js` e rode o script.');
p();
p('Esta é a lista do que **existe de verdade** na sua MK-300 com a V076: cada módulo, cada modelo com o nome **exatamente como aparece na tela**, e os parâmetros na ordem da tela. **Todo preset deste guia tem que usar só o que está aqui.**');
p();
p('## Como ler o status');
p();
p('| Status | Significa | Pode usar em preset? |');
p('|---|---|---|');
p('| ✔ tela | Visto nos prints do app v76 (07/12/2026) | Sim |');
p('| ✔ aparelho | Você conferiu na pedaleira V076 (06/12/2026) | Sim |');
p('| 📄 oficial | Documento oficial M-VAVE (Effects Description V69+, NEW DS LIST V073, notas de versão), ainda não visto na tela da V076 | Sim, mas confira o nome do knob ao digitar |');
p('| ❓ conferir | Incerto ou contraditório | Só depois de ver na tela |');
p();
p('**Fontes, da mais forte para a mais fraca:** prints da V076 → arquivo de modelos do editor M-EFCS (`mk300_am4_ampCab.bin`, idêntico aos prints letra por letra) → notas de versão oficiais → PDF Effects Description (V69+) → internet (quase nada sobre a V076).');
p();
p('## Resumo: quantos modelos cada módulo tem');
p();
p('| Módulo | Modelos | Observação |');
p('|---|---|---|');
const obsResumo = { WAH: '', FX: 'Pitch shifter e Whammy são os 2 últimos', GATE: '**8**: não existe "AI Ms Gate Gen2"', DS: '12 MW (sem número) + 40 capturas (1–40)', AMP: '1–100 guitarra, 101–120 baixo', CAB: '1–80 guitarra, 81–100 baixo', EQ: '', MOD: '14 mono + 6 Stereo', REV: '9 + 9 "stereo"', DLY: '13 + PingPong Stereo + 13 "Stereo"', VOL: '' };
for (const id of DEF.ordemCadeia) p(`| ${id} | ${base.modulos[id].contagem} | ${obsResumo[id] || ''} |`);
p();
p(`**Ordem padrão da cadeia no app:** ${DEF.ordemCadeia.join(' → ')}. (${DEF.ordemCadeiaNota})`);
p();
p('**Por preset:** ' + DEF.porPreset.map((x) => `${x.nome} (${x.faixa})`).join(' · ') + '.');
p();

function tabelaModelos(mod, comBase) {
  p(comBase ? '| # | Nome na tela | Baseado em | Parâmetros (ordem da tela) | Padrão / faixa | Status |' : '| # | Nome na tela | Parâmetros (ordem da tela) | Padrão / faixa / nota | Status |');
  p(comBase ? '|---|---|---|---|---|---|' : '|---|---|---|---|---|');
  for (const x of mod.modelos) {
    const extra = [x.padrao, x.faixas ? Object.entries(x.faixas).map(([k, v]) => `${k}: ${v}`).join('; ') : '', x.nota].filter(Boolean).join(' · ');
    const params = (x.params || []).join(' · ');
    if (comBase) p(`| ${x.ordem} | \`${x.tela}\` | ${x.base || ''} | ${params} | ${extra} | ${ICONE[x.ps]} |`);
    else p(`| ${x.ordem} | \`${x.tela}\` | ${params} | ${extra} | ${ICONE[x.ps]} |`);
  }
  p();
}

for (const id of DEF.ordemCadeia) {
  const mod = base.modulos[id];
  const def = DEF.modulos.find((m) => m.id === id);
  p(`## ${id} (${mod.contagem})`);
  p();
  if (mod.nota) { p(`> ${mod.nota}`); p(); }
  if (id === 'DS') {
    p('### DS · white-box MW (12), no topo da lista');
    p();
    tabelaModelos({ modelos: mod.modelos.filter((x) => x.tipo === 'MW') }, true);
    const g = def.grupos[1];
    p('### DS · capturas AM4 (40), depois dos MW');
    p();
    p(`**Parâmetros de todas as capturas:** ${g.params.join(' · ')} (${ICONE[g.ps]}). **${g.nota}** Valores neutros: ${g.padrao}.`);
    p();
    p('| Na tela | Baseado em |');
    p('|---|---|');
    for (const x of mod.modelos.filter((x) => x.tipo === 'captura')) p(`| \`${x.tela}\` | ${x.referencia} |`);
    p();
  } else if (id === 'AMP' || id === 'CAB') {
    p(`**Parâmetros de todos os ${id}:** ${def.params.join(' · ')} (${ICONE[def.ps]}).`);
    p();
    p(`| Na tela | ${id === 'AMP' ? 'Baseado em' : 'Gabinete / falante / microfone'} |`);
    p('|---|---|');
    for (const x of mod.modelos) p(`| \`${x.tela}\` | ${x.referencia} |`);
    p();
  } else if (def.modelosBase) {
    p(`**Parâmetros comuns (ordem da tela):** ${def.paramsComuns.join(' · ')} (${ICONE[def.paramsComunsStatus]}). ${def.paramsComunsNota}`);
    p();
    p('| # | Nome na tela | Parâmetros extras | Status dos extras | Versão estéreo (nome exato) |');
    p('|---|---|---|---|---|');
    def.modelosBase.forEach((x, i) => p(`| ${i + 1} | \`${x.nome}\` | ${x.extras.join(' · ') || '—'}${x.nota ? ' (' + x.nota + ')' : ''} | ${x.extras.length ? ICONE[x.ps] : '—'} | \`${x.nome}${def.sufixoStereo}\` |`));
    if (def.pingPong) p(`| ${def.modelosBase.length + 1} | \`${def.pingPong}\` | — | — | (já é estéreo) |`);
    p();
    p(`Ordem na lista do app: os ${def.modelosBase.length} mono${def.pingPong ? ', depois `' + def.pingPong + '`' : ''}, depois os ${def.modelosBase.length} com "${def.sufixoStereo.trim()}" na mesma ordem.`);
    p();
  } else {
    tabelaModelos(mod, false);
  }
}

p('## Telas globais (não são do preset)');
p();
p('Tudo abaixo vale para a pedaleira inteira, não para um preset. **Não coloque isto numa ficha de preset como se fosse do preset.**');
p();
for (const s of DEF.global.secoes) { p(`**${s.titulo}**`); p(); s.itens.forEach((i) => p(`- ${i}`)); p(); }

p('## Regras para montar presets (o que esta base corrigiu)');
p();
p('1. **Use o nome exato da tela.** Capturas sempre com o número na frente: `33MID-BOST`, `100MES_CH3_AM`, `12MESA_412_EC`.');
p('2. **GATE tem 8 modelos.** "AI Ms Gate Gen2" não existe.');
p('3. **Compress:** os knobs são **Sustain · Attack · Level · Blend** (não "Wet Level").');
p('4. **AI Gate / AI Ms Gate:** Gate · Bias · Detect. Bias padrão **0**; Detect **Input** ou **PreGate**.');
p('5. **REV High Pass / Low Pass são números de 0 a 100** na tela, não Hz. Não escreva "HP 200 Hz · LP 5 kHz": escreva o número (ex.: High Pass 60 · Low Pass 65).');
p('6. **Tail não é do preset.** É global: Glob → TAIL → Delay / Reverb (OFF · Auto · Force).');
p('7. **DLY:** Time · Fb · Mix · Sync. Com Sync ligado, Time vira figura (1/4, 1/8…). O 7º modelo é **Tremolo** (não "Termolo").');
p('8. **CAB:** só Level · Low Cut · High Cut (Hz). O app não tem IR Mix.');
p('9. **Capturas (DS e AMP) não têm Tone.** Só os MW-xxx têm.');
p('10. Parâmetro marcado ❓: confira na tela antes de usar.');
p();

const conferir = [];
for (const [id, mod] of Object.entries(base.modulos)) for (const x of mod.modelos) if (x.ps === 'duvida') conferir.push(`${id} → \`${x.tela}\`: ${x.nota || 'conferir nomes dos knobs'}`);
p('## Checklist: prints que ainda faltam (só o necessário)');
p();
p('Para tirar as últimas dúvidas, abra o modelo no app e fotografe a tela **com todos os knobs visíveis** (role para baixo se tiver segunda linha):');
p();
conferir.forEach((c) => p(`- [ ] ${c}`));
p('- [ ] AMP (qualquer modelo) e DS captura: a **segunda linha** de knobs (Treble · Reso · Pres · Bright)');
p('- [ ] REV `Hall stereo`: o 5º knob (abaixo de Decay/Mix/High Pass/Low Pass)');
p('- [ ] REV: mexa no High Pass e veja se a tela mostra número ou Hz');
p('- [ ] FX `Pitch`, `Octave`, `Pitch shifter`, `Whammy`');
p('- [ ] GATE `Pro Gate`, `Soft Gate`');
p('- [ ] DS `MW-808`, `MW-HRZ`, `MW-OCD` (os MW mais usados)');
p('- [ ] DLY `Duck`, `Dtype`, `Analog Stereo`; REV `Plate`, `Shimmer`, `Swell`');
p();
if (base.verificacao.nomesNaoEncontradosNoEditor.length) {
  p('## Nomes que não aparecem no editor do PC');
  p();
  p('O editor M-EFCS usa rótulos próprios (às vezes abreviados). Estes nomes vêm do PDF oficial e não foram achados no editor. Trate como "confira na tela":');
  p();
  base.verificacao.nomesNaoEncontradosNoEditor.forEach((x) => p(`- ${x}`));
  p();
}
fs.writeFileSync(path.join(RAIZ, 'docs', '18-base-de-dados-mk300.md'), L.join('\n'));

console.log('Contagens:', Object.fromEntries(Object.entries(base.modulos).map(([k, v]) => [k, v.contagem])));
console.log('Avisos:', avisos.length ? avisos : 'nenhum');
console.log('Não achados no editor:', [...naoNoEditor]);
