---
name: setup
description: Build with AI Assignment 0. Prepare the course folder, sign in to GitHub and verify a public or private test page.
---

# Setup

Read [the conversation rules](../../references/conversation.md).

## Run

1. In the course folder, run `bash <plugin>/course.sh setup` on a Mac or `powershell -NoProfile -File <plugin>\course.ps1 setup` on Windows, where `<plugin>` is the folder two levels above this file. If Apple asks to install developer tools, tell the student: "Click Install and wait a few minutes."
2. Ask: "Do you already have a GitHub account?" If not, open https://github.com/signup in the in-app browser and tell the student: "Pick a username you want in your site address and an email you will keep after graduating. Type the password, the emailed code and the puzzle yourself."
3. Run `course signin`, open the address it prints there, and tell the student: "Enter the code <code>, then click Authorize." Run `course signin` again to confirm.
4. Ask whether they want the generic setup check on public GitHub Pages or in a private repository shared only with the instructor. Explain that a public URL includes their username and Git history can show their profile name. This choice applies only to setup.
5. Run `course new setup-check --visibility <choice>`. Set the name in `setup-check/app/site.json` to “Setup is complete” and the tagline to “Build with AI”. Use the shared review and approval with the skill name `setup`.
6. Public: have them open the verified live URL, confirm the heading and submit the URL. Private: show the local page, have them confirm the same heading, save the approved commit privately and invite the instructor. Submit the private commit link in Canvas once access is confirmed. This checks local build, Git push and access.

If a step stops twice, tell the student: "Please email your instructor this report," followed by the step, the `STOP` line, and Mac or Windows.
