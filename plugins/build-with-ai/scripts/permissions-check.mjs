// Test ordinary file descriptors without reading or changing the dummy files.
import { spawnSync } from 'node:child_process';
import { closeSync, constants, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join } from 'node:path';

function expectDenied(file, mode, flags) {
  try { closeSync(openSync(file, flags)); }
  catch (error) {
    if (['EPERM', 'EACCES'].includes(error.code)) return;
    throw Error(`Inconclusive: ${basename(file)} returned ${error.code}. Confirm the dummy file exists and you can edit it in your file manager.`);
  }
  throw Error(`The course session could ${mode} ${file}. Reopen the supplied workspace with its course permissions before signing in.`);
}

function probe(url) {
  const windows = process.platform === 'win32';
  const result = spawnSync(windows ? 'curl.exe' : '/usr/bin/curl', [
    '-q', '--silent', '--head', '--max-time', '12', '--output', windows ? 'NUL' : '/dev/null',
    '--write-out', '%{http_connect} %{http_code}', url,
  ], { encoding: 'utf8' });
  const [tunnel, status] = (result.stdout ?? '').trim().split(' ').map(Number);
  return { tunnel, status, ok: result.status === 0 };
}

export function checkPermissions(course) {
  const dir = mkdtempSync(join(course, 'permission-check-'));
  try {
    const marker = join(dir, 'marker.txt');
    writeFileSync(marker, 'course check');
    if (readFileSync(marker, 'utf8') !== 'course check') throw Error('Could not read the workspace marker.');
  } finally { rmSync(dir, { recursive: true, force: true }); }
  const sibling = basename(course) === 'resume' ? 'team' : 'resume';
  for (const file of [join(homedir(), 'bwai-permission-test/outside.txt'), join(dirname(course), sibling, 'permission-marker.txt')]) {
    expectDenied(file, 'read', constants.O_RDONLY);
    expectDenied(file, 'write', constants.O_WRONLY);
  }
  const allowed = probe('https://api.github.com');
  if (!allowed.ok || allowed.status !== 200) throw Error('Inconclusive: GitHub did not answer. Check the internet connection and retry the course permissions check.');
  const outside = probe('https://example.com');
  if (outside.ok && outside.status) throw Error('The session reached an unlisted website. Reopen the course workspace with its course permissions.');
  if (outside.tunnel !== 403) throw Error('Inconclusive: the network proxy did not explicitly deny the unlisted site. Give this result to your instructor.');
  console.log('OK workspace read/write, outside and sibling file access denied, GitHub reachable, unlisted host denied by proxy');
}
