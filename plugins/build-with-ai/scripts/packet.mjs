// Assemble the instructor's copy from named local records, outside the website project.
import { execFileSync } from 'node:child_process';
import { lstatSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkInterview } from './resume-checklist.mjs';

const questions = JSON.parse(readFileSync(new URL('./resume-questions.json', import.meta.url), 'utf8'));

function record(path) {
  if (!lstatSync(path, { throwIfNoEntry: false })?.isFile()) throw Error('missing private record: ' + path);
  const text = readFileSync(path, 'utf8');
  if (!text.trim()) throw Error('empty private record: ' + path);
  return text;
}

export function createPacket(course, project, screenshots, commit, commitUrl) {
  const dir = join(course, 'private', project);
  const checklist = checkInterview(dir, 'packet', commit);
  const answers = JSON.parse(record(join(dir, 'answers.json')));
  if (!Array.isArray(answers) || answers.length !== questions.length || !answers.every(a => typeof a === 'string' && a.trim()))
    throw Error('collect all three student answers before creating the packet');
  const entries = readdirSync(join(dir, 'journal')).filter(name => /^\d{4}-\d{2}-\d{2}-\d{4}-resume-.+\.md$/.test(name))
    .sort((a, b) => a.slice(0, -3).localeCompare(b.slice(0, -3), 'en', { numeric: true }));
  if (!entries.length) throw Error('record the resume decisions before creating the packet');
  const files = {
    'submission.md': record(join(dir, 'submission.md')),
    'questionnaire.md': '# Resume questionnaire\n\n' + questions.map((q, i) => `## ${i + 1}. ${q}\n\n${answers[i]}`).join('\n\n') + '\n',
    'decision-log.md': entries.map(name => record(join(dir, 'journal', name))).join('\n') + '\n' + checklist,
    'transcript.md': record(join(dir, 'transcript.md')),
  };
  if (!files['submission.md'].includes(commitUrl)) throw Error('record the accepted GitHub commit in submission.md: ' + commitUrl);
  Object.assign(files, Object.fromEntries(screenshots));
  const stage = mkdtempSync(join(dir, '.packet-'));
  const name = 'resume-submission.zip';
  try {
    for (const [file, text] of Object.entries(files)) writeFileSync(join(stage, file), text, { mode: 0o600 });
    const tar = process.platform === 'win32' ? join(process.env.SystemRoot, 'System32/tar.exe') : '/usr/bin/tar';
    execFileSync(tar, ['--format', 'zip', '-cf', name, ...Object.keys(files)], { cwd: stage, env: { ...process.env, COPYFILE_DISABLE: '1' } });
    renameSync(join(stage, name), join(dir, name));
    return join(dir, name);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}
