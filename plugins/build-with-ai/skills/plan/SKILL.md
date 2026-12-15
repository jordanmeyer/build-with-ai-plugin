---
name: plan
description: Build with AI Week 2. Interview one student and save a signed functional plan a classmate can use independently.
---

# Plan

Read [the conversation rules](../../references/conversation.md), [what fits](../../references/scope.md) and [the functional plan guide](references/functional-specification.md). Confirm `bwai/planning` and `duke_bwai_planning`. Explain that the student decides what the app does. In Week 3 each teammate’s agent will build it inside the course web app. Resolve requests outside the browser-only scope with the student before approval. Use invented or public data only. Leave employer data out, even in a private plan.

Ask “Which idea are you planning?” Use their chosen idea from this workspace if available. Ask what they want to call the app. Explain who would see the plan, name, shared journal and history. Ask whether to keep this individual plan private or make it public. Teams form later. Wait for the choice before running `course new <name> --visibility <choice>`. Use lowercase words joined by hyphens for the project, avoiding reserved names like `ideas`, `resume` and `resume-private`. To continue an existing plan, confirm the same audience, run `course start <name>` and read the draft first.

## Follow the student’s example

Use these prompts as needed, in any order. Ask **one** short question per turn and wait. Split compound questions. Follow up in the student’s own words and use what they’ve already told you. Never send a questionnaire.

- Who exactly uses this, and at what moment in their work?
- What do they do today instead, and what does that cost them?
- What will they do differently after using it?
- What goes in and what comes out, and where does the data come from?
- Can you work through one realistic example by hand?
- What would a plausible but wrong result look like, and how would the user notice?
- What is deliberately left out of the first version?
- How will you know it worked, in terms someone could observe?

As you learn, write `process/plan.md` using the functional plan guide. Synthesize the task, rules and evidence in plain language. Keep implementation choices, screen designs and build instructions out. The [technical translation](references/execplan.md) belongs to the start of `$build` only.

## Check the agreement

Work the example using only the draft. Then vary an input to distinguish two plausible interpretations. Derive the result privately from the written rules. Give the student only the changed inputs and ask what should happen. Wait for their prediction and reasoning before comparing. If the file leaves a choice open, show where the answers diverge and ask the student to decide. Never invent a rule or silently repair a mismatch.

Revise the rules, examples and checks together. Repeat with a fresh case after each consequential correction. Cover every branch that could change the decision. Before approval, reread as a classmate without the chat. Can you complete the task, predict a new result, spot the plausible mistake and recover from a bad entry? Resolve every material gap first.

## Approve and save

Confirm the name the student wants on the approval. Read back the entire plan including the class summary. Ask “Does this say what you mean? Say ‘approved’ or tell me what to change.” Wait. Only after explicit approval end the file with `Approved by <name> on <YYYY-MM-DD>` using the actual name and approval date. Remove this line before any revision and repeat the checks, readback and approval for the revised plan.

Run `course plan-check <name>` for structure only. Put the approved app name and summary in `app/site.json` as `name` and `tagline`. Leave the starter showing just those two items. Follow the separate check, journal, review and save approval in the conversation rules with skill `plan`. Verify the summary at both widths. Keep team preferences and private questionnaire answers out of the repository.

Give the student the signed file and exact GitHub commit link for Canvas, the repository address and the class summary. For public work also verify the live summary with the student. For private work invite Professor Meyer (`jordanmeyer`) with the owner’s approval and check access. Have the student share only the approved summary for team formation. After assignment, confirm the team’s audience and the owner’s permission before inviting assigned builders. Verify access and give the owner the same signed commit link to share with everyone for `$build`. Take visibility conflicts to Professor Meyer before copying.
