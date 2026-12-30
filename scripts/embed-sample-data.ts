// Turns wireframes/sample-data.json into a script, so the mockup opens straight from disk.
// Run after the sample data changes: node scripts/embed-sample-data.ts
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));

const data = JSON.parse(readFileSync('wireframes/sample-data.json', 'utf8'));
writeFileSync(
  'wireframes/sample-data.js',
  '// Generated from sample-data.json by scripts/embed-sample-data.ts. Do not edit.\n' +
    `window.SAMPLE_DATA = ${JSON.stringify(data)};\n`,
);
console.log('Wrote wireframes/sample-data.js');
