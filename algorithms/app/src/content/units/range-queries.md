## The idea in one minute

Some questions ask about a range of an array: "what is the sum from index l to r?" or "what is the minimum?". If the array never changes, a prefix sum table answers any range sum in O(1). If values change between questions, that table is out of date after every update, and rebuilding it costs O(n).

Range query structures keep both operations cheap. A **Fenwick tree** (binary indexed tree) and a **segment tree** each answer a range query and a point update in O(log n). A **sparse table** answers static range minimum or maximum in O(1) after an O(n log n) build. This unit shows when each one is the right tool.

## Why prefix sums stop working

```text
nums:    3   2  -1   6   5   4  -3   3
prefix:  0   3   5   4  10  15  19  16  19
                     ^ P[i] = sum of the first i values

sum(l..r) = P[r + 1] - P[l]        O(1), but ...
set nums[2] = 3                    every P[i] for i >= 3 changes: O(n) rebuild
```

One update touches up to n prefix sums. The question is how to split the work so that neither kind of operation costs O(n).

## Fenwick tree: each cell covers a block

A Fenwick tree stores a sum in each cell. Cell `k` (1-based) covers the block of values that ends at `k` and has length `lowbit(k)`, where `lowbit(k) = k & -k` is the lowest set bit of `k`.

```text
k   binary  lowbit  covers values
1   0001    1       [1]
2   0010    2       [1..2]
3   0011    1       [3]
4   0100    4       [1..4]
5   0101    1       [5]
6   0110    2       [5..6]
7   0111    1       [7]
8   1000    8       [1..8]
```

**Prefix sum (first k values).** Start at `k`, add `tree[k]`, then remove the lowest set bit (`k -= lowbit(k)`) and repeat. Each step removes one bit, so there are at most log n steps.

**Point update (add delta at position i).** Start at `i`, add delta to `tree[i]`, then move up by adding the lowest bit (`i += lowbit(i)`) until you pass n. Each step adds one bit, so again O(log n).

The code uses 0-based array indices, so it converts with `k = i + 1` first. The diagrams below use 1-based cells.

## Worked example: Fenwick query and update

Array `a = [3, 2, -1, 6, 5, 4, -3, 3]`. The Fenwick cells are:

```text
cell  covers        value
T1    a1            3
T2    a1..a2        5
T3    a3            -1
T4    a1..a4        10        (3 + 2 - 1 + 6)
T5    a5            5
T6    a5..a6        9
T7    a7            -3
T8    a1..a8        19
```

**Query prefix(7)** (sum of a1..a7): 7 → cell 7, then 7 - 1 = 6 → cell 6, then 6 - 2 = 4 → cell 4, then 4 - 4 = 0 stop.

```text
T7 + T6 + T4 = -3 + 9 + 10 = 16     which is 3+2-1+6+5+4-3 = 16 ✓
```

**Update a3 by +4** (from -1 to 3): 3 → cell 3, then 3 + 1 = 4 → cell 4, then 4 + 4 = 8 → cell 8, then 16 > 8 stop.

```text
T3 = -1 + 4 = 3
T4 = 10 + 4 = 14
T8 = 19 + 4 = 23
```

Ask again for prefix(7): `-3 + 9 + 14 = 20`, which is `16 + 4` ✓.

## Fenwick tree code

Sums only. A Fenwick tree needs an operation with an inverse (you must be able to subtract). Sum works; min and max do not.

```js
class Fenwick {
  constructor(n) { this.n = n; this.tree = new Array(n + 1).fill(0) }
  add(i, delta) { for (let k = i + 1; k <= this.n; k += k & -k) this.tree[k] += delta }
  prefix(count) {
    let s = 0
    for (let k = count; k > 0; k -= k & -k) s += this.tree[k]
    return s
  }
  rangeSum(l, r) { return this.prefix(r + 1) - this.prefix(l) }
}
```

Build from an array with n calls to `add`, O(n log n). A linear build exists, but the simple loop is enough for interviews.

## Segment tree: a binary tree of intervals

A segment tree stores the combined value of each interval in a binary tree. The root covers the whole array; each node covers an interval and has two children that split it in half. The leaves hold single values. Any operation with an associative combine works: sum, min, max, gcd.

```text
                 [0..7] sum 19
               /              \
        [0..3] sum 10     [4..7] sum 9
        /        \         /        \
   [0..1] 5   [2..3] 5  [4..5] 9   [6..7] 0
    /   \      /   \     /   \      /   \
   3     2   -1     6   5     4   -3     3
```

A query `[l, r]` visits O(log n) nodes: nodes fully inside the range contribute their stored value, and nodes that partly overlap are split. An update changes one leaf, then recomputes the parents, O(log n).

```js
class SegTree {
  constructor(nums) {
    this.n = nums.length
    this.t = new Array(4 * this.n).fill(0)
    this.build(nums, 1, 0, this.n - 1)
  }
  build(a, node, l, r) {
    if (l === r) { this.t[node] = a[l]; return }
    const m = (l + r) >> 1
    this.build(a, 2 * node, l, m)
    this.build(a, 2 * node + 1, m + 1, r)
    this.t[node] = this.t[2 * node] + this.t[2 * node + 1]
  }
  update(node, l, r, i, v) {
    if (l === r) { this.t[node] = v; return }
    const m = (l + r) >> 1
    if (i <= m) this.update(2 * node, l, m, i, v)
    else this.update(2 * node + 1, m + 1, r, i, v)
    this.t[node] = this.t[2 * node] + this.t[2 * node + 1]
  }
  query(node, l, r, ql, qr) {
    if (qr < l || r < ql) return 0
    if (ql <= l && r <= qr) return this.t[node]
    const m = (l + r) >> 1
    return this.query(2 * node, l, m, ql, qr) + this.query(2 * node + 1, m + 1, r, ql, qr)
  }
}
```

Use `new SegTree(nums)`, then `st.query(1, 0, n - 1, l, r)` and `st.update(1, 0, n - 1, i, v)`. For min, replace `+` with `Math.min` and the `0` for an empty range with `Infinity`. The array is 4n long because a tree over n leaves has fewer than 4n nodes when indexed this way.

## Lazy propagation

A range update such as "add 5 to every value from l to r" would touch O(n) leaves in a plain segment tree. Lazy propagation stores a pending change at the nodes that fully cover the range and pushes it down to children only when a query or an update needs to look inside. With a pending `add` tag, the range update costs O(log n) and so does the query.

The rule to remember: a node's stored value is already correct for its own interval, but its children may still owe it a tag. Push the tag down before you read or change a child.

## Sparse table: static range minimum

When the array never changes, build a table where `table[k][i]` is the minimum of the window `[i, i + 2^k)`. Each level is built from the one below it, so the build is O(n log n).

```text
nums = [5, 2, 8, 1, 9, 3]
k=0 (windows of 1):  5  2  8  1  9  3
k=1 (windows of 2):  2  2  1  1  3
k=2 (windows of 4):  1  1  1
```

To answer `[l, r]`, let `k = floor(log2(r - l + 1))`. Two windows of length 2^k cover the range: one starts at `l`, the other ends at `r`. They may overlap, which is safe because min does not change when a value is counted twice. Example `[0, 2]`: length 3, `k = 1`, answer = min(table[1][0], table[1][1]) = min(2, 2) = 2 ✓.

This only works for operations where overlap is harmless (min, max, gcd). Sum counts overlapped values twice, so sums need a prefix table or a Fenwick tree.

## Coordinate compression

Sometimes the values are huge or sparse, but you only need their order: "how many earlier values are smaller than x?". Replace each value by its rank among the sorted distinct values.

```text
values:  100  -7  100  42
sorted distinct: -7, 42, 100
ranks:    3     1    3    2
```

Now a Fenwick tree needs one cell per distinct value, not one per possible integer. This is the step that makes "count smaller after self" and "reverse pairs" work. If a query threshold such as `2 * x` is not in the data, include it in the compression as well.

## Choosing a structure

| Queries and updates | Best choice | Query | Update |
|---|---|---|---|
| Sum, no updates | Prefix sums | O(1) | none |
| Min or max, no updates | Sparse table | O(1) | none (rebuild O(n log n)) |
| Sum, point updates | Fenwick tree | O(log n) | O(log n) |
| Min or max, point updates | Segment tree | O(log n) | O(log n) |
| Range update and range query | Segment tree with lazy tags | O(log n) | O(log n) |
| Counts of values below a threshold | Fenwick over compressed values | O(log n) | O(log n) |

## Complexity cheat sheet

| Operation | Time | Space |
|---|---|---|
| Fenwick build (n inserts) | O(n log n) | O(n) |
| Fenwick point update or prefix query | O(log n) | O(n) total |
| Segment tree build | O(n) | O(n), array of 4n |
| Segment tree update or range query | O(log n) | O(1) extra per call, O(log n) recursion |
| Sparse table build | O(n log n) | O(n log n) |
| Sparse table query | O(1) | O(n log n) total |
| Coordinate compression | O(n log n) | O(n) |

## Common mistakes

- **Mixing 0-based and 1-based indices.** The Fenwick loop starts at `i + 1`. Forgetting the shift corrupts every cell.
- **Updating with the new value instead of the difference.** A Fenwick cell stores a sum. Add `newValue - oldValue`, so keep a copy of the array.
- **Using a Fenwick tree for min.** Min has no inverse: you cannot remove a value from a block. Use a segment tree.
- **Overlapping windows in a sum.** A sparse table is wrong for sums because the overlap is counted twice.
- **Forgetting to push a lazy tag.** Reading a child without pushing its parent's pending tag gives stale values.
- **Too small a segment tree array.** Use 4n, or build a tree sized to the next power of two.
- **Off-by-one in range ends.** The queries in this unit are inclusive on both ends; Fenwick uses `prefix(r + 1) - prefix(l)`.

## How to spot it in an interview

- "Sum or minimum over a range, and the array changes": a Fenwick tree for sums, a segment tree for min or max.
- "Count the earlier numbers smaller than this one": a Fenwick tree over compressed values, or merge sort.
- Constraints of 10^5 operations with O(n) per operation are too slow; a range structure brings each to O(log n).
- A range update such as "add x to all of [l, r]" points at lazy propagation.

## What to say while solving

1. "A brute force scan is O(n) per query. A prefix sum makes queries O(1), but any update costs O(n)."
2. "A Fenwick tree stores block sums. Each query and each update touches O(log n) cells, so both are O(log n)."
3. "For min or max I need a segment tree, because min has no inverse."
4. "If the array is static, a sparse table gives O(1) min queries after an O(n log n) build."
5. "Edge cases: an empty query range, a single element, duplicate values, and indices at the ends of the array."
