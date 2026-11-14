const fs = require('node:fs');
const { join, sep } = require('node:path');
const { syncBuiltinESMExports } = require('node:module');

const root = process.env.SEED_ENTRY_ROOT;
const phase = process.env.SEED_ENTRY_PHASE;
const write = fs.writeFileSync, open = fs.openSync, rename = fs.renameSync, link = fs.linkSync;
let temporaryDescriptor;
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
    write(file, Buffer.from(bytes).subarray(0, 5), ...args);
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
