## The idea in one minute

Many brute-force answers check every pair with two nested loops: O(n²). Often the outer loop picks one element and the inner loop searches for its partner. Two pointers replace that search with two indexes that move through the array in a planned way, so each step either finds the answer or throws away a candidate for good.

The key question is always: **after I compare these two elements, which one can I safely stop caring about?** If you can answer that, one pass is enough. Each pointer moves forward only, so the whole scan is O(n) time and O(1) extra space.

## How it works

There are two shapes. Pick the one that matches what the problem asks for.

**1. Opposite ends.** One pointer starts at index 0, the other at the last index. They move toward each other.

```text
index:   0   1   2   3   4   5   6
value:  [2,  3,  4,  6,  8,  9, 12]
         l                       r     start: l=0, r=6
```

This works best on sorted input. A sum that is too small says which pointer to move, and a palindrome check compares the ends first.

**2. Same direction.** Both pointers start at the front and move forward. One is the reader (it scans every element) and the other is the writer (it marks where the next kept element goes). Some problems use a fast and a slow pointer instead, but the rule is the same: the pointers only move forward.

```text
input:   [1, 1, 1, 2, 2, 3]
read r:   ^  ^  ^  ^  ^  ^      visits every element once
write w:  ^                      next free slot (0 kept so far)
          keep 1 -> w=1, keep 1 -> w=2, skip 1, keep 2 -> w=3 ...
```

Both shapes avoid revisiting work. Opposite ends remove one candidate per step. Same direction never moves backwards.

## Why sorted input helps

Sorting turns "which partner?" into "is the sum too big or too small?". Look at Two Sum II with target 9 on `[2, 4, 7, 11, 15]`:

- Left=2, right=15: sum 17 is too big. Every value between the pointers is at least 2, so pairing 15 with any of them gives at least 17. None of them can be the partner, so 15 can be discarded.
- Now left=2, right=11: sum 13 is still too big, so 11 is discarded the same way.
- Left=2, right=7: sum 9, match.

Sorting is what makes the "at least 2" step true. The same argument works in both directions, which is why each step is safe. You never need a hash map, and the extra space is O(1).

> **Why not sort when the input is unsorted?** Sorting costs O(n log n). If you need the original indices (as in Two Sum), a hash map is usually better. Two pointers wins when the values, not the positions, are the answer, or when sorting is already done.

## Variant: Two Sum II on sorted input

This is the cleanest opposite-ends pattern. Move the pointer whose change moves the sum toward the target.

```js
let l = 0
let r = numbers.length - 1
while (l < r) {
  const sum = numbers[l] + numbers[r]
  if (sum === target) return [l + 1, r + 1]
  if (sum < target) l++   // need a bigger sum: move the small end up
  else r--                // need a smaller sum: move the big end down
}
```

## Variant: palindrome check with skips

Here the pointers ignore characters that do not count. The loop still only moves inward.

```js
let l = 0
let r = s.length - 1
while (l < r) {
  if (!isAlnum(s[l])) { l++; continue }
  if (!isAlnum(s[r])) { r--; continue }
  if (lower(s[l]) !== lower(s[r])) return false
  l++
  r--
}
return true
```

## Variant: fix one, two pointers on the rest (3Sum)

Sort the array. Use a loop to fix the first value `a[i]`. Then run the opposite-end search on the values to its right, looking for a sum of `-a[i]`. The outer loop is n and the inner search is n, so the total is O(n²). That is still much better than the O(n³) three nested loops.

Duplicates are handled by skipping repeated values for `i`, and after each match by moving `l` and `r` past repeats. Without this, the same triplet appears more than once.

## Variant: read and write pointers (in-place filtering)

Keep elements that satisfy a rule, in place, with the write pointer:

```js
let w = 0
for (let r = 0; r < arr.length; r++) {
  if (keep(arr[r])) arr[w++] = arr[r]
}
return w   // arr[0 .. w-1] are the kept values
```

The same shape handles "at most two copies" in a sorted array: a new value is kept if the kept prefix is shorter than 2, or if it differs from the value two places back.

## Worked example: Two Sum II

Input `numbers = [2, 3, 4, 6, 8, 9, 12]`, `target = 11`. Positions are 1-based in the answer.

```text
step  l  r   numbers[l]  numbers[r]  sum  action
 1    0  6       2          12        14   14 > 11, r--
 2    0  5       2           9        11   match, return [1, 6]
```

Only two steps, and the answer is found without checking the other 20 pairs. Try the same input with target 15: the first sum (14) is too small, so `l` moves to index 1 (value 3), giving 3 + 12 = 15 at step 2, answer `[2, 7]`.

## Worked example: Trapping Rain Water (running maxima)

Input `height = [4, 2, 0, 3, 2, 5]`. Expected water: 9.

```text
step  l  r  h[l] h[r]  side   leftMax rightMax  water added
 1    0  5   4    5    left      4        0          0
 2    1  5   2    5    left      4        0          2   (4-2)
 3    2  5   0    5    left      4        0          4   (4-0)
 4    3  5   3    5    left      4        0          1   (4-3)
 5    4  5   2    5    left      4        0          2   (4-2)
done, total = 9
```

Every step moves the left pointer because `h[l] < h[r]` the whole way. The right wall (5) is taller than anything on the left, so the left running maximum (4) is the limit.

## Complexity cheat sheet

| Problem shape | Time | Extra space |
|---|---|---|
| Opposite ends on sorted input | O(n) | O(1) |
| Read/write in place | O(n) | O(1) |
| Brute force pair search (for comparison) | O(n²) | O(1) |
| Sort, then two pointers | O(n log n) | O(1) to O(n) for the sort |
| 3Sum: sort, fix one, two pointers on the rest | O(n²) | O(1) extra |

## Common mistakes

- **Moving the wrong pointer.** In Two Sum II, a sum that is too small needs the left pointer to move up. Moving the right one makes it smaller.
- **Using `l <= r` by mistake.** For two different elements, use `l < r`. With `l <= r` you can pair an element with itself.
- **Forgetting that the input must be sorted.** Opposite-end search on unsorted values gives wrong answers. Sort first and say the cost.
- **Duplicate results in 3Sum.** Skip repeated values for the fixed index and for both inner pointers after a match.
- **Off-by-one on 1-based answers.** Two Sum II returns 1-based indices, so add 1 at the return, not in the loop.
- **Writing past the kept prefix.** In read/write, the write pointer must never pass the read pointer.
- **Expecting the answer to be unique.** Container With Most Water has many candidate pairs; you need the maximum, so keep a running best.

## How to spot it in an interview

- The input is sorted, or the problem allows sorting and asks for a pair, a triplet or a sum with a target.
- The phrases *palindrome, mirror, from both ends, in place, remove, keep at most k, O(1) extra space, subsequence, merge two sorted arrays* point at two pointers.
- The brute force is two nested loops over the same array where the inner loop searches for a partner.
- "Maximum area between two walls" or "water between bars" usually means opposite ends with a running maximum.

## What to say while solving

1. "Brute force checks every pair: O(n²) time and O(1) space."
2. "The array is sorted, so I can use two pointers from both ends. If the sum is too small I move the left pointer up, because nothing it could pair with would be big enough."
3. "Each step discards one index, so the total is O(n) time and O(1) space."
4. "Edge cases: empty array, one element, all equal values, negative numbers, no valid pair."
5. For 3Sum: "I'll sort, fix the first value, and run Two Sum II on the rest. Skipping repeats handles duplicates, so the total is O(n²)."
