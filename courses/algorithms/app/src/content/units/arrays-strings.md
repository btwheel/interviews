## The idea in one minute

An array is the most common container in interviews. It stores values side by side in memory, so you can jump to any position in one step. A string is a sequence of characters, and most string questions reduce to array questions: read each character, compare, count, or rewrite.

Most array solutions do one of three things. They **scan** once from left to right, they **scan from both ends**, or they **write** results into a new position while reading the old one. This unit teaches the first and third. Two pointers, which use the scan from both ends, get their own unit.

## How an array is stored

An array is one block of memory with equal-sized slots. Each slot has an index, and the address of slot `i` is the start address plus `i` times the slot size. That arithmetic is why indexing is O(1): the computer does not search, it computes.

```text
index:   0     1     2     3     4
value:  [ 7 ] [ 1 ] [ 5 ] [ 3 ] [ 6 ]
address: 1000  1008  1016  1024  1032     (each slot 8 bytes apart)

arr[3]  ->  1000 + 3 * 8 = 1024  ->  value 3    (one step)
```

Because the slots are next to each other, reading the whole array in order is fast: each step is O(1) and the total is O(n).

## Insert and delete cost

Inserting or deleting in the middle means moving every item after that point, one slot at a time.

```text
delete index 1 from [7, 1, 5, 3, 6]

shift left:  [7, 5, 3, 6, 6]   <- 3 moves (indexes 2, 3, 4 each move left)
set last:    [7, 5, 3, 6]      length is now 4
```

Removing at the end is O(1). Removing at index 0 costs O(n). In interviews, if you need to delete many items, do not delete them one by one from the middle. Use a write pointer instead (below).

## Dynamic arrays

JavaScript arrays and Python lists are **dynamic**: they grow when you `push` or `append`. Behind the scenes they keep a block with some free room. A push writes into a free slot, which is O(1). When the room runs out, the runtime allocates a bigger block and copies everything: that copy is O(n), but it happens rarely, so the amortized cost of push is O(1).

You do not need to know the growth factor to use this. You do need to know that `unshift` and `insert(0, x)` shift every item and cost O(n).

## Strings are immutable

A string cannot be changed in place. `s[0] = "x"` fails in Python with a `TypeError`. In JavaScript it is silently ignored in sloppy mode and throws in strict mode. Every "change" creates a new string.

That has a cost. Building a string with `+=` in a loop creates a new copy on each step, which is O(n²) in total for n characters in some engines. The fix is to collect pieces in an array and join them once.

```js
// Slow in a loop: each += may copy the whole string again
let out = ''
for (const c of chars) out += c

// Fast: collect the pieces, join once at the end
const parts = []
for (const c of chars) parts.push(c)
const result = parts.join('')
```

```py
# Python: "".join(list) is the idiom; the same rule applies
parts = []
for c in chars:
    parts.append(c)
result = "".join(parts)
```

## The write pointer: in-place rewrites

Many in-place problems use two indexes. `read` walks the whole array. `write` marks the next slot that should receive a kept value. Everything before `write` is final; everything from `write` to the end is free to overwrite.

```text
Move zeroes in [0, 1, 0, 3, 12]    read walks, write marks the next free slot

start:   [0, 1, 0, 3, 12]   read=0 (0: skip)   write=0
read=1:  value 1, keep       -> nums[0] = 1     write=1
read=2:  value 0, skip
read=3:  value 3, keep       -> nums[1] = 3     write=2
read=4:  value 12, keep      -> nums[2] = 12    write=3
fill:    nums[3] = 0, nums[4] = 0
result:  [1, 3, 12, 0, 0]
```

The read pointer always moves forward, so the scan is O(n). The write pointer never passes the read pointer, so no kept value is lost. This pattern also removes duplicates from a sorted array and filters any array in place.

## 2D arrays

A grid is an array of rows. `grid[r][c]` reads row `r`, then column `c`. The row count is `grid.length` and the column count is `grid[0].length`. Walking every cell is two nested loops: O(rows × cols).

```text
grid = [ [1, 2, 3],      rows = 2, cols = 3
         [4, 5, 6] ]

grid[1][2]  -> 6        row 1, column 2
```

A common mistake is to swap the indexes. Rows come first in `grid[r][c]`. Also remember that in JavaScript and Python you can make a jagged array where rows have different lengths, so `grid[0].length` is only safe when every row has the same size.

## Character codes

A character has a numeric code. `"a"` is 97 and `"A"` is 65 in JavaScript (`charCodeAt`) and Python (`ord`). Subtracting `ord("a")` turns a letter into an index from 0 to 25. This lets you count letters in a plain array of 26 counters instead of a Map.

```js
const counts = new Array(26).fill(0)
for (const c of word) counts[c.charCodeAt(0) - 97]++
```

```py
counts = [0] * 26
for c in word:
    counts[ord(c) - ord("a")] += 1
```

## Variants and sub-patterns

### Track the best so far

When the answer is "the best value over the array", keep the best so far and update it in the same scan. Best Time to Buy and Sell Stock keeps the lowest price so far and the best profit so far.

```js
let minPrice = Infinity
let best = 0
for (const p of prices) {
  minPrice = Math.min(minPrice, p)
  best = Math.max(best, p - minPrice)
}
```

### Copy versus in-place

Some problems say "modify the array in place". Then the answer is what the array holds after the call, and the solution returns nothing. Others return a new array. A new array costs O(n) extra space; in-place usually keeps the space at O(1). Ask which one the problem wants.

## Worked example: Merge Sorted Array

Merge `nums2 = [2, 5, 6]` into `nums1 = [1, 2, 3, 0, 0, 0]` where the first 3 slots are used and the last 3 are free. Fill from the **end** so no value gets overwritten before it is read.

| step | i (nums1) | j (nums2) | k (write) | compare | write this value |
|---|---|---|---|---|---|
| 1 | 2 (3) | 2 (6) | 5 | 3 vs 6 | 6 |
| 2 | 2 (3) | 1 (5) | 4 | 3 vs 5 | 5 |
| 3 | 2 (3) | 0 (2) | 3 | 3 vs 2 | 3 |
| 4 | 1 (2) | 0 (2) | 2 | 2 vs 2 | 2 (from nums2) |

Now nums2 is used up (j is -1), so the loop stops. The values left at indexes 0 and 1 (1 and 2) were already in the right place.

Result `[1, 2, 2, 3, 5, 6]`. Filling from the front would overwrite `nums1[3]` before reading it. Filling from the back is O(m + n) time and O(1) extra space.

## Complexity cheat sheet

| Operation | Time | Notes |
|---|---|---|
| Read or write `arr[i]` | O(1) | index arithmetic |
| Scan the whole array | O(n) | one loop |
| `push` / `pop` at the end | O(1) amortized | dynamic growth |
| `insert` / `shift` at index 0 | O(n) | every item moves |
| Delete in the middle | O(n) | shift, or use a write pointer |
| Concatenate in a loop | O(n²) | copies each time; use join |
| Walk a grid of r rows and c cols | O(r · c) | two nested loops |

## Common mistakes

- **Off-by-one at the end.** `for (let i = 0; i <= n; i++)` reads `arr[n]`, which is `undefined` in JavaScript. Use `i < n`.
- **Mutating while iterating.** Removing items from an array inside `for...of` skips elements. Use a write pointer or iterate backwards.
- **Overwriting before reading.** In a merge into the same array, fill from the end.
- **Empty input.** `arr[0]` on an empty array is `undefined`; `Math.max(...[])` is `-Infinity`. Check `length` first.
- **Quadratic strings.** Building a long string with `+=` in a loop, then wondering why it is slow.
- **Swapped grid indexes.** `grid[c][r]` when you meant `grid[r][c]`.
- **Shared references.** `const row = new Array(3).fill([])` gives three names for one array. Build each row with its own literal.
- **Sorting in place by accident.** `arr.sort()` changes the array and sorts strings lexicographically, so `[10, 9, 1].sort()` gives `[1, 10, 9]`.

## How to spot it in an interview

- "Rearrange in place", "remove", "move to the end", "keep the order" suggest a write pointer.
- "Merge two sorted arrays" suggests filling from the back.
- "Longest common prefix", "reverse words" and "palindrome" suggest a scan with a compare step.
- "Matrix", "grid", "rows and columns" suggest nested loops with clear `r` and `c` names.
- If the answer must use O(1) extra space, avoid building a new array; ask whether you may modify the input.

## What to say while solving

1. "The input has n items. The brute force checks every pair or subarray, so O(n²) time."
2. "I can make one pass and keep the best value or a count so far. That is O(n) time and O(1) extra space."
3. "For an in-place rewrite I'll use a write pointer: the read pointer scans, and kept values go to the write slot."
4. "Strings are immutable, so I'll collect pieces and join at the end, not add characters in a loop."
5. "Edge cases: empty array, one item, all equal, all zeros, and the last index."
