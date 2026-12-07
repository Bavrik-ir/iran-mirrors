import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const start = '<!-- MIRRORS:START -->';
const end = '<!-- MIRRORS:END -->';

export function validateMirrors(mirrors) {
  if (!Array.isArray(mirrors) || !mirrors.length) throw new Error('Expected a non-empty mirror list.');
  const probes = new Set();
  for (const mirror of mirrors) {
    for (const field of ['category', 'name', 'url', 'probe']) {
      if (typeof mirror?.[field] !== 'string' || !mirror[field].trim() ||
          /[\r\n|<>]/.test(mirror[field])) {
        throw new Error('Invalid mirror field ' + field);
      }
    }
    const base = new URL(mirror.url);
    const probe = new URL(mirror.probe);
    if (base.protocol !== 'https:' || base.origin !== probe.origin ||
        base.username || base.password || probe.username || probe.password ||
        base.search || base.hash || probe.search || probe.hash || probes.has(probe.href)) {
      throw new Error('Expected a unique HTTPS probe on the mirror origin.');
    }
    probes.add(probe.href);
  }
}

export async function checkMirror(mirror) {
  const started = performance.now();
  try {
    const response = await fetch(mirror.probe, {
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
    });
    const latency = Math.round(performance.now() - started);
    const type = response.headers.get('content-type') ?? '';
    const registry = mirror.category === 'Docker Hub Mirrors';
    const registryHeader = response.headers.get('docker-distribution-api-version');
    const challenge = response.headers.get('www-authenticate');
    const healthy = registry
      ? (response.ok && Boolean(registryHeader || type.includes('json'))) ||
        (response.status === 401 && Boolean(registryHeader || challenge?.startsWith('Bearer ')))
      : response.ok && (mirror.category === 'PyPI' || !type.includes('text/html'));
    await response.body?.cancel();
    return { ...mirror, status: healthy ? 'Reachable' : 'Unhealthy (HTTP ' + response.status + ')', latency };
  } catch (error) {
    return { ...mirror, status: error.name === 'TimeoutError' ? 'Timed out' : 'Request failed', latency: null };
  }
}

export function renderTable(results, checkedAt, source) {
  return [
    'Checked ' + checkedAt.toISOString().slice(0, 10) + ' UTC from ' + source + '.',
    '',
    '| Category | Mirror | Status | Latency (ms) |',
    '| --- | --- | --- | ---: |',
    ...results.map(({ category, name, url, status, latency }) =>
      `| ${category} | ${name} <${url}> | ${status} | ${latency ?? '—'} |`),
  ].join('\n');
}

export function updateReadme(readme, table) {
  const first = readme.indexOf(start);
  const last = readme.indexOf(end);
  if (first < 0 || last < first || first !== readme.lastIndexOf(start) || last !== readme.lastIndexOf(end)) {
    throw new Error('README must contain exactly one ordered pair of mirror markers.');
  }
  return readme.slice(0, first + start.length) + '\n\n' + table + '\n\n' + readme.slice(last);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const mirrors = JSON.parse(await readFile(new URL('../mirrors.json', import.meta.url), 'utf8'));
  validateMirrors(mirrors);
  const readmePath = new URL('../README.md', import.meta.url);
  const before = await readFile(readmePath, 'utf8');
  const results = await Promise.all(mirrors.map(checkMirror));
  const source = process.argv.slice(2).join(' ') === '--source github-actions' ? 'GitHub Actions' : 'a local run';
  const after = updateReadme(before, renderTable(results, new Date(), source));
  if (after !== before) await writeFile(readmePath, after);
}
