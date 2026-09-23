import { build } from 'esbuild';
await build({entryPoints:['src/cli.ts'],bundle:true,platform:'node',format:'esm',target:'node24',packages:'external',outfile:'dist/cli.js',banner:{js:'#!/usr/bin/env node'}});
