// Refaz as fichas meus-timbres/banco-*.md a partir de presets/presets.json (o app faz isso sozinho ao salvar).
import fs from 'node:fs';
import path from 'node:path';
import { APP } from './comum.mjs';
import { gerarFichas } from '../server/fichas.ts';

const raiz = path.resolve(APP, '..');
const ler = (f) => JSON.parse(fs.readFileSync(path.join(raiz, f), 'utf8'));
const feitas = gerarFichas(raiz, ler('presets/presets.json'), ler('docs/base-de-dados/mk300-v076.json'));
console.log('Fichas geradas:', feitas.join(', '));
