/** Regression tests for bilingual snapshots, corpus scope, and structure. */

import { execFileSync, spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseMarkdown } from '../markdown/markdown.ts'
import {
  gitBlobHash,
  gitIndexPaths,
  readGitIndexBlob,
  storeGitBlob,
} from './translation-pairing-git.ts'
import {
  parseTranslationPairingRecord,
  renderTranslationPairingRecord,
  translationPairPaths,
} from './translation-pairing-record.ts'
import {
  isTranslationPairingManifestExcluded,
  isTranslationScopeFile,
  languageSwitcherTargets,
  pairAnchorOfArgument,
  parseTranslationPairingCliArgs,
  parseTranslationPairingManifest,
  partitionGeneratedRegions,
  translationPairSourcePredicate,
  translationScopeFiles,
  translationStructureDiff,
  translationStructureSignature,
} from './translation-pairing.ts'

const fixturePairSource = (): boolean => true
const scopeFixture = parseTranslationPairingManifest(JSON.stringify({
  include: [
    '**/[Rr][Ee][Aa][Dd][Mm][Ee].md',
    '[Bb][Rr][Aa][Nn][Dd]_[Gg][Uu][Ii][Dd][Ee][Ll][Ii][Nn][Ee][Ss].md',
    '[Cc][Oo][Nn][Tt][Rr][Ii][Bb][Uu][Tt][Ii][Nn][Gg].md',
    '[Ss][Aa][Ff][Ee][Tt][Yy].md',
    '.agents/notes/**/*.md',
    'scripts/i18n/merge-setup.md',
    'docs/**/*.md',
  ],
  ignore: [
    '.agents/notes/archived/**',
    '**/node_modules/**',
    '**/.pnpm-store/**',
    '**/.cache/**',
    '**/coverage/**',
    '**/tmp/**',
    '**/__pycache__/**',
    '**/.pytest_cache/**',
    '**/.artifacts/**',
    '**/vendor/**',
  ],
  excluded: [],
}))

function signature(markdown: string) {
  return translationStructureSignature(
    parseMarkdown(markdown),
    'counterpart.zh.md',
    {
      repoRoot: process.cwd(), sourcePath: 'counterpart.md',
      isTranslationPairSource: fixturePairSource, repositoryFileExists: () => true, markdown,
    },
  )
}

function fixtureSignature(
  root: string,
  sourcePath: string,
  markdown: string,
  switcherTarget: string,
) {
  return translationStructureSignature(
    parseMarkdown(markdown),
    switcherTarget,
    { repoRoot: root, sourcePath, isTranslationPairSource: fixturePairSource, markdown },
  )
}

function gitSupportsObjectFormat(format: 'sha256'): boolean {
  const root = mkdtempSync(join(tmpdir(), 'dsh-git-object-format-'))
  try {
    return spawnSync('git', ['init', '--quiet', `--object-format=${format}`, root], {
      stdio: 'ignore',
    }).status === 0
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

const supportsSha256ObjectFormat = gitSupportsObjectFormat('sha256')

describe('translation pairing snapshots', () => {
  it('computes the exact git blob hash', () => {
    // `git hash-object` of the empty file and of "x\n" — pinned upstream values.
    expect(gitBlobHash(Buffer.from(''))).toBe('e69de29bb2d1d6434b8b29ae775ad8c2e48c5391')
    expect(gitBlobHash(Buffer.from('x\n'))).toBe('587be6b4c3f93f93c489c0111bba5596147a26cb')
  })

  it('stores exact uncommitted bytes for later recovery by object ID', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-translation-pairing-'))
    try {
      execFileSync('git', ['init', '--quiet', root], {
        env: { ...process.env, GIT_DEFAULT_HASH: 'sha1' },
      })
      const content = Buffer.from([0x75, 0x6e, 0x63, 0x6f, 0x6d, 0x6d, 0x69, 0x74, 0x74, 0x65, 0x64, 0x0a, 0xff])

      const objectId = storeGitBlob(root, content)

      expect(objectId).toBe(gitBlobHash(content))
      expect(execFileSync('git', [
        '-C', root, 'rev-parse', `refs/dsh/translation-pairing/snapshots/${objectId}`,
      ], { encoding: 'utf8' }).trim()).toBe(objectId)
      execFileSync('git', ['-C', root, 'gc', '--prune=now'])
      expect(execFileSync('git', ['-C', root, 'cat-file', '-p', objectId])).toEqual(content)
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it('fails before a sidecar can reference an unavailable object', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-translation-pairing-'))
    try {
      expect(() => storeGitBlob(root, Buffer.from('snapshot'))).toThrow('git hash-object -w --stdin failed')
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it('fails clearly when Git cannot be started', () => {
    const previousPath = process.env.PATH
    try {
      process.env.PATH = ''
      expect(() => storeGitBlob('.', Buffer.from('snapshot'))).toThrow('git hash-object -w --stdin failed')
    } finally {
      process.env.PATH = previousPath
    }
  })

  it('reads staged bytes independently of the working tree', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-translation-pairing-index-'))
    try {
      execFileSync('git', ['init', '--quiet', root], {
        env: { ...process.env, GIT_DEFAULT_HASH: 'sha1' },
      })
      execFileSync('git', ['-C', root, 'config', 'user.email', 'pairing@example.test'])
      execFileSync('git', ['-C', root, 'config', 'user.name', 'Pairing Test'])
      writeFileSync(join(root, 'owner.md'), 'staged')
      execFileSync('git', ['-C', root, 'add', 'owner.md'])
      writeFileSync(join(root, 'owner.md'), 'unstaged')

      const indexed = readGitIndexBlob(root, 'owner.md')

      expect(indexed?.content.toString('utf8')).toBe('staged')
      expect(indexed?.objectId).toBe(gitBlobHash(Buffer.from('staged')))
      expect(readGitIndexBlob(root, 'absent.md')).toBeUndefined()
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it('lists exact index files without treating a directory prefix as one entry', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-translation-pairing-index-'))
    try {
      execFileSync('git', ['init', '--quiet', root], {
        env: { ...process.env, GIT_DEFAULT_HASH: 'sha1' },
      })
      mkdirSync(join(root, 'docs'), { recursive: true })
      writeFileSync(join(root, 'docs/reference.md'), '# Reference\n')
      writeFileSync(join(root, 'docs/reference.zh.md'), '# 参考\n')
      execFileSync('git', ['-C', root, 'add', 'docs'])

      expect(gitIndexPaths(root)).toEqual(new Set([
        'docs/reference.md',
        'docs/reference.zh.md',
      ]))
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it.skipIf(!supportsSha256ObjectFormat)('rejects an object format that pairing records cannot represent', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-translation-pairing-'))
    try {
      execFileSync('git', ['init', '--quiet', '--object-format=sha256', root])
      expect(() => storeGitBlob(root, Buffer.from('snapshot'))).toThrow('returned unexpected object ID')
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})

describe('translation pairing manifest', () => {
  it('distinguishes ignored history from sources forbidden to carry pair artifacts', () => {
    const manifest = parseTranslationPairingManifest(JSON.stringify({
      include: ['handbook/**'], ignore: ['handbook/frozen/**'], excluded: ['handbook/reference.md'],
    }))
    for (const file of ['handbook/guide.md', 'handbook/guide.zh.md', 'handbook/guide.i18n.yaml']) {
      expect(isTranslationScopeFile(file, manifest)).toBe(true)
    }
    expect(isTranslationScopeFile('handbook/frozen/entry.i18n.yaml', manifest)).toBe(false)
    expect(isTranslationPairingManifestExcluded('handbook/frozen/entry.md', manifest)).toBe(false)
    expect(isTranslationScopeFile('handbook/reference.zh.md', manifest)).toBe(true)
    expect(translationPairSourcePredicate(manifest)('handbook/reference.md')).toBe(false)
    expect(isTranslationScopeFile('docs/guide.md', manifest)).toBe(false)
  })

  it.each(['include', 'ignore', 'excluded'] as const)('requires an explicit string list for %s', field => {
    const manifest: Record<string, unknown> = { include: ['handbook/**'], ignore: [], excluded: [] }
    delete manifest[field]
    expect(() => parseTranslationPairingManifest(JSON.stringify(manifest))).toThrow(`${field} must be an array of strings`)
    manifest[field] = [42]
    expect(() => parseTranslationPairingManifest(JSON.stringify(manifest))).toThrow(`${field} must be an array of strings`)
  })

  it('uses the explicit project scope and pairing-format exemptions', () => {
    const manifest = parseTranslationPairingManifest(JSON.stringify({
      include: ['docs/**/*.md'], ignore: [], excluded: ['docs/generated/'],
    }))
    expect(manifest).toEqual({
      include: ['docs/**/*.md'], ignore: [], excluded: ['docs/generated/'],
    })
    expect(isTranslationPairingManifestExcluded('docs/generated/page.md', manifest)).toBe(true)
    expect(translationPairSourcePredicate(manifest)('docs/generated/page.md')).toBe(false)
    expect(translationPairSourcePredicate(manifest)('docs/guide.md')).toBe(true)
    expect(translationPairSourcePredicate(manifest)('packages/example/guide.md')).toBe(false)
  })

  it.each([
    ['required', ['packages/README.md']],
    ['requiredClasses', ['readme']],
    ['requiredSince', '2026-07-14'],
  ] as const)('rejects obsolete policy field %s instead of accepting an inert requirement', (field, value) => {
    expect(() => parseTranslationPairingManifest(JSON.stringify({
      include: ['docs/**/*.md'], ignore: [], excluded: [],
      [field]: value,
    }))).toThrow(`unsupported field(s): ${field}; every in-scope document is required`)
  })

  it('rejects a missing or non-string exclusion list', () => {
    expect(() => parseTranslationPairingManifest('{}')).toThrow('include must be an array of strings')
    expect(() => parseTranslationPairingManifest(JSON.stringify({
      include: ['docs/**/*.md'], ignore: [], excluded: [42],
    }))).toThrow('excluded must be an array of strings')
  })
})

describe('translation pairing switchers', () => {
  it.each([
    'https://github.com/deepseek-ai/deepseek-harness/blob/master/python/sdk/README.zh.md',
    'https://github.com/example/project/blob/main/python/sdk/README.zh.md',
  ])('does not treat absolute URL %s as a language switcher', (url) => {
    const markdown = `# README\n\nEnglish | [中文](${url})\n`
    const targets = languageSwitcherTargets('python/sdk/README.zh.md')
    expect(targets).toEqual(['README.zh.md'])
    expect(translationStructureSignature(parseMarkdown(markdown), targets, {
      repoRoot: process.cwd(), sourcePath: 'python/sdk/README.md',
      isTranslationPairSource: fixturePairSource, markdown,
    }).links).toEqual([url])
  })

  it('excludes only the header switcher from the structural links', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-translation-switcher-'))
    try {
      writeFileSync(join(root, 'guide.md'), '# Guide\n')
      writeFileSync(join(root, 'guide.zh.md'), '# 指南\n')
      const markdown = '# 指南\n\n[English](guide.md) | 中文\n\n[正文](guide.md)\n'
      expect(translationStructureSignature(
        parseMarkdown(markdown),
        languageSwitcherTargets('guide.md'),
        {
          repoRoot: root, sourcePath: 'guide.zh.md',
          isTranslationPairSource: fixturePairSource, markdown,
        },
      ).links).toEqual(['dsh-translation-target:guide.md'])
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})

describe('translation pairing link language parity', () => {
  it('compares a .zh.md target and its .md sibling as the same document', () => {
    const en = 'See [docs](persistence.md) and [notes](note.md#anchor).'
    const zh = '参见[文档](persistence.zh.md)与[笔记](note.zh.md#anchor)。'
    expect(
      translationStructureDiff(
        signature(en),
        signature(zh),
      ),
    ).toEqual([])
  })

  it('still rejects a genuinely different target', () => {
    const en = 'See [docs](persistence.md).'
    const zh = '参见[文档](other.md)。'
    expect(
      translationStructureDiff(
        signature(en),
        signature(zh),
      ),
    ).not.toEqual([])
  })
})

describe('translation pairing records', () => {
  const paths = translationPairPaths('docs/foo.md')
  const record = {
    sourceHash: '1'.repeat(40),
    zhHash: '2'.repeat(40),
  }

  it('round-trips the canonical two-hash record', () => {
    expect(parseTranslationPairingRecord(renderTranslationPairingRecord(paths, record), paths)).toEqual(record)
  })

  it('rejects duplicate or unexpected keys', () => {
    expect(parseTranslationPairingRecord([
      `foo.md: ${'1'.repeat(40)}`,
      `foo.md: ${'3'.repeat(40)}`,
      `foo.zh.md: ${'2'.repeat(40)}`,
      '',
    ].join('\n'), paths)).toBeUndefined()
    expect(parseTranslationPairingRecord([
      `foo.md: ${'1'.repeat(40)}`,
      `bar.zh.md: ${'2'.repeat(40)}`,
      '',
    ].join('\n'), paths)).toBeUndefined()
  })
})

describe('translation scope discovery', () => {
  it('discovers surviving siblings of explicitly selected sources, including dot files', () => {
    const root = mkdtempSync(join(tmpdir(), 'seed-pairing-remnants-'))
    try {
      mkdirSync(join(root, 'handbook'))
      writeFileSync(join(root, 'handbook/.guide.zh.md'), '# 指南\n')
      writeFileSync(join(root, 'handbook/.guide.i18n.yaml'), 'record\n')
      const manifest = { include: ['handbook/.guide.md'], ignore: [], excluded: [] }
      expect(translationScopeFiles(root, manifest).sort()).toEqual([
        'handbook/.guide.i18n.yaml', 'handbook/.guide.zh.md',
      ])
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it.each([
    'README.md',
    'CONTRIBUTING.md',
    'CONTRIBUTING.zh.md',
    'CONTRIBUTING.i18n.yaml',
    'BRAND_GUIDELINES.md',
    'BRAND_GUIDELINES.zh.md',
    'BRAND_GUIDELINES.i18n.yaml',
    'SAFETY.md',
    'SAFETY.zh.md',
    'SAFETY.i18n.yaml',
    'apps/cli/README.md',
    'future/subtree/readme.md',
    'packages/example/README.zh.md',
    'native/example/README.i18n.yaml',
    'python/README.md',
    'rust/README.md',
    'typescript/README.md',
    'python/sdk-runtime/src/deepseek_harness_runtime/runtime/deepseek-harness-sdk-runtime-macos-arm64/README.md',
    'python/sdk-runtime/src/deepseek_harness_runtime/runtime/node/README.md',
    '.agents/notes/proposed/feature.md',
    'docs/guide.md',
    'packages/example/lib/README.md',
    'apps/web/dist/README.md',
    'scripts/i18n/merge-setup.md',
    'scripts/i18n/merge-setup.zh.md',
    'scripts/i18n/merge-setup.i18n.yaml',
  ])('includes %s', (file) => {
    expect(isTranslationScopeFile(file, scopeFixture)).toBe(true)
  })

  it.each([
    'packages/example/guide.md',
    'packages/example/CONTRIBUTING.md',
    'packages/example/BRAND_GUIDELINES.md',
    'other/tutorial.md',
    'python/guide.md',
    'rust/guide.md',
    'typescript/guide.md',
    'migration/designs/accepted.md',
    'migration/adoption-extra.md',
    'migration/upstream/docs/README.md.txt',
    'website/reference.md',
    'packages/example/README.txt',
    'vendor/example/README.md',
    'packages/example/node_modules/dependency/README.md',
    'coverage/report/README.md',
    'adoption.md',
    'adoption.zh.md',
    'adoption.i18n.yaml',
  ])('excludes non-source or non-README path %s', (file) => {
    expect(isTranslationScopeFile(file, scopeFixture)).toBe(false)
  })
})

describe('translation structural signature', () => {
  it('retains external GFM autolinks without parsing inline-link syntax', () => {
    const markdown = '<https://example.com/reference.md>\n'
    expect(signature(markdown).links).toEqual(['https://example.com/reference.md'])
  })

  it('retains exact authored bytes for ordinary external link targets', () => {
    const escaped = signature('[External](https://example.com/?x=1&amp;y=2)\n')
    const literal = signature('[External](https://example.com/?x=1&y=2)\n')
    expect(escaped.links).toEqual(['https://example.com/?x=1&amp;y=2'])
    expect(translationStructureDiff(escaped, literal)).toEqual([
      'link target #1 diverges between the pair: "https://example.com/?x=1&amp;y=2" vs "https://example.com/?x=1&y=2"',
    ])
  })

  it('treats target-locale siblings as one semantic link target', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-translation-structure-'))
    try {
      writeFileSync(join(root, 'reference.md'), '# Reference\n')
      writeFileSync(join(root, 'reference.zh.md'), '# 参考\n')
      const sourceMarkdown = '[Reference](reference.md?view=full#section)\n'
      const counterpartMarkdown = '[参考](reference.zh.md?view=full#section)\n'
      const source = fixtureSignature(root, 'guide.md', sourceMarkdown, 'guide.zh.md')
      const counterpart = fixtureSignature(root, 'guide.zh.md', counterpartMarkdown, 'guide.md')
      expect(translationStructureDiff(source, counterpart)).toEqual([])
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it('includes reference-style document links but excludes image-only definitions', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-translation-structure-'))
    try {
      writeFileSync(join(root, 'reference.md'), '# Reference\n')
      writeFileSync(join(root, 'reference.zh.md'), '# 参考\n')
      const markdown = [
        '[Reference][doc]',
        '',
        '![Preview][asset]',
        '',
        '[doc]: reference.md',
        '[asset]: reference.zh.md',
        '',
      ].join('\n')
      expect(translationStructureSignature(
        parseMarkdown(markdown),
        'guide.zh.md',
        {
          repoRoot: root, sourcePath: 'guide.md',
          isTranslationPairSource: fixturePairSource, markdown,
        },
      ).links).toEqual(['dsh-translation-target:reference.md'])
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it('compares the first duplicate reference definition that CommonMark resolves', () => {
    const root = mkdtempSync(join(tmpdir(), 'dsh-translation-structure-'))
    try {
      for (const name of ['reference', 'different', 'other']) {
        writeFileSync(join(root, `${name}.md`), `# ${name}\n`)
        writeFileSync(join(root, `${name}.zh.md`), `# ${name} zh\n`)
      }
      const sourceMarkdown = '[Reference][ref]\n\n[ref]: reference.md\n[ref]: other.md\n'
      const counterpartMarkdown = '[参考][ref]\n\n[ref]: different.zh.md\n[ref]: other.zh.md\n'
      const source = fixtureSignature(root, 'guide.md', sourceMarkdown, 'guide.zh.md')
      const counterpart = fixtureSignature(root, 'guide.zh.md', counterpartMarkdown, 'guide.md')
      expect(translationStructureDiff(source, counterpart)).toEqual([
        'link target #1 diverges between the pair: "dsh-translation-target:reference.md" vs "dsh-translation-target:different.md"',
      ])
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it('accepts matching list kinds, starts, and item counts', () => {
    const source = signature('3. One\n4. Two\n\n- A\n- B\n')
    const counterpart = signature('3. 一\n4. 二\n\n- 甲\n- 乙\n')
    expect(translationStructureDiff(source, counterpart)).toEqual([])
  })

  it('rejects an altered ordered-list start', () => {
    const source = signature('3. One\n4. Two\n\n- A\n- B\n')
    const counterpart = signature('1. 一\n2. 二\n\n- 甲\n- 乙\n')
    expect(translationStructureDiff(source, counterpart)).toEqual([
      'list (kind, start, item count) #1 diverges between the pair: "ordered:start=3:items=2" vs "ordered:start=1:items=2"',
    ])
  })

  it('rejects a missing list item', () => {
    const source = signature('- A\n- B\n')
    const counterpart = signature('- 甲\n')
    expect(translationStructureDiff(source, counterpart)).toEqual([
      'list (kind, start, item count) #1 diverges between the pair: "bullet:items=2" vs "bullet:items=1"',
    ])
  })

  it('rejects altered table row or column counts', () => {
    const source = signature('| A | B |\n|---|---|\n| 1 | 2 |\n| 3 | 4 |\n')
    const counterpart = signature('| 甲 | 乙 |\n|---|---|\n| 一 | 二 |\n')
    expect(translationStructureDiff(source, counterpart)).toEqual([
      'table (row x column count) #1 diverges between the pair: "3x2" vs "2x2"',
    ])
  })
})

describe('pair CLI arguments', () => {
  it('normalizes any pair file or bare stem to the English anchor', () => {
    expect(pairAnchorOfArgument('docs/foo.md')).toBe('docs/foo.md')
    expect(pairAnchorOfArgument('docs/foo.zh.md')).toBe('docs/foo.md')
    expect(pairAnchorOfArgument('docs/foo.i18n.yaml')).toBe('docs/foo.md')
    expect(pairAnchorOfArgument('docs/foo')).toBe('docs/foo.md')
    expect(pairAnchorOfArgument('.\\docs\\foo.zh.md')).toBe('docs/foo.md')
  })

  it('scopes a check to named pairs and dedupes the three spellings', () => {
    expect(parseTranslationPairingCliArgs(['docs/foo.zh.md', 'docs/foo.i18n.yaml', 'docs/bar.md'])).toEqual({
      input: 'worktree',
      mode: 'check',
      scope: 'pairs',
      anchors: ['docs/bar.md', 'docs/foo.md'],
    })
    expect(parseTranslationPairingCliArgs([])).toEqual({
      input: 'worktree',
      mode: 'check',
      scope: 'corpus',
      anchors: [],
    })
  })

  it('requires --write to name confirmed pairs or opt into --all', () => {
    expect(() => parseTranslationPairingCliArgs(['--write'])).toThrow('requires the pair(s) you confirmed')
    expect(parseTranslationPairingCliArgs(['--write', 'docs/foo.md'])).toEqual({
      input: 'worktree',
      mode: 'write',
      scope: 'pairs',
      anchors: ['docs/foo.md'],
    })
    expect(parseTranslationPairingCliArgs(['--write', '--all'])).toEqual({
      input: 'worktree',
      mode: 'write',
      scope: 'corpus',
      anchors: [],
    })
    expect(() => parseTranslationPairingCliArgs(['--write', '--all', 'docs/foo.md'])).toThrow('not both')
  })

  it('keeps --list corpus-only and rejects unknown flags', () => {
    expect(parseTranslationPairingCliArgs(['--list'])).toEqual({
      input: 'worktree',
      mode: 'list',
      scope: 'corpus',
      anchors: [],
    })
    expect(() => parseTranslationPairingCliArgs(['--list', 'docs/foo.md'])).toThrow('takes no other flags or paths')
    expect(() => parseTranslationPairingCliArgs(['--all'])).toThrow('--all only applies to --write')
    expect(() => parseTranslationPairingCliArgs(['--frobnicate'])).toThrow('unknown flag(s): --frobnicate')
  })

  it('makes cached verification a named, read-only index check', () => {
    expect(parseTranslationPairingCliArgs(['--cached', 'docs/foo.i18n.yaml'])).toEqual({
      input: 'index',
      mode: 'check',
      scope: 'pairs',
      anchors: ['docs/foo.md'],
    })
    expect(() => parseTranslationPairingCliArgs(['--cached'])).toThrow('requires the staged pair paths')
    expect(() => parseTranslationPairingCliArgs(['--cached', '--write', 'docs/foo.md'])).toThrow('read-only')
  })
})

describe('generated regions', () => {
  const BEGIN = '<!-- BEGIN GENERATED api-surface (generate-api.ts) — do not edit between markers -->'
  const END = '<!-- END GENERATED api-surface -->'

  it('partitions marker-delimited regions from the hand-owned remainder', () => {
    const doc = `# T\n\nprose\n\n${BEGIN}\ninjected\n${END}\ntail\n`
    const { regions, stripped } = partitionGeneratedRegions(doc)
    expect(regions).toEqual([`${BEGIN}\ninjected\n${END}`])
    expect(stripped).toBe('# T\n\nprose\n\ntail\n')
  })

  it('treats a document without markers as one hand-owned remainder', () => {
    const { regions, stripped } = partitionGeneratedRegions('# T\n\nprose\n')
    expect(regions).toEqual([])
    expect(stripped).toBe('# T\n\nprose\n')
  })

  it('rejects unbalanced or nested markers', () => {
    expect(() => partitionGeneratedRegions(`${END}\n`)).toThrow('without a BEGIN')
    expect(() => partitionGeneratedRegions(`${BEGIN}\n`)).toThrow('without an END')
    expect(() => partitionGeneratedRegions(`${BEGIN}\n${BEGIN}\n${END}\n`)).toThrow('nested')
  })

  it('rejects mismatched slugs and malformed marker lines', () => {
    expect(() => partitionGeneratedRegions('<!-- BEGIN GENERATED a -->\nx\n<!-- END GENERATED b -->\n'))
      .toThrow("END slug 'b' does not match its BEGIN slug 'a'")
    expect(() => partitionGeneratedRegions('<!-- BEGIN GENERATED a --> trailing\nx\n<!-- END GENERATED a -->\n'))
      .toThrow('malformed generated region marker line')
    expect(() => partitionGeneratedRegions('x\n<!-- END GENERATED a --> tail\n'))
      .toThrow('malformed generated region marker line')
  })
})


describe('translation scope CLI', () => {
  it('shares custom scope across confirmation, checks, briefing, locale links, and the index', { timeout: 30_000 }, () => {
    const root = mkdtempSync(join(tmpdir(), 'seed-project-pairing-scope-'))
    try {
      mkdirSync(join(root, 'scripts'), { recursive: true })
      cpSync(import.meta.dirname, join(root, 'scripts/i18n'), {
        recursive: true, filter: path => !path.endsWith('.md') && !path.endsWith('.yaml'),
      })
      cpSync(join(import.meta.dirname, '../markdown'), join(root, 'scripts/markdown'), { recursive: true })
      cpSync(join(import.meta.dirname, '../../.belveth'), join(root, '.belveth'), { recursive: true })
      cpSync(join(import.meta.dirname, '../repository'), join(root, 'scripts/repository'), { recursive: true })
      symlinkSync(join(process.cwd(), 'node_modules'), join(root, 'node_modules'), 'dir')
      writeFileSync(join(root, 'package.json'), '{"type":"module"}')
      execFileSync('git', ['init', '--quiet', root])
      mkdirSync(join(root, 'docs/i18n'), { recursive: true })
      writeFileSync(join(root, 'docs/i18n/terminology.md'), '# Terminology\n')
      mkdirSync(join(root, 'handbook/frozen'), { recursive: true })
      const manifestPath = join(root, '.belveth/legacy/translation-pairing.manifest.json')
      const manifest = { include: ['handbook/**'], ignore: ['handbook/frozen/**'], excluded: ['handbook/reference.md'] }
      writeFileSync(manifestPath, JSON.stringify(manifest))
      writeFileSync(join(root, 'README.md'), '# Single language\n')
      writeFileSync(join(root, 'handbook/reference.md'), '# Unpaired reference\n')
      const english = '# Guide\n\nEnglish | [中文](guide.zh.md)\n\nRead [peer](peer.md).\n\nOriginal instructions.\n'
      const chinese = '# 指南\n\n[English](guide.md) | 中文\n\n阅读[同伴](peer.zh.md)。\n\n原始步骤。\n'
      writeFileSync(join(root, 'handbook/guide.md'), english)
      writeFileSync(join(root, 'handbook/guide.zh.md'), chinese)
      writeFileSync(join(root, 'handbook/peer.md'), '# Peer\n\nEnglish | [中文](peer.zh.md)\n')
      writeFileSync(join(root, 'handbook/peer.zh.md'), '# 同伴\n\n[English](peer.md) | 中文\n')
      for (const suffix of ['md', 'zh.md', 'i18n.yaml']) writeFileSync(join(root, `handbook/frozen/history.${suffix}`), 'retained history\n')
      const run = (script: string, args: string[] = []) => spawnSync(process.execPath, [
        '--import', import.meta.resolve('tsx/esm'), join(root, `scripts/i18n/${script}.ts`), ...args,
      ], { cwd: root, encoding: 'utf8' })
      const verify = (args: string[] = []) => run('verify-translation-pairing', args)
      expect(verify(['--write', '--all']).status).toBe(0)
      expect(verify().status).toBe(0)
      expect(existsSync(join(root, 'README.i18n.yaml'))).toBe(false)
      expect(readFileSync(join(root, 'handbook/frozen/history.i18n.yaml'), 'utf8')).toBe('retained history\n')
      for (const path of ['README.md', 'handbook/frozen/history.md']) {
        const confirmation = verify(['--write', path])
        expect(confirmation.status).toBe(2)
        expect(confirmation.stderr).toContain('is not an in-scope pair')
        const briefing = run('gen-translation-brief', [path])
        expect(briefing.status).toBe(2)
        expect(briefing.stderr).toContain('not an in-scope documentation pair')
      }

      execFileSync('git', ['-C', root, 'add', 'handbook', '.belveth/legacy/translation-pairing.manifest.json'])
      writeFileSync(manifestPath, JSON.stringify({ include: ['README.md'], ignore: [], excluded: [] }))
      expect(verify(['--cached', 'handbook/guide.md']).status).toBe(0)
      const outsideWorktreeScope = verify(['handbook/guide.md'])
      expect(outsideWorktreeScope.status).toBe(2)
      expect(outsideWorktreeScope.stderr).toContain('is not an in-scope pair')
      writeFileSync(manifestPath, JSON.stringify(manifest))

      writeFileSync(join(root, 'handbook/guide.zh.md'), chinese.replace('peer.zh.md', 'peer.md'))
      expect(verify(['--write', 'handbook/guide.md']).status).toBe(0)
      const wrongLocale = verify()
      expect(wrongLocale.status).toBe(1)
      expect(wrongLocale.stderr).toContain('peer.zh.md')
      writeFileSync(join(root, 'handbook/guide.zh.md'), chinese)
      expect(verify(['--write', 'handbook/guide.md']).status).toBe(0)
      writeFileSync(join(root, 'handbook/guide.md'), english.replace('Original instructions.', 'Updated instructions.'))
      const drift = verify()
      expect(drift.status).toBe(1)
      expect(drift.stderr).toContain('out of sync')
      const recordPath = join(root, 'handbook/guide.i18n.yaml')
      const confirmedRecord = readFileSync(recordPath, 'utf8')
      for (const extraKey of ['guide.md', 'unexpected.md']) {
        writeFileSync(recordPath, `${confirmedRecord}${extraKey}: ${gitBlobHash(Buffer.from(english))}\n`)
        for (const args of [['handbook/guide.md'], []]) {
          const malformedBrief = run('gen-translation-brief', args)
          expect(malformedBrief.status).toBe(2)
          expect(malformedBrief.stderr).toContain('malformed consistency record')
        }
      }
      writeFileSync(recordPath, confirmedRecord)
      const brief = run('gen-translation-brief', ['handbook/guide.md'])
      expect(brief.status).toBe(0)
      expect(brief.stdout).toContain('Original instructions.')
      const discoveredBrief = run('gen-translation-brief')
      expect(discoveredBrief.status).toBe(0)
      expect(discoveredBrief.stdout).toContain('handbook/guide.md')
      writeFileSync(join(root, 'handbook/guide.md'), english)
      expect(verify().status).toBe(0)

      writeFileSync(join(root, 'handbook/reference.zh.md'), '# 禁止的配对\n')
      const exemptCounterpart = verify()
      expect(exemptCounterpart.status).toBe(1)
      expect(exemptCounterpart.stderr).toContain('this translation must not exist')
      rmSync(join(root, 'handbook/reference.zh.md'))
      expect(verify().status).toBe(0)
      rmSync(join(root, 'handbook/peer.md'))
      const incomplete = verify()
      expect(incomplete.status).toBe(1)
      expect(incomplete.stderr).toContain('handbook/peer.md: incomplete pair')
      const incompleteBrief = run('gen-translation-brief')
      expect(incompleteBrief.status).toBe(2)
      expect(incompleteBrief.stderr).toContain('handbook/peer.md: incomplete pair')
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it('checks lib README and former generated paths without imposing a Python-only scope', () => {
    const root = mkdtempSync(join(tmpdir(), 'seed-pairing-scope-'))
    try {
      mkdirSync(join(root, 'scripts'), { recursive: true })
      cpSync(import.meta.dirname, join(root, 'scripts/i18n'), {
        recursive: true, filter: path => !path.endsWith('.md') && !path.endsWith('.yaml'),
      })
      cpSync(join(import.meta.dirname, '../markdown'), join(root, 'scripts/markdown'), { recursive: true })
      cpSync(join(import.meta.dirname, '../../.belveth'), join(root, '.belveth'), { recursive: true })
      cpSync(join(import.meta.dirname, '../repository'), join(root, 'scripts/repository'), { recursive: true })
      symlinkSync(join(process.cwd(), 'node_modules'), join(root, 'node_modules'), 'dir')
      writeFileSync(join(root, 'package.json'), '{"type":"module"}')
      writeFileSync(join(root, '.belveth/legacy/translation-pairing.manifest.json'), JSON.stringify({ ...scopeFixture, excluded: [] }))
      execFileSync('git', ['init', '--quiet', root])
      for (const path of ['lib', 'python', 'rust', 'docs']) mkdirSync(join(root, path))
      writeFileSync(join(root, 'lib/README.md'), '# Library\n')
      writeFileSync(join(root, 'python/guide.md'), '# Outside scope\n')
      writeFileSync(join(root, 'rust/guide.md'), '# Outside scope\n')
      const run = (args: string[] = []) => spawnSync(process.execPath, [
        '--import', import.meta.resolve('tsx/esm'), join(root, 'scripts/i18n/verify-translation-pairing.ts'),
        ...args,
      ], { cwd: root, encoding: 'utf8' })
      const missingPair = run()
      expect(missingPair.status).toBe(1)
      expect(missingPair.stderr).toContain('lib/README')
      expect(missingPair.stderr).not.toContain('python/guide')
      expect(missingPair.stderr).not.toContain('rust/guide')
      writeFileSync(join(root, 'lib/README.md'), '# Library\n\nEnglish | [中文](README.zh.md)\n')
      writeFileSync(join(root, 'lib/README.zh.md'), '# 库\n\n[English](README.md) | 中文\n')
      writeFileSync(join(root, 'docs/config-catalog.md'), '# Configuration\n')
      writeFileSync(join(root, 'docs/config-catalog.zh.md'), '# 配置\n\n[English](config-catalog.md) | 中文\n')
      expect(run(['--write', '--all']).status).toBe(0)
      expect(run().stderr).toContain('docs/config-catalog.md: missing language switcher')
      writeFileSync(join(root, 'docs/config-catalog.md'), '# Configuration\n\nEnglish | [中文](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/config-catalog.zh.md)\n')
      expect(run(['--write', '--all']).status).toBe(0)
      expect(run().stderr).toContain('docs/config-catalog.md: missing language switcher')
      writeFileSync(join(root, 'docs/config-catalog.md'), '# Configuration\n\nEnglish | [中文](config-catalog.zh.md)\n')
      expect(run(['--write', '--all']).status).toBe(0)
      const valid = run()
      expect(valid.stderr).toBe('')
      expect(valid.status).toBe(0)
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})
