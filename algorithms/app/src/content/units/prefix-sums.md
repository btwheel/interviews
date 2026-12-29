## The idea in one minute

Suppose you must answer "what is the sum from index 3 to index 7?" many times. Adding those five numbers each time costs O(length) per question. A **prefix sum** array pays once: it stores the running total at every position. After that, any range sum is one subtraction, O(1).

The same trick removes the inner loop of many counting problems. "How many subarrays sum to k?" looks like O(n²) pairs of start and end. With running totals, each subarray becomes "a pair of earlier total and current total", and a hash map finds the matching earlier total in O(1).

You pay O(n) space for the prefix array. In interviews that trade is almost always welcome.

## How it works

Build the prefix array `p` with a sentinel 0 at the front:

```text
nums:  [3,  1,  4,  1,  5]
index:   0   1   2   3   4
p:     [0,  3,  4,  8,  9, 14]
        p[0] p[1] p[2] p[3] p[4] p[5]

p[i] = sum of the first i elements = nums[0] + ... + nums[i - 1]
```

Now the range sum from `l` to `r`, both included, is:

```text
sum(l..r) = p[r + 1] - p[l]

sum(1..3) = nums[1] + nums[2] + nums[3] = 1 + 4 + 1 = 6
          = p[4] - p[1] = 9 - 3 = 6
```

The sentinel `p[0] = 0` is why the formula needs no special case: a range that starts at index 0 subtracts 0.

> **Why it works.** `p[r + 1]` contains everything up to index r. `p[l]` contains everything before index l. Subtracting the second from the first leaves exactly the middle.

## Variant: range sum queries

Build once in O(n), answer each query in O(1):

```js
const p = [0]
for (const x of nums) p.push(p[p.length - 1] + x)
const sumRange = (l, r) => p[r + 1] - p[l]
```

This works only while the array does not change. If values are updated between queries, a prefix array would need O(n) to rebuild. That is where Fenwick trees and segment trees (the range-queries unit) take over.

## Variant: count subarrays with sum k (prefix plus hash map)

Each subarray `nums[i..j]` sums to `p[j + 1] - p[i]`. So a subarray sums to `k` exactly when the earlier prefix `p[i]` equals `p[j + 1] - k`. As you walk the array, keep a Map from each prefix value to its count:

```js
const seen = new Map([[0, 1]])   // the empty prefix before index 0
let prefix = 0
let count = 0
for (const x of nums) {
  prefix += x
  count += seen.get(prefix - k) ?? 0
  seen.set(prefix, (seen.get(prefix) ?? 0) + 1)
}
return count
```

Negative numbers are fine, because this does not need a window to shrink monotonically.

### Worked example: nums = [1, 2, 3], k = 3

```text
start: seen = {0:1}, prefix = 0, count = 0

x    prefix  need (prefix-k)  seen has need?   count   seen after
1       1         -2             0 times          0     {0:1, 1:1}
2       3          0             1 time           1     {0:1, 1:1, 3:1}
3       6          3             1 time           2     {0:1, 1:1, 3:1, 6:1}

answer 2: the subarrays [1,2] and [3]
```

## Variant: sums divisible by k (prefix remainders)

When the question is "sum divisible by k", use the remainder of the prefix instead of the value. Two prefixes with the same remainder enclose a subarray whose sum is divisible by k. The first index for each remainder gives the longest such gap. See Continuous Subarray Sum in the problems.

## Variant: prefix products

The same running-total idea works with multiplication. The product of everything except `nums[i]` is the product of the left prefix times the product of the right suffix. This avoids division, which fails on zeros. See Product of Array Except Self.

## Variant: difference arrays for range updates

Prefix sums answer queries. A **difference array** handles many updates. Adding `x` to every element from `l` to `r` would take O(r - l) if done directly. Instead, record two changes:

```text
d[l]     += x      (the increase starts here)
d[r + 1] -= x      (and stops after r)
```

After all updates, a single running sum over `d` restores the real values:

```text
n = 5, start with d = [0,0,0,0,0,0]

add 2 to [1..3]:  d[1] += 2,  d[4] -= 2   -> d = [0, 2, 0, 0,-2, 0]
add 1 to [0..4]:  d[0] += 1,  d[5] -= 1   -> d = [1, 2, 0, 0,-2,-1]

running sum:      1,  3,  3,  3,  1      (and 0 at index 5)
values:          [1,  3,  3,  3,  1]
```

Each update costs O(1), and one O(n) pass at the end rebuilds the array. Car Pooling uses exactly this: boarding and leaving passengers are the updates, and the running sum is the load.

## Variant: 2D prefix sums

For a grid, let `P[i][j]` be the sum of the top-left block of `i` rows and `j` columns. Build it with inclusion-exclusion:

```text
P[i][j] = matrix[i-1][j-1] + P[i-1][j] + P[i][j-1] - P[i-1][j-1]
```

A rectangle from `(r1, c1)` to `(r2, c2)` is then four lookups:

```text
grid [[1, 2],       P (zero row and column added):
      [3, 4]]        0  0  0
                     0  1  3
                     0  4 10

sum of the cell (1,1) = P[2][2] - P[1][2] - P[2][1] + P[1][1]
                      = 10 - 3 - 4 + 1 = 4
```

The subtracted strips overlap in the corner, so that corner is added back once. That is inclusion-exclusion.

## Complexity cheat sheet

| Task | Time | Extra space |
|---|---|---|
| Build a prefix array | O(n) | O(n) |
| Range sum query (after building) | O(1) | O(1) |
| Count subarrays with sum k (map) | O(n) | O(n) |
| m range updates with a difference array, then rebuild | O(m + n) | O(n) |
| 2D prefix sums: build, then each rectangle query | O(mn) build, O(1) query | O(mn) |
| Brute force sum of each range (for comparison) | O(n) per query | O(1) |

## Common mistakes

- **Off-by-one on the range.** Use `p[r + 1] - p[l]` for an inclusive range. `p[r] - p[l]` drops the element at index r.
- **Forgetting the sentinel.** Without `p[0] = 0`, a range starting at index 0 needs a special case, and the count map misses subarrays that start at the front.
- **Inserting into the map before counting.** Update the map after you look up `prefix - k`, or a single element equal to k pairs with itself.
- **Using a sliding window with negative values.** A window only shrinks safely when the values are positive; use prefix sums and a map instead.
- **Using division for prefix products.** A zero in the array breaks it. Use separate left and right passes.
- **Forgetting the extra row and column in 2D.** Without them, the first row and column index to -1.
- **Forgetting the r + 1 in a difference array.** The stop change belongs at r + 1, and d needs length n + 1.

## How to spot it in an interview

- The question asks for many sums over ranges, or for a count of subarrays with a sum or remainder.
- Words like *subarray sum equals k*, *divisible by k*, *balance point*, *between index l and r*, *add to every element in a range*.
- The brute force is two nested loops where the inner loop adds up a piece: a running total removes it.
- Negative numbers are present: a sliding window will not work, but prefix sums with a map will.

## What to say while solving

1. "Brute force adds up every subarray: O(n²) subarrays, each costing O(n) to sum, so O(n³) in the worst case, or O(n²) with a running total."
2. "I'll build prefix sums. A range sum becomes one subtraction, O(1) per query after an O(n) build."
3. "For counting subarrays with sum k, I store how many times each prefix value has appeared. A match gives a subarray, so the total is O(n)."
4. "Edge cases: empty range, a range starting at index 0, zeros and negative numbers, and whether the array changes between queries."
5. "If updates happen between queries, prefix sums would need a rebuild. Then I would reach for a Fenwick or segment tree instead."
