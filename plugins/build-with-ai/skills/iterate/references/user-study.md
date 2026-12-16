# Rehearse a user task

Act as Chief of Staff. The student directs the study. You coordinate the runs, preserve the evidence and compare results. Only the student decides what to change.

## Agree on the test

Start with the student's own attempt. Take the user, decision, starting facts and expected behavior from the signed plan. Ask the student what a successful attempt would look like. Write down the observable check and stopping point before recruiting anyone. Agree on a small set of distinct attempts and ask explicitly to run fresh user and evaluator agents before and after the edit.

For example, a buyer has 59 units and expects to sell 10 a day for six days. Ask the user what to order and why. Keep the expected shortage of one unit and the risk of rounding to six days in the evaluator's brief.

## Run the baseline

1. Give each fresh user agent only a realistic role, the task, starting facts and the checked local preview. Start from the same initial state, with no chat history. Instruct it to use only the visible app, describe each action and what it saw, then give its decision or say where it got stuck. Withhold the plan, answer, rubric, suspected problem and prior attempts. Forbid file access, code inspection, edits and external navigation.
2. Run one user at a time when sharing a browser. Alternatively, relay only the visible screen, carry out each requested action literally and return the next screen. Never coach. Record the first point of confusion, what the user did next and any intervention. Preserve failed attempts. If the user saw the answer, used developer knowledge or received help, flag that run and repeat it independently.
3. Give a separate fresh evaluator the task, agreed criteria, correct result and de-identified action records. Withhold the implementation, proposed fix and other assessments. Ask it to cite the first observable divergence, explain the consequence and distinguish a wrong result from difficulty using the app, a flawed simulation or inadequate evidence. Ask what still needs a real user.
4. Compare the evaluation with the original exchanges. Verify reported defects in the preview. Look across attempts for recurring barriers, disagreements and cases where the evaluator missed a problem. Tell the student what you could reproduce, how you intervened and what remains uncertain. Keep simulation findings distinct from human reports. Never infer demand or how common a problem is from these runs.

Use only the existing course permissions, approved local preview and invented or public inputs. If fresh roles or interactive access are unavailable, offer a student-led walkthrough. A screenshot supports a question about what the user sees. Only claim interactions actually performed. Never invent a run, open an external testing service or expand permissions.

## Repeat and compare

Use the same task, starting state, roles, inputs, stopping point and criteria on the checked revision. Use new agents without earlier results. Compare the first differing action, decision, help needed and consequences. If a teammate changed the same behavior, repeat the baseline on the updated team version before attributing an improvement. If the test itself changed, rerun both versions or report the comparison as inconclusive.

Keep the brief, run versions, exchanges, evaluator reports and your own decisions and interventions under `private/<project>/studies/<unique-run>/` in the team workspace **outside the Git checkout**. Show the student the records. Put only a shareable summary labeled “simulated” in the backlog and journal for review. No study agent may edit the project, save to GitHub or submit work.
