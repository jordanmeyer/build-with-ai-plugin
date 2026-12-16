"""Rehearse the course tool offline against a local stand-in for GitHub, in a temporary course folder outside the repository.

python3 scripts/rehearse.py --toolchain "<course folder>/.toolchain" copies an already-downloaded toolchain instead of downloading it.
"""
import argparse, json, re, shutil, subprocess, tempfile, zipfile
from pathlib import Path
import os
from contextlib import contextmanager
from urllib.parse import urljoin, urlsplit
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent.parent
PLUGIN = ROOT / 'plugins/build-with-ai'
JOURNAL = '## Asked for\nRehearsal.\n\n## Questions and answers\nNone.\n\n## Changed\nRehearsal change.\n\n## Checked\ncheck passed.\n'

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--toolchain', type=Path, help='a .toolchain folder from an earlier setup')
args = parser.parse_args()
tmp = Path(tempfile.mkdtemp(prefix='rehearse-'))
github, home = tmp / 'github', tmp / 'home'
home.mkdir()


def course(folder, user, *words, cwd=None, stdin=None, stops=None, extra=None):
    """Run one course command as user; stops= expects a STOP containing that text."""
    env = {'HOME': str(home), 'PATH': '/usr/bin:/bin', 'COURSE_OFFLINE': '1', 'COURSE_GITHUB': str(github), 'COURSE_USER': user, **(extra or {})}
    launcher = folder / 'course.sh'
    result = subprocess.run(['sh', str(launcher), *words], cwd=cwd or folder, env=env, input=stdin, capture_output=True, text=True)
    out = result.stdout + result.stderr
    if (result.returncode != 0) != bool(stops) or stops and not re.search(f'^STOP .*{re.escape(stops)}', out, re.M):
        raise SystemExit(f'FAIL: course {" ".join(words)} as {user} in {cwd or folder}\n{out}\n(left {tmp} for inspection)')
    return out


def head(repo, ref='main'):
    return subprocess.run(['git', '-C', str(repo), 'rev-parse', '--verify', ref], capture_output=True, text=True).stdout.strip()


def stage(project, *paths):
    subprocess.run(['git', '-C', str(project), 'add', '--', *paths], check=True)


def review(folder, user, project, message, *flags):
    out = course(folder, user, 'review', project, '-m', message, *flags)
    return re.search(r'^OK review ID ([a-f0-9]{64})$', out, re.M)[1], out


def publish(folder, user, project, approval, **kwargs):
    return course(folder, user, 'publish', project, '--approved', approval, **kwargs)


def session(folder, user, project, message, skill='iterate'):
    course(folder, user, 'check', project)
    course(folder, user, 'journal', project, '--skill', skill, stdin=JOURNAL)
    approval, _ = review(folder, user, project, message)
    publish(folder, user, project, approval)
    return approval


for user in ('alice', 'bob'):
    root = tmp / user / 'bwai'
    root.mkdir(parents=True)
    subprocess.run(['bash', PLUGIN / 'skills/setup/scripts/prepare.sh'], cwd=root, check=True,
                   env={**os.environ, 'HOME': str(root.parent)})
    # This unattended regression suite drives the headless renderer. The Mac in-app
    # browser requires a desktop agent session; exercise it with the native pilot.
    for profile in root.glob('*/.codex/config.toml'):
        profile.write_text(profile.read_text().replace('browser_use = true', 'browser_use = false'))
    if args.toolchain:
        cache = root / '.toolchain'
        for entry in args.toolchain.iterdir():
            if entry.is_dir() and entry.name.startswith(('node-v', 'gh_', 'chrome-headless-shell-')):
                shutil.copytree(entry, cache / entry.name, symlinks=True)
        for workspace in ('setup', 'resume', 'team', 'planning'):
            shutil.copytree(args.toolchain / 'npm-cache', root / workspace / '.npm-cache', symlinks=True)
    if user == 'alice':
        course(root / 'setup', user, 'setup', extra={'TMPDIR': str(tmp / 'missing')}, stops='temporary folder')
    course(root / 'setup', user, 'setup')
alice_root, bob_root = (tmp / user / 'bwai' for user in ('alice', 'bob'))
alice, bob = alice_root / 'team', bob_root / 'team'

rp = alice / 'rp'
course(alice, 'alice', 'new', 'rp', '--visibility', 'public')
assert (alice / '.codex/config.toml').is_file()
assert not subprocess.check_output(['git', 'ls-files', '--', '.codex'], cwd=rp)
course(alice, 'alice', 'check', 'rp')
print('ok new, local project profile and check pass')

(rp / 'tests/wrong.test.ts').write_text("import test from 'node:test';\nimport assert from 'node:assert/strict';\ntest('wrong', () => assert.equal(1 + 1, 3));\n")
course(alice, 'alice', 'check', 'rp', stops='1 test failed')
(rp / 'tests/wrong.test.ts').unlink()
print('ok a wrong test stops check')

(rp / 'process/backlog').mkdir(parents=True)
(rp / 'process/backlog/2026-11-12-rehearsal.md').write_text('status: open\nkind: bug\nsource: team\npriority: low\n')
index = rp / 'app/index.html'
original = index.read_text()
index.write_text(original.replace('</body>', '<img src="https://example.com/pixel.png" alt=""></body>'))
course(alice, 'alice', 'check', 'rp', stops='requested another website')
print('ok an outside request stops check')
course(alice, 'alice', 'undo', 'rp')
assert index.read_text() == original and (rp / 'process/backlog/2026-11-12-rehearsal.md').is_file(), 'undo must restore the app and keep the backlog'
print('ok undo restores the app and keeps the backlog item')

stage(rp, 'process/backlog/2026-11-12-rehearsal.md')
course(alice, 'alice', 'check', 'rp')
course(alice, 'alice', 'journal', 'rp', '--skill', 'resume', stdin=JOURNAL)
journal = next((rp / 'process/journal').glob('*.md'))
remote = github / 'alice/rp.git'
private = rp / 'source-resume.pdf'
private.write_text('private attachment')
course(alice, 'alice', 'review', 'rp', '-m', 'First publish', stops='private inputs')
private.rename(alice / private.name)
course(alice, 'alice', 'publish', 'rp', '-m', 'First publish', stops='approval')
approval, report = review(alice, 'alice', 'rp', 'First publish')
assert journal.read_text() in report and 'app/index.html' in report and 'source-resume.pdf' not in report
journal.write_text(journal.read_text().replace('Rehearsal change.', 'Adjusted public headline.'))
stage(rp, str(journal.relative_to(rp)))
publish(alice, 'alice', 'rp', approval, stops='review again')
approval, report = review(alice, 'alice', 'rp', 'First publish')
assert journal.read_text() in report
index.write_text(original.replace('</body>', '<p>Revised preview</p></body>'))
publish(alice, 'alice', 'rp', approval, stops='stage intended')
stage(rp, 'app/index.html')
publish(alice, 'alice', 'rp', approval, stops='review again')
course(alice, 'alice', 'review', 'rp', '-m', 'First publish', stops='run check')
assert not remote.exists()
course(alice, 'alice', 'check', 'rp')
approval, report = review(alice, 'alice', 'rp', 'First publish')
publish(alice, 'alice', 'rp', approval)
publish(alice, 'alice', 'rp', approval)
assert head(remote) == head(rp, 'HEAD')
assert subprocess.check_output(['git', '-C', str(remote), 'show', 'main:' + journal.relative_to(rp).as_posix()]).decode() == journal.read_text()
assert not subprocess.check_output(['git', '-C', str(remote), 'log', '--all', '--format=%H', '--', 'source-resume.pdf']).strip()
print('ok first push reviews starter history and exact journal; a private attachment, edited journal and changed page cannot slip through; retry is idempotent')

course(alice, 'alice', 'start', 'rp', cwd=rp)
print('ok the course folder launcher runs from inside a project')

signed = (ROOT / 'scripts/fixtures/plan.md').read_text(encoding='utf-8')
spec = rp / 'process/plan.md'
spec.write_text(signed.split('Approved by')[0])
course(alice, 'alice', 'plan-check', 'rp', stops='Approved by')
spec.write_text(signed[signed.index('## Purpose'):])
course(alice, 'alice', 'plan-check', 'rp', stops='class summary')
spec.write_text(re.sub(r'## What happens.*?## How', '## What happens\n\n## How', signed, flags=re.S))
course(alice, 'alice', 'plan-check', 'rp', stops='empty section: What happens')
spec.write_text(signed.replace('## What happens', '## How would you calculate that?'))
course(alice, 'alice', 'plan-check', 'rp', stops='What happens')
spec.write_text(signed.replace('Approved by', '## Technical notes\n\nUse a chart.\n\nApproved by'))
course(alice, 'alice', 'plan-check', 'rp', stops='end with Decisions and approval')
spec.write_text(signed)
course(alice, 'alice', 'plan-check', 'rp')
stage(rp, 'process/plan.md')
session(alice, 'alice', 'rp', 'Signed functional plan', 'plan')
print('ok plan-check enforces the plan structure and approval line')

# Bob adopts Alice's plan as his own repository; Alice, the plan's author, then joins it from her plan's folder.
course(bob, 'bob', 'clone', 'alice/rp', '--own')
(bob / 'rp/process/notes.md').write_text('Bob was here.\n')
stage(bob / 'rp', 'process/notes.md')
session(bob, 'bob', 'rp', "Bob's prototype")
course(alice, 'alice', 'clone', 'bob/rp')
(rp / 'process/notes.md').write_text('Bob was here.\nAlice too.\n')
stage(rp, 'process/notes.md')
session(alice, 'alice', 'rp', 'Alice joins')
assert head(github / 'bob/rp.git') == head(rp, 'HEAD'), 'publish must push to the team repository'
approval, _ = review(alice, 'alice', 'rp', 'Alice joins', '--mine')
publish(alice, 'alice', 'rp', approval)
assert head(github / 'alice/rp.git') == head(rp, 'HEAD'), 'publish --mine must push to the plan repository'
print("ok the plan's author joins a teammate's repository and keeps their own copy")

course(alice, 'alice', 'new', 'other', '--visibility', 'public')
work = tmp / 'unrelated'
subprocess.run(['git', 'init', '-q', '-b', 'main', str(work)], check=True)
subprocess.run(['git', '-C', str(work), '-c', 'user.name=x', '-c', 'user.email=x@example.com', 'commit', '-q', '--allow-empty', '-m', 'unrelated'], check=True)
subprocess.run(['git', 'init', '-q', '--bare', '-b', 'main', str(github / 'alice/other.git')], check=True)
subprocess.run(['git', '-C', str(work), 'push', '-q', str(github / 'alice/other.git'), 'main'], check=True)
course(alice, 'alice', 'check', 'other')
course(alice, 'alice', 'journal', 'other', '--skill', 'plan', stdin=JOURNAL)
course(alice, 'alice', 'review', 'other', '-m', 'First', stops='different work')
print('ok publish stops on an unrelated repository of the same name')

# An unpublished journal deleted from the current tree still travels in Git history.
old = rp / 'process/journal/earlier.md'
old.write_text('Earlier journal text requiring review.\n')
stage(rp, 'process/journal/earlier.md')
subprocess.run(['git', '-C', str(rp), 'commit', '-qm', 'Earlier local version'], check=True)
old.unlink()
stage(rp, 'process/journal/earlier.md')
approval, report = review(alice, 'alice', 'rp', 'Remove earlier entry')
assert 'Earlier journal text requiring review.\n' in report
team = github / 'bob/rp.git'
prior = head(team)
tip = subprocess.check_output(['git', '-C', str(rp), 'commit-tree', 'HEAD^{tree}', '-p', prior, '-m', 'Concurrent teammate edit'], text=True).strip()
subprocess.run(['git', '-C', str(rp), 'push', '-q', 'origin', tip + ':refs/heads/main'], check=True)
publish(alice, 'alice', 'rp', approval, stops='destination changed')
assert head(team) == tip
print('ok hidden journal history is disclosed and a changed remote cannot be overwritten')

# A private choice must survive setup, retries, cloning, and delivery, even when a remote changes.
alice = alice_root / 'setup'
course(alice, 'alice', 'new', 'setup-check', stops='choose --visibility')
course(alice, 'alice', 'new', 'setup-check', '--visibility', 'private')
session(alice, 'alice', 'setup-check', 'Private setup check')
alice = alice_root / 'resume'
course(alice, 'alice', 'new', 'resume-private', '--visibility', 'private')
private_resume = alice / 'resume-private'
course(alice, 'alice', 'new', 'resume', '--visibility', 'public')
for path in (PLUGIN / 'skills/resume/assets').iterdir():
    for name in ('resume', 'resume-private'):
        assert (alice / name / 'app' / path.name).read_bytes() == path.read_bytes()
assert not (alice_root / 'setup/setup-check/app/resume.ts').exists()

assert not (private_resume / '.github/workflows/pages.yml').exists()
@contextmanager
def resume_preview():
    node = next((alice_root / '.toolchain').glob('node-*/bin/node'))
    with subprocess.Popen([node, alice_root / '.toolchain/scripts/cli.mjs', 'preview', 'resume-private'], cwd=alice,
                          stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True) as process:
        try:
            output = []
            for line in process.stdout:
                output.append(line)
                if line.startswith('OK checked phone preview: '):
                    break
            urls = re.findall(r'^OK checked (?:desktop|phone) preview: (http://\S+)', ''.join(output), re.M)
            assert len(urls) == 2, ''.join(output)
            desktop, phone = urls
            assert f'src="{urlsplit(desktop).path}"' in urlopen(phone, timeout=5).read().decode()
            yield desktop
        finally:
            process.terminate()


with resume_preview() as first:
    first_html = urlopen(first, timeout=5).read()
    asset = re.search(rb'<script[^>]+src="([^"]+)"', first_html)[1].decode()
    first_js = urlopen(urljoin(first, asset), timeout=5).read()
    site = private_resume / 'app/site.json'
    site.write_text(json.dumps({'name': 'Revised name', 'tagline': 'Find my project'}))
    subprocess.run(['git', '-C', private_resume, 'add', '--', 'app/site.json'], check=True)
    with resume_preview() as second:
        assert first != second
        assert b'Revised name' in urlopen(second, timeout=5).read() and b'Revised name' not in first_html
        assert urlopen(first, timeout=5).read() == first_html
        assert urlopen(urljoin(first, asset), timeout=5).read() == first_js
print('ok both review links retain their checked build and assets after revision')

course(alice, 'alice', 'journal', 'resume-private', '--skill', 'resume', stdin=JOURNAL)
private_records = alice / 'private/resume-private'
checklist = private_records / 'checklist.json'
transcript = private_records / 'transcript.md'

def record_choices(**choices):
    checklist.write_text(json.dumps(json.loads(checklist.read_text()) | choices))

transcript.write_text('''Partial: student turns only.
S1: Private.
S2: A brand director hiring an associate brand manager.
S3: The packaging study.
S4: Keep the headline.
S5: Email only.
S6: No profiles.
S7: Use the internal link to my study.
S8: Omit the location.
S9: No photo.
S10: No further edits.
S11: The sections match.
S12: The link opens my study.
''')
record_choices(visibility='answered S1', reader='answered S2', role='supplied S2',
               featuredWork='answered S3', headline='answered S4', contact='answered S5',
               workLinks='answered S7', location='answered S8', headshot='answered S9',
               edits='answered S10', pageReview='answered S11', previewLink='answered S12')
for profiles in ('pending', 'n/a no profiles', 'answered S99'):
    record_choices(profiles=profiles)
    course(alice, 'alice', 'review', 'resume-private', '-m', 'Save private resume', stops='profiles')
record_choices(profiles='answered S6')
approval, report = review(alice, 'alice', 'resume-private', 'Save private resume')
assert 'GitHub account: alice' in report
publish(alice, 'bob', 'resume-private', approval, stops='account changed')
assert 'main, private' in report and 'access: alice' in report
destination = github / 'alice/resume-private.git'
subprocess.run(['git', 'init', '-q', '--bare', '-b', 'main', destination], check=True)
publish(alice, 'alice', 'resume-private', approval, stops='destination is public')
assert not head(destination)
access_file = destination / 'course-access.json'
access = {'visibility': 'private', 'audience': 'alice', 'pending': ''}
access_file.write_text(json.dumps(access | {'audience': 'alice, stranger'}))
publish(alice, 'alice', 'resume-private', approval, stops='destination changed')
assert not head(destination)
access_file.write_text(json.dumps(access))
publish(alice, 'alice', 'resume-private', approval, stops='privacy, approval')
record_choices(privacy='answered S11', approval='answered S12')
publish(alice, 'alice', 'resume-private', approval, stops='fresh student turns')
assert not head(destination)
with transcript.open('a') as log:
    log.write('S13: Nothing else to remove.\nS14: Save privately.\n')
record_choices(privacy='answered S13', approval='answered S14')
saved = publish(alice, 'alice', 'resume-private', approval)
assert 'live at' not in saved and head(destination) == head(private_resume)
course(alice, 'alice', 'review', 'resume-private', '-m', 'Personal copy', '--mine', stops='one final team repository')
# Rejecting a checked resume redesign must also restore its staged screenshots.
for view in ('desktop', 'mobile'):
    (private_resume / f'process/screenshots/{view}.png').write_bytes(b'rejected redesign')
    stage(private_resume, f'process/screenshots/{view}.png')
course(alice, 'alice', 'undo', 'resume-private')
assert not subprocess.check_output(['git', '-C', str(private_resume), 'status', '--porcelain'])
answers = ['  exact spelling  ', 'line one\nline two', 'I scrolled to the link.']
(private_records / 'answers.json').write_text(json.dumps(answers))
(private_records / 'submission.md').write_text(re.search(r'https://github.com/\S+/commit/[0-9a-f]+', saved)[0])
course(alice, 'alice', 'packet', 'resume-private', stops='phoneReview')
with transcript.open('a') as log:
    log.write('S15: I found the study on my phone.\n')
    for number, answer in enumerate(answers, 16):
        log.write(f'S{number}: {answer}\n')
record_choices(phoneReview='answered S15', reflection1='answered S16', reflection2='answered S17')
course(alice, 'alice', 'packet', 'resume-private', stops='reflection3')
record_choices(reflection3='answered S18')
print('ok skipped questions, invented turns, stale approval and premature submission stop')
course(alice, 'alice', 'packet', 'resume-private')
with zipfile.ZipFile(private_records / 'resume-submission.zip') as packet:
    assert set(packet.namelist()) == {'submission.md', 'questionnaire.md', 'decision-log.md', 'transcript.md', 'desktop.png', 'mobile.png'}
    for record in ('submission.md', 'transcript.md'):
        assert packet.read(record) == (private_records / record).read_bytes()
    decisions = packet.read('decision-log.md').decode()
    assert 'role: supplied S2' in decisions and 'reflection3: answered S18' in decisions
    assert b'checklist.json' not in subprocess.check_output(['git', '-C', str(destination), 'ls-tree', '-r', '--name-only', 'main'])
    for answer in answers:
        assert answer in packet.read('questionnaire.md').decode()
    for view in ['desktop', 'mobile']:
        assert packet.read(view + '.png') == subprocess.check_output(['git', '-C', str(destination), 'show', 'main:process/screenshots/' + view + '.png'])
assert not subprocess.check_output(['git', '-C', str(destination), 'ls-tree', '-r', '--name-only', 'main', 'process/journal', 'private'])
planning, alice = alice_root / 'planning', alice_root / 'team'
course(planning, 'alice', 'new', 'forecast', '--visibility', 'private')
source = planning / 'forecast'
(source / 'process/plan.md').write_text(signed)
(source / 'app/site.json').write_text(json.dumps({'name': 'Stock Check', 'tagline': 'Spot a shortage before the next delivery.'}))
stage(source, 'process/plan.md', 'app/site.json')
course(planning, 'alice', 'plan-check', 'forecast')
session(planning, 'alice', 'forecast', 'Signed team plan', 'plan')
revision = head(source, 'HEAD')
# Exercise the first technical milestone with two implementations. The live pilot assesses the full translation.
for folder, user, formula in [(alice, 'alice', 'Math.max(0, needed - stock)'), (bob, 'bob', 'stock < needed ? needed - stock : 0')]:
    course(folder, user, 'clone', 'alice/forecast', '--as', 'forecast-prototype', '--own')
    prototype = folder / 'forecast-prototype'
    assert head(prototype, 'HEAD') == revision
    course(folder, user, 'plan-check', 'forecast-prototype')
    (prototype / 'process/execplan.md').write_text(f'''# Check shortages for {user}

Source alice/forecast at {revision}.

## First milestone

In app/model.ts implement shortage(stock, sales, days) in units. For valid whole numbers
set needed to sales times days and return {formula}. With 10 daily sales over
six days, tests/model.test.ts must show shortages of 20, 0 and 1 for stocks of 40, 60 and 59.
Run bash course.sh check forecast-prototype in bwai/team. Expect the model test to pass.
''')
    course(folder, user, 'plan-check', 'forecast-prototype', stops='process/execplan.md')
    (prototype / 'app/model.ts').write_text(f'''export function shortage(stock: number, sales: number, days: number) {{
  const needed = sales * days;
  return {formula};
}}
''')
    (prototype / 'tests/model.test.ts').write_text('''import test from 'node:test';
import assert from 'node:assert/strict';
import { shortage } from '../app/model.ts';

test('Count sales through closing time without rounding days of stock', () => {
  assert.equal(shortage(40, 10, 6), 20);
  assert.equal(shortage(60, 10, 6), 0);
  assert.equal(shortage(59, 10, 6), 1);
  assert.equal(shortage(59, 0, 6), 0);
  assert.equal(shortage(31, 8, 4), 1);
});
''')
    stage(prototype, 'process/execplan.md', 'app/model.ts', 'tests/model.test.ts')
    session(folder, user, 'forecast-prototype', 'Private prototype milestone', 'build')
    subprocess.run(['git', '-C', prototype, 'diff', '--exit-code', revision, 'HEAD', '--', 'process/plan.md'], check=True)
assert not (source / 'process/execplan.md').exists()
assert head(github / 'alice/forecast.git') == revision
print('ok two model implementations check the same cases and preserve the signed source')
course(bob, 'bob', 'clone', 'bob/forecast-prototype', '--as', 'forecast-team', '--own')
session(bob, 'bob', 'forecast-team', 'Selected team prototype')
course(alice, 'alice', 'clone', 'bob/forecast-team')
session(alice, 'alice', 'forecast-team', 'Team submission')
assert head(github / 'bob/forecast-team.git') == head(alice / 'forecast-team')
course(alice, 'alice', 'review', 'forecast-team', '-m', 'Final', '--mine', stops='one final team repository')
course(alice, 'alice', 'clone', 'alice/rp', '--as', 'forecast-team', stops='visibility differ')
print('ok private setup, audience changes, resume screenshots, inherited prototypes and shared team delivery')

# Each student works from the same shared version. Bob saves while Alice reviews.
team = github / 'bob/forecast-team.git'
draft = alice / 'forecast-team'
other = bob / 'forecast-team'
course(bob, 'bob', 'start', 'forecast-team')
assert head(other) == head(team) == head(draft)
tagline = 'See the shortage in units.'
(draft / 'app/site.json').write_text(json.dumps({'name': 'Stock Check', 'tagline': tagline}))
stage(draft, 'app/site.json')
course(alice, 'alice', 'check', 'forecast-team')
course(alice, 'alice', 'journal', 'forecast-team', '--skill', 'iterate', stdin=JOURNAL)
stale, _ = review(alice, 'alice', 'forecast-team', 'Clarify units')
(other / 'app/index.html').write_text((other / 'app/index.html').read_text().replace('<body>', '<body><p>Inventory</p>'))
stage(other, 'app/index.html')
session(bob, 'bob', 'forecast-team', 'Add inventory label')
latest = head(team)
publish(alice, 'alice', 'forecast-team', stale, stops='destination changed')
assert head(team) == latest != head(draft)
assert 'unsaved changes kept' in course(alice, 'alice', 'start', 'forecast-team')
private_note = draft / 'feedback.txt'
private_note.write_text('Private feedback')
course(alice, 'alice', 'sync', 'forecast-team', stops='private inputs')
assert head(draft) != latest
private_note.rename(alice / 'feedback.txt')
course(alice, 'alice', 'sync', 'forecast-team')
assert head(draft) == latest
assert tagline in (draft / 'app/site.json').read_text() and 'Inventory' in (draft / 'app/index.html').read_text()
stage(draft, 'app/site.json')
course(alice, 'alice', 'review', 'forecast-team', '-m', 'Combined', stops='run check')
course(alice, 'alice', 'check', 'forecast-team')
fresh, report = review(alice, 'alice', 'forecast-team', 'Clarify units')
assert report.count('Shared journal ') == 1
publish(alice, 'alice', 'forecast-team', stale, stops='review again')
publish(alice, 'alice', 'forecast-team', fresh)
course(bob, 'bob', 'start', 'forecast-team')
assert head(other) == head(team) == head(draft)
assert tagline in (other / 'app/site.json').read_text() and 'Inventory' in (other / 'app/index.html').read_text()
print('ok concurrent changes survive, a stale review cannot publish, and the combined app must be checked again')

# Two students edit the same line. The agent can inspect both, resolve, then reject its own change.
for folder, text in [(draft, 'Stock on hand'), (other, 'Units to order')]:
    (folder / 'app/site.json').write_text(json.dumps({'name': 'Stock Check', 'tagline': text}))
    stage(folder, 'app/site.json')
session(bob, 'bob', 'forecast-team', 'Explain the order amount')
course(alice, 'alice', 'sync', 'forecast-team', stops='combine the team version')
assert head(team) == head(other) == head(draft)
overlap = (draft / 'app/site.json').read_text()
assert 'Stock on hand' in overlap and 'Units to order' in overlap
course(alice, 'alice', 'undo', 'forecast-team', stops='combine the team version')
course(alice, 'alice', 'review', 'forecast-team', '-m', 'Conflict', stops='combine the team version')
(draft / 'app/site.json').write_text(json.dumps({'name': 'Stock Check', 'tagline': 'Stock on hand and units to order'}))
item = draft / 'process/backlog/units.md'
item.parent.mkdir(exist_ok=True)
item.write_text('status: open\nkind: feature\nsource: team\npriority: low\n')
stage(draft, 'app/site.json', 'process/backlog/units.md')
course(alice, 'alice', 'check', 'forecast-team')
private_note.write_text('Keep outside the shared project')
index = draft / 'app/index.html'
saved_index = index.read_text()
index.write_text(saved_index + '<!-- another draft -->')
course(alice, 'alice', 'undo', 'forecast-team', stops='inspect unstaged edits')
assert 'another draft' in index.read_text()
index.write_text(saved_index)
course(alice, 'alice', 'undo', 'forecast-team')
assert private_note.exists() and item.exists()
private_note.rename(alice / 'other-feedback.txt')
subprocess.run(['git', '-C', draft, 'diff', '--exit-code', 'HEAD', '--', 'app', 'process/screenshots'], check=True)
session(alice, 'alice', 'forecast-team', 'Defer the proposed label')
course(bob, 'bob', 'start', 'forecast-team')
assert 'Units to order' in (other / 'app/site.json').read_text() and (other / 'process/backlog/units.md').exists()
print('ok overlapping edits are visible, and discarding a draft retains teammate work, feedback and private files')

shutil.rmtree(tmp)
print('rehearsal passed')
