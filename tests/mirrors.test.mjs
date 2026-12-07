import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { renderTable, updateReadme, validateMirrors } from '../scripts/check-mirrors.mjs';

const mirrors = JSON.parse(await readFile(new URL('../mirrors.json', import.meta.url), 'utf8'));

test('mirror data covers all requested package ecosystems', () => {
  validateMirrors(mirrors);
  assert.deepEqual(new Set(mirrors.map(({ category }) => category)), new Set([
    'npm', 'PyPI', 'Alpine APK', 'Ubuntu/Debian APT', 'Go Proxy',
    'Cargo (Rust)', 'Composer (PHP)', 'Docker Hub Mirrors',
  ]));
});

test('rejects malformed, cross-origin, and duplicate probes', () => {
  const [mirror] = mirrors;
  assert.throws(() => validateMirrors([{ ...mirror, category: '' }]));
  assert.throws(() => validateMirrors([{ ...mirror, probe: 'https://example.com/' }]));
  assert.throws(() => validateMirrors([mirror, mirror]));
});

test('renders live status and latency while preserving the rest of the README', () => {
  const table = renderTable([
    { ...mirrors[0], status: 'Reachable', latency: 42 },
    { ...mirrors[1], status: 'Timed out', latency: null },
  ], new Date('2026-01-01T00:00:00Z'), 'GitHub Actions');
  assert.match(table, /2026-01-01 UTC from GitHub Actions/);
  assert.match(table, /Reachable \| 42 \|/);
  assert.match(table, /Timed out \| — \|/);
  const template = 'intro\n<!-- MIRRORS:START -->\nold\n<!-- MIRRORS:END -->\nfooter\n';
  const updated = updateReadme(template, table);
  assert.equal(updated, template.replace('\nold\n', '\n\n' + table + '\n\n'));
  assert.equal(updateReadme(updated, table), updated);
  assert.throws(() => updateReadme('missing markers', table));
});
