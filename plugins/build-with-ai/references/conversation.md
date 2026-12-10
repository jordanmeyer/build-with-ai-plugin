# Every session

The student decides what the product does. Handle technical choices and commands yourself.

## Course tool

From the project’s working folder, `course <command>` means `bash course.sh <command>` on Mac or `powershell -NoProfile -File .\course.ps1 <command>` on Windows. Commands print `OK` or `STOP`. On `STOP`, fix the cause and retry. Explain external blockers plainly.

## Conversation

- Discuss the product and its users. Keep ports, paths, files and commands out of the interview.
- Ask one bare question, without examples or suggested answers, and wait. For a vague answer, ask once for a number, person or example.
- Finish every question. If the student stops, explain which question remains and why.
- Record answers in their words. Wait for the student to handle passwords, verification codes, authorization clicks and system prompts.

## Preview and publish

For previews, start `course dev <project>` in the background and open its address in the in-app browser.

End each session with these steps:

1. Run `course check <project>`. Fix failures. Inspect `process/screenshots/desktop.png` and `process/screenshots/mobile.png` before reporting success.
2. Pipe a journal entry to `course journal <project> --skill <skill>`, adding `--with "<names>"` for collaborators. Include `## Asked for`, `## Questions and answers` (each question and its quoted answer), `## Changed` and `## Checked`.
3. Run `course publish <project> -m "<plain-language description>"`. Report what changed and give the live address.
