## The idea in one minute

Some problems have two things that change at once: a row and a column in a grid, or a position in one string and a position in another. A **2D table** gives every pair its own cell. Each cell answers a smaller version of the question: "paths to this cell", "edits to turn this prefix into that prefix", "best value with this many items and this capacity".

The brute force for these problems tries every path or every alignment, which grows exponentially. The table has only `rows × columns` cells, and each cell is filled from its neighbours, so each sub-question is solved once.

Do the same three steps as 1D DP, with two indexes:

1. **Name the cell.** "`dp[i][j]` is the answer for the first `i` letters of `a` and the first `j` letters of `b`."
2. **Write the rule** for one cell, using cells above, left, or diagonal.
3. **Fill the edges first.** The row and column with no predecessor are the base cases.

## How it works: grid paths

Count paths to each cell of a 3 × 4 grid when you may move only right or down. Every cell is the sum of the cell above and the cell to its left.

```text
              col 0  col 1  col 2  col 3
row 0           1      1      1      1      <- only one way along the top edge
row 1           1      2      3      4
row 2           1      3      6     10      <- answer: dp[2][3] = 10

dp[i][j] = dp[i-1][j] + dp[i][j-1]
```

The edges are all 1 because there is only one way to walk along them. Every other cell gets its value from the two cells it could have come from.

## How it works: two strings

For two strings you need a table with one extra row and column for the empty prefix. Row `i` is the first `i` letters of `a`, column `j` the first `j` letters of `b`. Here is LCS for `a = "abc"` and `b = "bd"`:

```text
             ""   b    bd
    ""        0    0     0
    a         0    0     0
    ab        0    1     1
    abc       0    1     1      <- answer: 1 (the letter b)
```

```js
const m = a.length, n = b.length
const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
for (let i = 1; i <= m; i++) {
  for (let j = 1; j <= n; j++) {
    if (a[i - 1] === b[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1
    else dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
  }
}
return dp[m][n]
```

The `i - 1` and `j - 1` in the code are the letters the cell is about. The cell is in row `i` of the table, but the letter is at index `i - 1`, because row 0 is the empty prefix.

## Variant 1: grid minimum

Minimum Path Sum uses the same shape, with a cost instead of a count. The cheapest way into a cell is its own cost plus the cheaper neighbour above or to the left. The first row and column have only one neighbour each, so they are handled first.

```js
dp[i][j] = grid[i][j] + Math.min(dp[i - 1][j], dp[i][j - 1])
```

Maximal Square uses a different neighbour rule: the largest square ending at a cell is `1 +` the smallest of the three cells above, to the left, and diagonally up-left.

```js
if (matrix[i - 1][j - 1] === '1') {
  dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
}
```

## Variant 2: edit distance

Edit distance has three choices when the current letters differ, one for each neighbour:

```text
            diagonal   replace the letter (dp[i-1][j-1])
            above      delete a letter of a (dp[i-1][j])
            left       insert a letter into a (dp[i][j-1])
```

When the letters match, nothing is needed and the cell copies the diagonal. The first row and column are the cost of building a prefix from nothing (insert all) or deleting a prefix (delete all).

## Variant 3: knapsack, 0/1 versus unbounded

The knapsack table is `items × capacity`. Row `i` says: best value using the first `i` items with capacity `c`.

```text
weights 1, 3, 4   values 15, 20, 30   capacity 4

cap:           0    1    2    3    4
no items       0    0    0    0    0
item 1 (1,15)  0   15   15   15   15
item 2 (3,20)  0   15   15   20   35    <- 35 = item 1 + item 2 (weight 4)
item 3 (4,30)  0   15   15   20   35    <- 30 alone is worse than 35
```

Each cell has two options: skip the item (copy the cell above) or take it (the value of the item plus the cell above at `c - weight`).

```js
dp[i][c] = Math.max(dp[i - 1][c], dp[i - 1][c - w] + v)
```

To save space, keep one row. The loop order decides the variant:

```js
// 0/1: each item once. Capacity goes DOWN, so best[c - w] is still the old row.
for (let c = capacity; c >= w; c--) best[c] = Math.max(best[c], best[c - w] + v)

// Unbounded (coin change): an item may repeat. Capacity goes UP, so best[c - w] already includes this item.
for (let c = w; c <= capacity; c++) best[c] = Math.max(best[c], best[c - w] + v)
```

The two loops differ by one direction, and that changes whether an item can be used twice. Interviewers often ask for this difference directly.

## Variant 4: counting, not best

Coin Change II counts combinations. Here the table holds counts, and each cell adds the ways from before the coin, instead of taking a maximum. Coins go on the outside so that each set of coins is counted once in order, and amounts go up so that a coin can repeat.

```js
const ways = new Array(amount + 1).fill(0)
ways[0] = 1
for (const c of coins) {
  for (let a = c; a <= amount; a++) ways[a] += ways[a - c]
}
return ways[amount]
```

## Worked example: LCS of "abc" and "bd"

Walk the table row by row, reading each cell from its neighbours.

```text
i=1 (a)  j=1 (b): 'a' != 'b'  -> max(dp[0][1]=0, dp[1][0]=0) = 0
i=1 (a)  j=2 (d): 'a' != 'd'  -> max(dp[0][2]=0, dp[1][1]=0) = 0
i=2 (b)  j=1 (b): 'b' == 'b'  -> dp[1][0] + 1 = 1           match!
i=2 (b)  j=2 (d): 'b' != 'd'  -> max(dp[1][2]=0, dp[2][1]=1) = 1
i=3 (c)  j=1 (b): 'c' != 'b'  -> max(dp[2][1]=1, dp[3][0]=0) = 1
i=3 (c)  j=2 (d): 'c' != 'd'  -> max(dp[2][2]=1, dp[3][1]=1) = 1

answer: dp[3][2] = 1
```

The match at `i=2, j=1` is the only place the count goes up. Every other cell carries the best value forward from above or from the left.

## Complexity cheat sheet

| Problem shape | Time | Space |
|---|---|---|
| Grid paths or grid cost | O(m × n) | O(m × n), O(n) with one row |
| Two strings (LCS, edit distance) | O(m × n) | O(m × n), O(min(m, n)) with rolling rows |
| 0/1 knapsack | O(items × capacity) | O(capacity) with one row |
| Unbounded coin change | O(coins × amount) | O(amount) |
| Square of 1s | O(m × n) | O(m × n) |

## Common mistakes

- **Shared rows.** `new Array(n).fill([])` makes every row the same array, so writing one row changes them all. Use `Array.from` with a function.
- **Off-by-one between table and string.** Row `i` is about `a[i - 1]`. Mixing the two gives wrong answers that look almost right.
- **Missing base row or column.** Edit distance and LCS need the empty-prefix row and column filled before the loop.
- **Wrong loop direction.** Knapsack downwards for 0/1, upwards for unbounded. Using the wrong one silently changes the problem.
- **Counting the same thing twice.** Coin Change II loops coins outside, so orderings are not counted twice. Swapping the loops counts sequences.
- **Forgetting the zero.** Target Sum with zeros: each zero doubles the count, which the table handles only if you do not skip zero items.
- **Reading a cell before it is filled.** Fill rows top to bottom and columns left to right, so above, left and diagonal are ready.

## How to spot it in an interview

- "Paths in a grid", "moves only right or down": a grid table.
- "Turn one string into another", "longest common", "how similar": a two-string table.
- "Pick items with a weight limit": knapsack, and ask whether items can repeat.
- "Count the ways to make a total with coins": a counting table, with coins on the outside loop.
- "Largest block of 1s" or "largest square": the min-of-three-neighbours rule.

## What to say while solving

1. "The brute force tries every path or alignment, which is exponential. A table of pairs lets each sub-question be solved once."
2. "`dp[i][j]` means ... I need the empty-prefix row and column as base cases."
3. "Each cell depends on the cell above, to the left, or diagonal, so I fill row by row."
4. "This is O(m × n) time. Every row only reads the row above, so one row is enough: O(n) space."
5. Edge cases: empty strings or grids, one row or one column, zero capacity, and all cells equal.
