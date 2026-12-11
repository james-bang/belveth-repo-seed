import { readFileSync } from 'node:fs';
import { parseMarkdown } from '../../formats/src/markdown.ts';
import { projectPath } from '../../workspace/src/paths.ts';

export function readInitTemplate(packageRoot: string, source: string) {
  const path = projectPath(packageRoot, source);
  const blocks = parseMarkdown(readFileSync(path, 'utf8')).children.filter(node => node.type === 'code');
  return ({ language, name, variables = {} }: {
    language: 'markdown' | 'text';
    name?: string;
    variables?: Readonly<Record<string, string>>;
  }) => {
    const [block, ...duplicates] = blocks.filter(node => node.lang === language && (name === undefined || node.meta === name));
    if (!block || duplicates.length) {
      throw new Error(`${path}: expected exactly one top-level ${language}${name ? ` ${name}` : ''} fence`);
    }
    return block.value.replace(/\{\{([^{}|]*)(?:\|([^{}]*))?\}\}/g, (_, key: string, fallback?: string) => {
      if (Object.hasOwn(variables, key)) return variables[key]!;
      if (fallback !== undefined) return fallback;
      throw new Error(`${path}: unknown placeholder {{${key}}}`);
    });
  };
}

export function handoffSteps(text: string): string[] {
  return text.split('\n').map(line => line.trim()).filter(Boolean);
}

export function readModuleInit(packageRoot: string, moduleDirectory: string, variables?: Readonly<Record<string, string>>) {
  const render = readInitTemplate(packageRoot, `modules/${moduleDirectory}/assets/init.md`);
  return {
    snippet: render({ language: 'markdown', variables }),
    steps: handoffSteps(render({ language: 'text', variables })),
  };
}
