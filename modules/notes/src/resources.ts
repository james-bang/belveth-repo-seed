import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { runGit } from '../../workspace/src/git.ts';
import { existsSync, readdirSync } from 'node:fs';
import { projectPath } from '../../workspace/src/paths.ts';

/** Bind shared guidance to a host record tree without replacing existing archive state. */
export function noteResources(root: string): Map<string, Buffer> {
  const manifest = '.agents/notes/archived/manifest.json';
  if (!existsSync(projectPath(root, manifest))) {
    const notes = projectPath(root, '.agents/notes');
    let existing = existsSync(notes) && readdirSync(notes, { recursive: true }).length > 0;
    if (existsSync(join(root, '.git'))) {
      let baseline = process.env.DSH_ARCHIVE_BASE_REF;
      if (baseline === undefined) {
        const head = spawnSync('git', ['rev-parse', '--verify', '--quiet', 'HEAD'], { cwd: root, encoding: 'utf8' });
        if (head.error) throw head.error;
        if (head.status === 0) baseline = 'HEAD';
        else if (head.status !== 1) throw new Error(head.stderr);
      }
      if (baseline !== undefined) existing ||= runGit(root, ['ls-tree', '-r', '--name-only', baseline, '--', '.agents/notes'], 'reading the Notes baseline').length > 0;
    }
    if (existing) throw new Error(`${manifest} is missing from an existing Notes tree; restore and verify its archive state before init`);
  }
  const entries: [string, string][] = [
    ['.agents/notes/AGENTS.md', '# Agent Notes\n\nRead the [Notes rules](../references/notes/README.md) before adding or changing records. The project entry owns applicable checks; actual records stay in this directory. Read [implemented-record guidance](../references/notes/implemented.md) when updating implemented decisions and [archive guidance](../references/notes/archiving.md) before archival. Existing archived files remain frozen.\n'],
    ['.agents/notes/implemented/AGENTS.md', '# Implemented Agent Notes\n\nRead the [shared maintenance rules](../../references/notes/implemented.md) and the [Notes format](../../references/notes/README.md#the-file-format) before changing these records.\n'],
    ['.agents/notes/archived/AGENTS.md', '# Archived Agent Notes\n\nThese files are frozen history. Follow the [current archive rules](../../references/notes/archiving.md); never edit, move or delete sealed artifacts.\n'],
    [manifest, '{\n  "version": 1,\n  "files": {}\n}\n'],
  ];
  return new Map(entries.map(([path, body]) => [path, Buffer.from(body)]));
}
