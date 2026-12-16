// The course tool. Run it through course.sh (macOS) or course.ps1 (Windows) from the course folder.
// Every command prints lines beginning OK or STOP, and exits non-zero after STOP.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { accessSync, constants, cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, renameSync, rmSync, statfsSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { basename, dirname, join, relative, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { course, env, installed, offline, pins, toolchain, unpacked } from './env.mjs';
import { startChecklist, checkInterview } from './resume-checklist.mjs';
import * as github from './github.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const windows = process.platform === 'win32';
// The installed workspace profile selects the renderer; Windows uses the pinned headless browser.
const inAppPreview = !windows && /^browser_use = true$/m.test(readFileSync(join(course, '.codex/config.toml'), 'utf8'));
const npmCli = join(dirname(process.execPath), windows ? '' : '../lib', 'node_modules/npm/bin/npm-cli.js');
const [command, target, ...rest] = process.argv.slice(2);
const flag = name => rest.includes(name) ? rest[rest.indexOf(name) + 1] : undefined;
const ok = text => console.log(`OK ${text}`);
function stop(text, detail) {
  if (detail?.trim()) console.log(detail.trim());
  console.log(`STOP ${text}`);
  process.exit(1);
}
function run(program, args, { cwd = course, fail, extra } = {}) {
  const result = spawnSync(program, args, { cwd, env: { ...env, ...extra }, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (result.status !== 0 && fail) stop(fail, `${result.stdout ?? ''}${result.stderr ?? result.error ?? ''}`);
  return result;
}
const git = (dir, ...args) => run('git', args, { cwd: dir, fail: `git ${args[0]} failed` }).stdout.trim();
const npm = (dir, args, fail) => run(process.execPath, [npmCli, ...args], { cwd: dir, fail });
const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
const has = (dir, ref) => !run('git', ['rev-parse', '--verify', '-q', ref], { cwd: dir }).status;
const hasRemote = (dir, remote) => !run('git', ['remote', 'get-url', remote], { cwd: dir }).status;

function checkCourseTree(git, dir, ref) {
  if (git(dir, 'ls-tree', '--name-only', ref).split('\n').some(name => name.toLowerCase() === '.codex'))
    throw Error('this repository tracks .codex settings; leave the copy closed and ask the instructor to review them');
}

function projectFolder(course, name) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name ?? ''))
    throw Error('choose a project folder inside the assignment workspace');
  const dir = join(course, name);
  const entry = lstatSync(dir, { throwIfNoEntry: false });
  if (entry && (!entry.isDirectory() || relative(realpathSync(course), realpathSync(dir)) !== name))
    throw Error('choose a real course project directory, without a link or junction');
  return dir;
}

function project() {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(target ?? '')) stop('name the project in lowercase letters, digits and hyphens');
  return projectFolder(course, target);
}
function existing() {
  const dir = project();
  if (!existsSync(join(dir, '.git'))) stop(`there is no project named ${target} in this folder`);
  return dir;
}
function identify(dir) {
  const me = github.identity();
  git(dir, 'config', 'user.name', me.name);
  git(dir, 'config', 'user.email', me.email);
}
// The checked app excludes process notes, which may be edited before publication.
function fingerprint(dir) {
  const tree = git(dir, 'write-tree');
  return [...git(dir, 'ls-tree', tree).split('\n').filter(line => !line.endsWith('\tprocess')),
    git(dir, 'ls-tree', '-r', tree, '--', 'process/screenshots')].join('\n');
}
function checkOverlap(dir) {
  const files = git(dir, 'diff', '--name-only', '--diff-filter=U');
  if (files) stop('combine the team version and the local draft before continuing: ' + files.split('\n').join(', '));
}

// Advance the discard point to the team version, then replay the private draft on top.
// Never commit a draft just to combine it. It may still be rejected.
function sync(dir = existing()) {
  requireStaged(dir);
  if (!hasRemote(dir, 'origin')) stop('open the shared team project first');
  const mode = projectVisibility(dir);
  checkAccess(git(dir, 'remote', 'get-url', 'origin'), mode);
  git(dir, 'fetch', '-q', 'origin', 'refs/heads/main');
  checkCourseTree(git, dir, 'FETCH_HEAD');
  const before = git(dir, 'rev-parse', 'HEAD');
  if (before === git(dir, 'rev-parse', 'FETCH_HEAD')) return ok('team version is current');
  const marker = run('git', ['show', 'FETCH_HEAD:.course-visibility'], { cwd: dir }).stdout.trim();
  if (marker !== mode) stop('the shared version has a different visibility record. Confirm the project with the instructor');
  if (run('git', ['merge-base', '--is-ancestor', before, 'FETCH_HEAD'], { cwd: dir }).status)
    stop('the team project has different history. Keep this copy and verify the shared project with the instructor');
  ok('teammate updates: ' + git(dir, 'log', '--format=%h %an %s', 'HEAD..FETCH_HEAD'));
  // Regenerate these from the combined app. Two captures of the same page can differ.
  const generated = git(dir, 'diff', '--cached', '--name-only', '--no-renames', '--', 'process/screenshots', 'app/public/card.png', 'app/public/THIRD-PARTY-NOTICES.txt');
  if (generated) git(dir, 'restore', '--source=HEAD', '--staged', '--worktree', '--', ...generated.split('\n'));
  for (const file of ['course-checked', 'course-pending-preview']) rmSync(join(dir, '.git', file), { force: true });
  git(dir, 'merge', '--ff-only', '--autostash', 'FETCH_HEAD');
  checkOverlap(dir);
  if (command === 'sync') ok('team updates included. Inspect and stage the combined changes, check again and request a fresh review');
}

async function download(kind) {
  if (existsSync(installed(kind))) return;
  const { url, sha256 } = pins[kind];
  const local = join(course, 'downloads', basename(url));
  let bytes;
  if (existsSync(local)) bytes = readFileSync(local);
  else {
    const response = await fetch(url).catch(() => undefined);
    if (!response?.ok) stop(`could not download ${basename(url)}. In your own browser open ${url}, put the original ZIP in the setup workspace’s downloads folder and rerun setup. Setup checks its release checksum.`);
    bytes = Buffer.from(await response.arrayBuffer());
  }
  if (createHash('sha256').update(bytes).digest('hex') !== sha256) stop(`${basename(url)} did not match its checksum; nothing was installed`);
  const stage = join(toolchain, `download-${kind}`);
  rmSync(stage, { recursive: true, force: true });
  mkdirSync(stage, { recursive: true });
  writeFileSync(join(stage, 'archive.zip'), bytes);
  run(windows ? join(process.env.SystemRoot, 'System32/tar.exe') : 'tar', ['-xf', 'archive.zip'], { cwd: stage, fail: `could not unpack ${basename(url)}` });
  rmSync(join(stage, 'archive.zip'));
  rmSync(unpacked(kind), { recursive: true, force: true });
  renameSync(stage, unpacked(kind));
}

// Say plainly, before any download, the conditions that otherwise fail later in confusing ways.
function preflight() {
  for (const dir of new Set([tmpdir(), windows ? tmpdir() : '/tmp'])) {
    try { accessSync(dir, constants.W_OK); }
    catch { stop(`the temporary folder ${dir} is missing or cannot be written: restart the computer and run setup again; if it stops here again, the computer needs repair by its administrator`); }
  }
  const { bavail, bsize } = statfsSync(course), free = bavail * bsize / 1e9;
  if (free < 3) stop(`only ${free.toFixed(1)} GB of disk space is free; setup needs 3 GB`);
  if (/[\\/](Documents|Desktop|OneDrive[^\\/]*|Mobile Documents)[\\/]/i.test(course + sep)) ok('note: this folder is inside one that iCloud or OneDrive may sync; if setup is slow, move it to your home folder');
}

async function setup() {
  preflight();
  // On a Mac, git is a stub until Apple's developer tools are installed, and running it reopens Apple's dialog.
  if (!windows && run('xcode-select', ['-p']).status)
    stop('Apple command-line developer tools are needed. Use the course support instructions before continuing.');
  const version = run('git', ['--version']);
  if (version.status !== 0) stop(windows ? 'Git is missing: install Git for Windows from https://git-scm.com/download/win, then run setup again' : 'Git did not start in the setup workspace. Send this result to your instructor.', version.stderr || version.error?.message);
  ok(`${version.stdout.trim().replace('git version', 'git')} found`);
  ok(`Node ${process.versions.node} ready`);
  await download('gh');
  ok('GitHub tool ready');
  if (inAppPreview) ok('using the in-app course preview');
  else {
    await download('browser');
    npm(join(toolchain, 'scripts'), ['ci', '--prefer-offline'], 'could not install the browser library');
    ok('browser tools installed');
  }
}

function visibility(value) {
  if (!['public', 'private'].includes(value)) stop('choose --visibility private or --visibility public');
  return value;
}
const resumeProject = ['resume', 'resume-private'].includes(target);
function projectVisibility(dir) {
  const setting = run('git', ['config', '--local', '--get', 'course.visibility'], { cwd: dir }).stdout.trim();
  const marker = run('git', ['show', 'HEAD:.course-visibility'], { cwd: dir }).stdout.trim();
  if (setting && marker && setting !== marker) stop('project visibility changed: review the project before continuing');
  return visibility(setting || marker);
}
function checkAccess(url, mode, allowNew = false) {
  const actual = github.inspect(url);
  if (!actual && !allowNew) stop('repository is missing or inaccessible: check the invitation and address');
  if (actual && actual.visibility !== mode) stop(`destination is ${actual.visibility}; this project requires ${mode}`);
  return actual;
}
async function create() {
  const dir = project();
  if (existsSync(dir)) stop(`${target} already exists`);
  const mode = visibility(flag('--visibility'));
  if (target === 'resume-private' && mode !== 'private') stop('resume-private requires private visibility');
  cpSync(join(here, '../assets/starter'), dir, { recursive: true, filter: p => mode === 'public' || basename(p) !== '.github' });
  if (resumeProject) cpSync(join(here, '../skills/resume/assets'), join(dir, 'app'), { recursive: true });
  writeFileSync(join(dir, '.course-visibility'), mode + '\n');
  git(dir, 'init', '-q', '-b', 'main');
  npm(dir, ['ci', '--prefer-offline'], 'could not install the project libraries');
  identify(dir);
  git(dir, 'config', '--local', 'course.visibility', mode);
  git(dir, 'add', '--', '.course-visibility', ...readdirSync(join(here, '../assets/starter')).filter(p => existsSync(join(dir, p))));
  git(dir, 'commit', '-q', '-m', `Start ${target} from the course starter`);
  if (resumeProject) startChecklist(join(course, 'private', target));
  ok(`created ${target}`);
}

async function clone() {
  const folder = flag('--as') ?? basename(target ?? '').replace(/\.git$/, '');
  const dir = projectFolder(course, folder);
  if (!folder) stop('name the repository to copy, as owner/name');
  const own = rest.includes('--own'), source = github.accept(target);
  const sourceInfo = github.inspect(source);
  if (!sourceInfo) stop('source repository is missing or inaccessible: accept the invitation and check the address');
  const mode = visibility(sourceInfo.visibility);
  if (existsSync(dir)) {
    checkCourseTree(git, dir, 'HEAD');
    if (projectVisibility(dir) !== mode) stop('source and local project visibility differ; use a separate checkout');
    // The plan's author joining or adopting a prototype built from that plan: move the plan's folder forward to it.
    if (run('git', ['fetch', '-q', source, 'main'], { cwd: dir }).status) stop('could not fetch the course project');
    checkCourseTree(git, dir, 'FETCH_HEAD');
    if (run('git', ['merge', '-q', '--ff-only', 'FETCH_HEAD'], { cwd: dir }).status) stop(`${folder} already exists`);
    if (own) { if (!hasRemote(dir, 'template')) git(dir, 'remote', 'add', 'template', source); }
    else if (run('git', ['remote', 'get-url', 'origin'], { cwd: dir }).stdout.trim() !== source) {
      if (hasRemote(dir, 'origin')) git(dir, 'remote', 'rename', 'origin', 'mine');  // publish --mine still reaches the plan's repository
      git(dir, 'remote', 'add', 'origin', source);
    }
    git(dir, 'fetch', '-q', own ? 'template' : 'origin');
  } else {
    // Inspect the remote settings before a student can open or trust the new folder.
    const stage = mkdtempSync(join(course, '.course-clone-')), checkout = join(stage, 'checkout');
    try {
      const cloned = run('git', ['clone', '-q', '--no-checkout', source, checkout]);
      if (cloned.status) throw Error('could not clone the course project: ' + cloned.stderr.trim());
      checkCourseTree(git, checkout, 'HEAD');
      const restored = run('git', ['checkout', '-q', 'HEAD', '--', '.'], { cwd: checkout });
      if (restored.status) throw Error('could not check out the approved course tree');
      renameSync(checkout, dir);
    } finally { rmSync(stage, { recursive: true, force: true }); }
    identify(dir);
    if (own) git(dir, 'remote', 'rename', 'origin', 'template');
  }
  const marker = run('git', ['show', 'HEAD:.course-visibility'], { cwd: dir }).stdout.trim();
  if (marker && marker !== mode) stop('source repository visibility differs from its project record');
  git(dir, 'config', '--local', 'course.visibility', mode);
  npm(dir, ['ci', '--prefer-offline'], 'could not install the project libraries');
  ok(`copied ${target} into ${folder}`);
}

function access() {
  const dir = existing();
  const url = git(dir, 'remote', 'get-url', 'origin');
  const state = checkAccess(url, projectVisibility(dir));
  ok(`${url} (${state.visibility}); access: ${state.audience}`);
  if (state.pending) ok('pending invitations: ' + state.pending);
}

async function invite() {
  const dir = existing();
  if (!rest.length) stop('name the GitHub usernames to invite');
  checkAccess(git(dir, 'remote', 'get-url', 'origin'), projectVisibility(dir));
  for (const user of rest) {
    if (!offline) github.invite(dir, user);
    ok(offline ? `offline: did not invite ${user}` : `invited ${user}; they accept by running clone`);
  }
}

async function start() {
  const dir = existing();
  checkCourseTree(git, dir, 'HEAD');
  if (flag('--visibility')) {
    const mode = visibility(flag('--visibility'));
    for (const remote of git(dir, 'remote').split('\n').filter(Boolean)) checkAccess(git(dir, 'remote', 'get-url', remote), mode);
    const old = run('git', ['config', '--local', '--get', 'course.visibility'], { cwd: dir }).stdout.trim();
    const marker = run('git', ['show', 'HEAD:.course-visibility'], { cwd: dir }).stdout.trim();
    if ([old, marker].some(v => v && v !== mode)) stop('use a fresh project for a different visibility');
    git(dir, 'config', '--local', 'course.visibility', mode);
  }
  const mode = projectVisibility(dir);
  if (resumeProject) startChecklist(join(course, 'private', target));
  const unsaved = git(dir, 'status', '--porcelain');
  if (hasRemote(dir, 'origin')) {
    if (unsaved) {
      checkOverlap(dir);
      ok('unsaved changes kept. Inspect the draft and synchronize before review');
    } else sync(dir);
  }
  ok(mode === 'private' ? 'private repository; preview locally' : `live at ${github.address(dir) ?? '(not published yet)'}`);
  const folder = sub => existsSync(join(dir, 'process', sub)) ? readdirSync(join(dir, 'process', sub)).filter(name => name.endsWith('.md')).map(name => name.slice(0, -3)).sort() : [];
  for (const name of folder('journal').slice(-3)) ok(`journal: ${name}`);
  for (const name of folder('backlog').filter(name => /^status: open/m.test(readFileSync(join(dir, `process/backlog/${name}.md`), 'utf8')))) ok(`open: ${name}`);
  ok(unsaved ? `unsaved: ${unsaved.split('\n').map(line => line.replace(/^\s*\S+\s+/, '')).join(', ')}` : 'nothing unsaved');
}

async function dev() {
  const dir = existing();
  if (!rest.includes('--phone')) {
    spawnSync(process.execPath, ['node_modules/vite/bin/vite.js'], { cwd: dir, env, stdio: 'inherit' });
    return;
  }
  process.chdir(dir);
  const vite = await import(pathToFileURL(createRequire(join(dir, 'package.json')).resolve('vite')).href);
  const { phonePreview } = await import('./preview-html.mjs');
  const server = await vite.createServer({ server: { host: '127.0.0.1' }, plugins: [{
    name: 'course-phone-preview', configureServer(server) {
      server.middlewares.use('/__course_phone', (_req, res) => {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(phonePreview('/'));
      });
    },
  }] });
  await server.listen();
  ok('open the interactive preview: ' + server.resolvedUrls.local[0] + '__course_phone');
}

// Add a library only if it is permissively licensed, at least a year old and widely used.
async function add() {
  const dir = existing(), name = rest[0];
  if (!name) stop('name the library to add');
  const info = await fetch(`https://registry.npmjs.org/${name.replace('/', '%2f')}`).then(r => r.ok ? r.json() : undefined);
  if (!info?.['dist-tags']) stop(`there is no library named ${name}`);
  const version = info['dist-tags'].latest, licence = info.versions[version].license ?? info.license;
  const downloads = (await fetch(`https://api.npmjs.org/downloads/point/last-week/${name}`).then(r => r.json())).downloads ?? 0;
  if (!/^(MIT|ISC|0BSD|Apache-2\.0|BSD-[23]-Clause)$/.test(licence)) stop(`${name} has the licence ${licence}; only MIT, Apache-2.0, BSD or ISC are allowed`);
  if (Date.now() - Date.parse(info.time.created) < 365 * 864e5) stop(`${name} was first published less than a year ago`);
  if (downloads < 10000) stop(`${name} had ${downloads} downloads last week; at least 10,000 are needed`);
  npm(dir, ['install', '--prefer-offline', `${name}@${version}`], `could not add ${name}`);
  ok(`added ${name} ${version} (${licence}, first published ${info.time.created.slice(0, 4)}, ${downloads.toLocaleString('en')} downloads last week)`);
}

async function undo() {
  const dir = existing();
  checkOverlap(dir);
  if (has(dir, 'MERGE_HEAD')) stop('finish combining the team changes before discarding an edit');
  if (hasRemote(dir, 'origin') && run('git', ['diff', '--quiet'], { cwd: dir }).status)
    stop('inspect unstaged edits before discarding this experiment');
  rmSync(join(dir, '.git/course-pending-preview'), {force:true});
  // Keep process/: backlog items and notes saved earlier in the session stay.
  git(dir, 'restore', '-q', '--source=HEAD', '--staged', '--worktree', '--', '.', ':!process');
  const screenshots = git(dir, 'ls-files', '--with-tree=HEAD', '--', 'process/screenshots/desktop.png', 'process/screenshots/mobile.png');
  if (screenshots) git(dir, 'restore', '--source=HEAD', '--staged', '--worktree', '--', ...screenshots.split('\n'));
  ok('restored the saved app; notes and backlog are kept');
}

async function planCheck() {
  const processDir = join(existing(), 'process');
  const file = join(processDir, 'plan.md');
  if (existsSync(join(processDir, 'execplan.md'))) stop('start from the signed plan before a builder adds process/execplan.md');
  if (!existsSync(file)) stop('there is no plan yet');
  const lines = readFileSync(file, 'utf8').trim().split('\n'), approval = lines.pop().trim();
  if (!/^Approved by \S.* on \d{4}-\d{2}-\d{2}$/.test(approval)) stop('the plan does not end with "Approved by <name> on <YYYY-MM-DD>"');
  const [intro, ...sections] = lines.join('\n').split(/^## /m);
  if (!/^# \S.*\n\s*\S/.test(intro)) stop('start the plan with an action title and a class summary');
  const headings = ['Purpose and scope', 'Starting information', 'What happens', 'How to tell it works', 'Decisions and approval'];
  for (const [i, heading] of headings.entries()) {
    const [title, ...body] = (sections[i] ?? '').split('\n');
    if (title.trim() !== heading) stop(`expected the next plan section to be: ${heading}`);
    if (!body.join('\n').trim()) stop(`the plan has an empty section: ${heading}`);
  }
  if (sections.length > headings.length) stop('end with Decisions and approval and the approval line');
  ok('plan structure and approval line present. Verify the rules and examples independently.');
}

async function check() {
  const dir = existing();
  let staged;
  if (inAppPreview) {
    requireStaged(dir);
    staged = fingerprint(dir);
    for (const name of ['course-checked', 'course-pending-preview']) rmSync(join(dir, '.git', name), {force:true});
  }
  npm(dir, ['run', 'typecheck'], 'the type check found errors');
  ok('types');
  const tests = run(process.execPath, [npmCli, 'test'], { cwd: dir });
  const count = key => Number(tests.stdout.match(new RegExp(`^ℹ ${key} (\\d+)`, 'm'))?.[1] ?? 0);
  if (tests.status) stop(`${plural(count('fail'), 'test')} failed`, tests.stdout + tests.stderr);
  ok(`${plural(count('pass'), 'test')} passed`);
  npm(dir, ['run', 'build'], 'the build failed');
  ok('built');
  if (inAppPreview) {
    if (fingerprint(dir) !== staged) stop('the page changed during the build; make a fresh preview');
    const notices = 'app/public/THIRD-PARTY-NOTICES.txt';
    if (existsSync(join(dir, notices))) git(dir, 'add', '--', notices);
    requireStaged(dir);
    const preview = await (await import('./mac-preview.mjs')).freeze(dir);
    writeFileSync(join(dir, '.git/course-pending-preview'), JSON.stringify({...preview, fingerprint:fingerprint(dir)}));
    ok('preview ID ' + preview.id);
    ok('desktop preview: ' + preview.desktop);
    ok('phone preview: ' + preview.phone);
    ok('save desktop.jpg, mobile.jpg and card.jpg in ' + preview.captures);
    return;
  }
  const { problems, desktop, phone } = await (await import('./check.mjs')).pages(dir, command === 'preview');
  if (problems.length) stop(problems.join('\nSTOP '));
  ok('desktop and phone pages show content, no errors');
  const generated = git(dir, 'ls-files', '--cached', '--others', '--exclude-standard', '--', 'app/public/card.png',
    'app/public/THIRD-PARTY-NOTICES.txt', 'process/screenshots/desktop.png', 'process/screenshots/mobile.png');
  if (generated) git(dir, 'add', '--', ...generated.split('\n'));
  requireStaged(dir);
  writeFileSync(join(dir, '.git/course-checked'), fingerprint(dir));
  ok('screenshots and share card saved');
  if (command === 'preview') {
    ok('checked desktop preview: ' + desktop);
    ok('checked phone preview: ' + phone);
  }
}

// Validate real captures before changing any of the existing PNGs.
function verifyImage(file, width, height, fullPage) {
  if (!lstatSync(file, {throwIfNoEntry:false})?.isFile()) stop('missing browser screenshot: ' + file);
  const info = run('/usr/bin/sips', ['-g', 'format', '-g', 'pixelWidth', '-g', 'pixelHeight', file], {fail:'could not read the browser screenshot'}).stdout;
  const actualHeight = Number(info.match(/pixelHeight: (\d+)/)?.[1]);
  if (!info.includes('format: jpeg') || Number(info.match(/pixelWidth: (\d+)/)?.[1]) !== width ||
      !(fullPage ? actualHeight >= height : actualHeight === height)) stop('unexpected screenshot format or dimensions: ' + file);
}

async function capture() {
  const dir = existing(), pending = join(dir, '.git/course-pending-preview');
  if (!inAppPreview || !existsSync(pending)) stop('make a fresh course preview before saving screenshots');
  const draft = JSON.parse(readFileSync(pending, 'utf8'));
  if (rest.length !== 1 || rest[0] !== draft.id) stop('the preview changed; use the current preview ID');
  requireStaged(dir);
  if (fingerprint(dir) !== draft.fingerprint) stop('the page changed; make a fresh preview');
  const session = await (await import('./mac-preview.mjs')).activeSession();
  const captures = join(session, draft.id);
  if (captures !== draft.captures) stop('the preview expired; make a fresh preview');
  const views = [
    ['desktop', 1280, 800, 'process/screenshots/desktop.png'],
    ['mobile', 390, 844, 'process/screenshots/mobile.png'],
    ['card', 1200, 630, 'app/public/card.png'],
  ];
  for (const [view, width, height] of views) {
    const file = join(captures, view + '.jpg');
    verifyImage(file, width, height, view !== 'card');
    run('/usr/bin/sips', ['-s', 'format', 'png', file, '--out', join(captures, view + '.png')], {fail:'could not convert the screenshot'});
  }
  for (const [view, , , path] of views) {
    mkdirSync(dirname(join(dir, path)), {recursive:true});
    cpSync(join(captures, view + '.png'), join(dir, path));
  }
  git(dir, 'add', '--', ...views.map(v => v[3]));
  writeFileSync(join(dir, '.git/course-checked'), fingerprint(dir));
  rmSync(pending);
  ok('screenshots and share card saved for preview ' + draft.id);
}

async function journal() {
  const skill = flag('--skill');
  const privateResume = resumeProject && skill === 'resume';
  const dir = privateResume ? join(course, 'private', target, 'journal')
    : target === 'ideas' ? join(course, 'ideas/journal') : join(existing(), 'process/journal');
  if (!skill) stop('say which skill this session used, with --skill');
  const text = readFileSync(0, 'utf8').trim();
  const missing = ['Asked for', 'Questions and answers', 'Changed', 'Checked'].filter(part => !new RegExp(`^## ${part}[ \\t]*\\n\\s*(?!#)\\S`, 'm').test(text));
  if (missing.length) stop(`the journal entry is missing: ${missing.join(', ')}`);
  const me = github.identity(), [date, time] = new Date().toLocaleString('sv').split(' ');
  const name = n => join(dir, `${date}-${time.slice(0, 5).replace(':', '')}-${skill}-${me.login}${n > 1 ? `-${n}` : ''}.md`);
  let n = 1;
  while (existsSync(name(n))) n++;
  const file = name(n);
  mkdirSync(dir, { recursive: true });
  writeFileSync(file, `# ${skill}, ${date} ${time.slice(0, 5)}\n\nAuthor: ${me.name} (${me.login})\nWorking alongside: ${flag('--with') ?? 'nobody'}\n\n${text}\n`);
  if (privateResume) writeFileSync(join(existing(), '.git/course-private-journal'), git(existing(), 'rev-parse', 'HEAD'));
  else if (target !== 'ideas') git(existing(), 'add', '--', relative(existing(), file));
  ok(`journal entry saved as ${relative(course, file)}`);
}

function requireStaged(dir) {
  checkOverlap(dir);
  const untracked = git(dir, 'ls-files', '--others', '--exclude-standard');
  if (untracked || run('git', ['diff', '--quiet', '--'], { cwd: dir }).status)
    stop('stage intended changes by exact path and move private inputs outside the project', git(dir, 'status', '--short', '--untracked-files=all'));
  if (git(dir, 'symbolic-ref', '--short', 'HEAD') !== 'main') stop('review the main branch');
  if (has(dir, 'MERGE_HEAD')) stop('finish the merge and check the combined page');
}

function destination(dir, name, mode) {
  const configured = hasRemote(dir, name);
  const url = configured ? git(dir, 'remote', 'get-url', '--push', '--all', name) : github.ownUrl(dir);
  if (configured && (url.includes('\n') || url !== git(dir, 'remote', 'get-url', name))) stop('use one matching fetch and push address per destination');
  const actual = checkAccess(url, mode, !configured);
  const base = actual ? git(dir, 'ls-remote', '--heads', url, 'refs/heads/main').split('\t')[0] : '';
  return { name, url, base, access: actual ?? github.initialAccess(url, mode) };
}

// Walk each outgoing commit, including files added and removed between two local commits.
function showChanges(dir, commit, base) {
  for (const id of git(dir, 'rev-list', '--reverse', commit, ...(base ? ['^' + base] : [])).split('\n').filter(Boolean)) {
    console.log(git(dir, 'show', '-s', '--format=%h %s%n%b', id));
    const parent = git(dir, 'rev-list', '--parents', '-n1', id).split(' ')[1];
    const diff = ['diff-tree', '--root', '--no-commit-id', '--no-renames', '-r'];
    const refs = parent ? [parent, id] : [id];
    console.log(git(dir, ...diff, '--name-status', ...refs));
    const journals = run('git', [...diff, '--diff-filter=AMT', '--name-only', '-z', ...refs, '--', 'process/journal/'],
      { cwd: dir, fail: 'could not list outgoing journal files' }).stdout.split('\0').filter(Boolean);
    for (const file of journals) {
      const body = run('git', ['cat-file', 'blob', id + ':' + file], { cwd: dir, fail: 'could not read the reviewed journal' }).stdout;
      console.log('Shared journal ' + JSON.stringify(file));
      process.stdout.write(body);
      console.log('\nEnd of journal');
    }
  }
}

function review() {
  const dir = existing(), message = flag('-m');
  if (!message) stop('supply a commit message using -m');
  requireStaged(dir);
  const checked = join(dir, '.git/course-checked');
  if (!existsSync(checked) || readFileSync(checked, 'utf8') !== fingerprint(dir)) stop('the app changed: run check before review');
  const conflicts = run('git', ['diff', '--cached', '--check'], { cwd: dir });
  if (conflicts.stdout.includes('leftover conflict marker')) stop('resolve conflict markers before review');
  const head = git(dir, 'rev-parse', 'HEAD'), tree = git(dir, 'write-tree');
  const commit = tree === git(dir, 'rev-parse', 'HEAD^{tree}') ? head : git(dir, 'commit-tree', tree, '-p', head, '-m', message);
  const mode = projectVisibility(dir);
  if (mode === 'private' && rest.includes('--mine')) stop('private projects share one final team repository');
  if (mode === 'private' && has(dir, commit + ':.github/workflows/pages.yml')) stop('remove the Pages workflow from the private project before sharing');
  const proposed = run('git', ['show', commit + ':.course-visibility'], { cwd: dir }).stdout.trim();
  if ((proposed || has(dir, 'HEAD:.course-visibility')) && proposed !== mode) stop('the staged visibility differs from the project');
  const account = github.identity().login;
  console.log('GitHub account: ' + account);
  const remotes = (rest.includes('--mine') ? ['origin', 'mine'] : ['origin']).map(name => destination(dir, name, mode));
  for (const { url, base, access } of remotes) {
    if (base && !has(dir, base + '^{commit}')) git(dir, 'fetch', '--no-tags', url, 'refs/heads/main');
    if (git(dir, 'log', '-1', '--format=%H', commit, ...(base ? ['^' + base] : []), '--', ':(icase).codex'))
      stop('outgoing history includes local ChatGPT settings; review the commits before sharing');
    if (base && run('git', ['merge-base', '--is-ancestor', base, commit], { cwd: dir }).status)
      stop('destination contains different work: synchronize and check before reviewing again');
    const journalMark = join(dir, '.git/course-private-journal');
    const logged = resumeProject && existsSync(journalMark) && readFileSync(journalMark, 'utf8') === head;
    if (base !== commit && !logged && !git(dir, 'log', '-1', '--format=%H', commit, ...(base ? ['^' + base] : []), '--', 'process/journal/'))
      stop('no journal entry for this session');
    console.log(`Destination: ${url} (main, ${mode}); access: ${access.audience}`);
    if (access.pending) console.log('Pending invitations: ' + access.pending);
    showChanges(dir, commit, base);
  }
  const record = JSON.stringify({ account, head, tree, commit, mode, remotes });
  const approval = createHash('sha256').update(record).digest('hex');
  if (resumeProject) checkInterview(join(course, 'private', target), 'review', commit, approval);
  writeFileSync(join(dir, '.git/course-review-' + approval), record);
  ok('review ID ' + approval);
}

async function publish() {
  const dir = existing(), approval = flag('--approved');
  if (rest.length !== 2 || rest[0] !== '--approved' || !/^[a-f0-9]{64}$/.test(approval ?? '')) stop('review and get approval for this version before publishing');
  const file = join(dir, '.git/course-review-' + approval);
  if (!existsSync(file)) stop('review this version again');
  const record = readFileSync(file, 'utf8');
  if (createHash('sha256').update(record).digest('hex') !== approval) stop('the review changed: review again');
  const { account, commit, tree, head, mode, remotes } = JSON.parse(record);
  if (account !== github.identity().login) stop('GitHub account changed: review again');
  checkCourseTree(git, dir, commit);
  if (mode !== projectVisibility(dir)) stop('visibility changed: review again');
  requireStaged(dir);
  const current = git(dir, 'rev-parse', 'HEAD');
  if (![head, commit].includes(current) || tree !== git(dir, 'write-tree')) stop('files, journal, or history changed: review again');
  for (const reviewed of remotes) {
    const now = destination(dir, reviewed.name, mode);
    if (now.url !== reviewed.url || JSON.stringify(now.access) !== JSON.stringify(reviewed.access) || ![reviewed.base, commit].includes(now.base)) stop('destination changed: review again');
  }
  if (resumeProject) checkInterview(join(course, 'private', target), 'publish', commit, approval);
  for (const { name, url, base, access } of remotes) {
    if (!hasRemote(dir, name)) github.connect(dir, name, url, mode, JSON.parse(git(dir, 'show', commit + ':app/site.json')).tagline);
    const now = destination(dir, name, mode);
    if (now.url !== url || JSON.stringify(now.access) !== JSON.stringify(access)) stop('destination access changed: review again');
    if (now.base !== commit) {
      // Review already verified ancestry. The lease also detects remote changes during the push.
      git(dir, '-c', 'push.followTags=false', 'push', '--recurse-submodules=no', '--force-with-lease=refs/heads/main:' + base, url, commit + ':refs/heads/main');
    }
    if (name === 'origin') git(dir, 'update-ref', 'refs/heads/main', commit, current);
    ok(`saved commit: https://github.com/${github.repoName(url)}/commit/${commit}`);
    if (mode === 'public') ok(offline ? 'pushed (offline: live site not checked)' : `live at ${await github.live(dir, name, commit)}`);
  }
}


async function packet() {
  if (!resumeProject) stop('choose the Assignment 1 resume project');
  const dir = existing(), mode = projectVisibility(dir);
  const remote = destination(dir, 'origin', mode);
  const head = git(dir, 'rev-parse', 'HEAD');
  if (remote.base !== head) stop('use the accepted version saved on GitHub');
  const screenshots = mode === 'private' ? ['desktop', 'mobile'].map(view => {
    const blob = spawnSync('git', ['show', head + ':process/screenshots/' + view + '.png'], { cwd: dir, env, maxBuffer: 1 << 26 });
    if (blob.status !== 0) stop('the submitted commit is missing its screenshots');
    return [view + '.png', blob.stdout];
  }) : [];
  ok('submission ZIP: ' + (await import('./packet.mjs')).createPacket(course, target, screenshots, head, `https://github.com/${github.repoName(remote.url)}/commit/${head}`));
}

async function signin() {
  if (basename(course) !== 'setup') stop('open the setup workspace for GitHub sign-in');
  await permissionsCheck();
  if (inAppPreview) {
    const session = await (await import('./mac-preview.mjs')).activeSession();
    verifyImage(join(session, 'setup.jpg'), 1280, 800, false);
  } else await (await import('./check.mjs')).verifyPreviewRuntime();
  ok('course preview and screenshot ready');
  ok(await github.signin());
}
async function signout() { github.signout(); ok('signed out of GitHub'); }

const permissionsCheck = async () => (await import('./permissions-check.mjs')).checkPermissions(course);
const serve = async () => (await import('./mac-preview.mjs')).serve();
const commands = { setup, serve, capture, 'permissions-check': permissionsCheck, signin, signout, new: create, clone, access, invite, start, sync, dev, add, undo, 'plan-check': planCheck, check, preview: check, journal, review, publish, packet };
if (!Object.hasOwn(commands, command ?? '')) stop(`choose a command: ${Object.keys(commands).join(', ')}`);
try { await commands[command](); }
catch (error) { stop(error.message); }
