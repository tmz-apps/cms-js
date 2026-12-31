import test from 'tape';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { audit, diagnostics, formatDiagnostic } from './iconRules.js';

const library = resolve(import.meta.dirname, '../../..');
const repo = dirname(library);
// Compiled into dist or installed as a package, only the library itself is there to scan.
const isCheckout = basename(library) === 'src';
const demo = join(repo, 'demo', 'src');
const control = join(library, 'plugins/ncr/components/permalink-icon/index.js');
const catalogue = join(demo, 'plugins/dashboard/components/demo-screen/index.js');

// The demo icon catalogue shows the external glyph as a sample that does nothing.
const isCatalogueSample = (file, row) => file === catalogue
  && row.element === 'Icon'
  && !row.link
  && !row.spread
  && row.actions.length === 1 && row.actions[0] === 'standalone'
  && row.errors.length === 1 && row.icons.includes('external');

function check(t, root, expectedFile) {
  const files = readdirSync(root, { recursive: true })
    .filter(file => /\.jsx?$/.test(file) && !/\.test\./.test(file) && !file.split(/[\\/]/).includes('node_modules'))
    .map(file => join(root, file));
  const name = relative(repo, root);
  t.ok(files.includes(expectedFile), `scanned ${relative(repo, expectedFile)} among ${files.length} files in ${name}`);

  const rows = [];
  for (const file of files) {
    const path = relative(repo, file);
    const results = audit(readFileSync(file, 'utf8'), { filename: file, control: file === control });
    for (const row of results) {
      if (row.errors.length && !isCatalogueSample(file, row)) {
        rows.push({ ...row, path });
      }
    }
  }

  const violations = diagnostics(rows);
  if (violations.length) {
    t.fail(`${violations.length} icon rule violation(s) in ${name}\n\n${violations.map(formatDiagnostic).join('\n\n')}\n`);
  } else {
    t.pass(`no icon rule violations in ${name}`);
  }
}

test('library follows the icon rules', (t) => {
  check(t, library, control);
  t.end();
});

test('demo follows the icon rules', { skip: !isCheckout }, (t) => {
  check(t, demo, catalogue);
  t.end();
});
