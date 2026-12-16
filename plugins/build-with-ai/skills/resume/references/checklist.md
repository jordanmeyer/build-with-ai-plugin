# Private interview checklist

Ask one question, then wait. A student can volunteer several choices in one reply. Use what they told you. Never infer a choice from the attachment, silence or a default.

Keep the [transcript](submission.md) from the first message. Label each student message on a new line as `S1: …`, `S2: …`, and so on. Label agent messages `A1: …`, `A2: …`. Keep numbering across sessions. Mark gaps and preserve the wording.

After the visibility choice, `course new` or `course start` creates or resumes `private/<project>/checklist.json` outside Git. Record that choice, then update the file after each reply. Read it again when returning. Use these four states.

| Entry | Meaning |
| --- | --- |
| `pending` | Ask before the next required step. |
| `answered S4` | The student answered this question in turn S4. A refusal or “none” counts. |
| `supplied S4` | They already gave this information in S4. Use only for audience and page details after visibility. |
| `n/a no featured link` | Give a reason. Only workLinks and previewLink can be inapplicable when there is no link. |

Use the actual turn numbers. If a reply is missing, ask again and cite the new turn. Never fill a gap by guessing. Leave the helper’s review, commit and after fields alone. Keep the checklist out of the site and Git.

## Before review

Cover visibility, reader, role, featured work, headline, contact method, profiles, work links, location, headshot and edits. Record a direct visibility choice. Obtain the student’s comparison of the preview with the attachment (pageReview) and their report on the destination (previewLink). Reopen affected items after a change. Ask for a fresh review of the change and retest a changed link. Run `course review <project> -m "<message>"` after these items are complete.

## Before saving

Reread the file after review. A new review ID resets privacy, approval, phone review and reflections. Show the outgoing files and audience. Ask the privacy question, wait, then ask for explicit save approval in a separate turn. A request to remove something sends you back through review. Only record approval for the version the student approved. Run `course publish <project> --approved <review-ID>` after both replies.

## Before submission

Have the student try the saved version on a phone or in the private phone preview. Even without a link, ask them to find the relevant entry. Record phoneReview. Once they request the packet, follow the [submission steps](submission.md) and record reflection1 through reflection3 in order. Use separate direct replies for each. The helper checks turn references and version. It cannot decide what the student meant.
