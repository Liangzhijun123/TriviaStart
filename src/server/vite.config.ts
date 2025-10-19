import { defineConfig } from 'vite';
import { builtinModules } from 'node:module';
import path from 'path';

export default defineConfig({
  root: path.resolve(__dirname),
  ssr: {
    noExternal: true,
  },
  build: {
    emptyOutDir: false,
    ssr: path.resolve(__dirname, 'index.ts'),
    outDir: path.resolve(__dirname, '../../dist/server'),
    target: 'node22',
    sourcemap: true,
    rollupOptions: {
      external: [...builtinModules],
      output: {
        format: 'cjs',
        entryFileNames: 'index.cjs',
        inlineDynamicImports: true,
      },
    },
  },
});
