/** Primary dated records and their opaque, same-stem attachments. */
import { basename, dirname, posix } from 'node:path'

/** Map any record artifact to its primary Markdown path. */
export function noteRecordSource(path: string): string {
  return posix.join(dirname(path), `${basename(path).split('.')[0]}.md`)
}

/** Group regular files; attachments require a primary record in the same directory. */
export function noteRecordFiles(paths: Iterable<string>): { records: Map<string, string[]>; errors: string[] } {
  const records = new Map<string, string[]>()
  const errors: string[] = []
  for (const path of [...paths].sort()) {
    const source = noteRecordSource(path)
    if (!/^\d{4}-\d{2}-\d{2}-[^.]+\.md$/.test(basename(source))) {
      errors.push(`${path}: filename must be yyyy-mm-dd-topic.md or a same-stem attachment`)
      continue
    }
    const files = records.get(source) ?? []
    files.push(path)
    records.set(source, files)
  }
  for (const [source, files] of records) {
    if (!files.includes(source)) errors.push(`${source}: missing primary record for attachments: ${files.join(', ')}`)
  }
  return { records, errors }
}
