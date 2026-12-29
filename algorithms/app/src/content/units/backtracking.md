## The idea in one minute

Some questions ask for **every** answer: every subset, every ordering, every valid board. A loop over a few numbers cannot write those out, so you need a search. Backtracking is a depth-first search over the space of partial answers.

The brute force would build every complete candidate and check it at the end. Backtracking checks as it goes. It makes one choice, goes deeper, and the moment a partial answer breaks a rule it **gives up that branch** and tries the next choice. Abandoning a bad branch early is the whole advantage.

You pay with recursion depth and time proportional to the number of answers. In an interview, say that out loud: "The output itself is exponential, so the time is at least the size of the output."

## How it works: choose, explore, undo

Every backtracking solution is the same three steps, repeated in a loop:

1. **Choose** one option and add it to the shared `path`.
2. **Explore** by calling the function again with the new state.
3. **Undo** the choice (remove it from `path`) so the next option starts from the same state.

The shared `path` is the key idea. It is one list that is edited as the search goes down and climbs back up. Every branch sees the choices above it and nothing else.

```js
function dfs(state) {
  if (isAnswer(state)) {
    out.push([...path])   // copy it: path keeps changing
    return
  }
  for (const option of optionsFor(state)) {
    if (!isValid(option, state)) continue   // prune
    path.push(option)     // choose
    dfs(next(state, option))  // explore
    path.pop()            // undo
  }
}
```

### The decision tree

Draw the choices as a tree. Each edge is a choice, each node is a partial answer, and each leaf is a finished answer or a dead end. For subsets of `[1, 2]`, every level asks "in or out?":

```text
dfs(i=0, path=[])
├── include 1 -> path [1]
│   ├── include 2 -> path [1,2]   leaf: save [1,2]
│   └── exclude 2 -> path [1]     leaf: save [1]
└── exclude 1 -> path []
    ├── include 2 -> path [2]     leaf: save [2]
    └── exclude 2 -> path []      leaf: save []

4 leaves = 2² subsets
```

Count the leaves before you code. That number is the minimum amount of output, and so the minimum time.

## Variant 1: subsets (include or exclude)

Each item gets two branches. Recursing with `i + 1` both times walks down the array one item per level.

```js
function subsets(nums) {
  const out = []
  const path = []
  function dfs(i) {
    if (i === nums.length) {
      out.push([...path])
      return
    }
    path.push(nums[i])  // include nums[i]
    dfs(i + 1)
    path.pop()
    dfs(i + 1)          // exclude nums[i]
  }
  dfs(0)
  return out
}
```

## Variant 2: permutations (used flags)

Order matters and every item must appear once, so each level loops over **all** items and skips the ones already in the path. A `used` array is the cheapest way to check.

```js
function permute(nums) {
  const out = []
  const path = []
  const used = new Array(nums.length).fill(false)
  function dfs() {
    if (path.length === nums.length) {
      out.push([...path])
      return
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue
      used[i] = true
      path.push(nums[i])
      dfs()
      path.pop()
      used[i] = false
    }
  }
  dfs()
  return out
}
```

## Variant 3: combinations (start index, reuse allowed)

To pick a set with no repeats in a different order, each level may only look **forward**. Pass a `start` index. Passing `i` (not `i + 1`) into the recursion lets the same value be reused, as Combination Sum needs.

```js
function combinationSum(candidates, target) {
  const out = []
  const path = []
  function dfs(start, left) {
    if (left === 0) {
      out.push([...path])
      return
    }
    for (let i = start; i < candidates.length; i++) {
      if (candidates[i] > left) continue
      path.push(candidates[i])
      dfs(i, left - candidates[i])
      path.pop()
    }
  }
  dfs(0, target)
  return out
}
```

> **Note.** The `start` index also removes duplicate answers: `[2,3]` is only built as `2` then `3`, never `3` then `2`.

## Variant 4: grids (mark and restore)

On a board, the options are the four neighbours. To stop a path reusing a cell, mark the cell before leaving it and restore it after, even when a deeper call succeeded.

## Variant 5: counters as state (parentheses)

Here the state is two numbers: how many "(" and ")" you have placed. The rules become two `if` lines, so the search never enters an invalid prefix.

```js
function generateParenthesis(n) {
  const out = []
  function dfs(open, close, path) {
    if (path.length === 2 * n) {
      out.push(path)
      return
    }
    if (open < n) dfs(open + 1, close, path + '(')
    if (close < open) dfs(open, close + 1, path + ')')
  }
  dfs(0, 0, '')
  return out
}
```

Strings are immutable, so `path + '('` makes a new string per branch and no undo is needed.

## Pruning and duplicates

**Pruning** is any check that cuts a subtree before you enter it: a candidate too large for the remaining sum, a column already holding a queen. The answers do not change; the work does.

**Duplicates** appear when the input repeats values. After sorting, skip `sorted[i]` when it equals `sorted[i - 1]` and `i > start`. The `i > start` part keeps the second copy usable deeper in the same branch, so `[1, 1, 6]` still works, while two copies cannot start the same level.

## Worked example: Combination Sum on `[2, 3, 6, 7]`, target 7

The state is `(start, left)`: where we may pick from, and how much sum is still needed.

```text
dfs(0, 7)  path []
  pick 2 -> dfs(0, 5)  path [2]
    pick 2 -> dfs(0, 3)  path [2,2]
      pick 2 -> dfs(0, 1)  path [2,2,2]
        2 > 1, skip all          (dead end, no leaf saved)
      pick 3 -> dfs(1, 0)  path [2,2,3]   left = 0: save [2,2,3]
    pick 3 -> dfs(1, 2)  path [2,3]
      3 > 2 and later values too big (dead end)
  pick 3 -> dfs(1, 4)  path [3] ...
  pick 6 -> dfs(2, 1)  path [6]: 6 > 1, dead end
  pick 7 -> dfs(3, 0)  path [7]: save [7]

answers: [2,2,3], [7]
```

Undo at each return is what makes `pick 3` at the `[2,2]` level start from `[2,2]` and not from `[2,2,2]`.

## Complexity cheat sheet

| Problem | Leaves (answers) | Time | Space |
|---|---|---|---|
| Subsets of n | 2ⁿ | O(n · 2ⁿ) | O(n) stack |
| Permutations of n | n! | O(n · n!) | O(n) stack |
| Combinations of k from n | C(n, k) | O(k · C(n, k)) | O(k) stack |
| Letter combinations | up to 4ⁿ | O(n · 4ⁿ) | O(n) stack |
| Word search, grid m × n, length L | none (one answer) | O(m · n · 4ᴸ) | O(L) stack |
| N-Queens | valid boards | O(n!) upper bound | O(n) |

Space counts only the recursion stack and the shared path. The output is extra and usually the largest term.

## Common mistakes

- **Forgetting to undo.** The sibling branch then starts from leftovers. Every `push` needs a matching `pop` on the same level.
- **Saving the path without copying it.** `out.push(path)` stores a reference, and every saved answer ends up as the final, empty path. Use `[...path]` or `path.slice()`.
- **Off-by-one on the start index.** `i` allows reuse, `i + 1` forbids it. Pick the one the problem states.
- **Restoring too early.** In grid search, restore the cell after the recursive calls, not before, or the other directions see a free cell that is still in use.
- **Duplicate answers from unsorted input.** Sort first, then skip equal neighbours at the same level.
- **Treating an empty input as an answer.** Letter combinations of `""` should return `[]`, not `[""]`.

## How to spot it in an interview

- The question says **"all", "every", "list all", "generate all"** and the answer is a list of arrangements or sets.
- The input is small (n ≤ 10 or so). Exponential time is acceptable only because the output is exponential too.
- A puzzle with rules checked as you place pieces (queens, sudoku, parentheses, word on a board).
- The answer can be built one decision at a time and each decision can be reverted.

## What to say while solving

1. "Each answer is a sequence of choices. I'll draw the decision tree: each level is one decision, each leaf is one answer."
2. "I'll keep one shared path, push a choice, recurse, then pop it, so every branch starts from the same state."
3. "Prune any branch that already breaks a rule, so the search skips dead subtrees."
4. "Output size is 2ⁿ for subsets or n! for permutations, so that is the lower bound on time, and I can't do better than that when I must print every answer."
5. "For duplicates I'll sort the input and skip equal values at the same level."
