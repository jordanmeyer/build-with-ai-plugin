# Course sessions

Ask one question at a time and wait for the student's answer. Students handle passwords, device codes and authorization. From the course folder, `course` means `bash course.sh` on macOS or `powershell -NoProfile -File .\course.ps1` on Windows.

## Audience and access

Setup, the individual résumé and the team project each have their own visibility choice. Ask before creating a project. Explain that a public repository exposes code, commits, author names and shared journals. A private project is accessible to the owner and invited collaborators. Keep private work private through planning, prototype copies, iteration and delivery. For teams use the instructor's assigned visibility; public teams require everyone's agreement. Both paths have the same deadlines and grading criteria. Gallery inclusion, credits and a byline need separate approval from all contributors.

Use `course new <project> --visibility private` or `--visibility public`. A clone inherits the source visibility. Keep originals and private grading records outside the project. Before any new project or clone, run the course launcher without arguments: its command list must include `access`. Older helpers ignore visibility flags. Refresh them using the installed plugin’s setup launcher in the course folder and verify again before continuing. For an older existing project without a recorded mode, confirm its intended audience and run `course start <project> --visibility <choice>`. If a destination conflicts with that choice, stop and use a separate fresh project. Never make an existing repo public to complete an assignment.

## Saving an approved version

1. Preview locally with `course dev <project>`. Stage intended files by exact path. Run `course check <project>` and inspect the desktop and phone screenshots.
2. Pipe a brief decision record to `course journal <project> --skill <skill>`; add `--with "<names>"` for collaborators. Include `## Asked for`, `## Questions and answers`, `## Changed` and `## Checked`. Résumé entries stay outside Git. Other entries go to the project's selected audience.
3. Run `course review <project> -m "<commit message>"`. Show destination, visibility, who has access, commit messages, outgoing paths (offer the full list), and all shared journal text verbatim, including earlier outgoing commits. For private work, resolve any unexpected collaborators or invitations with the owner before proceeding. Ask “Save this version privately?” or “Publish this version?” and wait for approval. Recheck and obtain fresh approval after a change.
4. Run `course publish <project> --approved <review-ID>`. Private projects return a GitHub commit link. Public projects also return a verified Pages address. A private repository link requires a signed-in collaborator. The owner uses `course invite <project> <usernames>` for the instructor and approved teammates; confirm the exact usernames before inviting, then run `course access <project>` and check that each recipient appears under access before handoff. Get the instructor's username from the assignment or ask. A pending invitation is not access.

For private mobile review run `course dev <project> --phone` and open its printed localhost URL in the built-in browser. Give the student control at the top of the page and wait for their own report. They can scroll and follow real links at phone width. Automated screenshots do not complete this review.
