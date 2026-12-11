# Build with AI

In Work, open Plugins and add the GitHub marketplace `jordanmeyer/build-with-ai-plugin` using the Git ref in Assignment 0. Install **Build with AI** by Jordan Meyer once. Open an empty folder named `bwai` directly inside your home folder as a Local project and send `$setup`. Follow its prompt to reopen `bwai/setup` in a fresh chat. The same plugin serves all seven course activities on Mac and Windows.

The [desktop course guide](DESKTOP-COURSE.md) describes the permissions and one-time GitHub sign-in. See the [course skills](plugins/build-with-ai/README.md) for each session.

## Maintenance

Edit `plugins/build-with-ai/plugin.json`, then run `python3 scripts/build.py` and `python3 scripts/check.py`. Commit the generated catalogs and Claude manifest with the change. Before tagging a release, validate both the marketplace with `claude plugin validate .` and the package with `claude plugin validate ./plugins/build-with-ai`. Keep guidance concise. The checker reports its size for maintainers.

On macOS, run `python3 scripts/rehearse.py` for the course workflow with local Git repositories standing in for GitHub. To reuse downloaded binaries and npm packages, pass `--toolchain "/path/to/course/.toolchain"`.
