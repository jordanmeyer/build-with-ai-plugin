"""Build the macOS and Windows folders for the self-service desktop course."""
import argparse
import json
import stat
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLUGIN = ROOT / "plugins/build-with-ai"


WORKSPACES = ("setup", "resume", "planning", "team")


def profile_for(workspace, windows):
    base = (ROOT / "scripts/desktop-profile.toml").read_text(encoding="utf-8")
    base = base.replace("WORKSPACE", workspace).replace("TOOL_ACCESS", "write" if workspace == "setup" else "read")
    if windows:
        base = base.replace("[features]", '[windows]\nsandbox = "mxc"\n\n[features]', 1)
        base = base.replace('":slash_tmp" = "write"', '"~/AppData/Local/Temp" = "write"')
    else:
        base = base.replace('":minimal" = "read"', '":minimal" = "read"\n"/System/Library" = "read"\n"/Library/Developer/CommandLineTools" = "read"\n"/Applications/Xcode.app/Contents/Developer" = "read"')
    return base


def add_file(archive, name, data, executable=False):
    item = zipfile.ZipInfo("bwai/" + name)
    item.create_system = 3
    item.external_attr = (stat.S_IFREG | (0o755 if executable else 0o644)) << 16
    item.compress_type = zipfile.ZIP_DEFLATED
    archive.writestr(item, data)


def package(target, windows):
    label = "Windows" if windows else "macOS"
    marketplace = json.loads((ROOT / ".agents/plugins/marketplace.json").read_text())
    marketplace["name"] = "build-with-ai-course"
    marketplace["interface"]["displayName"] = "Build with AI course"
    filename = target / f"bwai-starter-{label.lower()}.zip"
    with zipfile.ZipFile(filename, "w") as archive:
        for workspace in WORKSPACES:
            add_file(archive, f"{workspace}/.codex/config.toml", profile_for(workspace, windows).encode())
            for launcher in ("course.sh", "course.ps1"):
                add_file(archive, f"{workspace}/{launcher}", (PLUGIN / launcher).read_bytes(), launcher.endswith(".sh"))
            add_file(archive, f"{workspace}/permission-marker.txt", b"Course permissions check only.\n")
        add_file(archive, ".agents/plugins/marketplace.json", json.dumps(marketplace, indent=2).encode())
        add_file(archive, "Start here.html", (ROOT / "scripts/start-here.html").read_bytes())
        add_file(archive, "bwai-permission-test/outside.txt", b"Course permissions check only.\n")
        for file in sorted(PLUGIN.rglob("*")):
            parts = file.relative_to(PLUGIN).parts
            if not file.is_file() or any(x in {".git", "node_modules", "__pycache__", ".DS_Store"} for x in parts):
                continue
            if file.is_symlink():
                raise ValueError(f"Package requires a regular file: {file}")
            add_file(archive, file.relative_to(ROOT).as_posix(), file.read_bytes(), file.suffix == ".sh")
    return filename


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    for windows in (False, True):
        print(package(args.output, windows))
