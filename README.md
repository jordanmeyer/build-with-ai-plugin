# Build with AI

Install the course plugin in ChatGPT Work. Under the message box, choose **Plugins → Connect plugins → Browse all plugins → Add → Add a marketplace**. Enter `jordanmeyer/build-with-ai-plugin` as the source, use `main` if prompted for a Git ref, and leave sparse paths blank. Search for **Build with AI** by Jordan Meyer and click **+**. Return to your course project, type `$setup`, and select the Setup skill.

The [plugin package](plugins/build-with-ai/README.md) includes its seven skills, launchers, pinned tools, and web app starter. Setup installs the tools in the student's course folder on macOS or Windows.

Private coursework requires the 1.4.0 or newer course helper. Older helpers always create public repositories. After updating the plugin, ask the agent to run the installed plugin’s `course.sh setup` or `course.ps1 setup` from the existing course folder. This refreshes the helper and starter for future projects. Check that the course launcher lists the access command before starting. Setup, résumé and team projects each have an independent visibility choice.

## Maintenance

Edit `plugins/build-with-ai/plugin.json`, then run `python3 scripts/build.py` and `python3 scripts/check.py`. Commit the generated catalogs and Claude manifest with the change. Before tagging a release, validate both the marketplace with `claude plugin validate .` and the package with `claude plugin validate ./plugins/build-with-ai`. Keep guidance concise. The checker reports its size for maintainers.

On macOS, run `python3 scripts/rehearse.py` for the course workflow with local Git repositories standing in for GitHub. To reuse downloaded binaries and npm packages, pass `--toolchain "/path/to/course/.toolchain"`.
