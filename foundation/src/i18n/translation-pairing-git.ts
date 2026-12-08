/** Snapshot retention and merge inputs owned by bilingual pairing. */

import { gitIndexPaths, runGit, writeGitBlob } from '../../../modules/workspace/src/git.ts';

const SNAPSHOT_REF_PREFIX = 'refs/dsh/translation-pairing/snapshots'

/**
 * Paths visible to a custom merge driver from the current index plus every
 * merge head Git advertises through `GITHEAD_<oid>` environment entries.
 *
 * Git invokes custom drivers before it writes clean additions from the other
 * heads into stage zero. The explicit post-conflict resolver has no GITHEAD
 * entries and therefore uses the already-merged index alone.
 */
export function gitMergeInputPaths(root: string, environment: NodeJS.ProcessEnv = process.env): Set<string> {
  const paths = gitIndexPaths(root)
  const heads = Object.keys(environment)
    .flatMap(key => /^GITHEAD_([0-9a-f]{40})$/.exec(key)?.[1] ?? [])
    .sort()
  for (const head of heads) {
    const files = runGit(root, ['ls-tree', '-r', '--name-only', '-z', head], `listing merge-head ${head} paths`)
      .toString('utf8')
      .split('\0')
      .filter(Boolean)
    for (const file of files) paths.add(file)
  }
  return paths
}

/**
 * Persist exact working-tree bytes so a pairing record can later recover them
 * with `git cat-file`, even when they have never appeared in the index or a
 * commit. The returned object ID is checked against the pairing format's own
 * content hash before the caller writes a sidecar.
 */
export function storeGitBlob(root: string, content: Buffer): string {
  const stored = writeGitBlob(root, content)
  runGit(
    root,
    ['update-ref', `${SNAPSHOT_REF_PREFIX}/${stored}`, stored],
    'git update-ref for translation snapshot',
  )
  return stored
}
