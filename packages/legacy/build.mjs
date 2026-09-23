import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import commands from './commands.json' with { type: 'json' };

rmSync('dist', { recursive: true, force: true });
rmSync('materials', { recursive: true, force: true });
await build({ entryPoints: Object.fromEntries(Object.entries(commands)), bundle: true, platform: 'node', format: 'esm', target: 'node22', packages: 'external', outdir: 'dist/commands' });
await build({ entryPoints: ['cli.mjs'], bundle: true, platform: 'node', format: 'esm', target: 'node22', outfile: 'dist/cli.js', banner: { js: '#!/usr/bin/env node' } });

// Materials preserve host paths; tool source links point into the installed package.
function copyMaterial(path) {
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const source = `${path}/${entry.name}`;
    if (entry.isDirectory()) {
      if (source === 'scripts/module-checks' || source === 'scripts/i18n/fixtures' || entry.name === 'snapshots') continue;
      copyMaterial(source);
    } else if (entry.isFile() && /\.(md|json|yaml|txt)$/.test(entry.name)) {
      if (path === 'scripts' && entry.name.startsWith('README')) continue;
      const target = `materials/${source}`;
      mkdirSync(dirname(target), { recursive: true });
      if (source.endsWith('.md')) {
        const body = readFileSync(source, 'utf8').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, url) => {
          if (/^(?:[a-z]+:|\/|#)/i.test(url)) return match;
          const [path, fragment] = url.split('#');
          const destination = relative(process.cwd(), resolve(dirname(source), decodeURIComponent(path))).split(sep).join('/');
          if (source.startsWith('scripts/')) {
            if (!destination.startsWith('scripts/')) return `${label} (\`<host>/${destination}${fragment ? '#' + fragment : ''}\`)`;
            const target = /\.(?:ts|sh)$/.test(destination) ? destination : `materials/${destination}`;
            const installed = relative(dirname(`materials/${source}`), target).split(sep).join('/');
            return `[${label}](${installed}${fragment ? '#' + fragment : ''})`;
          }
          if (!destination.startsWith('scripts/')) return match;
          const target = /\.(?:ts|sh)$/.test(destination) ? destination : `materials/${destination}`;
          const installed = relative(dirname(source), `node_modules/@belveth/legacy/${target}`).split(sep).join('/');
          return `[${label}](${installed}${fragment ? '#' + fragment : ''})`;
        });
        writeFileSync(target, body);
      } else if (source.endsWith('.i18n.yaml')) {
        const owner = source.slice(0, -'.i18n.yaml'.length) + '.md';
        const record = readFileSync(source, 'utf8').replace(/^#   bv-legacy verify-translation-pairing --write .+$/m, `#   bv-legacy verify-translation-pairing --write ${owner}`);
        writeFileSync(target, record);
      } else cpSync(source, target);
    }
  }
}
for (const path of ['docs', '.agents', '.belveth', 'scripts']) copyMaterial(path);
for (const path of ['LICENSE', 'NOTICE']) cpSync(path, `materials/${path}`);

// Link relocation is mechanical; retain reviewed text and record the delivered bytes.
function pairMaterials(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = `${directory}/${entry.name}`;
    if (entry.isDirectory()) pairMaterials(path);
    else if (entry.name.endsWith('.i18n.yaml')) {
      const stem = path.slice(0, -'.i18n.yaml'.length);
      if (!existsSync(`${stem}.md`) || !existsSync(`${stem}.zh.md`)) continue;
      let record = readFileSync(path, 'utf8');
      for (const suffix of ['.md', '.zh.md']) {
        const content = readFileSync(stem + suffix);
        const hash = createHash('sha1').update(`blob ${content.length}\0`).update(content).digest('hex');
        const name = (stem + suffix).split('/').at(-1);
        record = record.split('\n').map(line => line.startsWith(name + ': ') ? `${name}: ${hash}` : line).join('\n');
      }
      writeFileSync(path, record);
    }
  }
}
pairMaterials('materials');
