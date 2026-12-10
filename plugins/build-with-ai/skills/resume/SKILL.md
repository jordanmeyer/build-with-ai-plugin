---
name: resume
description: Build with AI Assignment 1. Convert an attached resume into a Duke-themed webpage or create its private Canvas submission packet.
---

First read [conversation](../../references/conversation.md), including the helper version check. For “please create my submission packet”, follow [submission](references/submission.md). For a new webpage, read the attachment to `$resume`. If missing, ask “Please attach your resume” and stop before searching files. If unreadable, request a replacement and wait. Ask whether this résumé will be public or shared privately with the instructor. Use a separate project: `course new resume-private --visibility private` or `course new resume --visibility public`. Never put a private résumé into a previous public setup project. If the old setup occupies the public resume folder, reuse it only after an explicit public choice and verified public origin; use a fresh resume-private for a private choice. For a returning student, confirm the same choice and use `course start <project>` in the matching project. Never copy public history into the private résumé. Keep the available student–agent exchange in the private [submission record](references/submission.md) as you work. Follow [design](../../references/design.md).

## First draft

Preserve the full resume’s wording, section order, employers, roles, dates, education and accomplishments. Confirm edits and redactions. Keep the source outside Git. Include a downloadable copy only on explicit request.

Lay out the attached résumé in the starter’s Duke theme. Put a descriptive link beside the experience it supports so a recruiter can go directly from the claim to the work. Ask separately about audience, emphasis, headline and public contacts. Suggest useful links alongside relevant entries and verify approved links signed out. Ask separately about linking LinkedIn and using its portrait. Offer an uploaded photo or omission. Copy only the approved portrait.

## Each publication

Set name and headline in `app/site.json`. Check the rendering against the attachment. Show the laptop preview. Request the student’s section-by-section source comparison; wait. Fix discrepancies and show revisions. Confirm the portrait. Describe the résumé in the README and omit links to private course records.

Save the accepted draft using the shared review. Public: share the verified Pages and commit links. Private: share the private commit link and invite only the instructor. Keep the original attachment outside either repository.

For a public version, have the student open the live URL on their phone. For a private version, open the interactive phone-width local preview from the shared instructions. Ask them to find the highlighted work from the top and report where they looked and how easily they found it. Wait for their report before continuing. After revisions repeat the source comparison, approval and student review on the accepted version.

## Design experiment

After their report, ask about design inspiration. Restyle within the Duke theme. Compare the redesign against the saved draft (use the committed screenshot or a separate local preview for private work). Offer to restore it with `course undo <project>` or save the approved revision to the same audience. On a revert, show the restored page and verify its screenshots match the accepted commit. If the student already reviewed that version on their phone or at phone width, keep their report. Then follow [submission](references/submission.md) when requested.
