import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'range-queries',
  title: 'Segment trees and Fenwick trees',
  phase: 6,
  icon: 'range',
  prereqs: ['binary-trees', 'prefix-sums'],
  summary: 'Answer range queries and point updates in O(log n), once the array changes and a prefix sum table is no longer enough.',
  why: 'Prefix sums answer range questions in O(1), but only while the array never changes. Fenwick and segment trees keep both queries and updates at O(log n). Several later problems, such as counting smaller elements to the right or range counts with sorting, are range queries in disguise, so this unit is the toolkit behind them.',
  outcomes: [
    'Explain why a prefix sum table breaks after an update, and what a Fenwick tree changes.',
    'Trace a Fenwick update and query by hand using the lowbit operation.',
    'Build a segment tree, then answer a range query and a point update in O(log n).',
    'Choose between a Fenwick tree, a segment tree, a sparse table and a prefix sum for a given query mix.',
  ],
  signals: [
    '"Sum (or min, max, count) over a range, and the values change": Fenwick tree for sums, segment tree for anything else.',
    '"Range query with no updates": prefix sums for sums, a sparse table for min or max.',
    '"Count of earlier or later values smaller than x": a Fenwick tree over compressed values.',
    '"Many updates to a range, not just one point": a segment tree with lazy propagation.',
    'Values are huge or sparse: coordinate compression first, then use an array-backed structure.',
  ],
  terms: [
    { term: 'Range query', tr: 'Aralık sorgusu', meaning: 'A question about all values between two indices, such as their sum or their minimum.' },
    { term: 'Point update', tr: 'Nokta güncellemesi', meaning: 'Changing one value in the array, without changing the rest.' },
    { term: 'Fenwick tree', tr: 'Fenwick ağacı', meaning: 'A binary indexed tree. Each cell stores the sum of a block whose size is the lowest set bit of its index. Prefix sums and point updates cost O(log n).' },
    { term: 'Lowbit', tr: 'En düşük bit', meaning: 'The value of the lowest set bit of an integer: lowbit(i) = i & -i. It decides which cells a Fenwick update or query touches.' },
    { term: 'Segment tree', tr: 'Segment ağacı', meaning: 'A binary tree in which each node stores the combined value of an interval, and the leaves store single array values.' },
    { term: 'Lazy propagation', tr: 'Gecikmeli yayılım', meaning: 'A segment tree trick: store a pending update at a node and push it down only when a child is needed, so a range update costs O(log n).' },
    { term: 'Sparse table', tr: 'Seyrek tablo', meaning: 'A table of answers for every window whose length is a power of two. It answers static range min or max in O(1) after O(n log n) building.' },
    { term: 'Coordinate compression', tr: 'Koordinat sıkıştırma', meaning: 'Replace each value by its rank among the sorted distinct values. Values become small integers you can index into an array.' },
    { term: 'Associative operation', tr: 'Birleşmeli işlem', meaning: 'An operation where (a op b) op c equals a op (b op c), such as sum, min, max or gcd. Segment trees need one to combine children.' },
  ],
  template: {
    title: 'Fenwick tree: point update, prefix sum',
    js: String.raw`class Fenwick {
  constructor(n) {
    this.n = n
    this.tree = new Array(n + 1).fill(0) // 1-based inside
  }
  add(i, delta) { // i is 0-based
    for (let k = i + 1; k <= this.n; k += k & -k) this.tree[k] += delta
  }
  prefix(count) { // sum of the first count values
    let s = 0
    for (let k = count; k > 0; k -= k & -k) s += this.tree[k]
    return s
  }
  rangeSum(l, r) { // inclusive, 0-based
    return this.prefix(r + 1) - this.prefix(l)
  }
}`,
    py: String.raw`class Fenwick:
    def __init__(self, n):
        self.n = n
        self.tree = [0] * (n + 1)  # 1-based inside

    def add(self, i, delta):  # i is 0-based
        k = i + 1
        while k <= self.n:
            self.tree[k] += delta
            k += k & -k

    def prefix(self, count):  # sum of the first count values
        s = 0
        while count > 0:
            s += self.tree[count]
            count -= count & -count
        return s

    def range_sum(self, l, r):  # inclusive, 0-based
        return self.prefix(r + 1) - self.prefix(l)`,
  },
  complexity: [
    { op: 'Fenwick point update', time: 'O(log n)', space: 'O(n) total' },
    { op: 'Fenwick prefix or range sum', time: 'O(log n)', space: 'O(1) per query' },
    { op: 'Segment tree build', time: 'O(n)', space: 'O(n)' },
    { op: 'Segment tree point update or range query', time: 'O(log n)', space: 'O(1) per query' },
    { op: 'Sparse table build, then min or max query', time: 'O(n log n), then O(1)', space: 'O(n log n)' },
    { op: 'Prefix sums, static array', time: 'O(n) build, O(1) query', space: 'O(n)' },
  ],
  resources: [
    { kind: 'docs', title: 'Fenwick tree', url: 'https://en.wikipedia.org/wiki/Fenwick_tree', source: 'Wikipedia', why: 'The lowbit ranges drawn as a picture, with the update and query paths for each index.', minutes: 15 },
    { kind: 'article', title: 'Fenwick tree (Binary Indexed Tree)', url: 'https://cp-algorithms.com/data_structures/fenwick.html', source: 'CP-Algorithms', why: 'Full code for prefix sums, point updates and range updates, with the reasoning behind the lowbit steps.', minutes: 20 },
    { kind: 'article', title: 'Segment tree', url: 'https://cp-algorithms.com/data_structures/segment_tree.html', source: 'CP-Algorithms', why: 'Recursive and iterative segment trees, plus lazy propagation with worked code.', minutes: 30 },
    { kind: 'docs', title: 'Segment tree', url: 'https://en.wikipedia.org/wiki/Segment_tree', source: 'Wikipedia', why: 'The tree shape, the node count, and the list of operations each variant supports.', minutes: 15 },
    { kind: 'article', title: 'Sparse table', url: 'https://cp-algorithms.com/data_structures/sparse-table.html', source: 'CP-Algorithms', why: 'Why power-of-two windows overlap safely for min and max, which a Fenwick tree cannot do for min.', minutes: 15 },
  ],
  problems: [
    {
      id: 'range-sum-query-mutable',
      title: 'Range Sum Query - Mutable',
      difficulty: 'medium',
      pattern: 'Fenwick tree with point update',
      source: { site: 'LeetCode', slug: 'range-sum-query-mutable' },
      kind: 'class',
      statement: 'Design a class `NumArray` that holds an integer array `nums`.\n\n- `NumArray(nums)` stores the array.\n- `update(index, val)` sets `nums[index] = val`.\n- `sumRange(left, right)` returns the sum of `nums[left..right]`, both ends included.\n\n**Example:** with `nums = [1,3,5]`, `sumRange(0,2)` is `9`. After `update(1,2)`, `sumRange(0,2)` is `8`.\n\n**Constraints:** up to 3 * 10^4 calls in total. A prefix sum table would need rebuilding after every update, so aim for O(log n) per call.',
      fn: 'NumArray',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'any',
      methods: [
        { name: 'sumRange', params: [{ name: 'left', type: 'number' }, { name: 'right', type: 'number' }], returns: 'number' },
        { name: 'update', params: [{ name: 'index', type: 'number' }, { name: 'val', type: 'number' }], returns: 'void' },
      ],
      tests: [
        { args: [['NumArray', 'sumRange', 'update', 'sumRange'], [[[1, 3, 5]], [0, 2], [1, 2], [0, 2]]], expected: [null, 9, null, 8] },
        { args: [['NumArray', 'sumRange', 'update', 'sumRange'], [[[7]], [0, 0], [0, -3], [0, 0]]], expected: [null, 7, null, -3], note: 'single element' },
        { args: [['NumArray', 'sumRange', 'sumRange', 'update', 'sumRange', 'sumRange'], [[[-2, 0, 3, -5, 2, -1]], [0, 2], [2, 5], [3, 4], [0, 5], [3, 3]]], expected: [null, 1, -1, null, 6, 4], note: 'negative values' },
        { args: [['NumArray', 'update', 'update', 'sumRange'], [[[1, 2, 3, 4]], [0, 10], [0, -1], [0, 3]]], expected: [null, null, null, 8], note: 'the same index updated twice' },
        { args: [['NumArray', 'sumRange', 'update', 'sumRange', 'sumRange'], [[[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]], [0, 9], [9, 100], [0, 9], [8, 9]]], expected: [null, 55, null, 145, 109] },
        { args: [['NumArray', 'sumRange', 'update', 'sumRange'], [[[-5, -5, -5]], [1, 2], [1, 0], [0, 2]]], expected: [null, -10, null, -10] },
        { args: [['NumArray', 'sumRange', 'update', 'sumRange'], [[[3, 3]], [0, 1], [0, 3], [0, 1]]], expected: [null, 6, null, 6], note: 'update to the same value' },
      ],
      hints: [
        'A prefix sum table is O(1) to query but O(n) to rebuild after an update. Can a structure give both costs in O(log n)?',
        'Store the array in a Fenwick tree. An update adds the difference (new value minus old value) to every cell that covers the index.',
        'sumRange(l, r) is prefix(r + 1) minus prefix(l), where prefix sums the first count values.',
      ],
      solution: {
        js: String.raw`class NumArray {
  constructor(nums) {
    this.n = nums.length
    this.vals = nums.slice()
    this.tree = new Array(this.n + 1).fill(0)
    for (let i = 0; i < this.n; i++) this.add(i, nums[i])
  }
  add(i, delta) {
    for (let k = i + 1; k <= this.n; k += k & -k) this.tree[k] += delta
  }
  prefix(count) {
    let s = 0
    for (let k = count; k > 0; k -= k & -k) s += this.tree[k]
    return s
  }
  update(index, val) {
    this.add(index, val - this.vals[index])
    this.vals[index] = val
  }
  sumRange(left, right) {
    return this.prefix(right + 1) - this.prefix(left)
  }
}`,
        py: String.raw`class NumArray:
    def __init__(self, nums):
        self.n = len(nums)
        self.vals = list(nums)
        self.tree = [0] * (self.n + 1)
        for i, x in enumerate(nums):
            self.add(i, x)

    def add(self, i, delta):
        k = i + 1
        while k <= self.n:
            self.tree[k] += delta
            k += k & -k

    def prefix(self, count):
        s = 0
        while count > 0:
            s += self.tree[count]
            count -= count & -count
        return s

    def update(self, index, val):
        self.add(index, val - self.vals[index])
        self.vals[index] = val

    def sumRange(self, left, right):
        return self.prefix(right + 1) - self.prefix(left)`,
      },
      explanation: 'Each Fenwick cell covers a block of values whose length is the lowest set bit of its index. An update changes the cells that cover the index by the difference between the new and old values, which is O(log n) cells. A range sum is the difference of two prefix sums, and each prefix sum touches O(log n) cells. We keep a copy of the values so the update knows the old value. A segment tree solves the same problem and also handles min or max.',
      complexity: { time: 'O(log n) per call', space: 'O(n)' },
    },
    {
      id: 'static-range-minimum',
      title: 'Static Range Minimum Queries',
      difficulty: 'medium',
      pattern: 'Sparse table',
      source: { site: 'Classic' },
      statement: 'Given an array `nums` that never changes and a list of queries `[l, r]`, return the minimum of `nums[l..r]` for each query. Both ends are included and indices start at 0.\n\nThis problem is not on LeetCode. It follows the usual static range-minimum task (CSES 1647), with the answers returned as an array instead of printed.\n\n**Example:** `nums = [5,2,8,1,9,3]`, query `[0,2]` returns `2`.',
      fn: 'rangeMinQueries',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'queries', type: 'number[][]' }],
      returns: 'number[]',
      tests: [
        { args: [[5, 2, 8, 1, 9, 3], [[0, 2], [3, 5], [1, 4], [0, 5], [2, 2]]], expected: [2, 1, 1, 1, 8] },
        { args: [[7], [[0, 0]]], expected: [7], note: 'single element' },
        { args: [[-3, -7, 4, 0, -7], [[0, 4], [2, 3], [1, 1]]], expected: [-7, 0, -7], note: 'negative values and a repeated minimum' },
        { args: [[2, 2, 2, 2], [[0, 3], [1, 2]]], expected: [2, 2], note: 'all values equal' },
        { args: [[1, 2, 3, 4, 5, 6], [[0, 5], [2, 4], [5, 5]]], expected: [1, 3, 6], note: 'sorted input' },
        { args: [[4, 9, 1, 7, 3, 8, 2, 6], [[0, 7], [1, 3], [4, 6], [5, 5], [0, 0]]], expected: [1, 1, 2, 8, 4] },
      ],
      hints: [
        'A sparse table stores the minimum of every window whose length is a power of two: table[k][i] covers [i, i + 2^k).',
        'Any range of length L can be covered by two windows of length 2^k where 2^k is the largest power of two at most L. The two may overlap, which is fine for min.',
        'Query: k = floor(log2(r - l + 1)), answer = min(table[k][l], table[k][r - 2^k + 1]).',
      ],
      solution: {
        js: String.raw`function rangeMinQueries(nums, queries) {
  const n = nums.length
  const table = [nums.slice()]
  for (let len = 1; 2 * len <= n; len *= 2) {
    const prev = table[table.length - 1]
    const next = []
    for (let i = 0; i + 2 * len <= n; i++) next.push(Math.min(prev[i], prev[i + len]))
    table.push(next)
  }
  return queries.map(([l, r]) => {
    const k = 31 - Math.clz32(r - l + 1)
    return Math.min(table[k][l], table[k][r - (1 << k) + 1])
  })
}`,
        py: String.raw`def rangeMinQueries(nums, queries):
    n = len(nums)
    table = [list(nums)]
    length = 1
    while 2 * length <= n:
        prev = table[-1]
        table.append([min(prev[i], prev[i + length]) for i in range(n - 2 * length + 1)])
        length *= 2
    out = []
    for l, r in queries:
        k = (r - l + 1).bit_length() - 1
        out.append(min(table[k][l], table[k][r - (1 << k) + 1]))
    return out`,
      },
      explanation: 'Level k of the table holds the minimum of each window of length 2^k, and each level is built from the one below it in O(n). A query of length L uses two windows of length 2^k that together cover [l, r]; they overlap in the middle, which is harmless for min because the minimum of an overlap is counted once for the same values. This is the static trick: the table is never updated, so O(1) queries are possible. For updates, use a segment tree instead.',
      complexity: { time: 'O(n log n) build, O(1) per query', space: 'O(n log n)' },
    },
    {
      id: 'dynamic-range-sum',
      title: 'Dynamic Range Sum Queries',
      difficulty: 'medium',
      pattern: 'Fenwick tree with point update',
      source: { site: 'Classic' },
      statement: 'You get an array `nums` and a list of operations. Each operation is `[type, a, b]`:\n\n- `[0, i, v]` sets `nums[i] = v`.\n- `[1, l, r]` asks for the sum of `nums[l..r]`, both ends included.\n\nReturn the answers to the type 1 operations, in order.\n\nThis problem is not on LeetCode. It follows the usual dynamic range-sum task (CSES 1648), with the answers returned as an array instead of printed.\n\n**Example:** `nums = [1,3,5,7,9]`, operations `[[1,0,4],[0,2,10],[1,1,3]]` return `[25, 20]`.',
      fn: 'dynamicRangeSum',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'ops', type: 'number[][]' }],
      returns: 'number[]',
      tests: [
        { args: [[1, 3, 5, 7, 9], [[1, 0, 4], [0, 2, 10], [1, 1, 3], [1, 2, 2], [0, 0, -1], [1, 0, 4]]], expected: [25, 20, 10, 28] },
        { args: [[4], [[1, 0, 0], [0, 0, 0], [1, 0, 0]]], expected: [4, 0], note: 'single element set to zero' },
        { args: [[0, 0, 0], [[0, 1, 5], [0, 1, 5], [1, 0, 2]]], expected: [5], note: 'the same value set twice' },
        { args: [[-2, -4, 6], [[1, 0, 2], [0, 1, 10], [1, 0, 1]]], expected: [0, 8] },
        { args: [[3], [[0, 0, 1]]], expected: [], note: 'no queries' },
        { args: [[1, 2, 3, 4, 5, 6, 7, 8], [[1, 0, 7], [0, 7, 0], [1, 4, 7], [0, 4, -5], [1, 3, 5]]], expected: [36, 18, 5] },
      ],
      hints: [
        'Two costs matter: a set and a sum. A prefix sum table gets slow on every set, so use a structure with O(log n) for both.',
        'A Fenwick tree stores block sums. A set adds (new value minus old value) to the blocks covering the index.',
        'Keep a copy of the current values so you know the old value at each set.',
      ],
      solution: {
        js: String.raw`function dynamicRangeSum(nums, ops) {
  const n = nums.length
  const vals = nums.slice()
  const tree = new Array(n + 1).fill(0)
  const add = (i, delta) => {
    for (let k = i + 1; k <= n; k += k & -k) tree[k] += delta
  }
  const prefix = (count) => {
    let s = 0
    for (let k = count; k > 0; k -= k & -k) s += tree[k]
    return s
  }
  vals.forEach((x, i) => add(i, x))
  const out = []
  for (const [type, a, b] of ops) {
    if (type === 0) {
      add(a, b - vals[a])
      vals[a] = b
    } else {
      out.push(prefix(b + 1) - prefix(a))
    }
  }
  return out
}`,
        py: String.raw`def dynamicRangeSum(nums, ops):
    n = len(nums)
    vals = list(nums)
    tree = [0] * (n + 1)

    def add(i, delta):
        k = i + 1
        while k <= n:
            tree[k] += delta
            k += k & -k

    def prefix(count):
        s = 0
        while count > 0:
            s += tree[count]
            count -= count & -count
        return s

    for i, x in enumerate(vals):
        add(i, x)
    out = []
    for kind, a, b in ops:
        if kind == 0:
            add(a, b - vals[a])
            vals[a] = b
        else:
            out.append(prefix(b + 1) - prefix(a))
    return out`,
      },
      explanation: 'Build the Fenwick tree from the starting values in O(n log n), or O(n) with the usual bottom-up build. A set changes the stored value by the difference, a query is two prefix sums, and both take O(log n). A static prefix sum array would be O(1) per query but O(n) per set, which is the wrong trade when both kinds of operation are frequent.',
      complexity: { time: 'O((n + q) log n)', space: 'O(n)' },
    },
    {
      id: 'my-calendar-i',
      title: 'My Calendar I',
      difficulty: 'medium',
      pattern: 'Sorted intervals with binary search',
      source: { site: 'LeetCode', slug: 'my-calendar-i' },
      kind: 'class',
      statement: 'Implement a class `MyCalendar`. Each booking is a half-open interval `[start, end)`. The method `book(start, end)` returns `true` and records the booking if it does not overlap any booking already made, and returns `false` otherwise. Two bookings may touch: `[10, 20)` and `[20, 30)` do not overlap.\n\n**Example:** after `book(10, 20)`, `book(15, 25)` returns `false` and `book(20, 30)` returns `true`.\n\n**Constraints:** up to 1000 calls to `book`, `0 <= start < end <= 10^9`.',
      fn: 'MyCalendar',
      params: [],
      returns: 'any',
      methods: [
        { name: 'book', params: [{ name: 'start', type: 'number' }, { name: 'end', type: 'number' }], returns: 'boolean' },
      ],
      tests: [
        { args: [['MyCalendar', 'book', 'book', 'book'], [[], [10, 20], [15, 25], [20, 30]]], expected: [null, true, false, true] },
        { args: [['MyCalendar', 'book', 'book', 'book'], [[], [5, 10], [10, 15], [0, 5]]], expected: [null, true, true, true], note: 'bookings that only touch' },
        { args: [['MyCalendar', 'book', 'book', 'book', 'book'], [[], [1, 100], [10, 20], [50, 60], [100, 101]]], expected: [null, true, false, false, true], note: 'one long booking blocks the inside' },
        { args: [['MyCalendar', 'book', 'book', 'book'], [[], [0, 2], [2, 4], [1, 3]]], expected: [null, true, true, false] },
        { args: [['MyCalendar', 'book', 'book', 'book', 'book', 'book', 'book'], [[], [1, 2], [3, 4], [5, 6], [2, 3], [0, 1], [1, 3]]], expected: [null, true, true, true, true, true, false], note: 'bookings inserted out of order' },
      ],
      hints: [
        'Keep the accepted bookings sorted by start. A new booking can only overlap its neighbours in that order.',
        'Binary search finds where the new start belongs. Check the booking just before it (does it end after the new start?) and the one just after it (does it start before the new end?).',
        'Insert the new booking at that position so the list stays sorted.',
      ],
      solution: {
        js: String.raw`class MyCalendar {
  constructor() {
    this.starts = []
    this.ends = []
  }
  book(start, end) {
    let lo = 0
    let hi = this.starts.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (this.starts[mid] < start) lo = mid + 1
      else hi = mid
    }
    if (lo > 0 && this.ends[lo - 1] > start) return false
    if (lo < this.starts.length && this.starts[lo] < end) return false
    this.starts.splice(lo, 0, start)
    this.ends.splice(lo, 0, end)
    return true
  }
}`,
        py: String.raw`class MyCalendar:
    def __init__(self):
        self.starts = []
        self.ends = []

    def book(self, start, end):
        i = bisect_left(self.starts, start)
        if i > 0 and self.ends[i - 1] > start:
            return False
        if i < len(self.starts) and self.starts[i] < end:
            return False
        self.starts.insert(i, start)
        self.ends.insert(i, end)
        return True`,
      },
      explanation: 'Accepted bookings never overlap, so sorting them by start also sorts them by end. For a new booking, only the neighbours at its sorted position can conflict: an earlier booking conflicts when its end is after the new start, and a later booking conflicts when its start is before the new end. The binary search finds the position in O(log n); the splice keeps the arrays sorted in O(n). A balanced tree or a segment tree over coordinates gives O(log n) for the insert too, which is worth mentioning.',
      complexity: { time: 'O(n) per book (O(log n) search, O(n) insert)', space: 'O(n)' },
    },
    {
      id: 'count-of-smaller-numbers-after-self',
      title: 'Count of Smaller Numbers After Self',
      difficulty: 'hard',
      pattern: 'Fenwick tree over compressed values',
      source: { site: 'LeetCode', slug: 'count-of-smaller-numbers-after-self' },
      statement: 'Given an integer array `nums`, return an array `counts` where `counts[i]` is the number of indices `j > i` with `nums[j] < nums[i]`. Equal values do not count.\n\n**Example:** `nums = [5,2,6,1]` returns `[2,1,1,0]`.\n\n**Constraints:** `1 <= nums.length <= 10^5`, `-10^4 <= nums[i] <= 10^4`.',
      fn: 'countSmaller',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number[]',
      tests: [
        { args: [[5, 2, 6, 1]], expected: [2, 1, 1, 0] },
        { args: [[-1]], expected: [0], note: 'single element' },
        { args: [[-1, -1]], expected: [0, 0], note: 'equal values do not count' },
        { args: [[1, 2, 3]], expected: [0, 0, 0], note: 'sorted ascending' },
        { args: [[3, 2, 1]], expected: [2, 1, 0], note: 'sorted descending' },
        { args: [[2, 0, 1, 2, 0, 1]], expected: [4, 0, 1, 2, 0, 0], note: 'repeated values' },
        { args: [[26, 78, 27, 100, 33, 67, 90, 51]], expected: [0, 4, 0, 4, 0, 1, 1, 0] },
      ],
      hints: [
        'Scan from right to left. When you reach nums[i], the values already seen are exactly the ones after it.',
        'You need "how many seen values are below x" quickly. Compress the values to ranks 1..m and use a Fenwick tree over the ranks.',
        'Query the prefix up to rank(x) - 1 (strictly smaller), then add 1 at rank(x).',
      ],
      solution: {
        js: String.raw`function countSmaller(nums) {
  const sorted = [...new Set(nums)].sort((a, b) => a - b)
  const rank = new Map(sorted.map((v, i) => [v, i + 1]))
  const m = sorted.length
  const tree = new Array(m + 1).fill(0)
  const out = new Array(nums.length)
  for (let i = nums.length - 1; i >= 0; i--) {
    const r = rank.get(nums[i])
    let s = 0
    for (let k = r - 1; k > 0; k -= k & -k) s += tree[k]
    out[i] = s
    for (let k = r; k <= m; k += k & -k) tree[k]++
  }
  return out
}`,
        py: String.raw`def countSmaller(nums):
    sorted_vals = sorted(set(nums))
    rank = {v: i + 1 for i, v in enumerate(sorted_vals)}
    m = len(sorted_vals)
    tree = [0] * (m + 1)
    out = [0] * len(nums)
    for i in range(len(nums) - 1, -1, -1):
        r = rank[nums[i]]
        s = 0
        k = r - 1
        while k > 0:
            s += tree[k]
            k -= k & -k
        out[i] = s
        k = r
        while k <= m:
            tree[k] += 1
            k += k & -k
    return out`,
      },
      explanation: 'Going right to left, the Fenwick tree holds exactly the values after the current index. Compressing values to ranks keeps the tree small even when the numbers are large. The count of smaller values is the prefix sum up to the rank just below the current value, so equal values are excluded by construction. Each element costs one query and one update, O(log n) each, so the total is O(n log n). Merge sort solves the same problem in the same time, and the sorting unit shows that version.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'reverse-pairs',
      title: 'Reverse Pairs',
      difficulty: 'hard',
      pattern: 'Fenwick tree with a second value',
      source: { site: 'LeetCode', slug: 'reverse-pairs' },
      statement: 'Given an integer array `nums`, return the number of pairs `(i, j)` with `i < j` and `nums[i] > 2 * nums[j]`.\n\n**Example:** `nums = [1,3,2,3,1]` returns `2`.\n\n**Constraints:** `1 <= nums.length <= 5 * 10^4`, `-2^31 <= nums[i] <= 2^31 - 1`.',
      fn: 'reversePairs',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[1, 3, 2, 3, 1]], expected: 2 },
        { args: [[2, 4, 3, 5, 1]], expected: 3 },
        { args: [[1]], expected: 0, note: 'single element' },
        { args: [[5, 4, 3, 2, 1]], expected: 4 },
        { args: [[-1, -2, -3]], expected: 3, note: 'negative values' },
        { args: [[2, 2, 2]], expected: 0, note: 'equal values are never a pair' },
        { args: [[1000000000, 1]], expected: 1, note: 'large values' },
        { args: [[-5, 3, -2, 8]], expected: 1 },
      ],
      hints: [
        'Scan left to right. For each nums[j], count earlier values greater than 2 * nums[j].',
        'The threshold 2 * nums[j] is not an element of the array, so compress the array together with all doubled values.',
        'Earlier values greater than the threshold = (number of earlier values) minus (earlier values at or below the threshold).',
      ],
      solution: {
        js: String.raw`function reversePairs(nums) {
  const all = [...new Set(nums.flatMap((x) => [x, 2 * x]))].sort((a, b) => a - b)
  const rank = new Map(all.map((v, i) => [v, i + 1]))
  const m = all.length
  const tree = new Array(m + 1).fill(0)
  let count = 0
  for (let j = 0; j < nums.length; j++) {
    let s = 0
    for (let k = rank.get(2 * nums[j]); k > 0; k -= k & -k) s += tree[k]
    count += j - s
    for (let k = rank.get(nums[j]); k <= m; k += k & -k) tree[k]++
  }
  return count
}`,
        py: String.raw`def reversePairs(nums):
    all_vals = sorted(set(v for x in nums for v in (x, 2 * x)))
    rank = {v: i + 1 for i, v in enumerate(all_vals)}
    m = len(all_vals)
    tree = [0] * (m + 1)
    count = 0
    for j, x in enumerate(nums):
        s = 0
        k = rank[2 * x]
        while k > 0:
            s += tree[k]
            k -= k & -k
        count += j - s
        k = rank[x]
        while k <= m:
            tree[k] += 1
            k += k & -k
    return count`,
      },
      explanation: 'Fix the right element j. The earlier values are the j items already inserted, so the answer for j is j minus the number of earlier values that are at most 2 * nums[j]. That number is a prefix sum over ranks, so the threshold 2 * nums[j] must be a coordinate too, which is why the compression includes doubled values. Each step costs O(log n), for O(n log n) total. Merge sort also counts reverse pairs in O(n log n); the Fenwick version is the one to write when you already have the structure in mind.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'count-of-range-sum',
      title: 'Count of Range Sum',
      difficulty: 'hard',
      pattern: 'Prefix sums with a Fenwick tree',
      source: { site: 'LeetCode', slug: 'count-of-range-sum' },
      statement: 'Given an integer array `nums` and two integers `lower` and `upper`, return how many contiguous subarrays have a sum between `lower` and `upper`, both included.\n\n**Example:** `nums = [-2,5,-1], lower = -2, upper = 2` returns `3`.\n\n**Constraints:** `1 <= nums.length <= 10^5`, `-10^5 <= nums[i] <= 10^5`, `-10^5 <= lower <= upper <= 10^5`.',
      fn: 'countRangeSum',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'lower', type: 'number' }, { name: 'upper', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[-2, 5, -1], -2, 2], expected: 3 },
        { args: [[0], 0, 0], expected: 1, note: 'single zero' },
        { args: [[1, 2, 3], 3, 5], expected: 3 },
        { args: [[-1, -1, -1], -2, -1], expected: 5 },
        { args: [[2, -1, 3], 0, 4], expected: 5 },
        { args: [[1, -1, 1, -1], 0, 0], expected: 4, note: 'many zero sums' },
        { args: [[-3], -3, -3], expected: 1 },
      ],
      hints: [
        'A subarray sum from i to j is P[j] minus P[i], where P is the prefix sum array that starts with 0.',
        'So you need pairs i < j with lower <= P[j] - P[i] <= upper. Scan j from left to right and count the earlier P[i] that fall in [P[j] - upper, P[j] - lower].',
        'Compress the prefix sums and use a Fenwick tree to count how many inserted values are at most a bound.',
      ],
      solution: {
        js: String.raw`function countRangeSum(nums, lower, upper) {
  const P = [0]
  for (const x of nums) P.push(P[P.length - 1] + x)
  const sorted = [...new Set(P)].sort((a, b) => a - b)
  const m = sorted.length
  const rank = new Map(sorted.map((v, i) => [v, i + 1]))
  const tree = new Array(m + 1).fill(0)
  const countLE = (x) => {
    let lo = 0
    let hi = m
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (sorted[mid] <= x) lo = mid + 1
      else hi = mid
    }
    return lo
  }
  const prefix = (k) => {
    let s = 0
    for (; k > 0; k -= k & -k) s += tree[k]
    return s
  }
  let count = 0
  for (const p of P) {
    count += prefix(countLE(p - lower)) - prefix(countLE(p - upper - 1))
    for (let k = rank.get(p); k <= m; k += k & -k) tree[k]++
  }
  return count
}`,
        py: String.raw`def countRangeSum(nums, lower, upper):
    P = [0]
    for x in nums:
        P.append(P[-1] + x)
    sorted_vals = sorted(set(P))
    m = len(sorted_vals)
    rank = {v: i + 1 for i, v in enumerate(sorted_vals)}
    tree = [0] * (m + 1)

    def prefix(k):
        s = 0
        while k > 0:
            s += tree[k]
            k -= k & -k
        return s

    count = 0
    for p in P:
        count += prefix(bisect_right(sorted_vals, p - lower)) - prefix(bisect_right(sorted_vals, p - upper - 1))
        k = rank[p]
        while k <= m:
            tree[k] += 1
            k += k & -k
    return count`,
      },
      explanation: 'A subarray sum is a difference of two prefix sums, so the problem becomes counting earlier prefix sums inside a window [P[j] - upper, P[j] - lower]. Compress the prefix sums, then count the inserted ones at most the upper bound minus the ones at most the lower bound minus one. The two bounds are found by binary search over the sorted values, O(log n) each, and the Fenwick tree holds the inserted counts. Total O(n log n). Merge sort on prefix sums solves it the same way.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'falling-squares',
      title: 'Falling Squares',
      difficulty: 'hard',
      pattern: 'Interval max over a stack of drops',
      source: { site: 'LeetCode', slug: 'falling-squares' },
      statement: 'Squares are dropped one by one on an infinite number line. Each entry `[left, side]` is a square covering `[left, left + side)`. It falls straight down and lands on top of the highest square it touches, or on the ground if none. After each drop, return the height of the tallest stack so far.\n\n**Example:** `positions = [[1,2],[2,3],[6,1]]` returns `[2,5,5]`.\n\n**Constraints:** `1 <= positions.length <= 1000`, `1 <= left, side <= 10^8`.',
      fn: 'fallingSquares',
      params: [{ name: 'positions', type: 'number[][]' }],
      returns: 'number[]',
      tests: [
        { args: [[[1, 2], [2, 3], [6, 1]]], expected: [2, 5, 5] },
        { args: [[[100, 100], [200, 100]]], expected: [100, 100], note: 'no overlap' },
        { args: [[[0, 4], [2, 1], [1, 2]]], expected: [4, 5, 7], note: 'a square lands on a square that lands on a square' },
        { args: [[[2, 2], [1, 2], [3, 1]]], expected: [2, 4, 4] },
        { args: [[[1, 1]]], expected: [1], note: 'single square' },
        { args: [[[0, 5], [1, 1]]], expected: [5, 6], note: 'a small square on a tall one' },
      ],
      hints: [
        'Keep the squares placed so far as [left, right, top]. A new square lands on the highest top among the squares it overlaps.',
        'Two intervals [a, b) and [c, d) overlap when a < d and c < b.',
        'The new top is base + side, where base is the highest overlapped top (0 if none). Track the running maximum of all tops.',
      ],
      solution: {
        js: String.raw`function fallingSquares(positions) {
  const placed = []
  const out = []
  let best = 0
  for (const [left, side] of positions) {
    const right = left + side
    let base = 0
    for (const [l, r, top] of placed) {
      if (l < right && left < r) base = Math.max(base, top)
    }
    const top = base + side
    placed.push([left, right, top])
    best = Math.max(best, top)
    out.push(best)
  }
  return out
}`,
        py: String.raw`def fallingSquares(positions):
    placed = []
    out = []
    best = 0
    for left, side in positions:
        right = left + side
        base = 0
        for l, r, top in placed:
            if l < right and left < r:
                base = max(base, top)
        top = base + side
        placed.append((left, right, top))
        best = max(best, top)
        out.append(best)
    return out`,
      },
      explanation: 'Each square rests on the highest surface under its footprint. The surface height under a point is the top of the last square that covers it, so the base is the maximum top over the squares it overlaps. This version checks every earlier square, which is O(n²) and fine for n up to 1000. The optimal approach stores heights over compressed coordinates in a segment tree with range-max and range-assign lazy updates, which is O(n log n). That is the lazy propagation idea from this unit, and it is the answer to mention if the interviewer asks for better.',
      complexity: { time: 'O(n²) here, O(n log n) with a lazy segment tree', space: 'O(n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'My Calendar II', slug: 'my-calendar-ii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'My Calendar III', slug: 'my-calendar-iii', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Range Module', slug: 'range-module', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Corporate Flight Bookings', slug: 'corporate-flight-bookings', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Stock Price Fluctuation', slug: 'stock-price-fluctuation', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Range Frequency Queries', slug: 'range-frequency-queries', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Create Sorted Array through Instructions', slug: 'create-sorted-array-through-instructions', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Longest Increasing Subsequence II', slug: 'longest-increasing-subsequence-ii', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Shifting Letters II', slug: 'shifting-letters-ii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Query Kth Smallest Trimmed Number', slug: 'query-kth-smallest-trimmed-number', difficulty: 'medium' },
  ],
  quiz: [
    { q: 'A prefix sum table answers range sums in O(1). Why is it a poor choice when the array changes often?', options: ['It uses too much memory', 'One update changes many prefix sums, so rebuilding costs O(n)', 'It cannot store negative numbers', 'Range sums are never O(1)'], answer: 1, explain: 'Changing one value shifts every prefix sum after it. A Fenwick tree keeps both operations at O(log n).' },
    { q: 'For index 12 (binary 1100), what is lowbit(12) = 12 & -12?', options: ['1', '4', '8', '12'], answer: 1, explain: 'The lowest set bit of 1100 is the bit worth 4. A Fenwick cell at index 12 therefore covers the 4 values ending there.' },
    { q: 'Why does a sparse table work for range minimum even though two windows overlap?', options: ['Overlapping windows are always disjoint', 'Min of an overlap does not change the answer, because the same values are counted twice harmlessly', 'It stores each value once only', 'The overlap is removed in the query'], answer: 1, explain: 'Min and max are idempotent: taking the same value twice does not change the result. Sum is not, so a sparse table cannot answer range sums this way.' },
    { q: 'In Count of Smaller Numbers After Self, why scan from right to left?', options: ['Then the Fenwick tree holds exactly the values after the current index', 'Fenwick trees need descending input', 'It makes the values smaller', 'Right to left is always faster'], answer: 0, explain: 'When you reach index i, the values already inserted are the ones to its right, which is what the query counts.' },
    { q: 'What does a lazy segment tree store that a plain one does not?', options: ['The values of the leaves only', 'Pending updates at nodes that are pushed down only when a child is needed', 'A copy of the whole array at every node', 'Random priorities for each node'], answer: 1, explain: 'Pushing a range update down immediately would touch many nodes. Lazy tags keep a range update at O(log n).' },
    { q: 'Why does Reverse Pairs compress doubled values as well as the array?', options: ['The threshold 2 * nums[j] must be a coordinate to query its rank', 'Doubled values are always the answer', 'Fenwick trees cannot hold values above 100', 'It removes duplicates'], answer: 0, explain: 'The Fenwick query needs the rank of the threshold 2 * nums[j], so that threshold has to appear in the compressed list.' },
  ],
}
