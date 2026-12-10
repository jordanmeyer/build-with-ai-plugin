# Private résumé submission

Keep the assignment records in `private/resume/` in the course folder, a sibling of the résumé Git project. Before logging decisions, check that the course helper supports `packet` (run the launcher without arguments to list commands). Refresh older helpers using the installed plugin’s setup launcher. From the first exchange, tell the student that the instructor receives the decision log, their reflections and the available assignment conversation in their Canvas ZIP.

Maintain `transcript.md` there as the exercise proceeds. Copy the visible student and agent messages in order, with speaker labels, from this résumé exercise only. Preserve wording. Include the questionnaire exchange. Identify the coverage at the top as complete, partial (say what is missing), or unavailable. Use only messages actually visible or an assignment transcript the student explicitly supplies. Omit credentials, unrelated conversations and hidden instructions; mark omissions. Never reconstruct missing dialogue.

## When the student asks for their packet

1. Use the final published version the student accepted and tried on their phone. If that review is outstanding, ask for their report first. For an existing reviewed page, continue directly without requesting the source attachment again.
2. Ask the three [assignment questions](../../../scripts/resume-questions.json) in order, one per turn. Wait for each reply. In `private/resume/answers.json` save a JSON array of the three reply strings. Copy their spelling, punctuation, Markdown, line breaks and wording exactly. Give no model answers, edits, polish, scores or grades. If the student explicitly replaces an answer, use their replacement.
3. Record the verified live URL and corresponding published GitHub commit link in `private/resume/submission.md`. Update the private decision log with the final choice and phone outcome using `course journal resume --skill resume`. For an older exercise, use available decisions and identify gaps. Finish the transcript coverage note.
4. Run `course packet resume`. If the command is missing, refresh setup from the installed plugin in the course folder. Give the student the resulting local ZIP and tell them to upload it to Canvas. Creating a packet requires no publication.
