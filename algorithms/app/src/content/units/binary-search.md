## The idea in one minute

Finding a value in an unsorted array means checking every item: O(n). When the array is sorted you can do much better. Check the middle item. If it is too small, the answer must be to the right; if it is too big, it must be to the left. Either way, half of the remaining items are gone. Repeat, and a million items need only about 20 checks.

That is the whole trick: **sorted data plus a yes/no question at the middle lets you throw half away each step.** The same idea works on any question whose answer flips once, not only on array values.

## How it works: an invariant

Binary search is easy to write and easy to get wrong. The safe way is to name the **invariant**: a statement that is true before every loop iteration.

For "find the target in a sorted array", the invariant is:

> If the target is in the array, its index is between `lo` and `hi`, inclusive.

Start with `lo = 0` and `hi = n - 1`, which makes the invariant true. Each step picks `mid`, compares, and moves one end past `mid`. Every move keeps the invariant true, and the range always shrinks, so the loop must end.

```text
nums = [1, 3, 5, 7, 9, 11, 13]    target = 9

lo  mid  hi   nums[mid]   decision
0    3    6       7        7 < 9, so lo = mid + 1 = 4
4    5    6      11        11 > 9, so hi = mid - 1 = 4
4    4    4       9        found at index 4
```

Each row has the range `[lo, hi]` that still holds the target. Three rows, three comparisons, seven items.

## Two loop shapes

**Closed range** `[lo, hi]`, used for exact search. Loop while `lo <= hi`. The range is empty when `lo > hi`.

**Half-open range** `[lo, hi)`, used for "first index where a condition is true". Start with `hi = n`, loop while `lo < hi`, and when the condition holds set `hi = mid` (mid could be the answer), otherwise `lo = mid + 1`. When the loop ends, `lo` is the answer, and it is `n` if no index qualifies.

Pick one shape and keep it. Mixing `hi = mid` with `lo <= hi` is the usual source of infinite loops.

```text
lower bound on [1, 3, 5, 6] for target 2     (answer: first index with value >= 2)

lo=0 hi=4  mid=2  nums[2]=5 >= 2  -> hi = 2
lo=0 hi=2  mid=1  nums[1]=3 >= 2  -> hi = 1
lo=0 hi=1  mid=0  nums[0]=1 <  2  -> lo = 1
lo=1 hi=1  stop                   -> answer 1 (insert 2 before 3)
```

## Lower and upper bound

- **Lower bound**: the first index with `value >= target`. Insert position, first occurrence, and counting "smaller than x" all come from this.
- **Upper bound**: the first index with `value > target`. The last occurrence of `target` is `upper - 1`.

Both are the same loop with a different condition. Python's `bisect_left` and `bisect_right` are these two functions.

## Search on the answer

Sometimes the array is not the data. The question is "what is the smallest speed, capacity or time that works?" If the check "does value x work?" is **monotonic** (false, false, ..., true, true), the first true value is the answer, and you can binary search the range of possible answers.

```text
piles = [3, 6, 7, 11], h = 8

speed  hours needed   fits in 8?
  1         27           no
  2         14           no
  3         10           no
  4          8           yes   <- smallest
  5          8           yes
  ...
```

You never build the list of speeds. You search the range `1..max(piles)` directly, with the same half-open lower-bound loop.

## Rotated sorted arrays

A sorted array rotated by an unknown amount, such as `[4,5,6,7,0,1,2]`, is still almost sorted: it has one drop, where the largest value meets the smallest. At any mid, **one of the two halves is fully sorted**. Find the sorted half, check whether the target is inside its value range, and move to the correct side.

```text
nums = [4, 5, 6, 7, 0, 1, 2], target = 0

mid = 3 (value 7).  nums[lo]=4 <= 7, so the left half [4,5,6,7] is sorted.
  Is 0 in [4, 7)?  No. Search right: lo = 4.
mid = 5 (value 1).  nums[lo]=0 <= 1, so [0,1] is sorted.
  Is 0 in [0, 1)?  Yes. hi = 4.
mid = 4 (value 0). Found at index 4.
```

## Worked example: Koko eating bananas

Piles `[3, 6, 7, 11]`, `h = 8` hours. The speed range is `1..11`.

| step | lo | hi | mid | hours at mid | decision |
|---|---|---|---|---|---|
| 1 | 1 | 11 | 6 | 1+1+2+2 = 6 | 6 <= 8, so hi = 6 |
| 2 | 1 | 6 | 3 | 1+2+3+4 = 10 | 10 > 8, so lo = 4 |
| 3 | 4 | 6 | 5 | 1+2+2+3 = 8 | 8 <= 8, so hi = 5 |
| 4 | 4 | 5 | 4 | 1+2+2+3 = 8 | 8 <= 8, so hi = 4 |

`lo == hi == 4`, so the answer is speed 4. Note the ceiling: a pile of 7 at speed 4 takes 2 hours, because she cannot eat half an hour's worth in the next hour.

## Complexity cheat sheet

| Task | Time | Space |
|---|---|---|
| Find a value in a sorted array | O(log n) | O(1) |
| Lower or upper bound | O(log n) | O(1) |
| Search on the answer, range R, check costs C | O(C log R) | O(1) |
| Rotated sorted array | O(log n) | O(1) |
| Median of two sorted arrays | O(log min(m, n)) | O(1) |

Why O(log n)? After k steps at most `n / 2^k` candidates remain. It reaches one candidate when `2^k` is about `n`, so `k` is about `log2 n`.

## Common mistakes

- **Infinite loop.** `lo = mid` with `hi = mid` (or no change) never shrinks the range. Each branch must move past `mid` or to `mid` in a way that shrinks the half-open range.
- **Off-by-one on the end.** `hi = n` with `lo <= hi` reads past the array. Choose `n - 1` with `<=`, or `n` with `<`, and keep it.
- **Wrong direction.** Lower bound moves `lo` right when the value is *smaller* than the target. Flipping the comparison gives the upper bound or the wrong side.
- **Missing the monotonic check.** Binary search on an answer needs "true for every larger value" (or smaller). Test two values before you commit.
- **Forgetting the empty case.** An empty array has no mid. Start with `lo = 0`, `hi = len - 1` and the loop never runs, or make the half-open version return `lo = 0`.
- **Equal values.** With duplicates, a plain exact search returns any match. Use the lower or upper bound when the first or last index matters.

## How to spot it in an interview

- A sorted input and a search: "find", "position", "insert", "closest".
- Words like "minimum speed", "smallest capacity", "earliest day" with a yes/no check: search on the answer.
- "Rotated", "pivot", "peak" or "mountain": compare with an end to find the sorted or peaked side.
- Two sorted inputs and the median, or the k-th smallest of a matrix: binary search on a partition or a value range.
- If an O(n) scan is the obvious answer and the input is sorted, say "binary search gives O(log n)" before you write the scan.

## What to say while solving

1. "A linear scan is O(n). Because the input is sorted, I can halve the search range each step."
2. "I'll use a half-open range `[lo, hi)` so the loop ends when `lo` equals `hi`, and the answer is `lo`."
3. "Each move keeps the answer inside the range, so the invariant holds and the loop must terminate."
4. "Total O(log n) time, O(1) space. Edge cases: empty input, the target before the first or after the last value, and duplicates."
