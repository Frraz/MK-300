/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { apiMk300 } from './server/api.ts';

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.resolve(aqui, '..');

export default defineConfig({
  plugins: [react(), apiMk300(raiz)],
  define: { __RAIZ__: JSON.stringify(raiz.split(path.sep).join('/')) },
  server: {
    port: 5300,
    strictPort: true,
    host: '127.0.0.1',
    fs: { allow: [raiz] },
    watch: { ignored: ['**/presets/**', '**/meus-timbres/**', '**/medicao/**', '**/dzh/**'] },
  },
  preview: { port: 5300, strictPort: true, host: '127.0.0.1' },
  test: { include: ['testes/**/*.test.ts'] },
});
