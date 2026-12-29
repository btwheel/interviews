## The idea in one minute

A greedy algorithm makes the choice that looks best right now, then never reconsiders it. It is the fastest way to solve an optimisation problem, when it works. The brute force alternative tries every combination, which is exponential. Greedy often finishes in one sorted pass.

The catch: greedy is only correct when a local best choice can always be part of some global best answer. Most of the work in a greedy question is proving that. Interviewers care about the proof as much as the code.

## How it works: the exchange argument

The standard proof has three steps:

1. Take any optimal answer `OPT`.
2. Show that you can change `OPT` to use the greedy choice, without making it worse.
3. Repeat until `OPT` matches the greedy answer. So greedy is optimal.

```text
Interval scheduling: pick the interval that ends first.

OPT:     [--A--]   [----B----]   [C]        (3 intervals)
greedy:  [--A--]                             first to end
Swap:    replace OPT's first interval with the greedy one.
         OPT still fits, because the greedy interval ends no later.
```

If you cannot write that swap in one sentence, the greedy rule is probably wrong. Test it on a small counter-example before you code it.

## Greedy fails: coin change

Coins `{1, 3, 4}`, amount `6`. Greedy takes the largest coin that fits:

```text
amount 6:  take 4  -> 2 left
           take 1  -> 1 left
           take 1  -> 0          total: 3 coins

best:      3 + 3                  total: 2 coins
```

Taking 4 first ruled out the better split. Coin change with arbitrary coins needs dynamic programming (the next units). Coin systems like US dollars happen to be greedy-safe, which is why the trick looks reliable in practice.

## Pattern 1: sort, then match in one pass

Many greedy questions match two lists: children and cookies, tasks and workers, pairs and limits. Sorting makes the right match easy to see.

```js
const greed = [...g].sort((a, b) => a - b)
const size = [...s].sort((a, b) => a - b)
let child = 0
for (let cookie = 0; cookie < size.length && child < greed.length; cookie++) {
  if (size[cookie] >= greed[child]) child++
}
return child
```

> **Note.** JavaScript sorts numbers as strings unless you pass a comparator. `[10, 9, 1].sort()` gives `[1, 10, 9]`. Always write `(a, b) => a - b`.

## Pattern 2: a running value (Kadane)

Maximum subarray asks for the best contiguous sum. Keep `cur`, the best sum of a subarray that ends at the current index. Each step either starts fresh or extends the previous one.

```js
let cur = nums[0]
let best = nums[0]
for (let i = 1; i < nums.length; i++) {
  cur = Math.max(nums[i], cur + nums[i])
  best = Math.max(best, cur)
}
return best
```

## Pattern 3: farthest reach and windows

For Jump Game, you never need the jumps themselves, only the farthest index you can stand on. Track it as you go:

```js
let reach = 0
for (let i = 0; i < nums.length; i++) {
  if (i > reach) return false
  reach = Math.max(reach, i + nums[i])
}
return true
```

Jump Game II counts the minimum jumps. Think of the jump count as a set of nested windows: after `k` jumps you can reach everything up to some `end`. Spend a jump only when the scan reaches `end`.

## Pattern 4: a resource and a feasibility check

Gas Station and Hand of Straights check that a resource never runs out. Gas Station resets the tank when it would go negative. Hand of Straights removes the smallest card's whole group from the counts.

```js
// Gas station: restart after the station where the tank fails
if (tank < 0) {
  start = i + 1
  tank = 0
}
```

## Pattern 5: last occurrence and ranges

Partition Labels cuts the string at each point where every letter so far has ended. Store the last index of each letter, and keep `end` as the maximum of those. Valid Parenthesis String keeps a range `[lo, hi]` of possible open brackets instead of choosing for each star.

## Worked example: Jump Game II

Input `nums = [2, 3, 1, 1, 4]`. The last index is 4.

```text
i  nums[i]  far (farthest from window)  end  jumps  action
0     2     max(0, 0+2) = 2             0     1     i==end: jump, end = 2
1     3     max(2, 1+3) = 4             2     1     i<end: just update far
2     1     max(4, 2+1) = 4             2     2     i==end: jump, end = 4
3     1     max(4, 3+1) = 4             4     2     i<end
loop stops at i = 3 (we never jump from the last index)

answer: 2 jumps (0 -> 1, then 1 -> 4)
```

Note how `far` at `i = 1` is 4, which is why the second jump can reach the last index.

## Complexity cheat sheet

| Pattern | Time | Space |
|---|---|---|
| Sort, then one pass | O(n log n) | O(n) for the sorted copy |
| Kadane / farthest reach | O(n) | O(1) |
| Greedy with a heap (n pushes and pops) | O(n log n) | O(n) |
| Counts and a Map per value | O(n log n) for sorting the keys | O(n) |

## Common mistakes

- **No proof.** Writing the rule without an argument. Test it against a small counter-example first.
- **Wrong sort order.** Sorting by the wrong key, or sorting strings instead of numbers.
- **Kadane starting at 0.** An all-negative array must return its largest element, not 0. Start with `nums[0]`.
- **Forgetting the empty input.** Gas Station and Assign Cookies can receive empty arrays.
- **Off-by-one in the window.** Jump Game II should not jump from the last index, so the loop stops at `length - 1`.
- **Clamping too late.** In Valid Parenthesis String, `lo` must be clamped at zero after each character, not only at the end.

## How to spot it in an interview

- "Maximise or minimise" with a rule that lets you order the choices: sort, then take them greedily.
- "Largest contiguous sum" points to Kadane.
- "Can you reach" or "fewest jumps" points to tracking reach.
- "Use the limited resource well" (cookies, fuel, cards) points to matching the smallest sufficient item.
- If the interviewer says "prove it", the exchange argument is the answer they are looking for.

## What to say while solving

1. "Brute force tries every combination, which is exponential. Let me see if a local rule is safe."
2. "Sorting by X makes the choice obvious. I will pick the smallest item that still fits."
3. "Here is why it is safe: any optimal answer can swap in my choice without getting worse."
4. "One pass after sorting: O(n log n) time, O(1) extra space beyond the sort."
5. Edge cases: empty input, all equal values, all negative values, a single element, and a case where the total is short.
