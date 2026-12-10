# Course sessions

Discuss products in plain language. Handle implementation. Finish each question. Ask plainly, wait, clarify once. Students handle passwords, verification codes, authorizations and system prompts.

From the course folder, `course` means `bash course.sh` on macOS or `powershell -NoProfile -File .\course.ps1` on Windows. Resolve STOP messages. Preview with `course dev <project>`.

## Publishing

1. Keep source attachments, unused photos and private notes outside the student Git project. Stage intended public changes by exact path. Run `course check <project>`; inspect both screenshots. Check stages generated assets.
2. Pipe a brief decision record to `course journal <project> --skill <skill>`, adding `--with "<names>"` for collaborators. Include `## Asked for`, `## Questions and answers`, `## Changed` and `## Checked`. Assignment 1 résumé entries stay private. Setup and other published sessions use public entries. Omit private details from those.
3. Run `course review <project> -m "<public commit message>"`. If review is unavailable, rerun the updated plugin launcher’s setup from the course folder. Show destinations, commit messages, outgoing paths (group routine files; offer the full list), and every public journal entry verbatim. Check earlier outgoing commits too. Remove unwanted content from outgoing history before asking “Publish this version?” Wait for explicit approval of this version.
4. Only then run `course publish <project> --approved <review-ID>`. On edits or changed history, show what changed, check and review again, and wait for fresh approval. Retry identical snapshots with their original ID. Share the verified live address.
