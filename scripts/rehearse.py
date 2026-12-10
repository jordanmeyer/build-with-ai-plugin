"""Rehearse the course tool offline against a local stand-in for GitHub, in a temporary course folder outside the repository.

python3 scripts/rehearse.py --toolchain "<course folder>/.toolchain" copies an already-downloaded toolchain instead of downloading it.
"""
import argparse, re, shutil, subprocess, tempfile
from pathlib import Path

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
    launcher = PLUGIN / 'course.sh' if words[0] == 'setup' else folder / 'course.sh'
    result = subprocess.run(['sh', str(launcher), *words], cwd=cwd or folder, env=env, input=stdin, capture_output=True, text=True)
    out = result.stdout + result.stderr
    if (result.returncode != 0) != bool(stops) or stops and not re.search(f'^STOP .*{re.escape(stops)}', out, re.M):
        raise SystemExit(f'FAIL: course {" ".join(words)} as {user} in {cwd or folder}\n{out}\n(left {tmp} for inspection)')
    return out


def head(repo, ref='main'):
    return subprocess.run(['git', '-C', str(repo), 'rev-parse', ref], capture_output=True, text=True).stdout.strip()


def stage(project, *paths):
    subprocess.run(['git', '-C', str(project), 'add', '--', *paths], check=True)


def review(folder, user, project, message, *flags):
    out = course(folder, user, 'review', project, '-m', message, *flags)
    return re.search(r'^OK review ID ([a-f0-9]{64})$', out, re.M)[1], out


def publish(folder, user, project, approval, **kwargs):
    return course(folder, user, 'publish', project, '--approved', approval, **kwargs)


def session(folder, user, project, message):
    course(folder, user, 'check', project)
    course(folder, user, 'journal', project, '--skill', 'iterate', stdin=JOURNAL)
    approval, _ = review(folder, user, project, message)
    publish(folder, user, project, approval)
    return approval


alice, bob = tmp / 'alice/Build with AI', tmp / 'bob/Build with AI'
alice.mkdir(parents=True)
if args.toolchain:
    cache = alice / '.toolchain'
    cache.mkdir()
    for entry in args.toolchain.iterdir():
        if entry.is_dir() and entry.name.startswith(('node-v', 'gh_', 'chrome-headless-shell-', 'npm-cache')):
            shutil.copytree(entry, cache / entry.name, symlinks=True)
course(alice, 'alice', 'setup', extra={'TMPDIR': str(tmp / 'missing')}, stops='temporary folder')
print('ok setup stops when the temporary folder is missing')
course(alice, 'alice', 'setup')
bob.mkdir(parents=True)
(bob / '.toolchain').symlink_to(alice / '.toolchain')
shutil.copy2(alice / 'course.sh', bob)

rp = alice / 'rp'
course(alice, 'alice', 'new', 'rp')
course(alice, 'alice', 'check', 'rp')
print('ok new and check pass')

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

questions = re.findall(r"^  '(.+)',$", re.search(r'const questions = \[\n(.+?)\n\];', (PLUGIN / 'scripts/cli.mjs').read_text(), re.S)[1], re.M)
plan = ''.join(f'## {q}\n\nAn answer.\n\n' for q in questions) + '## Technical notes\n\n{notes}Approved by Alice on 2026-11-12\n'
(rp / 'process/plan.md').write_text(plan.format(notes=''))
course(alice, 'alice', 'plan-check', 'rp', stops='Technical notes')
(rp / 'process/plan.md').write_text(plan.format(notes='One screen.\n\n'))
course(alice, 'alice', 'plan-check', 'rp')
print('ok plan-check needs technical notes')

# Bob adopts Alice's plan as his own repository; Alice, the plan's author, then joins it from her plan's folder.
course(bob, 'bob', 'clone', 'alice/rp', '--own')
(bob / 'rp/process/notes.md').write_text('Bob was here.\n')
stage(bob / 'rp', 'process/notes.md')
session(bob, 'bob', 'rp', "Bob's prototype")
course(alice, 'alice', 'clone', 'bob/rp')
(rp / 'process/notes.md').write_text('Bob was here.\nAlice too.\n')
stage(rp, 'process/notes.md', 'process/plan.md')
session(alice, 'alice', 'rp', 'Alice joins')
assert head(github / 'bob/rp.git') == head(rp, 'HEAD'), 'publish must push to the team repository'
approval, _ = review(alice, 'alice', 'rp', 'Alice joins', '--mine')
publish(alice, 'alice', 'rp', approval)
assert head(github / 'alice/rp.git') == head(rp, 'HEAD'), 'publish --mine must push to the plan repository'
print("ok the plan's author joins a teammate's repository and keeps their own copy")

course(alice, 'alice', 'new', 'other')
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

shutil.rmtree(tmp)
print('rehearsal passed')
