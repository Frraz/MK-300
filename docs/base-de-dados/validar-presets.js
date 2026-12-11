// LEGADO (era usado pelo site antigo, removido em 11/12/2026). A validação de verdade é app/shared/validar.ts,
// usada pelo app antes de gravar e pelo npm test. Este script pode divergir dela: não confie nele.
//   node docs/base-de-dados/validar-presets.js
'use strict';
const fs = require('fs');
const path = require('path');

const BASE = JSON.parse(fs.readFileSync(path.join(__dirname, 'mk300-v076.json'), 'utf8'));
const ORDEM = BASE.ordemCadeia; // WAH … VOL, na ordem do app

const PROIBIDOS = {
  'wet level': 'o knob se chama "Level" na tela da V076',
  tail: 'Tail é global (Glob → TAIL → Delay/Reverb), não é parâmetro do preset',
  'ir mix': 'o app não tem IR Mix no CAB',
  mid: 'na tela o nome é "Middle"',
  presence: 'na tela o nome é "Pres"',
};

function acharModelo(mod, nome) {
  const lista = BASE.modulos[mod] ? BASE.modulos[mod].modelos : [];
  return lista.find((m) => m.tela === nome) || null;
}

// Formato esperado de cada valor, pelo nome do parâmetro.
function checarValor(mod, modelo, param, v) {
  const num = typeof v === 'number';
  if (param === 'Detect') return /^(Input|PreGate)$/.test(v) ? null : 'use "Input" ou "PreGate"';
  if (param === 'Sync') return /^(On|Off)$/.test(v) ? null : 'use "On" ou "Off"';
  if (param === 'Time') return (typeof v === 'string' && /^1\/(1|2|4|8|16|32)[DT]?$/.test(v)) || num ? null : 'use uma figura ("1/4", "1/4D", "1/8T") ou um número';
  if (param === 'Semi') return Number.isInteger(v) && v >= -24 && v <= 24 ? null : 'semitons inteiros de −24 a +24';
  if (param === 'Mode') return null;
  if (mod === 'CAB' && param === 'Low Cut') return num && v >= 20 && v <= 1000 ? null : 'Low Cut em Hz (número, a tela mostra 20 no mínimo)';
  if (mod === 'CAB' && param === 'High Cut') return typeof v === 'string' && /^\d{1,2}\.\dK$/.test(v) ? null : 'High Cut como na tela, ex.: "7.0K"';
  if (mod === 'EQ') return num && v >= -20 && v <= 20 ? null : 'dB de −20 a +20 (0 = neutro)';
  if (mod === 'MOD' && param === 'Speed') return num ? null : 'Speed é número (a tela mostra 1.0)';
  if (mod === 'REV' && /Pass$/.test(param)) return num && v >= 0 && v <= 100 ? null : 'High/Low Pass vão de 0 a 100 na tela (sem Hz)';
  if (!num) return 'valor deveria ser número de 0 a 100';
  if (v < 0 || v > 100) return 'fora da faixa 0–100';
  return null;
}

function validarPreset(p) {
  const erros = [], avisos = [];
  const id = `[${String(p.slot).padStart(3, '0')}] ${p.nome || '?'}`;
  const E = (m) => erros.push(`${id}: ${m}`);
  const A = (m) => avisos.push(`${id}: ${m}`);

  if (!Number.isInteger(p.slot) || p.slot < 1 || p.slot > 160) E('slot precisa ser 1–160');
  if (!p.nome) E('falta o nome');
  else if (p.nome.length > 10) A(`nome com ${p.nome.length} caracteres; o limite do display não foi confirmado, prefira até 10`);
  if (!(p.vol >= 0 && p.vol <= 100)) E('Preset Vol precisa ser 0–100');
  if (p.pan !== undefined && !/^(C|L\d{1,2}|R\d{1,2})$/.test(String(p.pan))) E('Pan: use "C", "L10", "R10"…');
  if (p.bpm !== undefined && !(p.bpm >= 40 && p.bpm <= 300)) E('BPM fora da faixa');

  const mods = p.modulos || {};
  for (const k of Object.keys(mods)) if (!ORDEM.includes(k)) E(`módulo "${k}" não existe (use ${ORDEM.join(', ')})`);
  for (const mod of ORDEM) {
    const m = mods[mod];
    if (!m) { E(`falta o módulo ${mod} (use { on: false } se estiver desligado)`); continue; }
    if (!m.modelo) { if (m.on) E(`${mod} ligado sem modelo`); continue; }
    const modelo = acharModelo(mod, m.modelo);
    if (!modelo) { E(`${mod}: modelo "${m.modelo}" não existe na V076 (escreva como na tela, com o número)`); continue; }
    if (modelo.ps === 'duvida') A(`${mod} ${modelo.tela}: parâmetros ainda não confirmados na tela (❓)`);
    for (const [param, v] of Object.entries(m.p || {})) {
      const pl = param.toLowerCase();
      if (PROIBIDOS[pl]) { E(`${mod} ${modelo.tela}: "${param}": ${PROIBIDOS[pl]}`); continue; }
      if (!modelo.params.includes(param)) {
        E(`${mod} ${modelo.tela}: parâmetro "${param}" não existe neste modelo (tem: ${modelo.params.join(', ')})`);
        continue;
      }
      const prob = checarValor(mod, modelo, param, v);
      if (prob) E(`${mod} ${modelo.tela} · ${param} = ${JSON.stringify(v)}: ${prob}`);
    }
  }
  return { erros, avisos };
}

function validarTodos(lista) {
  const erros = [], avisos = [], slots = new Map();
  for (const p of lista) {
    if (slots.has(p.slot)) erros.push(`slot ${p.slot} usado duas vezes (${slots.get(p.slot)} e ${p.nome})`);
    slots.set(p.slot, p.nome);
    const r = validarPreset(p);
    erros.push(...r.erros); avisos.push(...r.avisos);
  }
  return { erros, avisos };
}

module.exports = { validarPreset, validarTodos, BASE };

if (require.main === module) {
  const { presets } = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', '..', 'presets', 'presets.json'), 'utf8'));
  const r = validarTodos(presets);
  r.erros.forEach((e) => console.log('ERRO  ' + e));
  r.avisos.forEach((a) => console.log('AVISO ' + a));
  console.log(`\n${presets.length} preset(s) · ${r.erros.length} erro(s) · ${r.avisos.length} aviso(s)`);
  process.exitCode = r.erros.length ? 1 : 0;
}
