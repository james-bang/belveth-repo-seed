import { build } from 'esbuild';
await build({entryPoints:['cli/main.ts'],bundle:true,platform:'node',format:'esm',target:'node24',packages:'external',outfile:'dist/cli.js',banner:{js:'#!/usr/bin/env node'}});
