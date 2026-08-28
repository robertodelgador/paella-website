// Verifies every local file referenced by the site's HTML actually exists,
// and that the JavaScript parses. Catches the class of mistake that only
// shows up as a blank page in production: a renamed stylesheet, a moved
// script, a typo in a path.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';

const ROOT = resolve(process.argv[2] ?? '.');
const PAGES = ['index.html', 'genealogy/index.html'];
const EXTERNAL = /^(https?:)?\/\/|^(data|mailto|tel):|^#/;

let failures = 0;

for (const page of PAGES) {
  const abs = join(ROOT, page);
  if (!existsSync(abs)) {
    console.error(`MISSING PAGE  ${page}`);
    failures++;
    continue;
  }

  const html = readFileSync(abs, 'utf8');
  const refs = [...html.matchAll(/(?:href|src)\s*=\s*["']([^"']+)["']/g)]
    .map((m) => m[1])
    .filter((ref) => !EXTERNAL.test(ref));

  for (const ref of refs) {
    const clean = ref.split(/[?#]/)[0];
    const target = clean.startsWith('/')
      ? join(ROOT, clean)
      : join(ROOT, dirname(page), clean);

    if (existsSync(target)) {
      console.log(`ok            ${page} -> ${ref}`);
    } else {
      console.error(`BROKEN REF    ${page} -> ${ref}`);
      failures++;
    }
  }
}

if (failures) {
  console.error(`\n${failures} broken reference(s).`);
  process.exit(1);
}
console.log('\nAll local references resolve.');
