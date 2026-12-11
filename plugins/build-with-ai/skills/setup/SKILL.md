---
name: setup
description: Build with AI Assignment 0. Prepare the course folder, sign in to GitHub and verify a public or private test page.
---

# Setup

## First chat in the empty course folder

When the primary Local project is the empty `bwai` directly inside the student's home folder, prepare the workspaces from the installed plugin. Run the bundled [prepare.sh](scripts/prepare.sh) by absolute path with the project as the working directory. On Mac use `/bin/bash`. On Windows use Git for Windows’ `bin/bash.exe` (normally under Program Files/Git). If Git is missing, ask the student to install Git for Windows, then retry. The script copies the bundled tools and writes project-local settings. If the app requests permission to create those settings, explain what will be written and let the student review the request.

On success, have the student open `bwai/outside.txt` themselves, add a word and save. Ask them to open `bwai/setup` as the primary project in a **fresh Work Local chat**, look for `duke_bwai_setup`, and invoke Setup there. End the first chat at that handoff. Keep sign-in and tool downloads for the scoped setup chat. If preparation already finished, use the existing setup folder. Preserve existing work when the helper reports a conflict.

## Fresh chat in the setup workspace

Read [the conversation rules](../../references/conversation.md).


1. Confirm the student opened the prepared `bwai/setup` workspace in Work Local and sees `duke_bwai_setup` in a fresh chat. Run `course setup` there. Refer missing system prerequisites to the instructor.
2. Ask the student to confirm they personally edited and saved the harmless outside.txt inside bwai. Then run `course permissions-check`. Continue only on OK. For an inconclusive result, help correct the stated issue and retry. If access was unexpectedly allowed, stop before sign-in and give the instructor the result.
3. On Mac, complete the [in-app sign-in preview](../../references/mac-preview.md) first. Have the student create their free course-only GitHub account at https://github.com/signup in their own browser. Run `course signin` with streaming output. It checks the file and network restrictions and verifies the Mac preview capture or renders the Windows preview before requesting authorization. If it stops, give the instructor the diagnostic and keep the current permissions. Relay its device address and code as soon as they appear and keep the process running. The student authorizes GitHub CLI in their browser. Confirm the account printed at completion. This sign-in carries across assignments.
4. Ask whether they want the generic setup check on public GitHub Pages or in a private repository shared only with the instructor. Explain that a public URL includes their username and Git history can show their profile name. This choice applies only to setup.
5. Run `course new setup-check --visibility <choice>`. Set the name in `setup-check/app/site.json` to “Setup is complete” and the tagline to “Build with AI”. Use the shared review and approval with the skill name `setup`.
6. Public: have them open the deployed Pages URL, confirm the heading and submit the URL. Private: show the local page, have them confirm the same heading, save the approved commit privately and invite the instructor. Submit the private commit link in Canvas once access is confirmed. This checks local build, Git push and access.

If a step stops twice, tell the student: "Please email your instructor this report," followed by the step, the `STOP` line, and Mac or Windows.
