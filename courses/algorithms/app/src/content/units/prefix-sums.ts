import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'prefix-sums',
  title: 'Prefix sums',
  phase: 2,
  icon: 'sum',
  prereqs: ['arrays-strings', 'hashing'],
  summary: 'Precompute running totals once, so any range sum becomes one subtraction, and pair prefix totals with a hash map to count subarrays.',
  why: 'Prefix sums turn repeated range sums into O(1) queries and turn "subarray with sum k" from O(n²) into O(n). Difference arrays use the same idea in reverse for range updates. Range-queries (Fenwick and segment trees) extend this when the array changes, and 2D prefix sums appear in matrix problems.',
  outcomes: [
    'Build a prefix array with p[0] = 0 and answer any range sum as p[r + 1] - p[l].',
    'Count subarrays with a target sum by storing prefix values in a hash map.',
    'Use a difference array to apply many range updates in O(1) each, then rebuild with one pass.',
    'Extend prefix sums to a 2D grid with inclusion-exclusion.',
  ],
  signals: [
    '"Sum of elements between index l and r", asked many times: build a prefix array.',
    '"Count subarrays whose sum is k" or "divisible by k": prefix totals in a Map.',
    '"Add a value to every element in a range", many times: a difference array.',
    '"Balance point", "left sum equals right sum": total minus the prefix.',
    '"Sum over a rectangle of a matrix": 2D prefix sums.',
    'Brute force is two nested loops that each add up a piece: a running total removes the inner loop.',
  ],
  terms: [
    { term: 'Prefix sum', tr: 'Önek toplamı', meaning: 'The sum of the first i elements. p[i] = nums[0] + ... + nums[i - 1].' },
    { term: 'Sentinel (p[0] = 0)', tr: 'Bekçi (sentinel)', meaning: 'An extra 0 at the front of the prefix array. It makes every range formula work without a special case for l = 0.' },
    { term: 'Range sum', tr: 'Aralık toplamı', meaning: 'The sum of a contiguous slice [l, r]. With prefixes it is p[r + 1] - p[l].' },
    { term: 'Difference array', tr: 'Fark dizisi', meaning: 'An array d where d[i] = nums[i] - nums[i - 1]. Adding x to a range [l, r] is two changes: d[l] += x and d[r + 1] -= x.' },
    { term: 'Prefix-sum hash map', tr: 'Önek toplamı haritası', meaning: 'A Map from each prefix value to how many times it occurred so far. A repeat means the subarray between has the target sum.' },
    { term: 'Prefix product', tr: 'Önek çarpımı', meaning: 'The running product, used when division is not allowed or zeros are present.' },
    { term: 'Inclusion-exclusion', tr: 'Kapsama-dışarlama', meaning: 'Adding and subtracting overlapping parts to count a union or rectangle exactly once. Used for 2D prefix sums.' },
    { term: 'Subarray', tr: 'Alt dizi', meaning: 'A contiguous part of the array. Prefix sums count and sum subarrays; subsequences do not need to be contiguous.' },
  ],
  template: {
    title: 'Prefix array and prefix-sum counting',
    js: String.raw`// Range sum in O(1) after O(n) setup
const p = [0]
for (const x of nums) p.push(p[p.length - 1] + x)
const sumRange = (l, r) => p[r + 1] - p[l]

// Count subarrays with sum k
const seen = new Map([[0, 1]])
let prefix = 0
let count = 0
for (const x of nums) {
  prefix += x
  count += seen.get(prefix - k) ?? 0
  seen.set(prefix, (seen.get(prefix) ?? 0) + 1)
}`,
    py: String.raw`# Range sum in O(1) after O(n) setup
p = [0]
for x in nums:
    p.append(p[-1] + x)

def sum_range(l, r):
    return p[r + 1] - p[l]

# Count subarrays with sum k
seen = defaultdict(int)
seen[0] = 1
prefix = 0
count = 0
for x in nums:
    prefix += x
    count += seen[prefix - k]
    seen[prefix] += 1`,
  },
  complexity: [
    { op: 'Build a prefix array of n items', time: 'O(n)', space: 'O(n)' },
    { op: 'Range sum query after building', time: 'O(1)', space: 'O(1)' },
    { op: 'Count subarrays with sum k (prefix map)', time: 'O(n)', space: 'O(n)' },
    { op: 'Difference array: m range updates, then one rebuild', time: 'O(m + n)', space: 'O(n)' },
    { op: '2D prefix sums: build, then query a rectangle', time: 'O(mn) build, O(1) query', space: 'O(mn)' },
  ],
  resources: [
    { kind: 'course', title: 'Neetcode roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Subarray Sum Equals K sits with the prefix-map problems, and the videos draw the running totals.', minutes: 30 },
    { kind: 'article', title: 'Prefix Sum Array: implementation and applications', url: 'https://www.geeksforgeeks.org/prefix-sum-array-implementation-applications-competitive-programming/', source: 'GeeksforGeeks', why: 'Builds the prefix array, answers range queries and shows 2D prefix sums with small examples.', minutes: 12 },
    { kind: 'article', title: 'Prefix Sums and Difference Arrays', url: 'https://usaco.guide/silver/prefix-sums', source: 'USACO Guide', why: 'Clear proofs for prefix sums and the difference array trick, written for competitive programmers.', minutes: 20 },
    { kind: 'docs', title: 'itertools.accumulate', url: 'https://docs.python.org/3/library/itertools.html#itertools.accumulate', source: 'Python docs', why: 'accumulate builds a running total in one line; start with initial=0 to get the sentinel form.', minutes: 5 },
    { kind: 'article', title: 'Array', url: 'https://www.techinterviewhandbook.org/algorithms/array/', source: 'Tech Interview Handbook', why: 'Short notes on subarray questions and when precomputing totals beats recomputing them.', minutes: 10 },
  ],
  problems: [
    {
      id: 'find-pivot-index',
      title: 'Find Pivot Index',
      difficulty: 'easy',
      pattern: 'Total minus prefix',
      source: { site: 'LeetCode', slug: 'find-pivot-index' },
      statement: 'Given an integer array `nums`, find the leftmost pivot index: an index where the sum of the numbers strictly to its left equals the sum of the numbers strictly to its right. The pivot itself is counted on neither side. Return the index, or `-1` if there is none.\n\n**Example:** `nums = [1,7,3,6,5,6]` returns `3`: the left sum is 11, the right sum is 11.\n\n**Constraints:** `1 <= nums.length <= 10^4`',
      fn: 'pivotIndex',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[1, 7, 3, 6, 5, 6]], expected: 3 },
        { args: [[1, 2, 3]], expected: -1, note: 'no balance point' },
        { args: [[2, 1, -1]], expected: 0, note: 'the pivot is the first element' },
        { args: [[1]], expected: 0, note: 'one element: both sides are empty' },
        { args: [[-1, -1, -1, 0, 1, 1]], expected: 0, note: 'negative numbers' },
        { args: [[0, 0, 0]], expected: 0, note: 'all zeros: the leftmost wins' },
        { args: [[1, -1, 0, 0]], expected: 2, note: 'the pivot is not the first index' },
      ],
      hints: [
        'The sum to the left at index i is the prefix before i. What is the sum to the right if you know the total?',
        'Right sum = total - left - nums[i]. Keep a running left sum and check the equation at each index.',
      ],
      solution: {
        js: String.raw`function pivotIndex(nums) {
  const total = nums.reduce((a, b) => a + b, 0)
  let left = 0
  for (let i = 0; i < nums.length; i++) {
    if (left === total - left - nums[i]) return i
    left += nums[i]
  }
  return -1
}`,
        py: String.raw`def pivotIndex(nums):
    total = sum(nums)
    left = 0
    for i, x in enumerate(nums):
        if left == total - left - x:
            return i
        left += x
    return -1`,
      },
      explanation: 'Computing the right sum from scratch at every index is O(n²). Instead, compute the total once. At index i, the right sum is total - left - nums[i], where left is the running prefix. One pass with a single running variable gives O(n). The leftmost match is found first because the loop checks indices in order.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'range-sum-query-immutable',
      title: 'Range Sum Query - Immutable',
      difficulty: 'easy',
      pattern: 'Prefix array, O(1) query',
      source: { site: 'LeetCode', slug: 'range-sum-query-immutable' },
      statement: 'Design a class `NumArray` that is built from an integer array `nums` and answers many `sumRange(left, right)` queries. `sumRange` returns the sum of the elements from index `left` to index `right`, both included. The array never changes after it is built.\n\n**Example:** with `nums = [-2,0,3,-5,2,-1]`, `sumRange(0, 2)` returns `1` and `sumRange(2, 5)` returns `-1`.\n\n**Constraints:** `1 <= nums.length <= 10^4`, up to 10^4 calls to `sumRange`.',
      kind: 'class',
      fn: 'NumArray',
      params: [{ name: 'nums', type: 'number[]' }],
      methods: [
        { name: 'sumRange', params: [{ name: 'left', type: 'number' }, { name: 'right', type: 'number' }], returns: 'number' },
      ],
      returns: 'any',
      tests: [
        { args: [['NumArray', 'sumRange', 'sumRange', 'sumRange'], [[[-2, 0, 3, -5, 2, -1]], [0, 2], [2, 5], [0, 5]]], expected: [null, 1, -1, -3] },
        { args: [['NumArray', 'sumRange'], [[[5]], [0, 0]]], expected: [null, 5], note: 'one element' },
        { args: [['NumArray', 'sumRange', 'sumRange'], [[[1, 1, 1, 1]], [1, 3], [0, 0]]], expected: [null, 3, 1] },
        { args: [['NumArray', 'sumRange', 'sumRange'], [[[0, -1, -1]], [1, 2], [0, 1]]], expected: [null, -2, -1], note: 'negative ranges' },
        { args: [['NumArray', 'sumRange', 'sumRange'], [[[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]], [3, 7], [0, 9]]], expected: [null, 30, 55], note: 'bigger case' },
        { args: [['NumArray', 'sumRange', 'sumRange'], [[[4, 4]], [1, 1], [0, 1]]], expected: [null, 4, 8], note: 'the last index on its own' },
      ],
      hints: [
        'Adding the slice on every query costs O(n) per call. What could you compute once, in the constructor?',
        'Store the running totals: p[0] = 0 and p[i + 1] = p[i] + nums[i]. Then the slice from left to right is p[right + 1] - p[left].',
      ],
      solution: {
        js: String.raw`class NumArray {
  constructor(nums) {
    this.prefix = [0]
    for (const x of nums) this.prefix.push(this.prefix[this.prefix.length - 1] + x)
  }
  sumRange(left, right) {
    return this.prefix[right + 1] - this.prefix[left]
  }
}`,
        py: String.raw`class NumArray:
    def __init__(self, nums):
        self.prefix = [0]
        for x in nums:
            self.prefix.append(self.prefix[-1] + x)

    def sumRange(self, left, right):
        return self.prefix[right + 1] - self.prefix[left]`,
      },
      explanation: 'The constructor does the O(n) work once. Each query is a single subtraction because the prefix at right + 1 contains everything up to right, and the prefix at left removes everything before left. The p[0] = 0 sentinel means left = 0 needs no special case.',
      complexity: { time: 'O(n) build, O(1) per query', space: 'O(n)' },
    },
    {
      id: 'product-of-array-except-self',
      title: 'Product of Array Except Self',
      difficulty: 'medium',
      pattern: 'Prefix and suffix products',
      source: { site: 'LeetCode', slug: 'product-of-array-except-self' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Given an integer array `nums`, return an array `answer` where `answer[i]` is the product of every element of `nums` except `nums[i]`.\n\nYou must solve it in O(n) time without using division.\n\n**Example:** `nums = [1,2,3,4]` returns `[24,12,8,6]`.\n\n**Constraints:** `2 <= nums.length <= 10^5`',
      fn: 'productExceptSelf',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number[]',
      tests: [
        { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
        { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0], note: 'one zero: only its own position avoids it' },
        { args: [[2, 3]], expected: [3, 2] },
        { args: [[0, 0]], expected: [0, 0], note: 'two zeros' },
        { args: [[1, -1, 1, -1]], expected: [1, -1, 1, -1], note: 'negative values' },
        { args: [[5, 1]], expected: [1, 5] },
        { args: [[2, 2, 2, 2, 2, 2, 2, 2, 2, 2]], expected: [512, 512, 512, 512, 512, 512, 512, 512, 512, 512], note: 'bigger case: 2 to the power 9' },
      ],
      hints: [
        'Dividing the total product by nums[i] fails when a value is zero. How else can you get "everything to the left" and "everything to the right"?',
        'Compute a prefix product pass into the output (left side), then a suffix product pass multiplied in from the right.',
      ],
      solution: {
        js: String.raw`function productExceptSelf(nums) {
  const n = nums.length
  const out = new Array(n).fill(1)
  let prefix = 1
  for (let i = 0; i < n; i++) {
    out[i] = prefix
    prefix *= nums[i]
  }
  let suffix = 1
  for (let i = n - 1; i >= 0; i--) {
    out[i] *= suffix
    suffix *= nums[i]
  }
  return out
}`,
        py: String.raw`def productExceptSelf(nums):
    n = len(nums)
    out = [1] * n
    prefix = 1
    for i in range(n):
        out[i] = prefix
        prefix *= nums[i]
    suffix = 1
    for i in range(n - 1, -1, -1):
        out[i] *= suffix
        suffix *= nums[i]
    return out`,
      },
      explanation: 'The product of everything except i is (product of values left of i) times (product of values right of i). The first pass stores the left product in the output; the second pass multiplies in the right product while walking backwards, with one running variable. Division would be shorter but breaks on zeros, which is why the prefix and suffix version is the expected answer. The output array does not count as extra space.',
      complexity: { time: 'O(n)', space: 'O(1) extra, not counting the output' },
    },
    {
      id: 'subarray-sum-equals-k',
      title: 'Subarray Sum Equals K',
      difficulty: 'medium',
      pattern: 'Prefix sum with a count map',
      source: { site: 'LeetCode', slug: 'subarray-sum-equals-k' },
      lists: ['neetcode150', 'top150'],
      statement: 'Given an array of integers `nums` and an integer `k`, return the number of contiguous subarrays whose sum equals `k`. The values can be negative.\n\n**Example:** `nums = [1,1,1], k = 2` returns `2`.\n\n**Constraints:** `1 <= nums.length <= 2 * 10^4`',
      fn: 'subarraySum',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[1, 1, 1], 2], expected: 2 },
        { args: [[1, 2, 3], 3], expected: 2, note: 'the pairs [1,2] and [3]' },
        { args: [[1, -1, 0], 0], expected: 3, note: 'negatives: [1,-1], [1,-1,0] and [0]' },
        { args: [[0], 0], expected: 1 },
        { args: [[0, 0, 0], 0], expected: 6, note: 'every subarray of zeros' },
        { args: [[-1, -1, 1], 0], expected: 1 },
        { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 15], expected: 3, note: 'bigger case: [1..5], [4,5,6] and [7,8]' },
      ],
      hints: [
        'Checking every subarray sum is O(n²). If prefix P[j] and prefix P[i] differ by k, the subarray between them sums to k. How many earlier prefixes equal P[j] - k?',
        'Keep a Map from each prefix value to how many times it has occurred. Start with the prefix 0 seen once, so subarrays that start at index 0 are counted.',
      ],
      solution: {
        js: String.raw`function subarraySum(nums, k) {
  const seen = new Map([[0, 1]])
  let prefix = 0
  let count = 0
  for (const x of nums) {
    prefix += x
    count += seen.get(prefix - k) ?? 0
    seen.set(prefix, (seen.get(prefix) ?? 0) + 1)
  }
  return count
}`,
        py: String.raw`def subarraySum(nums, k):
    seen = defaultdict(int)
    seen[0] = 1
    prefix = 0
    count = 0
    for x in nums:
        prefix += x
        count += seen[prefix - k]
        seen[prefix] += 1
    return count`,
      },
      explanation: 'Each subarray [i, j) sums to prefix[j] - prefix[i]. So for each end j, we need the number of earlier starts i with prefix[i] = prefix[j] - k. The map answers that in O(1). Negative numbers are fine here, which is why the sliding window of the previous unit cannot be used. Updating the map after counting makes sure a single element cannot pair with itself.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'contiguous-array',
      title: 'Contiguous Array',
      difficulty: 'medium',
      pattern: 'Map +1 and -1 prefix to first index',
      source: { site: 'LeetCode', slug: 'contiguous-array' },
      statement: 'Given a binary array `nums` (only 0s and 1s), return the length of the longest contiguous subarray with an equal number of 0s and 1s.\n\n**Example:** `nums = [0,1]` returns `2`.\n\n**Constraints:** `1 <= nums.length <= 10^5`, `nums[i]` is 0 or 1.',
      fn: 'findMaxLength',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[0, 1]], expected: 2 },
        { args: [[0, 1, 0]], expected: 2 },
        { args: [[0, 1, 1, 1, 1, 1, 0, 0, 0]], expected: 6, note: 'bigger case: 1,1,1,0,0,0' },
        { args: [[0, 0, 1, 0, 0, 0, 1, 1]], expected: 6 },
        { args: [[1, 1, 1, 1]], expected: 0, note: 'no zeros at all' },
        { args: [[0]], expected: 0, note: 'one element cannot balance' },
      ],
      hints: [
        'Turn each 0 into -1 and each 1 into +1. A subarray with equal counts sums to 0.',
        'Two prefixes with the same running total enclose a subarray with sum 0. Store the first index where each total appears, and the empty prefix at -1.',
      ],
      solution: {
        js: String.raw`function findMaxLength(nums) {
  const first = new Map([[0, -1]])
  let balance = 0
  let best = 0
  for (let i = 0; i < nums.length; i++) {
    balance += nums[i] === 1 ? 1 : -1
    if (first.has(balance)) best = Math.max(best, i - first.get(balance))
    else first.set(balance, i)
  }
  return best
}`,
        py: String.raw`def findMaxLength(nums):
    first = {0: -1}
    balance = 0
    best = 0
    for i, x in enumerate(nums):
        balance += 1 if x == 1 else -1
        if balance in first:
            best = max(best, i - first[balance])
        else:
            first[balance] = i
    return best`,
      },
      explanation: 'After the +1/-1 mapping, a balanced subarray is one whose sum is 0, which means two prefix balances are equal. For the longest one, keep only the first index of each balance: the distance from that first index to the current index is the longest span that ends here. The prefix -1 for the empty start lets subarrays starting at index 0 count.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'continuous-subarray-sum',
      title: 'Continuous Subarray Sum',
      difficulty: 'medium',
      pattern: 'Prefix remainder with first index',
      source: { site: 'LeetCode', slug: 'continuous-subarray-sum' },
      statement: 'Given an integer array `nums` of non-negative numbers and a positive integer `k`, return `true` if there is a subarray of length at least 2 whose sum is a multiple of `k`, and `false` otherwise.\n\n**Example:** `nums = [23,2,4,6,7], k = 6` returns `true`, because `[2,4]` sums to 6.\n\n**Constraints:** `1 <= nums.length <= 10^5`, `1 <= k <= 10^9`',
      fn: 'checkSubarraySum',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
      returns: 'boolean',
      tests: [
        { args: [[23, 2, 4, 6, 7], 6], expected: true },
        { args: [[23, 2, 6, 4, 7], 6], expected: true, note: 'the whole array sums to 42' },
        { args: [[23, 2, 6, 4, 7], 13], expected: false },
        { args: [[5, 0, 0, 0], 3], expected: true, note: 'two zeros in a row' },
        { args: [[1, 0], 2], expected: false, note: 'length 2 sums to 1' },
        { args: [[0, 0], 1], expected: true },
        { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5], expected: true, note: 'bigger case: 2 + 3' },
      ],
      hints: [
        'A subarray sum is a multiple of k when two prefix sums have the same remainder modulo k.',
        'Store the first index of each remainder. A match is valid only if the two indexes are at least 2 apart. Start with remainder 0 at index -1.',
      ],
      solution: {
        js: String.raw`function checkSubarraySum(nums, k) {
  const first = new Map([[0, -1]])
  let sum = 0
  for (let i = 0; i < nums.length; i++) {
    sum = (sum + nums[i]) % k
    if (first.has(sum)) {
      if (i - first.get(sum) >= 2) return true
    } else {
      first.set(sum, i)
    }
  }
  return false
}`,
        py: String.raw`def checkSubarraySum(nums, k):
    first = {0: -1}
    total = 0
    for i, x in enumerate(nums):
        total = (total + x) % k
        if total in first:
            if i - first[total] >= 2:
                return True
        else:
            first[total] = i
    return False`,
      },
      explanation: 'If the prefix at j and the prefix at i have the same remainder, the subarray between them has a sum divisible by k. Keeping only the first index for each remainder gives the longest gap, so if any valid pair exists, the first-index check finds it. The length must be at least 2, which is why the index gap is checked against 2 rather than 1. Values are non-negative, so JavaScript remainders stay non-negative too.',
      complexity: { time: 'O(n)', space: 'O(min(n, k))' },
    },
    {
      id: 'range-sum-query-2d-immutable',
      title: 'Range Sum Query 2D - Immutable',
      difficulty: 'medium',
      pattern: '2D prefix sums, inclusion-exclusion',
      source: { site: 'LeetCode', slug: 'range-sum-query-2d-immutable' },
      statement: 'Design a class `NumMatrix` built from a 2D integer grid `matrix`. Its method `sumRegion(row1, col1, row2, col2)` returns the sum of the cells inside the rectangle with top-left corner `(row1, col1)` and bottom-right corner `(row2, col2)`, both corners included. The grid never changes.\n\n**Example:** for the grid in the first test case, `sumRegion(2, 1, 4, 3)` returns `8`.\n\n**Constraints:** `1 <= m, n <= 200`, up to 10^4 calls.',
      kind: 'class',
      fn: 'NumMatrix',
      params: [{ name: 'matrix', type: 'number[][]' }],
      methods: [
        { name: 'sumRegion', params: [{ name: 'row1', type: 'number' }, { name: 'col1', type: 'number' }, { name: 'row2', type: 'number' }, { name: 'col2', type: 'number' }], returns: 'number' },
      ],
      returns: 'any',
      tests: [
        { args: [['NumMatrix', 'sumRegion', 'sumRegion', 'sumRegion'], [[[[3, 0, 1, 4, 2], [5, 6, 3, 2, 1], [1, 2, 0, 1, 5], [4, 1, 0, 1, 7], [1, 0, 3, 0, 5]]], [2, 1, 4, 3], [1, 1, 2, 2], [1, 2, 2, 4]]], expected: [null, 8, 11, 12] },
        { args: [['NumMatrix', 'sumRegion'], [[[[1]]], [0, 0, 0, 0]]], expected: [null, 1], note: 'one cell' },
        { args: [['NumMatrix', 'sumRegion', 'sumRegion', 'sumRegion'], [[[[1, 2], [3, 4]]], [0, 0, 1, 1], [1, 0, 1, 1], [0, 1, 1, 1]]], expected: [null, 10, 7, 6], note: 'whole grid, one row, one column' },
        { args: [['NumMatrix', 'sumRegion', 'sumRegion'], [[[[-1, 2], [3, -4]]], [0, 0, 1, 0], [0, 1, 1, 1]]], expected: [null, 2, -2], note: 'negative cells' },
      ],
      hints: [
        'Summing the rectangle row by row costs O(rows × cols) per call. Can you precompute something for every corner instead?',
        'Let P[i][j] be the sum of the top-left block of size i by j. A rectangle is P[bottom][right] minus the block above and the block to the left, plus the corner that was subtracted twice.',
      ],
      solution: {
        js: String.raw`class NumMatrix {
  constructor(matrix) {
    const m = matrix.length
    const n = m ? matrix[0].length : 0
    this.p = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) {
        this.p[i + 1][j + 1] = this.p[i][j + 1] + this.p[i + 1][j] - this.p[i][j] + matrix[i][j]
      }
    }
  }
  sumRegion(row1, col1, row2, col2) {
    const p = this.p
    return p[row2 + 1][col2 + 1] - p[row1][col2 + 1] - p[row2 + 1][col1] + p[row1][col1]
  }
}`,
        py: String.raw`class NumMatrix:
    def __init__(self, matrix):
        m = len(matrix)
        n = len(matrix[0]) if m else 0
        self.p = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(m):
            for j in range(n):
                self.p[i + 1][j + 1] = self.p[i][j + 1] + self.p[i + 1][j] - self.p[i][j] + matrix[i][j]

    def sumRegion(self, row1, col1, row2, col2):
        p = self.p
        return p[row2 + 1][col2 + 1] - p[row1][col2 + 1] - p[row2 + 1][col1] + p[row1][col1]`,
      },
      explanation: 'The table p has one extra row and column of zeros, the 2D version of the p[0] = 0 sentinel. Each entry is the sum of everything above and to the left, built from its neighbours and the cell itself. A query takes the big block, removes the strip above and the strip to the left, and adds back the corner that was removed twice. Inclusion-exclusion is the name for that add-remove-add pattern.',
      complexity: { time: 'O(mn) build, O(1) per query', space: 'O(mn)' },
    },
    {
      id: 'car-pooling',
      title: 'Car Pooling',
      difficulty: 'medium',
      pattern: 'Difference array for range updates',
      source: { site: 'LeetCode', slug: 'car-pooling' },
      statement: 'A car has a fixed number of seats, `capacity`. You are given `trips[i] = [numPassengers, from, to]`: that many passengers board at location `from` and get off at location `to`. Passengers leave before anyone else boards at the same location. Return `true` if the car can complete every trip without ever carrying more passengers than its capacity.\n\n**Example:** `trips = [[2,1,5],[3,3,7]], capacity = 4` returns `false`, because 5 passengers are on board at location 3.\n\n**Constraints:** `1 <= trips.length <= 1000`, `0 <= from < to <= 1000`',
      fn: 'carPooling',
      params: [{ name: 'trips', type: 'number[][]' }, { name: 'capacity', type: 'number' }],
      returns: 'boolean',
      tests: [
        { args: [[[2, 1, 5], [3, 3, 7]], 4], expected: false },
        { args: [[[2, 1, 5], [3, 3, 7]], 5], expected: true, note: 'exactly full at location 3' },
        { args: [[[2, 1, 5], [3, 5, 7]], 3], expected: true, note: 'the trip that ends at 5 leaves before the next boards' },
        { args: [[[3, 2, 7], [3, 7, 9], [8, 3, 9]], 11], expected: true },
        { args: [[[2, 1, 5]], 1], expected: false, note: 'two passengers, one seat' },
        { args: [[[1, 0, 1]], 1], expected: true, note: 'a single passenger' },
        { args: [[[9, 0, 1]], 9], expected: true },
      ],
      hints: [
        'Adding n passengers to each location on a trip is slow when there are many trips. What if you only mark where the count changes?',
        'At from add n to a difference array; at to subtract n. Then the running total of the difference array is the number on board at each location.',
      ],
      solution: {
        js: String.raw`function carPooling(trips, capacity) {
  const last = Math.max(...trips.map((t) => t[2]))
  const diff = new Array(last + 1).fill(0)
  for (const [n, from, to] of trips) {
    diff[from] += n
    diff[to] -= n
  }
  let load = 0
  for (const d of diff) {
    load += d
    if (load > capacity) return false
  }
  return true
}`,
        py: String.raw`def carPooling(trips, capacity):
    last = max(t[2] for t in trips)
    diff = [0] * (last + 1)
    for n, start, end in trips:
        diff[start] += n
        diff[end] -= n
    load = 0
    for d in diff:
        load += d
        if load > capacity:
            return False
    return True`,
      },
      explanation: 'A difference array stores changes instead of values. Boarding n passengers at from raises the load from that point; subtracting n at to lowers it, because passengers leave before anyone boards at that location. A running sum over the difference array then gives the load at every location in one pass. Each trip costs O(1) to record, so the total is O(trips + locations) instead of simulating every stop of every trip.',
      complexity: { time: 'O(t + L), t trips and L locations', space: 'O(L)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Shortest Subarray with Sum at Least K', slug: 'shortest-subarray-with-sum-at-least-k', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Find the Middle Index in Array', slug: 'find-the-middle-index-in-array', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Running Sum of 1d Array', slug: 'running-sum-of-1d-array', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Corporate Flight Bookings', slug: 'corporate-flight-bookings', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Apply Operations to an Array', slug: 'apply-operations-to-an-array', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Number of Ways to Split Array', slug: 'number-of-ways-to-split-array', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Minimum Value to Get Positive Step by Step Sum', slug: 'minimum-value-to-get-positive-step-by-step-sum', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Make Sum Divisible by P', slug: 'make-sum-divisible-by-p', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Range Sum Query - Mutable', slug: 'range-sum-query-mutable', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Matrix Block Sum', slug: 'matrix-block-sum', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Number of Submatrices That Sum to Target', slug: 'number-of-submatrices-that-sum-to-target', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Subarrays with K Different Integers', slug: 'subarrays-with-k-different-integers', difficulty: 'hard' },
  ],
  quiz: [
    { q: 'With p[0] = 0 and p[i + 1] = p[i] + nums[i], what is the sum of nums from l to r inclusive?', options: ['p[r] - p[l]', 'p[r + 1] - p[l]', 'p[r] + p[l]', 'p[r + 1] + p[l]'], answer: 1, explain: 'p[r + 1] contains everything up to index r, and p[l] contains everything before index l. Subtracting removes the part before l.' },
    { q: 'Why does Subarray Sum Equals K store a count of each prefix value, not just whether it was seen?', options: ['Maps cannot store booleans', 'Several earlier prefixes can share the same value, and each one is a different start index', 'The count is needed to sort the answer', 'Negative sums need a count'], answer: 1, explain: 'Each earlier prefix with value prefix - k gives one valid subarray. If two prefixes share that value, both subarrays must be counted.' },
    { q: 'A difference array has d[l] += x and d[r + 1] -= x. What does a running sum over d give?', options: ['The sorted array', 'Each position increased by x for the range [l, r]', 'The sum of all elements', 'The product of the range'], answer: 1, explain: 'The running sum of d adds x from l onward, and cancels it from r + 1 onward, so only the range [l, r] keeps the increase.' },
    { q: 'Why can Product of Array Except Self not simply divide the total product by nums[i]?', options: ['Division is slower than multiplication', 'Division fails when a value is zero', 'The result must be an integer', 'It would give the wrong sign'], answer: 1, explain: 'If the array contains a zero, the total product is zero and dividing by the zero is undefined. Prefix and suffix products avoid division entirely.' },
    { q: 'In Continuous Subarray Sum, why do you keep only the first index for each remainder?', options: ['The first index is the smallest', 'It gives the longest gap between two equal remainders, so a valid length-2+ subarray is found if one exists', 'Later indices overflow', 'Remainders are always unique'], answer: 1, explain: 'For a given remainder, the earliest index gives the largest distance to any later index with the same remainder, which is the best chance of reaching length 2.' },
  ],
}
