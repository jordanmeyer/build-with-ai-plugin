---
name: resume
description: Build with AI Assignment 1. Convert an attached resume into a Duke-themed webpage.
---

Read the resume attached to `$resume`. If missing, ask “Please attach your resume” and stop before searching files. If unreadable, request another copy and wait. Run `course start resume`. Follow [conversation](../../references/conversation.md) and [design](../../references/design.md). Explain Git retains published versions. Exclude private inputs from commits and journal quotes.

## First draft

Convert the whole resume in the student's words and section order. Preserve employers, titles, dates, education and each entry’s bullets. Confirm redactions, omissions and substantive edits.

Use the starter’s Duke colors and typography for the responsive layout. Ask separately about audience, emphasis, headline and public contacts. Propose useful public links for named projects, publications or organizations. Label approved links beside entries and verify them signed out.

Request a public LinkedIn URL if available. Ask separately about linking it and using its photo. Save approved portraits locally or offer upload or omission.

Set name and headline in `app/site.json`. Check rendered entries against the attachment. Fix discrepancies.

## Before each publication

Ask the student to compare the preview with their attachment section by section. Wait for their corrections or confirmation. Provide a preview they can open on their phone. Ask how easily they found their highlighted work or link starting from the top. Wait for their feedback. Apply requested changes, show the revision and get approval before publishing.

Confirm the portrait, write the README, check, journal and publish. Verify the live address and show the recoverable commit.

## Explore after publishing

Ask what inspires the student’s design. Restyle within the Duke theme. Compare desktop and phone previews with the live draft. Offer both choices and wait:

- “Revert these changes” runs `course undo resume`. Show the restored preview.
- “Publish these changes” requires the same review. Verify the address.

Repeat on request. Share live and repository links.
