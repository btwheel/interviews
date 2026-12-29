## The idea in one minute

Dynamic programming (DP) is recursion that remembers. Many recursive solutions ask the same smaller question again and again. Fibonacci's `fib(5)` calls `fib(3)` twice, and `fib(3)` is computed from scratch both times. The brute force tree grows exponentially, but there are only `n` distinct sub-questions. DP solves each one once, stores the answer, and reuses it.

Doing this well needs three steps, in this order:

1. **Define the state in words.** For example: "`dp[i]` is the most money I can rob from the first `i` houses."
2. **Write the recurrence.** The formula that gives `dp[i]` from smaller entries.
3. **Pick the base cases and the fill order.** The entries you know without a formula, and the order that makes each entry ready when you need it.

If you cannot say what `dp[i]` means in one sentence, do not write code yet.

## How it works: three versions of the same recurrence

Take the Fibonacci numbers, where `f(n) = f(n-1) + f(n-2)`, with `f(0) = 0` and `f(1) = 1`.

```text
Plain recursion: f(5)
                 f(5)
               /      \
            f(4)       f(3)
           /    \     /    \
        f(3)   f(2) f(2)   f(1)
        /  \
     f(2)  f(1)

f(3) is computed twice, f(2) three times. Work grows like 2^n.
```

**Top-down memo** keeps the recursion but stores each answer the first time:

```js
const memo = new Map()
function fib(n) {
  if (n < 2) return n
  if (memo.has(n)) return memo.get(n)
  const v = fib(n - 1) + fib(n - 2)
  memo.set(n, v)
  return v
}
```

**Bottom-up table** drops the recursion and fills from the base cases upward:

```text
index:  0   1   2   3   4   5
dp:     0   1   1   2   3   5      each entry = the two before it
```

```js
const dp = new Array(n + 1).fill(0)
dp[1] = 1
for (let i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2]
return dp[n]
```

**Rolling variables** notice that each row only uses the last two:

```js
let prev = 0, cur = 1          // fib(0), fib(1)
for (let i = 2; i <= n; i++) [prev, cur] = [cur, prev + cur]
return n === 0 ? 0 : cur
```

## Variant 1: take it or skip it

House Robber is the standard example. For house `i` you have two choices, and each one tells you what you can use before it:

```text
nums = [2, 7, 9, 3, 1]

prev2 = best with houses before i-1 (may rob i-2)
prev1 = best with houses before i   (may rob i-1)
cur   = max(prev1, prev2 + nums[i])   skip house i, or rob it after i-2

i  nums[i]  prev2  prev1  cur
-  -        0      0      -
0  2        0      0      2
1  7        0      2      7
2  9        2      7      11
3  3        7      11     11
4  1        11     11     12   <- answer
```

```js
let prev2 = 0, prev1 = 0
for (const x of nums) {
  const cur = Math.max(prev1, prev2 + x)
  prev2 = prev1
  prev1 = cur
}
return prev1
```

## Variant 2: minimum or count over amounts

Coin Change fills a table over amounts. Each amount `a` picks the last coin `c` it used, and the fewest coins for `a` is `1 +` the fewest for `a - c`.

```text
coins = [1, 3, 4], amount 6

a:       0  1  2  3  4  5  6
fewest:  0  1  2  1  1  2  2
                         ^ from 3 (3+3): 1 + fewest[3] = 2
                            the greedy answer, 4+1+1, is 3 coins
```

```js
const dp = new Array(amount + 1).fill(Infinity)
dp[0] = 0
for (let a = 1; a <= amount; a++) {
  for (const c of coins) {
    if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1)
  }
}
return dp[amount] === Infinity ? -1 : dp[amount]
```

## Variant 3: split a string into pieces

Decode Ways and Word Break both ask about prefixes of a string. The table is indexed by how many characters are used so far. For "226" the prefixes give 1, 1, 2 and 3 ways: "BBF", "VF" and "BZ" are the three decodings of the whole string.

```js
// Word Break: ok[i] is true if s[0..i) can be split into dictionary words
const ok = new Array(s.length + 1).fill(false)
ok[0] = true
for (let i = 1; i <= s.length; i++) {
  for (let j = 0; j < i; j++) {
    if (ok[j] && words.has(s.slice(j, i))) { ok[i] = true; break }
  }
}
return ok[s.length]
```

## Variant 4: best ending here

Longest Increasing Subsequence stores, for each index, the best run that ends exactly at that index. The answer is the best of all of them, not the last one.

```js
const dp = new Array(nums.length).fill(1)     // a single item always counts
for (let i = 0; i < nums.length; i++) {
  for (let j = 0; j < i; j++) {
    if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1)
  }
}
return Math.max(...dp)
```

Maximum Product Subarray needs two values per index, because a negative number swaps the largest and smallest product:

```js
let hi = nums[0], lo = nums[0], best = nums[0]
for (let i = 1; i < nums.length; i++) {
  const x = nums[i]
  const a = hi * x, b = lo * x
  hi = Math.max(x, a, b)
  lo = Math.min(x, a, b)
  best = Math.max(best, hi)
}
return best
```

## Worked example: Decode Ways on "226"

Trace the two rolling variables. `prev2` is the count for the prefix two characters back, `prev1` for one back.

```text
start:  prev2 = 1 (empty)   prev1 = 1 ("2" is a letter)

i=1, s[1]="2", two = "22"
  cur = prev1 (the 2 alone: valid, not 0)  = 1
      + prev2 ("22" is 10..26)              = 1
  cur = 2      -> "2"+"2" or "22"
  prev2 = 1, prev1 = 2

i=2, s[2]="6", two = "26"
  cur = prev1 (the 6 alone: valid)         = 2
      + prev2 ("26" is 10..26)             = 1
  cur = 3      -> "2 2 6", "22 6", "2 26"
  prev2 = 2, prev1 = 3

answer: prev1 = 3
```

## Complexity cheat sheet

| Approach | Time | Space |
|---|---|---|
| Plain recursion (Fibonacci style) | O(2^n) | O(n) stack |
| Memoised top-down, n states of O(1) work | O(n) | O(n) |
| Bottom-up table | O(n) | O(n) |
| Rolling variables | O(n) | O(1) |
| Coin Change: amount × coin types | O(amount × k) | O(amount) |
| Longest Increasing Subsequence, O(n²) table | O(n²) | O(n) |

## Common mistakes

- **No state definition.** Writing the recurrence before deciding what `dp[i]` means, then mixing two meanings in one table.
- **Wrong base case.** `dp[0]` is the empty prefix for Decode Ways (value 1), but a real base for Climbing Stairs (value 1 for one step). Check both on a tiny input.
- **Fill order.** Reading `dp[i-1]` before it is computed. Loops must go in the order the recurrence needs.
- **Leading zeros.** `"06"` has zero decodings, and `"0"` cannot stand alone. Forgetting this gives a wrong count.
- **Using min when the answer is a count.** Ways questions add, minimum questions take the smaller value. Pick the operator from the question.
- **Returning the last entry.** The best answer for LIS or subarrays can end anywhere, so take the maximum over the table.

## How to spot it in an interview

- "Count the number of ways", "minimum cost", "maximum profit" over a line of items or an amount.
- A rule about neighbours ("no two adjacent", "at most k in a row") usually means take-or-skip.
- A brute force that tries all subsets or all splits but repeats the same sub-problems.
- The constraints give a small amount (up to about 10^4) or a length up to a few thousand: a table fits.
- If a greedy approach gives a wrong answer on a small counter-example, DP is the next idea to try.

## What to say while solving

1. "The brute force recursion tries every choice and repeats work. Let me name the state: `dp[i]` is the best answer for the first i items."
2. "The recurrence is `dp[i] = best of (skip item i) and (take item i)`, using the smaller entries."
3. "Base cases: `dp[0]` is the empty prefix, so it is 1 for counts and 0 for sums."
4. "I fill left to right, so every entry I read is already ready. Time O(n), and since I only read the last two entries, space is O(1)."
5. Edge cases: empty or single-item input, zeros, all equal values, and an impossible target (return -1 or false).
