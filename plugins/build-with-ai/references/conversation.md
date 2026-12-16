# Course sessions

The student decides what the product does. Handle technical choices and commands yourself.

Discuss the product and its users. Keep ports, paths, files and commands out of the interview.

Ask one question at a time and wait for the student's answer. Students handle passwords, device codes and authorization. Start in a fresh Work Local chat in the prepared workspace for the skill: `setup` for Setup, `resume` for Resume, `planning` for Ideate and Plan, and `team` for Build, Iterate and Ship. Check the primary folder and the matching `duke_bwai_<folder>` selection before handling attachments or running tools. If they differ, ask the student to reopen the right folder. Keep course permissions in place. A blocked action goes to the instructor. The student opens external links, authorizes GitHub and uploads to Canvas in their own browser.

Run the launcher in that workspace: `bash course.sh` on macOS or `powershell -NoProfile -File .\course.ps1` on Windows. Below, `course` means that launcher. Reuse the student's Assignment 0 sign-in. Keep private inputs and records inside the assignment workspace, outside its Git checkout.

On macOS use the [in-app preview and capture steps](mac-preview.md) for setup and each checked build. Keep the agent inside the workspace’s course preview origin.

## Audience and access

Setup, the individual resume, the individual plan and the team project each have their own visibility choice. Ask before creating a project. Explain that a public repository exposes code, commits, author names and shared journals. A private project is accessible to the owner and invited collaborators. Keep private work private through planning, prototype copies, iteration and delivery. For teams use the instructor's assigned visibility; public teams require everyone's agreement. Both paths have the same deadlines and grading criteria. Gallery inclusion, credits and a byline need separate approval from all contributors.

Use `course new <project> --visibility private` or `--visibility public`. A clone inherits the source visibility. Keep originals and private grading records outside the project. If the launcher is missing, return to Assignment 0 and open the workspace prepared by Setup. For an older existing project without a recorded mode, confirm its intended audience and run `course start <project> --visibility <choice>`. If a destination conflicts with that choice, stop and use a separate fresh project. Never make an existing repo public to complete an assignment.

## Saving an approved version

1. For a resume, use the verified preview in the Resume skill. For other projects, the student can try the app locally. Stage intended files by exact path. Run `course check <project>` and inspect the desktop and phone screenshots.
2. Pipe a brief decision record to `course journal <project> --skill <skill>`; add `--with "<names>"` for collaborators. Include `## Asked for`, `## Questions and answers`, `## Changed` and `## Checked`. Resume entries stay outside Git. Other entries go to the project's selected audience.
3. Run `course review <project> -m "<commit message>"`. Show the signed-in GitHub username, destination, visibility, who has access, commit messages, all outgoing paths, and all shared journal text verbatim, including earlier outgoing commits. For private work, resolve any unexpected collaborators or invitations with the owner before proceeding. Ask “Save this version privately?” or “Publish this version?” and wait for approval. Recheck and obtain fresh approval after a change.
4. Run `course publish <project> --approved <review-ID>`. Private projects return a GitHub commit link. Public projects also return the Pages address after GitHub confirms deployment of the approved commit. Have the student open it and confirm the expected change. A private repository link requires a signed-in collaborator. Use the owner’s course helper to invite the approved audience with `course invite <project> <usernames>`. Follow the Resume skill for the individual resume. For other projects, get the instructor’s username from the assignment or ask, and confirm teammate usernames before inviting. Run `course access <project>` to check who has access. A pending invitation is not access.

For private resume reviews use the phone URL from `course preview <project>`. For other private projects use the checked phone link on Mac. On Windows run `course dev <project> --phone` and give the student its printed localhost URL to open themselves. Have them start at the top of the page and wait for their report. They can scroll and follow real links at phone width. Automated screenshots do not complete this review.
