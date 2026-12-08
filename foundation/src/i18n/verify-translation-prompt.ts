import { checkResult, type Result } from '../../../modules/result.ts'
/** Verify that the committed translation prompt renders and parses as documented. */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { readConfiguration } from '../../../modules/workspace/src/config.ts'
import { parseTranslationPairingManifest } from './translation-pairing.ts'
import { readTranslationInput } from './inputs.ts'
import {
  consumeTranslationResponse,
  documentedTranslationPromptPlaceholders,
  parseTranslationResponse,
  renderTranslationPrompt,
  renderTranslationRequest,
  renderTranslationResponse,
  TRANSLATION_PROMPT_PLACEHOLDERS,
  type TranslationExample,
} from './translation-prompt.ts'

export function checkTranslationPrompt(root: string, packageRoot: string, snapshot = false): Result {
const output: string[] = []
const checked: string[] = []
const config = readConfiguration(root)
const inputs = config?.i18n === undefined ? {} : parseTranslationPairingManifest(config.i18n)
const prompt = readTranslationInput(root, inputs, 'prompt')
const terms = readTranslationInput(root, inputs, 'terminology')
checked.push(prompt.path, terms.path)
const document = prompt.text
const terminology = terms.text

try {
  // Synthetic reviewed examples, not live documents: editing a paired document must not
  // churn the prompt snapshot. Each pair mirrors the other side's structure and uses
  // terminology-table forms.
  const examplePaths = [
    ['foundation/src/i18n/examples/translation-prompt/examples/product.md', 'foundation/src/i18n/examples/translation-prompt/examples/product.zh.md'],
    ['foundation/src/i18n/examples/translation-prompt/examples/rules.md', 'foundation/src/i18n/examples/translation-prompt/examples/rules.zh.md'],
    [
      'foundation/src/i18n/examples/translation-prompt/examples/agent-note.md',
      'foundation/src/i18n/examples/translation-prompt/examples/agent-note.zh.md',
    ],
  ] as const
  const examples: TranslationExample[] = examplePaths.map(([english, chinese]) => ({
    english: readFileSync(join(packageRoot, english), 'utf8'),
    chinese: readFileSync(join(packageRoot, chinese), 'utf8'),
  }))
  const sourceDocument = readFileSync(join(packageRoot, 'foundation/src/i18n/examples/translation-prompt/snapshot-note.md'), 'utf8')
  const recordedResponse = readFileSync(join(packageRoot, 'foundation/src/i18n/examples/translation-prompt/response.txt'), 'utf8')
  const documented = documentedTranslationPromptPlaceholders(document)
  if (documented.join('\n') !== TRANSLATION_PROMPT_PLACEHOLDERS.join('\n')) {
    throw new Error(`placeholder table must list exactly: ${TRANSLATION_PROMPT_PLACEHOLDERS.join(', ')}`)
  }

  const englishInput = { sourceLanguage: 'English' as const, sourceFilename: 'snapshot-note.md', terminology }
  const englishSource = renderTranslationPrompt(document, englishInput)
  const chineseSource = renderTranslationPrompt(document, {
    sourceLanguage: 'Chinese',
    sourceFilename: 'snapshot-note.zh.md',
    terminology,
  })
  if (englishSource.includes('{{') || chineseSource.includes('{{')) throw new Error('rendered prompt contains an unresolved placeholder')
  if (!englishSource.includes('from English to Chinese')) throw new Error('English-source render does not translate into Chinese')
  if (!chineseSource.includes('from Chinese to English')) throw new Error('Chinese-source render does not translate into English')

  const example = /```xml\n([\s\S]*?)\n```/.exec(englishSource)?.[1]
  if (example === undefined) throw new Error('rendered prompt has no three-section response example')
  parseTranslationResponse(example)

  const roundTrip = { translation: 'first pass\n\nwith **markdown**', review: '- 无修正', final: 'final text' }
  const parsed = parseTranslationResponse(renderTranslationResponse(roundTrip))
  if (JSON.stringify(parsed) !== JSON.stringify(roundTrip)) throw new Error('three-section response does not round-trip')

  const request = renderTranslationRequest(document, { ...englishInput, sourceDocument, examples })
  if (request.targetFilename !== 'snapshot-note.zh.md') throw new Error('English request resolves the wrong target filename')
  const expectedRoles = ['system', ...examples.flatMap(() => ['user', 'assistant']), 'user']
  if (request.messages.map(message => message.role).join('\n') !== expectedRoles.join('\n')) {
    throw new Error('reviewed examples are not assembled as system, example pairs, then source')
  }
  const consumed = consumeTranslationResponse(recordedResponse, englishInput)
  const expectedFinalPrefix = [
    '---',
    'layout: doc',
    '---',
    '',
    '# 快照说明',
    '',
    '[English](snapshot-note.md) | 中文',
    '',
  ].join('\n')
  if (!consumed.final.startsWith(expectedFinalPrefix)) {
    throw new Error('recorded frontmatter response does not preserve metadata and receive the canonical target switcher')
  }

  if (snapshot) {
    output.push(`${JSON.stringify({ request, response: consumed }, null, 2)}\n`)
  } else {
    output.push('verify-translation-prompt: both directions render, reviewed examples assemble, and the consumed response is target-path correct.')
  }
} catch (error) {
  if ((error as NodeJS.ErrnoException).code) throw error
  const message = error instanceof Error ? error.message : String(error)
  const result = checkResult('translation-prompt', checked, [`verify-translation-prompt: ${message}`])
  for (const diagnostic of result.diagnostics!) diagnostic.file = prompt.path
  return result
}
return checkResult('translation-prompt', checked, [], output)
}
