#!/usr/bin/env node
/**
 * Copy the locally built A Timeline plugin into the local test vault.
 *
 * Usage (from the plugin repo root):
 *   npm run vault:sync
 *   node tools/vault/install-plugin.mjs [vault-dir] [plugin-dir]
 *
 * Defaults: vault-dir = ../a-timeline-test-vault (sibling of this repo),
 *           plugin-dir = this repo root (where main.js / manifest.json / styles.css are built).
 */
import { cpSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..', '..');
const vaultRoot = resolve(process.argv[2] ?? process.env.A_TIMELINE_VAULT ?? join(repoRoot, '..', 'a-timeline-test-vault'));
const pluginSource = resolve(process.argv[3] ?? repoRoot);
const pluginDest = join(vaultRoot, '.obsidian', 'plugins', 'a-timeline');
const files = ['main.js', 'manifest.json', 'styles.css'];

const missing = files.filter((file) => !existsSync(join(pluginSource, file)));
if (missing.length > 0) {
  console.error('Plugin source is incomplete: ' + pluginSource);
  console.error('Missing: ' + missing.join(', '));
  console.error('Run "npm run build" in the a-timeline repo first.');
  process.exit(1);
}
if (!existsSync(vaultRoot)) {
  console.error('Vault not found: ' + vaultRoot);
  console.error('Pass the vault path or set A_TIMELINE_VAULT.');
  process.exit(1);
}

mkdirSync(pluginDest, { recursive: true });
for (const file of files) {
  cpSync(join(pluginSource, file), join(pluginDest, file));
}

const dataPath = join(pluginDest, 'data.json');
if (!existsSync(dataPath)) {
  cpSync(join(here, 'data.default.json'), dataPath);
  console.log('Created default plugin data.json');
}

const manifest = JSON.parse(readFileSync(join(pluginDest, 'manifest.json'), 'utf8'));
console.log(`A Timeline v${manifest.version} installed -> ${pluginDest}`);
console.log('Reload Obsidian (Ctrl/Cmd+R) or toggle the plugin off/on to load the new build.');
