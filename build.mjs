import { build } from 'esbuild';
import { existsSync } from 'node:fs';

const watch = process.argv.includes('--watch');

if (!existsSync('manifest.json') || !existsSync('styles.css')) {
  console.error('Build stopped: manifest.json / styles.css must sit next to main.js.');
  process.exit(1);
}

const options = {
  entryPoints: ['src/main.ts'],
  bundle: true,
  platform: 'browser',
  format: 'cjs',
  target: 'es2020',
  external: ['obsidian'],
  outfile: 'main.js',
  sourcemap: false,
  legalComments: 'none',
};

if (watch) {
  const ctx = await (await import('esbuild')).context(options);
  await ctx.watch();
  console.log('Watching for changes...');
} else {
  await build(options);
  console.log('Built main.js');
}
