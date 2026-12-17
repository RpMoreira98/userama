import fs from 'node:fs';
import { builtinModules } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMP_OUT_DIR = path.resolve(ROOT_DIR, 'dist', '.server-tmp');

const nodeBuiltins = new Set([
  ...builtinModules,
  ...builtinModules.map((m) => `node:${m}`),
]);

await build({
  configFile: false,
  root: ROOT_DIR,
  logLevel: 'info',
  build: {
    ssr: path.resolve(ROOT_DIR, 'server.ts'),
    outDir: TEMP_OUT_DIR,
    emptyOutDir: true,
    copyPublicDir: false,
    minify: false,
    target: 'node20',
    rolldownOptions: {
      external: (id) => {
        if (nodeBuiltins.has(id) || id.startsWith('node:')) {
          return true;
        }
        if (id.startsWith('.') || id.startsWith('/') || path.isAbsolute(id)) {
          return false;
        }
        return true;
      },
      output: {
        format: 'esm',
        entryFileNames: 'server.js',
      },
    },
  },
});

fs.copyFileSync(
  path.resolve(TEMP_OUT_DIR, 'server.js'),
  path.resolve(ROOT_DIR, 'server.js')
);
fs.rmSync(TEMP_OUT_DIR, { recursive: true, force: true });

console.log('✓ server.js compilado com sucesso (Node >= 20)');
