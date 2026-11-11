import { parseDocument } from 'yaml';

export function yamlData(text: string): unknown {
  const document = parseDocument(text);
  if (document.errors.length) throw new Error(document.errors.map(error => error.message).join('; '));
  return document.toJS();
}
