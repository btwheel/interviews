## The idea in one minute

A model answers from what is in its context: the instructions, the conversation so far, and the material you pasted or a tool retrieved. Context engineering is the work of deciding what goes in, in what order, and what stays out. It matters more than most wording tweaks, because a model cannot use a fact it never received, and it weighs crowded or contradictory text poorly.

The skill is selection. Good context is small, current and clearly labelled. Bad context is everything you have, including the old draft and the superseded policy.

## How it works

Each request is assembled from layers. You control most of them.

```text
standing instructions   project file (AGENTS.md, CLAUDE.md), system prompt
conversation so far     earlier turns, summaries of earlier work
source material         pasted documents, tables, retrieved passages
your request            the task, the output shape, the check
                        -> everything above must fit in the context window
```

Long sessions degrade. Old, noisy turns crowd out what matters, and the model starts to repeat a mistake it made earlier. People call this context rot. The fix is to restart with a short handoff: the goal, the decisions made, the open questions and the current source of truth.

A project instruction file is loaded as standing context for work in that folder. Tools read different file names, so check which one yours reads. Keep it short. Put stable facts there, such as the build command and the house style, and leave out anything that changes each week.

Retrieval is a search step. The system breaks documents into chunks, stores them in a form that can be searched by meaning, finds the passages closest to the question, and places only those in the context. It helps when the source is larger than the window. It can also miss the passage you need, so check which chunks it returned.

Confidential data changes what you may paste. Before you send material to a hosted tool, check your organisation's rules and the tool's data terms.

## Choices and trade-offs

| Approach | What it gives | Choose it when |
| --- | --- | --- |
| Paste the whole document | Nothing is missed | It fits the window and every part is relevant |
| Paste selected sections | Less noise, faster answers | You can name the sections that answer the question |
| Retrieval | Scales to large collections | The collection is too big to paste and the question is specific |
| Handoff summary | A fresh session starts clean | The conversation is long, or the work moves to a new tool |
| Project instruction file | Standing rules for every task | The same facts apply to every session in that folder |

## Where it breaks

- **The superseded draft.** An old policy sits in the pasted notes next to the approved one. Symptom: the answer quotes the outdated figure. Fix: label each source with its status and date, and exclude the superseded one by name.
- **The long session.** After two hundred messages the model forgets a constraint it followed at the start. Symptom: formatting or facts drift. Fix: write a handoff, start a new chat, and paste the handoff with the source.
- **The retrieval miss.** The search returns general passages and not the clause that matters. Symptom: a confident answer that ignores the relevant clause. Fix: print the returned chunks and check that the key passage is among them.
- **The leaked record.** A spreadsheet pasted for analysis includes customer names and bank details. Symptom: a data incident, not a wrong answer. Fix: remove identifiers before pasting, and check the data rules first.

## What AI gets wrong here

- It uses the material it was given without noticing that two sources disagree. Ask it to list conflicts before it answers.
- It treats an instruction file as a suggestion, and then ignores a rule in it. Test a rule by asking the model to quote the line it is following.
- It writes a handoff that omits the open questions, so the next session restarts the debate. Ask for a list of decisions and of unresolved items.
- It claims a source was read when only its first page was pasted. Ask it to name the pages or sections it used.

## In the interview

Describe what you would put in the context and what you would leave out, and why. For example: "I would give the model the approved decision, the one spreadsheet tab the memo depends on, and the audience. I would name the superseded proposal and exclude it. For a long project I would keep a short handoff rather than the whole history, and I would strip personal data before anything leaves our approved tools."

Keep the answer to 60 to 90 seconds. Finish with the check: how you would confirm the model used the right source.
