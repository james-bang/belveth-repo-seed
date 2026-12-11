import fs from 'node:fs';
import { join, sep } from 'node:path';
import { syncBuiltinESMExports } from 'node:module';

const root = process.env.SEED_ENTRY_ROOT!;
const phase = process.env.SEED_ENTRY_PHASE;
const write = fs.writeFileSync, open = fs.openSync, rename = fs.renameSync, link = fs.linkSync;
let temporaryDescriptor: number | undefined;
fs.openSync = (path, ...args) => {
  const descriptor = open(path, ...args);
  if (typeof path === 'string' && path.startsWith(root + sep + '.repo-seed-agent-entry.') && path.endsWith('.tmp')) temporaryDescriptor = descriptor;
  return descriptor;
};
fs.writeFileSync = (file, bytes, ...args) => {
  const config = phase === 'configuration' && file === join(root, '.agents/repo-seed-config.yml');
  const resource = phase === 'resource' && file === join(root, '.agents/skills/seed-design-agent-tools/SKILL.md');
  const temporary = phase === 'temporary' && typeof file === 'number' && file === temporaryDescriptor;
  if (config || resource || temporary) {
    const byteView = typeof bytes === 'string' ? Buffer.from(bytes) : Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    write(file, byteView.subarray(0, 5), ...args);
    process.kill(process.pid, 'SIGKILL');
  }
  return write(file, bytes, ...args);
};
fs.renameSync = (from, to) => {
  rename(from, to);
  if (phase === 'published' && to === join(root, 'AGENTS.md')) process.kill(process.pid, 'SIGKILL');
};
fs.linkSync = (from, to) => {
  link(from, to);
  if (phase === 'published-new' && to === join(root, 'AGENTS.md')) process.kill(process.pid, 'SIGKILL');
};
syncBuiltinESMExports();
