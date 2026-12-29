# Writing a simulation

A simulation is a piece of real work with an interviewer beside it: a pull request, an outage, a broken function, a report from an assistant. It replaces the quiz. One file: `<track>/content/simulations/<id>.json`, type `RawSim` in `kit/src/sim.ts`.

Copy the quality of these four: `courses/frontend/content/simulations/search-race.json` (review), `courses/backend/content/simulations/checkout-timeouts.json` (incident), `courses/frontend/content/simulations/merge-intervals.json` (algorithm), `courses/ai-fluency/content/simulations/churn-summary.json` (check AI output).

## Rules

1. The problem comes from work, with a visible effect on a person. Never a trivia question.
2. The code looks like code that people merge: it runs, it reads well, and it is wrong in ways that matter. Never plant a typo or a syntax error, never hint at a bug in a comment or a name.
3. Every issue is a real defect that a senior engineer would confirm. `why` gives the mechanism and what the user sees, with an input or a number. `fix` is concrete. No style remarks.
4. `clean` lists 1 or 2 lines that look suspicious and are right, with the reason.
5. `at` is a piece of text that occurs on exactly one line of the file. `span` is the number of lines, 1 when absent.
6. `code`, `before`, `starter`, `solution` and `logs` are arrays of lines. Lines stay under 110 characters.
7. A pull request has `before`. An incident has `signals` (3 or 4 series, same number of points, the numbers must fit the story) and `logs`.
8. `choose` has 4 options of similar length: one `best`, one `ok`, the rest `bad`. Wrong options are what a tired professional would really do. Vary the position of the best one.
9. `fix` runs in the browser: plain TypeScript, no imports, no DOM, no network; pass such things in as arguments. `exports` lists the names that the tests use. A test is the body of an async function with `eq(actual, expected)`, `ok(value, message)` and `sleep(ms)`. The solution passes all tests; the starter runs and fails at least one.
10. The last step is an `answer`: something the person must say to a colleague, a customer or a manager. 4 or 5 `points`, a `model` of 40 to 130 words in plain spoken language.
11. `brief` has at most 60 words, `say` at most 35. Short sentences, plain English, no em dashes, no emoji. Fictional people and companies only.
12. Check with `node kit/tools/check.mjs <track> --only <id>` until it reports no problems, then read the scenario once as the candidate: could the text alone lead to every issue?
