---
name: resume
description: Build with AI Assignment 1. Convert an attached resume into a Duke-themed webpage or create its private Canvas submission packet.
---

First read [conversation](../../references/conversation.md), including the helper version check (the command list must include `preview`). For “please create my submission packet”, follow [submission](references/submission.md). For a new webpage, read the attachment to `$resume`. If missing, ask “Please attach your resume” and stop before searching files. If unreadable, request a replacement and wait. Ask whether this résumé will be public or shared privately with the instructor. Use a separate project: `course new resume-private --visibility private` or `course new resume --visibility public`. Never put a private résumé into a previous public setup project. If the old setup occupies the public resume folder, reuse it only after an explicit public choice and verified public origin; use a fresh resume-private for a private choice. For a returning student, confirm the same choice and use `course start <project>` in the matching project. Never copy public history into the private résumé. Keep the available student–agent exchange in the private [submission record](references/submission.md) as you work. Follow [design](../../references/design.md).

## First draft

Preserve the full resume’s wording, section order, employers, roles, dates, education and accomplishments. Confirm edits and redactions. Keep the source outside Git. Include a downloadable copy only on explicit request.

New public and private résumé projects start with the same [résumé layout](references/layout.md). Fill its content file with the student's approved material. Follow that layout for the first draft; keep the student's design experiment for later. Put a descriptive link beside the experience it supports so a recruiter can go directly from the claim to the work. Ask separately about audience, emphasis, headline and public contacts. Suggest useful links alongside relevant entries and verify approved links signed out. Ask separately about linking LinkedIn and using its portrait. Offer an uploaded photo or omission. Copy only the approved portrait.

## Each publication

Set name and headline in `app/site.json`. Stage intended paths and run `course preview <project>` in the background. It checks the build and serves that exact version at unique laptop and phone URLs. Keep it running through the student's review. After every edit run it again and use the new URLs. This check fulfills the shared screenshot step.

Before handing over a URL, open that exact address yourself. Compare the laptop page to the attachment and verify each requested change in the rendered page. At phone width start at the top, tap the highlighted work, confirm the intended evidence actually opens signed out, then return the view to the top. If an external site blocks the phone frame, make the link open in a separate tab and recheck. If there is no external link, reach the on-page evidence. If the view is stale or a tap fails, fix it and check again. Show the student the checked laptop URL. Request the student’s section-by-section source comparison; wait. Fix discrepancies and show revisions. Confirm the portrait. Describe the résumé in the README and omit links to private course records.

Save the accepted draft using the shared review. Public: share the verified Pages and commit links. Private: share the private commit link and invite only the instructor. Keep the original attachment outside either repository.

For a public version, have the student open the live URL on their phone. For a private version, open the checked phone URL for the accepted build. Give the student a recruiter’s task in everyday words: “Starting at the top, can you find and open [their chosen work]? What did you see?” Invite them to say “I don’t see it.” Leave the route for them to discover. If they report trouble, diagnose it yourself. Wait for their report before continuing. After revisions repeat the source comparison, approval and student review on the accepted version.

## Design experiment

After their report, ask about design inspiration. Restyle within the Duke theme and run the same checked-preview handoff for the experiment. Compare the redesign against the saved draft (use the committed screenshot or a separate local preview for private work). Offer to restore it with `course undo <project>` or save the approved revision to the same audience. On a revert, verify the restored page and screenshots match the accepted commit. Reopen its original checked URL when available. If it expired, serve a fresh checked preview of the restored version and verify it before sharing. If the student already reviewed that version on their phone or at phone width, keep their report. Then follow [submission](references/submission.md) when requested.
