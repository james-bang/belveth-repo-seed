import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { posix } from 'node:path';

function git(...args) {
  const result = spawnSync('git', args, { encoding: 'utf8' });
  if (result.error) console.error(result.error.message);
  if (result.stderr) process.stderr.write(result.stderr);
  return result;
}

function packageMayInclude(path, files) {
  const candidate = path.toLowerCase();
  return files.some(file => {
    const pattern = posix.normalize(file.toLowerCase()).replace(/^\/+|\/+$/g, '');
    const [prefix] = pattern.split(/[*?[\]{}()!\\]/u, 1);
    if (prefix !== pattern) return candidate.startsWith(prefix);
    return prefix === '.' || candidate === prefix || candidate.startsWith(`${prefix}/`);
  });
}

function docsOnly(base) {
  if (!/^[0-9a-f]{40}$/.test(base ?? '') || git('merge-base', '--is-ancestor', base, 'HEAD').status !== 0) return false;
  // With rename detection disabled, both the old and new paths must qualify independently.
  const diff = git('diff', '--raw', '-z', '--no-renames', '--no-abbrev', '--ignore-submodules=none', base, 'HEAD', '--');
  if (diff.status !== 0 || !diff.stdout) return false;

  const { files } = JSON.parse(readFileSync('package.json', 'utf8'));
  if (!Array.isArray(files) || files.some(file => typeof file !== 'string')) return false;

  const records = diff.stdout.slice(0, -1).split('\0');
  for (let i = 0; i < records.length; i += 2) {
    const change = /^:(100644|000000) (100644|000000) ([0-9a-f]{40}) ([0-9a-f]{40}) [AMD]$/.exec(records[i]);
    const path = records[i + 1];
    if (!change || !path) return false;
    if (!/^(docs\/|\.agents\/notes\/(proposed|implemented|rejected)\/).+\.(md|i18n\.yaml)$/su.test(path)) return false;
    if (/^docs\/(i18n|records)(?:\/|$)|(?:^|\/)AGENTS\.md$/u.test(path) || packageMayInclude(path, files)) return false;

    // Workspace acceptance resolves historical object citations in ordinary clones.
    for (const [mode, oid] of [[change[1], change[3]], [change[2], change[4]]]) {
      if (mode === '000000') continue;
      const blob = git('cat-file', 'blob', oid);
      if (blob.status !== 0 || /\bgit\s+show\b/u.test(blob.stdout)) return false;
    }
  }
  return true;
}

console.log(docsOnly(process.argv[2]) ? 'docs' : 'full');
