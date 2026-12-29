# Writing a unit

Each unit is two files in `src/content/units/`:

- `<id>.ts` exports `unit: Unit` (types in `src/types.ts`).
- `<id>.md` is the lesson (Markdown, starts at `##`, no `#` title).

The model to copy is `hashing.ts` and `hashing.md`: same depth, same tone, same field shapes.
`id`, `title`, `phase` and `prereqs` must match `src/content/curriculum.ts` exactly.

## Audience and tone

The learner writes JavaScript and TypeScript daily and is new to algorithms. Plain English, short
sentences, active voice. Teach every term before using it. No emoji, no hype words. Explain *why* a
trick works, not only what it does.

## Lesson (`<id>.md`), 120-220 lines

Sections, in this order (skip one only if it truly does not apply):

1. `## The idea in one minute`: the problem the technique solves, the brute force it replaces.
2. `## How it works` (rename to fit, e.g. "How a heap is stored"): mechanics, with at least one
   ```text diagram (ASCII arrays, pointers, trees, graphs, tables of state per step).
3. One or more sections for the variants or sub-patterns of the unit, each with a short ```js snippet.
4. `## Worked example`: a step-by-step trace on a concrete input, as a text table or list.
5. `## Complexity cheat sheet`: a Markdown table.
6. `## Common mistakes`: bullet list of real bugs (off-by-one, empty input, overflow, mutation...).
7. `## How to spot it in an interview`: wording and constraints that signal this pattern.
8. `## What to say while solving`: a numbered talk track (brute force, improvement, complexity, edge cases).

Code fences: `js`, `ts`, `py` or `text`. Use `>` blockquotes starting with a bold word for notes.

## Unit fields

- `icon`: one of `clock array hash loop pointers window sum stack search sort link ranges tree bst heap trie branch graph order merge route span greedy grid layers bits calc text range`.
- `summary`: one sentence. `why`: 2-3 sentences on why it matters and which later units use it.
- `outcomes`: 4-5 skills the learner can show after the unit.
- `signals`: 4-6 "when you see X, think Y" lines.
- `terms`: 6-10 technical terms with `tr` (Turkish translation) and a plain `meaning`.
- `template`: the reusable code skeleton in `js` and `py`.
- `complexity`: 4-6 rows.
- `resources`: 4-7 items. Only real, stable pages: VisuAlgo (`https://visualgo.net/en/...`),
  Tech Interview Handbook (`https://www.techinterviewhandbook.org/algorithms/<topic>/`),
  CP-Algorithms (`https://cp-algorithms.com/...`), USACO Guide (`https://usaco.guide/...`),
  GeeksforGeeks articles, MDN, Python docs, NeetCode (`https://neetcode.io/roadmap`), and YouTube videos
  you are sure exist (freeCodeCamp, Abdul Bari, William Fiset, NeetCode, MIT OpenCourseWare 6.006,
  Back To Back SWE, Reducible, Michael Sambol). Never guess a URL: `npm run links -- <id>` checks
  every one, and any that fail must be removed or replaced.
- `problems`: 6-9 runnable problems (see below), ordered easy to hard.
- `practice`: 8-14 extra external problems not in `problems`, mostly LeetCode, plus HackerRank,
  Codewars and CSES where they fit. LeetCode `slug` is the URL part after `/problems/`.
  HackerRank `slug` is the part after `/challenges/`. Codewars `slug` is the kata slug. CSES `slug` is
  the task number. Never use LeetCode premium problems (the checker flags them).
  Put `difficulty` as the site rates it.
- `lists`: tag problems and practice items that are on Blind 75 (`blind75`), NeetCode 150
  (`neetcode150`), Grind 75 (`grind75`), LeetCode Top Interview 150 (`top150`) or the HackerRank
  Interview Preparation Kit (`hackerrank-kit`). Only tag what you know is on the list.
- `quiz`: 5-6 multiple-choice questions, `answer` is the 0-based index of the right option.

## Problems

```ts
{
  id: 'kebab-case-unique',          // unique across all units
  title: 'Two Sum',
  difficulty: 'easy',
  pattern: 'Complement lookup',     // 2-4 words
  source: { site: 'LeetCode', slug: 'two-sum' },   // or { site: 'Classic' } for textbook problems
  lists: ['blind75'],
  statement: 'Markdown. Restate in your own words (never copy the site text). Include one example and constraints.',
  fn: 'twoSum',                     // camelCase; the same name is used in JS, TS and Python
  params: [{ name: 'nums', type: 'number[]' }, { name: 'target', type: 'number' }],
  returns: 'number[]',
  tests: [{ args: [[2, 7, 11, 15], 9], expected: [0, 1] }, ...],
  hints: ['progressive hint 1', 'hint 2', 'hint 3'],
  solution: { js: String.raw`...`, py: String.raw`...` },
  explanation: 'Markdown: why it works, alternatives, trade-offs.',
  complexity: { time: 'O(n)', space: 'O(n)' },
}
```

Value types: `number string boolean number[] string[] boolean[] number[][] string[][] ListNode TreeNode ListNode[] any`.

- `ListNode` arguments and results are written as plain arrays in tests (`[1,2,3]`); the runner builds
  and reads the linked list.
- `TreeNode` arguments and results are LeetCode level-order arrays with `null` gaps (`[3,9,20,null,null,15,7]`).
- When LeetCode passes a node (for example Lowest Common Ancestor), take the node's value instead and
  say so in the statement.
- Grids of characters are `string[][]`, e.g. `[["1","0"],["0","1"]]`.
- In-place problems: set `inPlace: <arg index>`; the runner compares that argument after the call.
  The solution returns nothing.
- `compare`: `'exact'` (default), `'unordered'` (outer order free), `'unordered-deep'` (order free at
  every level, for subsets, groups, permutations), `'float'` (1e-5 tolerance), `'custom'` with
  `checker: String.raw\`(args, out) => boolean\`` written in JavaScript, for problems with many valid
  answers (any valid topological order, any valid split). `args` are the test's plain arguments and
  `out` is the plain result.
- Design problems: `kind: 'class'`, `fn` is the class name, `params` are the constructor parameters,
  `methods` lists every method with params and `returns` (`'void'` allowed). Tests use the LeetCode
  form: `args: [["MinStack","push","getMin"], [[],[-2],[]]]`, `expected: [null,null,-2]`.
- 5-8 tests per problem: the example, edge cases (empty, single item, duplicates, negatives, all
  equal), and one bigger case. Add `note` to explain an edge case. Work out every expected value by
  hand; the verifier runs your reference solutions on them.
- Solutions: idiomatic, readable, optimal. JS solutions may use the provided `Heap` class
  (`new Heap((a, b) => a - b)`, `push`, `pop`, `peek`, `size`, `isEmpty()`) and `ListNode`/`TreeNode`.
  Python solutions may use the standard library (`heapq`, `collections`, `bisect`, `functools`), which
  is already imported. Never use backticks or `${` inside solution code (it is inside a template literal).
  No `console.log` or `print`.

## Checks

```bash
node tools/verify.mjs <id>     # every JS and Python solution must pass every test
node tools/links.mjs <id>      # every link must resolve; fix or remove failures
```

Both must end clean before a unit counts as done.
