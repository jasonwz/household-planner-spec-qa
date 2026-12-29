// Repository checks. Run with: npm run check
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, type DefaultTreeAdapterTypes } from 'parse5';

const PRD = 'product/household_financial_planner_prd.md';
const ID_FOLDERS = ['specs/', 'scenarios/', 'test-cases/'];

process.chdir(fileURLToPath(new URL('..', import.meta.url)));

// Ask git for the file list: it keeps the exact capitals that Linux will see,
// and can hold two names that differ only by case, which a Windows disk cannot.
const listed = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
}).split('\0').filter(Boolean);

const files = [...new Set(listed)].filter(
  (file) => lstatSync(file, { throwIfNoEntry: false })?.isFile(),
);

/** Returns the text of a file, or undefined if it is binary. */
function readText(file: string): string | undefined {
  const bytes = readFileSync(file);
  // Windows PowerShell can write UTF-16, which would otherwise look binary.
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
  return bytes.includes(0) ? undefined : new TextDecoder().decode(bytes);
}

const texts = new Map<string, string>();
for (const file of files) {
  const text = readText(file);
  if (text !== undefined) texts.set(file, text);
}

const lineAt = (text: string, index: number) => text.slice(0, index).split('\n').length;

// --- Requirement IDs ---------------------------------------------------------

/** A requirement is defined by a PRD table row that starts with its ID. */
function definedIds(problems: string[]): Set<string> {
  const lines = new Map<string, number>();
  const prd = texts.get(PRD) ?? '';
  for (const match of prd.matchAll(/^\|[ \t*`]*([A-Z]{3}-\d{2})[ \t*`]*\|/gm)) {
    const id = match[1]!;
    const line = lineAt(prd, match.index);
    const first = lines.get(id);
    if (first === undefined) lines.set(id, line);
    else problems.push(`${PRD}:${line}: ${id} is already defined on line ${first}`);
  }
  if (lines.size === 0) problems.push(`${PRD}: no requirement IDs found`);
  return new Set(lines.keys());
}

function unknownIds(defined: Set<string>): string[] {
  const problems: string[] = [];
  const prefixes = [...new Set([...defined].map((id) => id.slice(0, 3)))].join('|');
  // A PRD prefix with any number (catches SET-7), or anything else shaped like an ID.
  const idPattern = new RegExp(
    `(?<![A-Za-z0-9])(?:(?:${prefixes || 'SET'})-\\d+|[A-Z]{3}-\\d{2})(?![A-Za-z0-9])`,
    'g',
  );
  for (const file of files) {
    if (!ID_FOLDERS.some((folder) => file.startsWith(folder))) continue;
    for (const [where, text] of [['name', file], ['text', texts.get(file) ?? '']] as const) {
      for (const match of text.matchAll(idPattern)) {
        if (defined.has(match[0])) continue;
        const place = where === 'text' ? `${file}:${lineAt(text, match.index)}` : `${file} (file name)`;
        problems.push(`${place}: ${match[0]} is not in the PRD`);
      }
    }
  }
  return problems;
}

// --- Links in wireframes -----------------------------------------------------

type Node = DefaultTreeAdapterTypes.Node;

const fileSet = new Set(files);
const CSS_URL = /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)\s]*))\s*\)|@import\s+(?:"([^"]*)"|'([^']*)')/g;

const cssLinks = (css: string) =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(CSS_URL)].map(
    (match) => match.slice(1).find((group) => group !== undefined) ?? '',
  );

function readHtml(html: string) {
  const links: { url: string; line: number | undefined }[] = [];
  const anchors = new Set<string>();
  const visit = (node: Node) => {
    if ('tagName' in node) {
      const line = node.sourceCodeLocation?.startLine;
      for (const { name, value } of node.attrs) {
        if (name === 'id' || (name === 'name' && node.tagName === 'a')) anchors.add(value);
        if (['href', 'src', 'poster', 'action', 'formaction'].includes(name) ||
            (name === 'data' && node.tagName === 'object')) {
          links.push({ url: value, line });
        }
        if (name === 'srcset') {
          for (const part of value.split(',')) links.push({ url: part.trim().split(/\s+/)[0]!, line });
        }
        if (name === 'style') for (const url of cssLinks(value)) links.push({ url, line });
      }
      if (node.tagName === 'style') {
        for (const child of node.childNodes) {
          if ('value' in child) for (const url of cssLinks(child.value)) links.push({ url, line });
        }
      }
    }
    if ('childNodes' in node) node.childNodes.forEach(visit);
    if ('content' in node) visit(node.content); // <template>
  };
  visit(parse(html, { sourceCodeLocationInfo: true }));
  return { links, anchors };
}

/** Returns why a link is broken, or undefined if it works. External links are not fetched. */
function linkProblem(from: string, url: string): string | undefined {
  const link = url.trim();
  if (link === '') return 'is empty';
  if (/^(https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(link)) return undefined;
  if (/^[a-z][a-z0-9+.-]*:/i.test(link)) return 'points to a local or unsupported address';
  if (link.includes('\\')) return 'uses a backslash; use forward slashes';
  if (link.startsWith('/')) return 'starts with "/"; use a relative path';

  const [beforeHash = '', ...hash] = link.split('#');
  let path: string;
  let anchor: string;
  try {
    path = decodeURIComponent(beforeHash.split('?')[0]!);
    anchor = decodeURIComponent(hash.join('#'));
  } catch {
    return 'is not correctly encoded';
  }

  let target = path === '' ? from : posix.join(posix.dirname(from), path);
  if (target === '..' || target.startsWith('../')) return 'leads outside the repository';
  if (!fileSet.has(target)) target = posix.join(target, 'index.html');
  if (!fileSet.has(target)) return 'has no matching file (capitals must match exactly)';

  if (anchor && anchor !== 'top' && /\.html?$/i.test(target)) {
    if (!readHtml(texts.get(target) ?? '').anchors.has(anchor)) return `has no element with id "${anchor}"`;
  }
  return undefined;
}

function brokenLinks(): string[] {
  const problems: string[] = [];
  for (const [file, text] of texts) {
    if (!file.startsWith('wireframes/')) continue;
    const links = /\.(html?|svg)$/i.test(file)
      ? readHtml(text).links
      : /\.css$/i.test(file)
        ? cssLinks(text).map((url) => ({ url, line: undefined }))
        : [];
    for (const { url, line } of links) {
      const problem = linkProblem(file, url);
      if (problem) problems.push(`${file}${line ? `:${line}` : ''}: link "${url}" ${problem}`);
    }
  }
  return problems;
}

// --- Social Security and account numbers -------------------------------------

const NUMBER_PATTERNS: [string, RegExp][] = [
  ['a Social Security number', /(?<![A-Za-z0-9.-])\d{3}([- .])\d{2}\1\d{4}(?![A-Za-z0-9]|[.-]\d)/g],
  ['a Social Security number', /\b(?:SSN|social security (?:number|no\.?|#))["'\s:=#]*[*xX-]*\d{4,}/gi],
  ['an account number', /(?:account|acct|routing)[\s_-]*(?:number|num\b|no\b\.?|#)["'\s:=#]*[*xX-]*\d{4,}/gi],
  ['an account or card number', /(?<![A-Za-z0-9.-])(?:\d{4}-\d{4}-\d{4}(?:-\d{1,7})?|\d{4}(?: \d{4}){3}|\d{3,5}-\d{5,})(?![A-Za-z0-9])/g],
  // 9 or more digits in a row. Digits after a decimal point are ignored.
  ['a Social Security or account number', /(?<![A-Za-z0-9.])\d{9,}(?![A-Za-z0-9]|\.\d)/g],
];

function sensitiveNumbers(): string[] {
  const problems = new Set<string>();
  const scan = (text: string, place: (index: number) => string) => {
    for (const [label, pattern] of NUMBER_PATTERNS) {
      for (const match of text.matchAll(pattern)) {
        // The number itself is not printed, so that logs do not repeat it.
        problems.add(`${place(match.index)}: looks like ${label}`);
      }
    }
  };
  for (const file of files) scan(file, () => `${file.replace(/\d/g, '#')} (file name)`);
  for (const [file, text] of texts) scan(text, (index) => `${file}:${lineAt(text, index)}`);
  return [...problems];
}

// --- File names that differ only by case -------------------------------------

function caseClashes(): string[] {
  const seen = new Map<string, string>();
  const problems = new Set<string>();
  for (const file of listed) {
    const parts = file.split('/');
    // Check folders too: "Specs/a.md" and "specs/b.md" also clash.
    for (let end = 1; end <= parts.length; end++) {
      const path = parts.slice(0, end).join('/');
      const key = path.normalize('NFC').toUpperCase().toLowerCase();
      const other = seen.get(key);
      if (other === undefined) seen.set(key, path);
      else if (other !== path) problems.add(`"${other}" and "${path}" differ only by case`);
    }
  }
  return [...problems];
}

// --- Report ------------------------------------------------------------------

const duplicates: string[] = [];
const defined = definedIds(duplicates);

const results: [string, string[]][] = [
  [`Each requirement ID is defined once (${defined.size} IDs)`, duplicates],
  ['specs/, scenarios/ and test-cases/ use only PRD IDs', unknownIds(defined)],
  ['Links in wireframes/ work', brokenLinks()],
  [`No Social Security or account numbers (${texts.size} text files)`, sensitiveNumbers()],
  [`No file names differ only by case (${files.length} files)`, caseClashes()],
];

for (const [name, problems] of results) {
  console.log(`${problems.length === 0 ? 'PASS' : 'FAIL'}  ${name}`);
  for (const problem of problems) console.log(`      ${problem}`);
}

const failed = results.filter(([, problems]) => problems.length > 0).length;
console.log(failed === 0 ? '\nAll checks passed.' : `\n${failed} check(s) failed.`);
process.exitCode = failed === 0 ? 0 : 1;
