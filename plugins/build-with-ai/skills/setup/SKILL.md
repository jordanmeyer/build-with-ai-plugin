---
name: setup
description: Build with AI Assignment 0. Prepare the course folder, sign in to GitHub and publish a first page.
---

# Setup

Read [the conversation rules](../../references/conversation.md).

## Run

1. In the course folder, run `bash <plugin>/course.sh setup` on a Mac or `powershell -NoProfile -File <plugin>\course.ps1 setup` on Windows, where `<plugin>` is the folder two levels above this file. If Apple asks to install developer tools, tell the student: "Click Install and wait a few minutes."
2. Ask: "Do you already have a GitHub account?" If not, open https://github.com/signup in the in-app browser and tell the student: "Pick a username you want in your site address and an email you will keep after graduating. Type the password, the emailed code and the puzzle yourself."
3. Run `course signin`, open the address it prints there, and tell the student: "Enter the code <code>, then click Authorize." Run `course signin` again to confirm.
4. Run `course new resume`. In `resume/app/site.json`, set `name` to "Setup is complete" and `tagline` to "Build with AI". Use this generic text for everyone. Assignment 0 needs no personal name, photo or résumé.
5. Follow the shared publication review with the skill name `setup`. Explain that the live address includes their GitHub username. After the approved deployment, ask them to open the live address, confirm it shows "Setup is complete", and submit that address for Assignment 0.

If a step stops twice, tell the student: "Please email your instructor this report," followed by the step, the `STOP` line, and Mac or Windows.

## The student sees

"Open <address>. When you see “Setup is complete”, submit that address for Assignment 0."
