## The idea in one minute

Sorting puts items in order. It matters less as a goal than as a step: once data is sorted, duplicates sit next to each other, pairs can be found with two pointers, and binary search works. Many "find the pair", "merge the ranges" and "pick the best ones" problems become easy after one sort.

The naive method, bubble sort, compares neighbours over and over and costs O(n²). Insertion and selection sort are also O(n²) on random input. The good algorithms, **merge sort** and **quicksort**, use divide and conquer to reach O(n log n). Comparison sorts cannot do better than that in general, and the proof is in the quiz.

## How it works: merge sort

Merge sort splits the array in half, sorts each half by the same method, and merges the two sorted halves. Merging two sorted lists is cheap: compare the fronts, take the smaller, repeat.

```text
[5, 2, 4, 7, 1, 3, 2, 6]
   split
[5, 2, 4, 7]          [1, 3, 2, 6]
  split                 split
[5, 2]   [4, 7]       [1, 3]   [2, 6]
 split    split        split     split
[5] [2]  [4] [7]      [1] [3]   [2] [6]
 merge    merge        merge     merge
[2, 5]   [4, 7]       [1, 3]    [2, 6]
     merge                merge
[2, 4, 5, 7]          [1, 2, 3, 6]
                   merge
            [1, 2, 2, 3, 4, 5, 6, 7]
```

There are log2 n levels of splitting. On each level the merges together touch every item once, so each level costs O(n). Total: O(n log n).

Merge sort is **stable**: when two items are equal, the left one is taken first, so their original order survives. That matters when you sort by one field after another.

## How it works: quicksort and partition

Quicksort picks a **pivot** and **partitions** the range: everything smaller than the pivot goes left, everything larger goes right. The pivot is then in its final place, and each side is sorted the same way.

```text
a = [5, 2, 8, 1, 9, 3]     pivot = a[last] = 3

store = 0
i=0  5 < 3? no              store stays 0
i=1  2 < 3? yes  swap a[0],a[1] -> [2,5,8,1,9,3]   store=1
i=2  8 < 3? no
i=3  1 < 3? yes  swap a[1],a[3] -> [2,1,8,5,9,3]   store=2
i=4  9 < 3? no
end  swap pivot into place: swap a[2],a[5] -> [2,1,3,5,9,8]
     pivot 3 is at index 2; left [2,1] and right [5,9,8] are sorted next
```

Quicksort is in-place and fast in practice, but its speed depends on the pivot. A pivot that is always the smallest or largest value splits nothing off, and the work becomes n + (n-1) + ... = O(n²). A **random** pivot makes that very unlikely, so the expected time is O(n log n).

## Comparators: custom order

A comparator returns a negative number when `a` must come first, a positive number when `b` must come first, and zero for a tie.

```js
// Sort people by age, then by name
people.sort((a, b) => a.age - b.age || a.name.localeCompare(b.name))
```

```py
# Same order in Python: a key tuple, compared left to right
people.sort(key=lambda p: (p.age, p.name))
```

Two traps:

- **JavaScript's default `sort()` compares strings.** `[10, 2, 1].sort()` gives `[1, 10, 2]`. Pass `(a, b) => a - b` for numbers.
- **Python's `sort` is stable and uses keys** (`key=`) or, for a comparison function, `functools.cmp_to_key`. Do not mix the two.

## Sorting is a step, not an answer

Typical uses:

| Problem shape | Sort first, then |
|---|---|
| Two numbers that add up to a target | two pointers from both ends, O(n log n) instead of O(n²) |
| Duplicates or groups | compare neighbours only |
| Intervals | sort by start, then sweep |
| Largest k, top items with a rule | sort with a comparator, or use a heap |
| Greedy choices | sort by the value the greedy rule cares about |

Say the cost out loud: "Sorting is O(n log n), which is worse than O(n) for a hash map, so I only sort when the order itself is needed."

## Non-comparison sorts: counting sort

If the values are integers in a small range `0..k`, you do not need to compare at all. Count how many times each value appears, then write the values out in order.

```text
values = [2, 5, 3, 0, 2, 3, 0, 3]     range 0..5

count:  0:2  1:0  2:2  3:3  4:0  5:1
output: 0 0 2 2 3 3 3 5               O(n + k)
```

Counting sort is O(n + k) and stable with a little extra care. It is the basis of radix sort, which sorts by one digit at a time.

## Worked example: counting inversions on [2, 1, 3, 1, 2]

An inversion is a pair `i < j` with `arr[i] > arr[j]`. Merge sort counts them while merging.

```text
split [2, 1, 3, 1, 2] into left [2, 1] and right [3, 1, 2]

left  [2, 1]  -> sort -> [1, 2]      count 1  (the pair 2,1 inside it)

right [3, 1, 2]  split into [3] and [1, 2]
  [1, 2] has no inversion
  merge [3] with [1, 2]:
    1 comes from the right, 3 is still waiting on the left: count += 1   (3,1)
    2 comes from the right, 3 is still waiting on the left: count += 1   (3,2)
    3 comes from the left
  -> [1, 2, 3]       count 2 for this half

top-level merge of [1, 2] (left) with [1, 2, 3] (right):
    1 vs 1: take left 1
    2 vs 1: take right 1, left still holds 2: count += 1               (2,1)
    2 vs 2: take left 2
    rest: 2, 3 from the right

total = 1 (left half) + 2 (right half) + 1 (cross merge) = 4
```

The four pairs are (2,1), (2,1), (3,1) and (3,2), the same count the brute-force check gives.

## Complexity cheat sheet

| Algorithm | Best | Average | Worst | Extra space | Stable |
|---|---|---|---|---|---|
| Merge sort | n log n | n log n | n log n | O(n) | yes |
| Quicksort (random pivot) | n log n | n log n | n² (very unlikely) | O(log n) | no |
| Heap sort | n log n | n log n | n log n | O(1) | no |
| Insertion sort | n | n² | n² | O(1) | yes |
| Counting sort | n + k | n + k | n + k | O(k) | yes |
| Quickselect (k-th) | n | n | n² | O(1) | n/a |

## Common mistakes

- **Default sort on numbers.** Forgetting `(a, b) => a - b` in JavaScript sorts by text.
- **Mutating the input.** `arr.sort()` changes the array in place. Copy first when the caller needs the original: `[...arr].sort()`.
- **Comparator that is not consistent.** `(a, b) => a > b` returns a boolean, not a number. It breaks the sort. Return `a - b` or `-1 / 0 / 1`.
- **Off-by-one in merge.** After the main loop, copy the remaining items of *both* halves. Forgetting one half drops values.
- **Using `<` where `<=` is needed.** `<` in the merge step breaks stability.
- **Quickselect with the wrong index.** The k-th largest sits at `length - k` in ascending order, not at `k`.
- **Quicksort with a fixed pivot on sorted input.** The O(n²) worst case appears in exactly the input that is easy to test with.

## How to spot it in an interview

- "Order", "rank", "sort by", "largest k", "closest k": sort or use a heap.
- "Counting inversions", "how many pairs are out of order": merge sort.
- "Find two items" after sorting: two pointers.
- Small integer keys ("ages between 0 and 100", "letters"): counting sort.
- "k-th largest, average O(n)": quickselect. If the interviewer asks for O(n log n) anyway, sorting is fine.

## What to say while solving

1. "A brute force compares every pair, O(n²). Sorting first lets me use two pointers or a single scan."
2. "Sorting costs O(n log n). If I need the order anyway, that is the best general cost. For integer keys in a small range I could use counting sort, O(n + k)."
3. "Merge sort is stable and always O(n log n). Quicksort is in-place with an O(n²) worst case that a random pivot avoids."
4. "Edge cases: empty or single-item input, duplicates, negative numbers, and the comparator tie-breaker."
