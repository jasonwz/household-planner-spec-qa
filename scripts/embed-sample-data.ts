// Copies wireframes/sample-data.json into the mockup pages, so each page still opens on its own.
// Run after the sample data changes: node scripts/embed-sample-data.ts
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('..', import.meta.url)));

const data = JSON.parse(readFileSync('wireframes/sample-data.json', 'utf8'));
// "<" is escaped so that no text in the data can end the script element.
const json = JSON.stringify(data).replaceAll('<', '\\u003c');
const block = /(<script type="application\/json" id="sample-data">)[\s\S]*?(<\/script>)/;

for (const name of readdirSync('wireframes')) {
  if (!name.endsWith('.html')) continue;
  const path = `wireframes/${name}`;
  const html = readFileSync(path, 'utf8');
  if (!block.test(html)) continue;
  writeFileSync(path, html.replace(block, (_, open: string, close: string) => `${open}${json}${close}`));
  console.log(`Updated ${path}`);
}
