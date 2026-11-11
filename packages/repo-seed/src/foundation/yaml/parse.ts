import { parseDocument } from 'yaml';

export function yamlData(text: string, source: string): unknown {
  const document = parseDocument(text);
  if (document.errors.length) throw new Error(`${source}: ${document.errors.map(error => error.message).join('; ')}`);
  return document.toJS();
}
