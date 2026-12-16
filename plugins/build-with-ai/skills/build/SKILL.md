---
name: build
description: Build with AI Week 3. Turn the team's signed plan commit into an independent execution plan and working prototype for one student.
---

# Build

Read [the conversation rules](../../references/conversation.md), [what fits](../../references/scope.md) and [the design rules](../../references/design.md). Confirm `bwai/team` and `duke_bwai_team`. Explain that each teammate gets a separate copy of the same plan, including its history. The course plug-in supplies a working web app. Each agent will extend its own copy and check the result against the signed cases.

## Start from the same agreement

Ask for the team's approved GitHub commit link if missing. Take the owner, project name and full commit ID from `https://github.com/<owner>/<name>/commit/<id>`, or accept `<owner>/<name>` plus the full ID. Confirm the assigned audience agrees with the plan before copying. Public work needs everyone's agreement. For private work have the owner confirm access for the assigned team. Refer visibility or access conflicts to Professor Meyer.

For a new prototype, run `course clone <owner>/<name> --as <name>-prototype --own` even for the plan author. In the new copy verify that `git rev-parse HEAD` equals the agreed full ID and `.course-visibility` matches the assignment. Run `course plan-check <name>-prototype` from the workspace. If the version has moved, stop and reconcile the exact signed version with the team. Never reset the student's work or substitute the latest version.

If the prototype already exists, preserve it. Confirm it belongs to this student and source before running `course start <name>-prototype`. In the copy check `git merge-base --is-ancestor <id> HEAD`, then `git diff --exit-code <id> -- process/plan.md`. Both must succeed. Resume this student's matching execution plan from the first unfinished step. If interrupted before translation, verify the fresh copy as above. Resolve mismatches before proceeding.

## Translate before implementing

Use two inputs for every ExecPlan.

1. **The signed functional plan defines what the web app does.** Use `process/plan.md` alone to reconstruct the task and its rules. Work the example, the distinguishing cases and a new input before relying on the written answers. Check your predictions against the signed results. Never fill in missing behavior from the journal, private chat or another prototype.
2. **The plug-in’s `assets/starter/` fixes how the app is built, tested and delivered.** `course new` copied the starter into the planning project. Extend that inherited copy in place. Keep React, TypeScript, Vite, the bundled assets, the test and build scripts and the existing delivery path. Never generate a second app, switch frameworks, add a backend or introduce a deployment service.

Check the starter in both new and resumed copies. Public projects keep `.github/workflows/pages.yml` for GitHub Actions to deploy to Pages. Private projects omit it and use a local demo. If the starter is missing or the workflow conflicts with visibility, stop and refer the setup issue to Professor Meyer. If a requirement cannot work in the browser, use the team clarification below to revise the scope.

Follow the [execution plan guide](../plan/references/execplan.md) to write and review a complete `process/execplan.md` inside this prototype **before** any implementation, test changes or library additions. Work independently from the approved version, without borrowing another builder's decisions. Keep `process/plan.md` unchanged.

Choose the implementation within the starter and course tools. If a gap or contradiction could change what users can enter, see or decide, give the student the smallest case where the answers diverge to discuss with the team. Pause for a common resolution. Have the plan owner revise and reapprove the functional plan through `$plan` and share the new commit with every builder. Restart from that verified version. If necessary, keep earlier work intact by using a fresh name such as `<name>-<short-id>-prototype` throughout. Keep personal feature requests for the comparison.

## Execute the plan in a goal loop

After writing or resuming the ExecPlan, start the first unfinished milestone. Implement it and run its checks. Fix failures and rerun the affected checks. When a milestone passes, record the evidence and continue to the next milestone without waiting for another prompt.

Keep going until the app and README are complete, every implementation milestone is verified, and the final prototype passes the course checks and matches the signed cases. Use the signed example and distinguishing cases as known-answer tests. Follow the shared staging, check and screenshot steps. Recheck the final version after any fix.

If progress requires a team decision, permission or help beyond the course tools, record the blocker and the first unfinished step in the ExecPlan. Ask for the specific help needed and resume there once resolved. Leave unverified work open.

## Demonstrate the checked prototype

Use the checked phone link on Mac or `course dev <name>-prototype --phone` on Windows.

Ask the student to predict the worked example before revealing its result. Wait. Have them enter it in the preview and report what they saw. Ask what they would do next. Repeat for the distinguishing cases. If something differs, capture input, expected and observed results. Fix implementation errors and have them repeat the case on a fresh preview. Send business-rule conflicts back through the shared clarification above.

Record the evidence and limitations in the execution plan. Stage it, verify `git diff --exit-code <id> -- process/plan.md` still succeeds and finish the shared journal and save review with skill `build`. Include the source commit, actual questions and results. Review the inherited history as well as the new files. Save only to the student's own prototype after explicit approval.

Give the signed source and prototype commit links, the cases with actual results and what was left out. For public work have the student confirm the live page. For private work provide local demo steps, invite only Professor Meyer (`jordanmeyer`) and approved assigned reviewers or teammates, and verify access.

## Compare as a team

Once everyone has a working version, confirm the same signed commit and run the same worked example and distinguishing cases in each. Resolve differences in business answers before choosing. Fix implementation errors against the signed plan or use the shared clarification above. Compare how easily the user can understand and act on the results. Have the team select one version, explain a trade-off including a strength of a version they passed over, and keep one limitation for `$iterate`. For Canvas give the team both the signed plan link and the chosen prototype commit link, results and demo instructions.
