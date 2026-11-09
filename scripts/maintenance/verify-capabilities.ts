/** Repository maintenance: preserve host history when explicitly withdrawing adopted rules. */
import { parseArgs } from 'node:util'
import { verifyCapabilityExit } from './capability-exit.ts'
try {
  const { values } = parseArgs({ options: { host: { type: 'string' }, retain: { type: 'string' }, base: { type: 'string' } }, allowPositionals: false })
  if (values.host === undefined || values.retain === undefined || values.base === undefined) throw new Error('usage: --host <root> --retain <names> --base <commit>')
  const errors = verifyCapabilityExit(values.host, values.retain ? values.retain.split(',') : [], values.base)
  for (const error of errors) console.error(error)
  process.exitCode = errors.length ? 1 : 0
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
}
