# Writing a role guide

One role is one file, `guides/roles/<id>.json`, and its Turkish version, `guides/roles/tr/<id>.json`. The ids are in `list.mjs`. The model to copy is `growth-manager.json`: same fields, same depth, same tone. Read all of it before you write.

Check: `node guides/check.mjs roles <id> --links`. It enforces the word limits of every field and opens every source. A guide is finished when the check passes and the rules below hold.

## Who reads it

A person with an interview for this job in a week. They may come from another field. After the guide they should be able to talk like somebody who has done the work, solve the usual case, and know what a strong answer has that a weak one does not.

## What makes it good

- **Inside knowledge.** Write what a person with ten years in this job knows, not what a job ad says. Name the tool, the document, the number, the conflict with the other team, the thing that goes wrong on a Friday.
- **Mechanism before advice.** "Communicate clearly" is worthless. "Tell the customer when the next update comes, even if you have no news, because silence makes them open a second ticket" is useful.
- **Answers are spoken.** First person, short sentences, one concrete example with a mechanism and a trade-off. Every answer must fit only this job. If it also fits another role, rewrite it.
- **The nine questions cover different things**: at least one technical or craft question per level, one about a conflict with another team, one about a failure, one about priorities, and one that only a senior person can answer. No "tell me about yourself", no "what is your weakness".
- **Behaviour questions** ("tell me about a time"): the answer explains how to build it and gives an example, as in the model. Never write a fake life story as if it were the reader's.
- **The case is solvable.** The table has invented but realistic data for an unnamed company. Every number in `points` and `model` must follow from the table or the brief. Calculate each one, then calculate it again. At least one thing in the table must be misleading at first sight. Roles without numbers use a table of tickets, contracts, candidates, screens, risks or requests. Prefer a real task of this job over a business analysis.
- **`trap`** in the case is the mistake that good people make, not the obvious one.
- **`ai.breaks`** names mistakes that assistants really make in this job.

## `own`: what goes with you

Every guide ends the job with a business of your own in view. `own` comes after `plan`:

```json
"own": { "line": "...", "take": [ { "skill": "...", "use": "..." } ], "gap": "...", "business": ["consulting"], "first": "..." }
```

- `line`: one sentence, 8 to 25 words, on what this job gives an owner.
- `take`: 3 entries. `skill` (1 to 6 words) is something you practise in this job, `use` (8 to 30 words) is where it works in your own business.
- `gap`: 10 to 35 words on what this job does not teach an owner.
- `business`: 1 to 3 ids from `guides/business/list.mjs` that this job leads to.
- `first`: one act for this week, 8 to 30 words. Something you can do without quitting and without money. Respect your contract: no employer data, clients or secrets.

Every sentence must fit only this job. If it also fits another job, it is too general. Never promise income or success.

## Rules

- Simple English that a B1 or B2 reader understands. Short sentences. Active voice. Explain a term when it appears for the first time.
- No em dashes, no arrows, no " - " as punctuation, no emoji, no hype, no slogans, no "it is not X, it is Y" pattern again and again.
- No invented facts. No statistics, salaries, market numbers or company claims without a source in `sources`. When you are not sure, leave it out.
- Laws and standards differ by country. Name the region. This is study material, not advice.
- Sources: 3 or 4 primary or well known pages for this job: a standard, official documentation, a public handbook, a classic article. Open each page. Copy `evidence` word for word from its text, 5 to 20 words. Pages that need JavaScript or refuse scripts cannot be used.
- No real people except authors of sources. No real company as the employer in a case.
- Valid JSON, two spaces of indentation, UTF-8, straight quotes.

## Turkish

Same shape, same number of entries. `id`, `level`, `url`, `evidence`, `minutes` and source titles stay as they are. Translate the meaning, not the words: write what a Turkish professional in this job would say in an interview. Address the reader as "sen". Common English job terms stay in English with a short Turkish explanation in brackets at first use, for example "churn (müşteri kaybı)". No word-for-word sentences, no "-mektedir", no passive when a person does the thing. Numbers use Turkish format: 6.000 €, yüzde 10, 2,5.
