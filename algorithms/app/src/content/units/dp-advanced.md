## The idea in one minute

Dynamic programming (DP) solves a problem by solving its smaller pieces once and remembering the answers. The earlier DP units used a single index or a grid. Advanced DP uses the same idea with three different kinds of state:

- a **node** of a tree (tree DP),
- a **range** of an array (interval DP),
- a **set** of items already used, stored as a bitmask (bitmask DP).

The brute force for each is an exponential search over all orders or all choices. DP replaces it with a table. The hard part is always the same: pick a state that makes the sub-problems **independent**, so one table entry never depends on how it was reached.

> **Rule of thumb.** Write the state in one sentence first ("the best value in the subtree of node v if v is robbed") before you write any code.

## How it works: the state decides everything

Each advanced DP has a shape. Pick the one that matches your problem.

```text
Tree DP        state = one node            recurrence uses its children
Interval DP    state = a range [l, r]      recurrence tries a split point k inside it
Bitmask DP     state = (set, last item)    recurrence adds one unused item
String DP      state = (i, j) prefixes     recurrence looks at the last character
```

For interval DP, the table is filled by **length**, shortest first, so every smaller range is ready when a bigger one needs it:

```text
nums = [1, 2, 3] padded to [1, 1, 2, 3, 1]

length 2: dp[0][2], dp[1][3], dp[2][4]    (one balloon inside)
length 3: dp[0][3], dp[1][4]              (two balloons inside)
length 4: dp[0][4]                        (the whole array)

the answer is dp[0][4]; each entry uses only shorter entries
```

For a tree there is no table: post-order recursion gives every child its answer before the parent needs it.

## Tree DP: take or skip

A tree has no cycles, so a parent and its children can be handled together. In House Robber III each node returns two numbers:

```text
            3                     node 3 returns [take, skip]
           / \                    take = value + both children's skip
          2   3                   skip = best(left) + best(right)
           \   \
            3   1
```

Leaves return `[value, 0]`. A parent that is robbed needs both children skipped. A parent that is skipped lets each child choose its better option. Two values per node is the smallest state that keeps the choices independent.

## Interval DP: think about the last one

Some problems are about order: the cost of one step depends on what is still standing around it. Burst Balloons, and its cousin cutting a stick, are like that. The useful trick is to choose the **last** item to be removed inside a range:

```js
// dp[l][r] = best for everything strictly between walls l and r
for (let k = l + 1; k < r; k++) {
  // k is burst last: its neighbours are the walls l and r
  best = Math.max(best, dp[l][k] + dp[k][r] + a[l] * a[k] * a[r])
}
```

Why does this work? When k is the last to go, the two sides of it cannot affect each other, because k blocks them off. So each side is a separate sub-problem.

## Bitmask DP: sets as numbers

A bitmask stores a set in an integer. Bit i is 1 when item i is in the set:

```text
items used = {0, 2, 3}   mask = 1101 in binary = 13
1 << i      sets bit i   (1 << 2) = 4
mask & (1 << i)          non-zero when item i is in mask
mask | (1 << i)          the mask with item i added
```

The state is `(mask, last)`. The future cost depends on which items are used and where you are standing, not on the order you used to get there. With n items that is 2ⁿ masks times n ends. Keep the table as one array per mask.

```js
for (let mask = 1; mask <= full; mask++)
  for (let last = 0; last < n; last++)
    for (let next = 0; next < n; next++)
      if (!(mask & (1 << next))) relax(mask | (1 << next), next)
```

Masks are processed in increasing order. Adding a bit always makes the number bigger, so every smaller mask is final before it is extended.

## LIS with counts and with binary search

The O(n²) LIS table keeps the length of the longest subsequence ending at each index. Counting them needs one more number per index: how many subsequences reach that length. Ties add counts.

The O(n log n) version, patience sorting, keeps `tails[k]`: the smallest value that ends an increasing subsequence of length k+1. For each new value, binary search for the first tail that is at least as big and replace it. The length of `tails` is the LIS length. Note that `tails` is not itself an answer; it only has the right length.

## String DP: prefixes of two strings

Matching problems use a table `dp[i][j]` for the first i characters of the text and the first j characters of the pattern. Two rules are enough:

```js
// wildcard: '*' matches nothing (dp[i][j-1]) or one more character (dp[i-1][j])
// regex:    'x*' matches zero copies (dp[i][j-2]) or one more copy (dp[i-1][j])
```

Fill the first row with the empty text. Only a star-only pattern can match the empty text, and the first row shows it.

## Worked example: Burst Balloons on [3, 1, 5]

Pad to `a = [1, 3, 1, 5, 1]`. The 1s at both ends are the walls. Fill the table by length:

```text
a = [1, 3, 1, 5, 1]     indices 0..4

length 2:  dp[0][2] = 1*3*1 = 3       dp[1][3] = 3*1*5 = 15     dp[2][4] = 1*5*1 = 5
length 3:  dp[0][3] = 30              dp[1][4] = 30
length 4:  dp[0][4] = 35
```

Take `dp[0][4]`, the whole array. Its best last balloon is the 5 at index 3: `dp[0][3] + dp[3][4] + a[0]*a[3]*a[4] = 30 + 0 + 5 = 35`. The three-balloon case `[3, 1, 5, 8]` in the verifier expects 167.

## Complexity cheat sheet

| Pattern | Time | Space |
|---|---|---|
| Tree DP (one value pair per node) | O(n) | O(h) recursion |
| LIS count (O(n²) table) | O(n²) | O(n) |
| LIS with binary search (patience) | O(n log n) | O(n) |
| Interval DP over n items | O(n³) | O(n²) |
| Bitmask DP, n items | O(2ⁿ · n²) | O(2ⁿ · n) |
| Two-string matching, lengths m and n | O(m · n) | O(m · n), or O(n) with rows |

## Common mistakes

- **Wrong order of filling.** Interval DP must fill by length. Filling by left index alone reads entries that are not computed yet.
- **Forgetting the walls.** In Burst Balloons, padding with 1 on both sides is required. Without it the edge balloons have no neighbours.
- **Mixing the star rules.** A wildcard `*` matches any run. A regex `*` repeats only the character before it.
- **Empty inputs.** An empty string matches an all-star pattern but no other pattern. A tree of `[]` has answer 0.
- **Bitmask overflow.** `1 << n` is a 32-bit operation in JavaScript, so n must stay below 31 for this method. Here n is at most 12.
- **Duplicate subtrees in the search.** Equal bucket sums in partition problems produce the same state. Skip the copy or the search explodes.
- **Sort direction for envelopes.** Equal widths must be sorted by height descending, or two of them can join the same chain.

## How to spot it in an interview

- "Adjacent nodes" on a tree, and "take or skip" wording: tree DP with two values per node.
- "The cost depends on the neighbours at the moment you remove it": interval DP, think about the last one.
- "Visit every item once" with n about 20 or less: bitmask DP, and say the 2ⁿ bound out loud.
- "Count the longest" plus "strictly increasing": LIS, with a count, or with binary search for the length.
- Two strings with `?`, `*` or `.` in one of them: a two-index table over prefixes.

## What to say while solving

1. "The brute force tries every order or every choice, which is exponential. I want to remember answers for smaller pieces."
2. "The state is ..." (say it in one sentence, for example "the best value of the range between walls l and r").
3. "The transition picks the last item k, so the two sides are independent. The answer is dp[0][n-1]."
4. "Fill the table by increasing length so each entry only reads smaller ones."
5. "This costs O(n³) time and O(n²) space. With n at most 300 that is fine."
6. "Edge cases: empty input, one item, all equal values, zeros, and the walls."
