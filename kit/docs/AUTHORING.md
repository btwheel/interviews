# Writing a module

A track (`courses/frontend/`, `courses/backend/`, `courses/ai-fluency/`, `courses/ceo/`) is a set of modules. One module is two files in `courses/<track>/content/modules/`:

- `<id>.json`: structured data, type `ModuleData` in `kit/src/types.ts`.
- `<id>.md`: the lesson. It starts at `##`; the app renders the title.

The model to copy is `courses/frontend/content/modules/performance.json` and `performance.md`: same depth, same tone, same field shapes. `id` values come from the track's `content/track.json`.

## The point of view

AI writes much of the code now. Interviews therefore test direction and judgement: do you know the right words, can you frame the problem, give the right context, choose between options, catch a wrong answer, and prove the result. Every module answers four questions:

1. What must I know without help, what must I be able to explain, and what can I look up?
2. Which words show an interviewer that I have done this?
3. How do I get AI to do this work, and how do I check it?
4. Where does a strong answer go deeper than a generated one?

Go past the surface. Name the mechanism, the number, the failure and the trade-off. "Caching improves performance" is worthless; "a cache in front of a hot key moves the failure to the moment the key expires, so requests must be coalesced" is useful.

## Lesson file (650 to 900 words)

Exactly these headings, in this order:

```
## The idea in one minute
## How it works
## Choices and trade-offs
## Where it breaks
## What AI gets wrong here
## In the interview
```

- `How it works` holds the mechanism and one short, correct code, config or diagram block (use a `text` block for diagrams).
- `Choices and trade-offs` holds one Markdown table with a "Choose it when" column.
- `Where it breaks` names concrete production failures: symptom, cause, fix.
- `What AI gets wrong here` names specific mistakes that assistants really make on this topic, and how you catch each.
- `In the interview` says how to structure a spoken answer in about 60 to 90 seconds.

## Data file

| Field | Content |
| --- | --- |
| `summary` | One sentence, under 160 characters. |
| `signal` | What the interviewer is listening for, 1 or 2 sentences. |
| `minutes` | Honest study time, 25 to 60. |
| `depth.cold` | 4 to 6 facts to know without looking. Each is a full claim, not a topic name. |
| `depth.explain` | 3 to 5 things to explain with a trade-off. |
| `depth.lookup` | 3 to 5 things nobody expects you to memorise. |
| `deepen` | 2 or 3 topics worth real depth, why, and one source. |
| `keywords` | 9 to 12 terms. `meaning` in one plain sentence. `say` is a natural sentence you could speak in an interview that uses the term correctly. Give each new term a place in `content/words.json`: one category, written as `term|other name|Türkçe karşılık`. The names after the first bar only feed the search. |
| `ai.scenario` | A realistic task, 1 or 2 sentences. |
| `ai.context` | 3 to 5 things to give the model before asking. |
| `ai.weak` | The vague prompt most people write. |
| `ai.strong` | A full prompt, 90 to 180 words: goal, context, constraints, output, and how the result will be checked. Use `\n` line breaks. |
| `ai.why` | 3 or 4 reasons the strong prompt works, tied to its actual words. |
| `ai.checks` | 5 or 6 yes/no checks a learner applies to their own prompt for this scenario. Specific to the scenario. |
| `ai.verify` | 3 to 5 ways to check the output: a command, a test, a measurement, a source. |
| `ai.human` | 2 to 4 decisions that stay with you, and why. |
| `find` | 3 or 4 rows: what you need to know, how to find it, and the primary source. |
| `questions` | 4 questions, at least one `mid` and one `senior`. `answer` is spoken English, 90 to 160 words, with a mechanism and a trade-off. 2 or 3 `followups`, 2 `redflags`. |
| `resources` | 4 to 6 links. `why` in one sentence. |

## Rules

- Plain, precise English. Short sentences. Active voice. No filler, no hype, no emoji, no em dashes.
- Facts must be true. When you are not sure of a number or a version, leave it out.
- Never invent a URL. Link only to pages you are sure exist, and prefer stable primary documentation. `node kit/tools/check.mjs --links` tests every link.
- Never invent statistics, company claims or quotes.
- Never put personal data, real people's profiles or credentials in content.
- Valid JSON: double quotes, escaped line breaks, no comments, no trailing commas.

## Visual layer (`<id>.visual.json`)

Type `Visual` in `kit/src/types.ts`. It is what a reader sees first, so it must teach with very few words. `kit/tools/check.mjs` enforces the limits.

- `oneLine`: what the subject is for, at most 22 words.
- `know` (2 to 4) and `learn` (3 to 5): short lines. `learn` starts with a verb.
- `why.problem` and `why.fix`: a concrete scene with and without it, at most 32 words each. `useWhen`: 3 to 5 short noun phrases.
- `flow`: 3 to 5 steps of the central mechanism, in order. Label of 1 to 4 words, note of at most 16 words, an `icon` from the list in `check.mjs`.
- `remember`: the one sentence to keep, at most 24 words.
- `cheat`: 4 to 6 questions an interviewer asks, each with a spoken answer of 25 to 50 words.
- `media`: 2 to 4 items. At least one YouTube video from a known author or an official channel. `title` and `source` are the exact video title and channel name; `check.mjs --links` compares them with YouTube.

Simulations are described in `SIMULATIONS.md`.

## Levels and sectors

- `modules/<id>.levels.json` (type `Levels`): the junior, mid and senior layer of one module, plus `questions` that bring the module to at least 2 questions per level. Model: `courses/frontend/content/modules/performance.levels.json`.
- `sectors/<id>.json` (type `Sector`): one sector of a role track. Model: `courses/frontend/content/sectors/fintech.json`.

What each must contain, and the bar for the senior layer, is in `LEVELS_AND_SECTORS.md`.

## Turkish version

English is the source. The Turkish files live in `courses/<track>/content/tr` with the same names, and a page falls back to English when its Turkish file is missing. Do not edit structure there by hand: `kit/tools/tr.mjs` moves only the text.

1. `node kit/tools/tr.mjs extract <track> <workdir>` writes one JSON list of strings per file that has no current translation.
2. Translate each list into `<file>.tr.json` beside it, with the same number of items in the same order. Code, commands, links and names stay as they are.
3. `node kit/tools/tr.mjs build <track> <workdir>` checks the count, the code and the links, and writes the Turkish files. It lists every file it rejects.

`content/tr/source.json` records which English text each translation came from. When the English changes, `tr.mjs status` and `check.mjs` list the file again. A keyword's `term` stays in English, because saved progress uses it.
