import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { pairingRequest } from '../../modules/i18n/src/commands.ts';
const cli = resolve(import.meta.dirname, '../../dist/cli.js');

describe('pair CLI arguments', () => {
  it('scopes a check to named pairs and dedupes the three spellings', () => {
    expect(pairingRequest('check', ["docs/foo.zh.md", "docs/foo.i18n.yaml", "docs/bar.md"])).toEqual({
      input: 'worktree',
      mode: 'check',
      scope: 'pairs',
      anchors: ['docs/bar.md', 'docs/foo.md'],
    })
    expect(pairingRequest('check', [])).toEqual({
      input: 'worktree',
      mode: 'check',
      scope: 'corpus',
      anchors: [],
    })
  })

  it('requires confirm to name reviewed pairs or opt into --all', () => {
    expect(() => pairingRequest('confirm', [])).toThrow(new Error('repo-seed i18n confirm requires one or more reviewed pair paths or --all to confirm every complete pair'))
    expect(pairingRequest('confirm', ["docs/foo.md"])).toEqual({
      input: 'worktree',
      mode: 'confirm',
      scope: 'pairs',
      anchors: ['docs/foo.md'],
    })
    expect(pairingRequest('confirm', [], {"all": true})).toEqual({
      input: 'worktree',
      mode: 'confirm',
      scope: 'corpus',
      anchors: [],
    })
    expect(() => pairingRequest('confirm', ["docs/foo.md"], {"all": true})).toThrow(new Error('repo-seed i18n confirm accepts either pair paths or --all, not both'))
  })

  it('keeps --list corpus-only and rejects unknown flags', () => {
    expect(pairingRequest('check', [], {"list": true})).toEqual({
      input: 'worktree',
      mode: 'list',
      scope: 'corpus',
      anchors: [],
    })
    expect(() => pairingRequest('check', ["docs/foo.md"], {"list": true})).toThrow('takes no other flags or paths')
    expect(() => pairingRequest('check', [], {"all": true})).toThrow('--all is only available with repo-seed i18n confirm')
    const unknown = spawnSync(process.execPath, [cli, '--json', 'i18n', 'check', '--frobnicate'], { encoding: 'utf8' });
    expect(unknown.status).toBe(2);
    expect(JSON.parse(unknown.stdout).failures[0].message).toContain("unknown option '--frobnicate'");
  })

  it('makes cached verification a named, read-only index check', () => {
    expect(pairingRequest('check', ["docs/foo.i18n.yaml"], {"cached": true})).toEqual({
      input: 'index',
      mode: 'check',
      scope: 'pairs',
      anchors: ['docs/foo.md'],
    })
    expect(() => pairingRequest('check', [], {"cached": true})).toThrow('requires the staged pair paths')
    expect(() => pairingRequest('confirm', ["docs/foo.md"], {"cached": true})).toThrow('--cached is a read-only option for repo-seed i18n check')
  })
})
