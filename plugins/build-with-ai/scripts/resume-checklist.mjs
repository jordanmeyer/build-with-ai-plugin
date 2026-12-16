import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const draft = ['visibility', 'reader', 'role', 'featuredWork', 'headline',
  'contact', 'profiles', 'workLinks', 'location', 'headshot', 'edits', 'pageReview', 'previewLink'];
const save = ['privacy', 'approval'];
const submit = ['phoneReview', 'reflection1', 'reflection2', 'reflection3'];
const items = [...draft, ...save, ...submit];
const explicit = new Set(['visibility', 'pageReview', 'previewLink', ...save, ...submit]);

function pending(keys) {
  return Object.fromEntries(keys.map(key => [key, 'pending']));
}

export function startChecklist(dir) {
  mkdirSync(dir, {recursive: true});
  const file = join(dir, 'checklist.json');
  if (!existsSync(file)) writeFileSync(file, JSON.stringify(pending(items), null, 2) + '\n');
}

// The helper verifies references. The Chief checks what those turns actually said.
export function checkInterview(dir, stage, commit, review) {
  const file = join(dir, 'checklist.json');
  if (!existsSync(file)) throw Error('run start for this resume and complete the private checklist');
  const list = JSON.parse(readFileSync(file, 'utf8'));
  const transcript = join(dir, 'transcript.md');
  const text = existsSync(transcript) ? readFileSync(transcript, 'utf8') : '';
  const turns = new Set([...text.matchAll(/^S([1-9]\d*):[ \t]*\S/gm)].map(m => m[1]));
  const required = stage === 'review' ? draft : stage === 'publish' ? [...draft, ...save] : items;
  const missing = required.filter(key => {
    const value = list[key];
    if (['workLinks', 'previewLink'].includes(key) && /^n\/a \S/.test(value)) return false;
    const match = /^(answered|supplied) S(\d+)$/.exec(value);
    return !match || !turns.has(match[2]) || (explicit.has(key) && match[1] !== 'answered');
  });
  if (missing.length) throw Error('resolve resume checklist items with student turns: ' + missing.join(', '));

  if (stage === 'review') {
    if (list.review !== review) {
      Object.assign(list, pending([...save, ...submit]), { review, commit, after: Math.max(0, ...turns) });
      writeFileSync(file, JSON.stringify(list, null, 2) + '\n');
    }
    return;
  }
  if (list.commit !== commit || (stage === 'publish' && list.review !== review))
    throw Error('resume checklist belongs to a different version: review again');
  const order = stage === 'publish' ? save : [...save, ...submit];
  const ids = [list.after, ...order.map(key => Number(list[key].split(' S')[1]))];
  if (!Number.isInteger(list.after) || ids.some((id, i) => i && id <= ids[i - 1]))
    throw Error('record fresh student turns in order for ' + order.join(', '));
  return '## Interview checklist\n\n' + items.map(key => '- ' + key + ': ' + list[key]).join('\n') + '\n';
}
