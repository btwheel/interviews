## The idea in one minute

Many questions ask about a **contiguous** piece of an array or string: a subarray with sum at least X, a substring with no repeats, the longest run with at most two kinds of fruit. The brute force tries every start and every end, then checks each piece from scratch: O(n²) pieces, each checked in O(n), so O(n³) in the worst case.

A sliding window keeps **one** piece, `[l, r]`, and moves its two edges forward. The right edge grows the window to include the next element. The left edge shrinks it when the window breaks the rule. Each element enters the window once and leaves once, so the whole scan is O(n). The state of the window (a sum, a letter count) is updated by adding and removing one element at a time, never recomputed.

## How it works

There are two shapes: a **fixed** window (the size never changes) and a **variable** window (it grows and shrinks).

**Fixed size k.** Add the new element on the right, remove the one that leaves on the left, and read the answer:

```text
nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3

window          sum    change from the previous window
[1, 3, -1]       3     first window, summed once
[3, -1, -3]     -1     remove 1, add -3: 3 - 1 - 3 = -1
[-1, -3, 5]      1     remove 3, add 5: -1 - 3 + 5 = 1
```

Each move is O(1): add the new value on the right and subtract the value that leaves on the left.

**Variable size.** The loop has one shape, always:

```text
for r from 0 to n-1:
    add arr[r] to the window state              # grow on the right
    while the window is invalid:
        remove arr[l] from the window state      # shrink on the left
        l += 1
    record the answer for the window [l, r]     # longest, or shortest
```

For the **longest** valid window, record after the shrink loop. For the **shortest** valid window, record inside the shrink loop, because shrinking keeps it valid while it is still valid.

```text
s = "abcabcbb"   longest with no repeats

r  char  window    state            action
0  a     [a]       {a}              valid, best = 1
1  b     [ab]      {a,b}            valid, best = 2
2  c     [abc]     {a,b,c}          valid, best = 3
3  a     [abca]    a twice (bad)    shrink: remove a, l=1
                   [bca]            valid again
4  b     [bcab]    b twice          shrink to [cab], best still 3
...
```

## Variant: the window holds a counter

Most string problems keep a count of each letter in the window. Two counts are enough for an anagram check (need and have). For "at least" conditions, track how many items are still missing instead of comparing whole maps:

```js
// missing = total letters of t still not covered by the window
if (need.get(c) > 0) missing--
need.set(c, need.get(c) - 1)
while (missing === 0) {
  // the window is valid: record it, then drop the left letter
}
```

## Variant: monotonic deque for the maximum

For "maximum of every window of size k", a running max is not enough: when the maximum leaves, you need the next largest. A **monotonic deque** keeps indices whose values decrease from front to back:

```text
nums = [1, 3, -1, -3, 5], k = 3

i=0  v=1   dq: [0]           (1)
i=1  v=3   pop 0 (1<=3)      dq: [1]           (3)
i=2  v=-1  dq: [1, 2]        (3, -1)  window [1,3,-1] max = nums[1] = 3
i=3  v=-3  dq: [1, 2, 3]     (3, -1, -3)      window [3,-1,-3] max = 3
i=4  v=5   pop 3, pop 2, pop 1   dq: [4]      window [-1,-3,5] max = 5
```

The front is the answer. Pop the front only when its index is outside the window (`dq[0] <= i - k`).

## Variant: "at most k" and "exactly k"

Counting subarrays with **exactly** k distinct values is hard to do directly. Counting with **at most** k is a single window. Then:

```text
exactly(k) = atMost(k) - atMost(k - 1)
```

The fruit problem is the "at most 2" case: the longest window with at most two distinct types.

## Worked example: Minimum Size Subarray Sum

Input `target = 7`, `nums = [2, 3, 1, 2, 4, 3]`. All values are positive.

```text
r  nums[r]  sum (window)        valid? (sum >= 7)   shrink     best
0    2       2  [2]              no                              -
1    3       5  [2,3]            no                              -
2    1       6  [2,3,1]          no                              -
3    2       8  [2,3,1,2]        yes, len 4          l=1 -> 6   4
     (l=1)   6  [3,1,2]          no, stop shrinking
4    4      10  [3,1,2,4]        yes, len 4          l=2 -> 7   4
     (l=2)   7  [1,2,4]          yes, len 3          l=3 -> 6   3
     (l=3)   6  [2,4]            no, stop            -
5    3       9  [2,4,3]          yes, len 3          l=4 -> 7   3
     (l=4)   7  [4,3]            yes, len 2          l=5 -> 3   2
     (l=5)   3  [3]              no, stop
result 2
```

Shrinking is valid here only because the values are positive: removing from the left never raises the sum, so the moment the window stops being valid is the right moment to stop.

## Complexity cheat sheet

| Window type | Time | Extra space |
|---|---|---|
| Fixed size k, running sum or count | O(n) | O(1) |
| Variable, letter counts (26 letters) | O(n) | O(1) |
| Variable, general counter (Map) | O(n) | O(distinct values) |
| Monotonic deque (max or min) | O(n) | O(k) |
| Brute force over all subarrays (for comparison) | O(n²) to O(n³) | O(1) |

## Common mistakes

- **Shrinking with `if` instead of `while`.** A new element can make the window invalid by more than one step. Use a `while` loop for the shrink.
- **Forgetting to update the state when shrinking.** Every element removed from the left must be subtracted from the counter or sum.
- **Recording the answer at the wrong time.** Longest: record after the shrink. Shortest: record inside the shrink loop while the window is valid.
- **Counting a key that reaches zero.** Leaving a key with count 0 in a Map makes `size` wrong. Delete it.
- **Mixing up the deque ends.** The deque front is the answer; pop from the back for smaller values and from the front for expired indices.
- **Using window sums with negative numbers.** The "shrink until valid" argument needs positive values. With negatives, use prefix sums and a different method.
- **Off-by-one on the window size.** A window of size k ends at index r when `r - l + 1 === k`. Check the first full window before reading the answer.

## How to spot it in an interview

- The answer is a contiguous subarray or substring with a property: sum, length, distinct count, repeats.
- "Longest", "shortest", "at most k", "at least k", "every window of size k", "maximum of each window".
- The brute force recomputes the property for every start and end; the window updates it incrementally.
- Constraints: n up to 10^5 or 10^6 means O(n) or O(n log n) is needed.
- If values can be negative and the question is about sums, ask whether the window still works; if not, mention prefix sums (next unit).

## What to say while solving

1. "Brute force tries every start and end. That is O(n²) windows, each checked in O(n)."
2. "The window moves right and only shrinks when it breaks the rule. Each element enters and leaves once, so it is O(n) time."
3. "The state is a counter (or a sum). I add the right element and remove the left one in O(1)."
4. "I'll record the answer after the shrink for the longest window, and inside it for the shortest."
5. "Edge cases: empty string, window bigger than the array, all equal values, no valid window (return 0 or an empty string as the statement says)."
