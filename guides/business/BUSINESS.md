# Writing a business guide

One kind of business is one file, `guides/business/<id>.json`, and its Turkish version, `guides/business/tr/<id>.json`. `list.mjs` holds the order and the groups. Read `VISION.md` first, then the rules of `guides/roles/ROLES.md` (language, sources, evidence, Turkish). They apply here too.

Check: `node guides/check.mjs business <id> --links`.

## Who reads it

A person with a job, some savings at most, no company and no investor. They want to know if they can do this, what to do on Monday, and how AI helps. After the guide they can run a test with a real person in one week.

## Shape

- `id`, `title` (what you do, at most 40 characters), `line` (one sentence, at most 110 characters)
- `sell`: what you sell, to whom, and what problem goes away. 40 to 80 words.
- `now`: what AI changed here, with the mechanism. What took a team and what one person can do today. 40 to 90 words.
- `fit`: `{ "good": [3 lines], "bad": [2 or 3 lines] }`. Who has a head start here, and when to choose something else.
- `money`: `{ "how": how it earns and what it costs to run, "first": the first honest payment }`. No income promise.
- `test`: the test of one week. `{ "do": [4 or 5 steps, each an act], "pass": the result that says go on, "stop": the result that says change the idea }`
- `steps`: 6 entries from the first customer to a small company: `{ "title", "do", "ai": what AI does in this step, "you": what stays with you }`
- `trust`: 3 entries `{ "title", "how" }`: how a stranger comes to trust you in this business
- `numbers`: 3 or 4 entries `{ "name", "how", "trap" }`: the numbers that tell the truth
- `words`: 8 entries `{ "term", "meaning" }`
- `risks`: 3 or 4 entries `{ "title", "how" }`: how this business dies, and the early sign
- `ai`: `{ "helps", "breaks", "prompt", "check": [3 or 4 lines] }`. `prompt` is complete, with places to fill in as `[…]`, and makes AI ask back and test the idea hard instead of praising it.
- `law`: what to check before the first invoice. Name the region. Study material, not legal advice. 30 to 80 words.
- `jobs`: 2 to 5 role ids from `guides/roles/list.mjs`: jobs that teach this business while somebody else pays you
- `sources`: 3 to 5 entries `{ "title", "url", "why", "evidence" }`, evidence word for word from the page
