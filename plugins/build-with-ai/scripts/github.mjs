// Every call to GitHub goes through here. COURSE_OFFLINE=1 skips them all, for testing against a local stand-in.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { env, installed, offline, toolchain } from './env.mjs';

const call = (args, cwd) => spawnSync(installed('gh'), args, { cwd, env, encoding: 'utf8' });
function gh(...args) {
  const result = call(args);
  if (result.status !== 0) throw Error(/auth login/.test(result.stderr ?? '') ? 'not signed in to GitHub: run signin' : `GitHub said: ${(result.stderr || String(result.error)).trim()}`);
  return result.stdout.trim();
}
const identityFile = join(toolchain, 'identity.json');
// Offline, a folder of bare repositories named <owner>/<name>.git (COURSE_GITHUB) can stand in for GitHub.
const standIn = full => join(process.env.COURSE_GITHUB, `${full}.git`);
const repository = (dir, remote) => spawnSync('git', ['remote', 'get-url', remote], { cwd: dir, encoding: 'utf8' }).stdout.match(/github\.com[/:](.+?)(\.git)?\s*$/)?.[1];

// Start GitHub's one-time-code sign-in in the background and print the code; the student enters it and clicks Authorize.
export async function signin() {
  if (offline) return 'offline: not signed in';
  if (!call(['auth', 'status']).status) return `signed in to GitHub as ${identity().login}`;
  const log = join(toolchain, 'signin.log');
  writeFileSync(log, '');
  spawn(installed('gh'), ['auth', 'login', '--web', '--hostname', 'github.com', '--git-protocol', 'https', '--scopes', 'workflow'],
    { env: { ...env, GH_BROWSER: 'none' }, detached: true, stdio: ['ignore', openSync(log, 'a'), openSync(log, 'a')] }).unref();
  for (let i = 0; i < 30; i++) {
    await sleep(500);
    const code = readFileSync(log, 'utf8').match(/code\W+([A-Z0-9]{4}-[A-Z0-9]{4})/)?.[1];
    if (code) return `open https://github.com/login/device and enter the code ${code}; run signin again after clicking Authorize`;
  }
  throw Error(`GitHub sign-in did not start: ${readFileSync(log, 'utf8').trim()}`);
}

export function signout() {
  if (!offline) call(['auth', 'logout', '--hostname', 'github.com']);
  rmSync(identityFile, { force: true });
}

// The commit name and GitHub's private address, so a student's email never appears in public history.
export function identity() {
  if (offline) { const login = process.env.COURSE_USER || 'student'; return { login, name: login, email: `${login}@users.noreply.github.com` }; }
  if (!existsSync(identityFile)) {
    const [login, id, name] = gh('api', 'user', '--jq', '.login, .id, (.name // "")').split('\n');
    writeFileSync(identityFile, JSON.stringify({ login, name: name || login, email: `${id}+${login}@users.noreply.github.com` }));
  }
  return JSON.parse(readFileSync(identityFile, 'utf8'));
}

// Accept a pending invitation to a teammate's repository and return its address.
export function accept(full) {
  if (offline) return process.env.COURSE_GITHUB ? standIn(full) : full;
  const id = gh('api', 'user/repository_invitations', '--jq', `.[] | select(.repository.full_name | ascii_downcase == "${full.toLowerCase()}") | .id`);
  if (id) gh('api', '-X', 'PATCH', `user/repository_invitations/${id}`);
  return `https://github.com/${full}.git`;
}

export function invite(dir, user) {
  gh('api', '-X', 'PUT', `repos/${repository(dir, 'origin')}/collaborators/${user}`, '-f', 'permission=push');
}

export function repoName(url) {
  if (offline) return relative(process.env.COURSE_GITHUB, url).split('\\').join('/').replace(/\.git$/, '');
  const match = /^(?:https:\/\/github\.com\/|git@github\.com:)([\w.-]+\/[\w.-]+?)(?:\.git)?$/.exec(url);
  if (!match) throw Error('use a github.com course repository');
  return match[1];
}

export function ownUrl(dir) {
  const full = `${identity().login}/${basename(dir)}`;
  return offline ? standIn(full) : `https://github.com/${full}.git`;
}

// Only a confirmed 404 represents a repository that can be created after approval.
export function inspect(url) {
  if (offline) {
    if (!existsSync(url)) return null;
    const marker = join(url, 'course-access.json');
    return existsSync(marker) ? JSON.parse(readFileSync(marker)) : { visibility: 'public', audience: 'everyone' };
  }
  const full = repoName(url);
  const result = call(['api', `repos/${full}`]);
  if (result.status !== 0) {
    if (result.stderr?.includes('HTTP 404')) return null;
    throw Error('could not verify repository access: ' + (result.stderr || result.error));
  }
  const repo = JSON.parse(result.stdout);
  if (repo.full_name.toLowerCase() !== full.toLowerCase()) throw Error('repository moved: review its new address');
  if (repo.visibility === 'public') return { visibility: 'public', audience: 'everyone' };
  if (repo.visibility !== 'private' || repo.has_pages) throw Error('private coursework needs a private repository with Pages off');
  const users = gh('api', '--paginate', `repos/${full}/collaborators`, '--jq', '.[].login').split('\n').filter(Boolean);
  // Team members can enumerate current collaborators. Owners can also see outstanding invitations.
  const pending = repo.permissions?.admin
    ? gh('api', '--paginate', `repos/${full}/invitations`, '--jq', '.[].invitee.login').split('\n').filter(Boolean).sort()
    : null;
  return { visibility: 'private', audience: [...new Set([repo.owner.login, ...users])].sort().join(', '),
    pending: pending?.join(', ') || (pending ? '' : 'ask the owner to confirm pending invitations') };
}

export function connect(dir, remote, url, visibility, tagline) {
  const full = repoName(url);
  if (url !== ownUrl(dir)) throw Error('GitHub account or destination changed: review again');
  if (!inspect(url)) {
    if (offline) {
      const created = spawnSync('git', ['init', '-q', '--bare', '-b', 'main', url]);
      if (created.status) throw Error('could not create local rehearsal repository');
      writeFileSync(join(url, 'course-access.json'), JSON.stringify(initialAccess(url, visibility)));
    } else {
      gh('repo', 'create', full, '--' + visibility, ...(visibility === 'public'
        ? ['--description', tagline, '--homepage', `https://${full.split('/')[0].toLowerCase()}.github.io/${basename(dir)}/`] : []));
      if (visibility === 'public') call(['api', '-X', 'POST', `repos/${full}/pages`, '-f', 'build_type=workflow']);
    }
  }
  const added = spawnSync('git', ['remote', 'add', remote, url], { cwd: dir, env });
  if (added.status) throw Error(`could not set up ${remote}: check the destination and retry`);
}

export function initialAccess(url, visibility) {
  return visibility === 'public' ? { visibility, audience: 'everyone' }
    : { visibility, audience: repoName(url).split('/')[0], pending: '' };
}

export function address(dir) {
  const full = !offline && repository(dir, 'origin');
  return full ? call(['api', `repos/${full}/pages`, '--jq', '.html_url']).stdout.trim() || undefined : undefined;
}

// Wait for the publishing workflow, then for the live page to carry this commit.
// If Pages is still off, the push's run has failed: turn Pages on and follow a dispatched run instead.
// A run that failed before (publish run again) is rerun; a cancelled one was replaced by a teammate's newer run.
export async function live(dir, remote, commit) {
  const full = repository(dir, remote), off = call(['api', `repos/${full}/pages`]).status;
  if (off) {
    gh('api', '-X', 'POST', `repos/${full}/pages`, '-f', 'build_type=workflow');
    gh('workflow', 'run', 'pages.yml', '-R', full, '--ref', 'main');
  }
  let run, conclusion;
  for (let i = 0; i < 60 && !run; i++) {
    await sleep(5000);
    [run, conclusion] = gh('run', 'list', '-R', full, '--commit', commit, '--event', off ? 'workflow_dispatch' : 'push', '--json', 'databaseId,createdAt,conclusion',
      '--jq', 'max_by(.createdAt) // empty | "\\(.databaseId) \\(.conclusion)"').split(' ');
  }
  if (!run) throw Error(`the publishing workflow did not start: see https://github.com/${full}/actions`);
  if (conclusion === 'failure') { gh('run', 'rerun', run, '-R', full); await sleep(10000); }  // let the new attempt replace the failed one
  if (call(['run', 'watch', run, '-R', full, '--exit-status']).status)
    throw Error(`the publishing workflow failed: https://github.com/${full}/actions/runs/${run}\n${call(['run', 'view', run, '-R', full, '--log-failed']).stdout.split('\n').slice(-30).join('\n')}`);
  const url = gh('api', `repos/${full}/pages`, '--jq', '.html_url');
  for (let i = 0; i < 60; i++) {
    if ((await fetch(url, { cache: 'no-store' }).then(r => r.text(), () => '')).includes(`<meta name="build" content="${commit}">`)) return url;
    await sleep(5000);
  }
  throw Error(`${url} still shows an older version after five minutes`);
}
