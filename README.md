# Build with AI

For the desktop course, distribute the macOS or Windows starter and use the [desktop course instructions](DESKTOP-COURSE.md). The course project already contains its permissions profile and local marketplace before students run `$setup`.

The [plugin package](plugins/build-with-ai/README.md) includes its seven skills, launchers, pinned tools, and web app starter. Setup installs the tools in the student's course folder on macOS or Windows.

Run `python3 scripts/package_desktop_starters.py /path/to/output` to build both platform ZIPs from the same release. Each contains the course plugin, four workspaces with separate file access, and a start page. The instructor distributes the matching ZIP.

## Maintenance

Edit `plugins/build-with-ai/plugin.json`, then run `python3 scripts/build.py` and `python3 scripts/check.py`. Commit the generated catalogs and Claude manifest with the change. Before tagging a release, validate both the marketplace with `claude plugin validate .` and the package with `claude plugin validate ./plugins/build-with-ai`. Keep guidance concise. The checker reports its size for maintainers.

On macOS, run `python3 scripts/rehearse.py` for the course workflow with local Git repositories standing in for GitHub. To reuse downloaded binaries and npm packages, pass `--toolchain "/path/to/course/.toolchain"`.
