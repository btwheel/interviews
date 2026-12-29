import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'binary-search',
  title: 'Binary search',
  phase: 2,
  icon: 'search',
  prereqs: ['arrays-strings'],
  summary: 'Halve a sorted search space at every step, so a list of a million items needs about twenty checks.',
  why: 'Binary search is the fastest way to find something in sorted data, and its idea scales beyond arrays: it works on any question with a yes/no answer that flips once. Later units use it for sorted containers in BSTs, for the ranges of heaps and for the partition step of quicksort.',
  outcomes: [
    'Write a binary search that keeps a clear invariant, so the loop always shrinks and ends.',
    'Find a lower or upper bound (the first index where a condition becomes true) in a sorted array.',
    'Recognise a search on the answer: a monotonic yes/no question about a number you want to minimise or maximise.',
    'Search a rotated sorted array by deciding which half is still sorted.',
    'Explain why the cost is O(log n) and why a bug usually shows up as an infinite loop or an off-by-one result.',
  ],
  signals: [
    '"Sorted array" and "find" or "position": binary search on indices.',
    '"Smallest value such that ..." or "minimum capacity / speed / time": binary search on the answer.',
    '"Where would x be inserted?": the lower bound, the first index with a value at least x.',
    '"Rotated" or "pivot" in a sorted array: decide which half is sorted, then search it.',
    'Two sorted inputs and a median or k-th element: binary search over a partition, not over values.',
  ],
  terms: [
    { term: 'Invariant', tr: 'Değişmez', meaning: 'A statement that stays true at the start of every loop iteration. A good invariant is how you prove the search never misses the answer.' },
    { term: 'Lower bound', tr: 'Alt sınır', meaning: 'The first index where the value is at least the target. Insertion position is exactly this.' },
    { term: 'Upper bound', tr: 'Üst sınır', meaning: 'The first index where the value is greater than the target. Its position minus one is the last index equal to the target.' },
    { term: 'Monotonic predicate', tr: 'Monoton koşul', meaning: 'A yes/no question about values that changes only once as you move along, for example false, false, true, true.' },
    { term: 'Search space', tr: 'Arama uzayı', meaning: 'The range of candidate answers still possible. Each step removes half of it.' },
    { term: 'Half-open range', tr: 'Yarı açık aralık', meaning: 'A range [lo, hi) that includes lo and excludes hi. Empty when lo equals hi, which makes the loop condition simple.' },
    { term: 'Rotated sorted array', tr: 'Döndürülmüş sıralı dizi', meaning: 'A sorted array cut at some point and moved so the tail comes first, such as [4,5,6,0,1,2].' },
    { term: 'Pivot', tr: 'Eksen', meaning: 'The point where a rotated array wraps around, which is also its smallest value.' },
  ],
  template: {
    title: 'Closed-range search and lower bound',
    js: String.raw`function solve(nums, target) {
  let lo = 0
  let hi = nums.length - 1 // closed range [lo, hi]
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (nums[mid] === target) return mid
    if (nums[mid] < target) lo = mid + 1
    else hi = mid - 1
  }
  return -1
}

// First index where ok(i) is true. ok must be monotonic: false...false true...true
let lo = 0
let hi = n // half-open range [lo, hi)
while (lo < hi) {
  const mid = Math.floor((lo + hi) / 2)
  if (ok(mid)) hi = mid
  else lo = mid + 1
}
return lo`,
    py: String.raw`def solve(nums, target):
    lo, hi = 0, len(nums) - 1  # closed range [lo, hi]
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

# First index where ok(i) is true. ok must be monotonic: False...False True...True
lo, hi = 0, n  # half-open range [lo, hi)
while lo < hi:
    mid = (lo + hi) // 2
    if ok(mid):
        hi = mid
    else:
        lo = mid + 1
return lo`,
  },
  complexity: [
    { op: 'Search a sorted array of n items', time: 'O(log n)', space: 'O(1)' },
    { op: 'Lower or upper bound', time: 'O(log n)', space: 'O(1)' },
    { op: 'Search on the answer with range R and a check costing O(n)', time: 'O(n log R)', space: 'O(1)' },
    { op: 'Search a rotated sorted array', time: 'O(log n)', space: 'O(1)' },
    { op: 'Median of two sorted arrays (binary search on the shorter one)', time: 'O(log min(m, n))', space: 'O(1)' },
  ],
  resources: [
    { kind: 'article', title: 'Binary Search', url: 'https://cp-algorithms.com/num_methods/binary_search.html', source: 'CP-Algorithms', why: 'Explains the monotonic predicate idea and the lower and upper bound forms in precise detail.', minutes: 15 },
    { kind: 'docs', title: 'bisect', url: 'https://docs.python.org/3/library/bisect.html', source: 'Python docs', why: 'bisect_left and bisect_right are the library form of lower and upper bound. Know them before you write your own.', minutes: 8 },
    { kind: 'article', title: 'Binary Search', url: 'https://www.geeksforgeeks.org/binary-search/', source: 'GeeksforGeeks', why: 'Walks through iterative and recursive binary search with the cost of each form.', minutes: 10 },
    { kind: 'course', title: 'Practice roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Binary search problems are grouped by pattern, so you practise the search-on-answer idea several times.', minutes: 5 },
  ],
  problems: [
    {
      id: 'binary-search',
      title: 'Binary Search',
      difficulty: 'easy',
      pattern: 'Closed-range search',
      source: { site: 'LeetCode', slug: 'binary-search' },
      lists: ['neetcode150'],
      statement: 'Given an array `nums` of distinct integers sorted in ascending order and a number `target`, return the index of `target`. If it is not in the array, return `-1`.\n\nYour algorithm must run in O(log n) time.\n\n**Example:** `nums = [-1,0,3,5,9,12]`, `target = 9` returns `4`.\n\n**Constraints:** `1 <= nums.length <= 10^4`.',
      fn: 'search',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'target', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
        { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1, note: 'missing value' },
        { args: [[5], 5], expected: 0, note: 'single element found' },
        { args: [[5], -5], expected: -1, note: 'single element missing' },
        { args: [[2, 5], 5], expected: 1, note: 'last element' },
        { args: [[2, 5], 2], expected: 0, note: 'first element' },
        { args: [[1, 3, 5, 7, 9, 11, 13], 13], expected: 6 },
        { args: [[1, 3, 5, 7, 9, 11, 13], 4], expected: -1, note: 'between two values' },
      ],
      hints: [
        'Look at the middle element. If it is smaller than the target, the answer is in the right half; otherwise it is in the left half or it is the middle itself.',
        'Keep lo and hi as the first and last indices that could still hold the target. Stop when lo passes hi.',
      ],
      solution: {
        js: String.raw`function search(nums, target) {
  let lo = 0
  let hi = nums.length - 1
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (nums[mid] === target) return mid
    if (nums[mid] < target) lo = mid + 1
    else hi = mid - 1
  }
  return -1
}`,
        py: String.raw`def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1`,
      },
      explanation: 'Each comparison removes the half that cannot contain the target, and the range `[lo, hi]` always holds every possible answer. Moving `lo` past `mid` or `hi` before `mid` guarantees the range shrinks, so the loop ends. When `lo > hi` the range is empty and the target is absent. Compute the middle as `lo + (hi - lo) / 2` in languages with fixed-width integers to avoid overflow; JavaScript and Python numbers do not overflow here.',
      complexity: { time: 'O(log n)', space: 'O(1)' },
    },
    {
      id: 'search-insert-position',
      title: 'Search Insert Position',
      difficulty: 'easy',
      pattern: 'Lower bound',
      source: { site: 'LeetCode', slug: 'search-insert-position' },
      lists: ['top150'],
      statement: 'You are given a sorted array of distinct integers `nums` and a `target`. Return the index where `target` is found. If it is not found, return the index where it would be inserted to keep the array sorted.\n\nYour algorithm must run in O(log n) time.\n\n**Example:** `nums = [1,3,5,6]`, `target = 2` returns `1`.',
      fn: 'searchInsert',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'target', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[1, 3, 5, 6], 5], expected: 2 },
        { args: [[1, 3, 5, 6], 2], expected: 1 },
        { args: [[1, 3, 5, 6], 7], expected: 4, note: 'after the last element' },
        { args: [[1, 3, 5, 6], 0], expected: 0, note: 'before the first element' },
        { args: [[1], 1], expected: 0 },
        { args: [[1], 2], expected: 1 },
        { args: [[-5, -2, 0, 4], -3], expected: 1, note: 'negatives' },
      ],
      hints: [
        'You are looking for the first index whose value is at least the target. Is that question monotonic?',
        'Use a half-open range [lo, hi) starting at [0, n]. When nums[mid] is smaller than the target, the answer must be to the right of mid.',
      ],
      solution: {
        js: String.raw`function searchInsert(nums, target) {
  let lo = 0
  let hi = nums.length
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (nums[mid] < target) lo = mid + 1
    else hi = mid
  }
  return lo
}`,
        py: String.raw`def searchInsert(nums, target):
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    return lo`,
      },
      explanation: 'The question "is nums[i] at least target?" is false for a while and then true, so the first true index is the answer. Starting with `hi = n` lets the answer be n itself when the target is bigger than everything. When the target is present, the first index with a value at least target is exactly its position, so one function handles both cases. The same loop is Python `bisect_left`.',
      complexity: { time: 'O(log n)', space: 'O(1)' },
    },
    {
      id: 'search-a-2d-matrix',
      title: 'Search a 2D Matrix',
      difficulty: 'medium',
      pattern: 'Binary search on a flattened index',
      source: { site: 'LeetCode', slug: 'search-a-2d-matrix' },
      lists: ['blind75', 'neetcode150', 'top150'],
      statement: 'You are given an `m x n` integer matrix. Each row is sorted in ascending order, and the first number of each row is greater than the last number of the row before it. Return `true` if `target` is in the matrix, and `false` otherwise.\n\nYour solution must run in O(log(m * n)) time.\n\n**Example:** the matrix `[[1,3,5,7],[10,11,16,20],[23,30,34,60]]` with `target = 3` returns `true`.',
      fn: 'searchMatrix',
      params: [{ name: 'matrix', type: 'number[][]' }, { name: 'target', type: 'number' }],
      returns: 'boolean',
      tests: [
        { args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3], expected: true },
        { args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13], expected: false, note: 'between rows' },
        { args: [[[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 60], expected: true, note: 'bottom-right corner' },
        { args: [[[1]], 1], expected: true, note: 'one cell' },
        { args: [[[1]], 0], expected: false },
        { args: [[[1, 3]], 3], expected: true, note: 'one row' },
        { args: [[[1, 3], [5, 7], [9, 11]], 6], expected: false, note: 'in a gap inside the rows' },
      ],
      hints: [
        'The rules make the whole matrix behave like one sorted list read row by row. How many cells are there, and what index does the last one have?',
        'Search indices 0 to m*n-1. Turn a flat index into a cell with row = floor(index / n) and col = index mod n.',
      ],
      solution: {
        js: String.raw`function searchMatrix(matrix, target) {
  const n = matrix[0].length
  let lo = 0
  let hi = matrix.length * n - 1
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    const v = matrix[Math.floor(mid / n)][mid % n]
    if (v === target) return true
    if (v < target) lo = mid + 1
    else hi = mid - 1
  }
  return false
}`,
        py: String.raw`def searchMatrix(matrix, target):
    n = len(matrix[0])
    lo, hi = 0, len(matrix) * n - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        v = matrix[mid // n][mid % n]
        if v == target:
            return True
        if v < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return False`,
      },
      explanation: 'The row rules mean reading the matrix row by row gives one sorted sequence of length m * n. The binary search runs on that sequence, and only the cell lookup changes: the row is the index divided by the width, and the column is the remainder. No extra array is built, so the space is O(1). Doing two binary searches, one over rows and one inside a row, also works and is O(log m + log n).',
      complexity: { time: 'O(log(m * n))', space: 'O(1)' },
    },
    {
      id: 'koko-eating-bananas',
      title: 'Koko Eating Bananas',
      difficulty: 'medium',
      pattern: 'Search on the answer',
      source: { site: 'LeetCode', slug: 'koko-eating-bananas' },
      lists: ['neetcode150'],
      statement: 'Koko has `piles[i]` bananas in pile `i` and `h` hours before the guards return. Each hour she picks one pile and eats up to `k` bananas from it. If the pile has fewer than `k`, she eats all of it and does not eat more that hour. Find the smallest whole speed `k` that lets her finish every pile within `h` hours.\n\n**Example:** `piles = [3,6,7,11]`, `h = 8` returns `4`.',
      fn: 'minEatingSpeed',
      params: [{ name: 'piles', type: 'number[]' }, { name: 'h', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[3, 6, 7, 11], 8], expected: 4 },
        { args: [[30, 11, 23, 4, 20], 5], expected: 30, note: 'one hour per pile' },
        { args: [[30, 11, 23, 4, 20], 6], expected: 23 },
        { args: [[1], 1], expected: 1, note: 'single banana' },
        { args: [[5], 1], expected: 5, note: 'one pile, one hour' },
        { args: [[5], 5], expected: 1, note: 'one pile spread over five hours' },
        { args: [[10, 10, 10], 3], expected: 10, note: 'each pile needs its own hour' },
        { args: [[312884470], 312884469], expected: 2, note: 'large pile needs ceiling division' },
      ],
      hints: [
        'If Koko can finish at speed k, she can also finish at any faster speed. So "can I finish at speed k?" is a yes/no question that flips once.',
        'Search speeds from 1 to the largest pile. Count the hours at speed k with ceil(pile / k) for each pile, and keep the smallest speed that fits in h hours.',
      ],
      solution: {
        js: String.raw`function minEatingSpeed(piles, h) {
  let lo = 1
  let hi = Math.max(...piles)
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    const hours = piles.reduce((sum, p) => sum + Math.ceil(p / mid), 0)
    if (hours <= h) hi = mid
    else lo = mid + 1
  }
  return lo
}`,
        py: String.raw`def minEatingSpeed(piles, h):
    lo, hi = 1, max(piles)
    while lo < hi:
        mid = (lo + hi) // 2
        hours = sum((p + mid - 1) // mid for p in piles)
        if hours <= h:
            hi = mid
        else:
            lo = mid + 1
    return lo`,
      },
      explanation: 'The answer is a speed, not an index, so the search space is the range of speeds. "Can she finish at speed mid?" is monotonic: once it is true it stays true for faster speeds. The lowest speed where the answer is true is found with the lower-bound loop. Each check sums the hours in O(n), and there are O(log max) checks. The ceiling matters: a pile of 7 at speed 4 takes two hours, not 1.75.',
      complexity: { time: 'O(n log max(piles))', space: 'O(1)' },
    },
    {
      id: 'find-minimum-in-rotated-sorted-array',
      title: 'Find Minimum in Rotated Sorted Array',
      difficulty: 'medium',
      pattern: 'Compare with the right end',
      source: { site: 'LeetCode', slug: 'find-minimum-in-rotated-sorted-array' },
      lists: ['blind75', 'neetcode150', 'top150'],
      statement: 'A sorted array of unique integers was rotated between 1 and `n` times. For example, `[0,1,2,4,5,6,7]` can become `[4,5,6,7,0,1,2]`. Return the minimum element of this array.\n\nYour algorithm must run in O(log n) time.\n\n**Example:** `nums = [3,4,5,1,2]` returns `1`.',
      fn: 'findMin',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[3, 4, 5, 1, 2]], expected: 1 },
        { args: [[4, 5, 6, 7, 0, 1, 2]], expected: 0 },
        { args: [[11, 13, 15, 17]], expected: 11, note: 'not rotated at all' },
        { args: [[2, 1]], expected: 1, note: 'two elements' },
        { args: [[1]], expected: 1, note: 'single element' },
        { args: [[5, 1, 2, 3, 4]], expected: 1, note: 'rotated by one' },
        { args: [[2, 3, 4, 5, 6, 7, 8, 9, 1]], expected: 1, note: 'the minimum is the last element' },
      ],
      hints: [
        'The minimum is the only place where the value drops. Which side of mid holds the drop?',
        'Compare nums[mid] with nums[hi]. If mid is larger, the minimum is to the right of mid. Otherwise mid itself could be the minimum, so keep it.',
      ],
      solution: {
        js: String.raw`function findMin(nums) {
  let lo = 0
  let hi = nums.length - 1
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (nums[mid] > nums[hi]) lo = mid + 1
    else hi = mid
  }
  return nums[lo]
}`,
        py: String.raw`def findMin(nums):
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] > nums[hi]:
            lo = mid + 1
        else:
            hi = mid
    return nums[lo]`,
      },
      explanation: 'In a rotated array the right end of the search range is the best reference. If nums[mid] is greater than nums[hi], the rotation point lies after mid, so mid cannot be the minimum and the left part can be dropped. Otherwise nums[mid] is at most nums[hi], so the range from mid to hi is sorted and the minimum is at mid or to its left, so hi moves to mid and mid is kept. The loop ends with lo at the minimum.',
      complexity: { time: 'O(log n)', space: 'O(1)' },
    },
    {
      id: 'search-in-rotated-sorted-array',
      title: 'Search in Rotated Sorted Array',
      difficulty: 'medium',
      pattern: 'Find the sorted half',
      source: { site: 'LeetCode', slug: 'search-in-rotated-sorted-array' },
      lists: ['blind75', 'neetcode150', 'top150'],
      statement: 'A sorted array of distinct integers was rotated at an unknown pivot, so `[0,1,2,4,5,6,7]` may become `[4,5,6,7,0,1,2]`. Given the rotated array `nums` and a `target`, return the index of `target`, or `-1` if it is not present.\n\nYour algorithm must run in O(log n) time.\n\n**Example:** `nums = [4,5,6,7,0,1,2]`, `target = 0` returns `4`.',
      fn: 'search',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'target', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4 },
        { args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1 },
        { args: [[4, 5, 6, 7, 0, 1, 2], 6], expected: 2, note: 'target in the left, larger half' },
        { args: [[1], 0], expected: -1, note: 'single element missing' },
        { args: [[1], 1], expected: 0, note: 'single element found' },
        { args: [[3, 1], 1], expected: 1, note: 'two elements' },
        { args: [[5, 1, 3], 5], expected: 0, note: 'target is the first element' },
      ],
      hints: [
        'At every step at least one half is sorted. Check whether the target falls inside the sorted half.',
        'Compare nums[lo] with nums[mid] to find the sorted half. If the target is in its value range, search there; otherwise search the other half.',
      ],
      solution: {
        js: String.raw`function search(nums, target) {
  let lo = 0
  let hi = nums.length - 1
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2)
    if (nums[mid] === target) return mid
    if (nums[lo] <= nums[mid]) {
      if (nums[lo] <= target && target < nums[mid]) hi = mid - 1
      else lo = mid + 1
    } else {
      if (nums[mid] < target && target <= nums[hi]) lo = mid + 1
      else hi = mid - 1
    }
  }
  return -1
}`,
        py: String.raw`def search(nums, target):
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if nums[mid] == target:
            return mid
        if nums[lo] <= nums[mid]:
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1
            else:
                lo = mid + 1
        else:
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1
            else:
                hi = mid - 1
    return -1`,
      },
      explanation: 'Whatever the rotation, one of the two halves around mid is in ascending order. If the left half is sorted and the target lies between its ends, the target must be there, so search left. If not, search right. The mirror case uses the right half. Equal endpoints (`nums[lo] <= nums[mid]`) are safe because values are distinct. Each step still discards half the range, so the search stays O(log n).',
      complexity: { time: 'O(log n)', space: 'O(1)' },
    },
    {
      id: 'time-based-key-value-store',
      title: 'Time Based Key-Value Store',
      difficulty: 'medium',
      pattern: 'Binary search over a history list',
      source: { site: 'LeetCode', slug: 'time-based-key-value-store' },
      lists: ['neetcode150', 'top150'],
      statement: 'Design a key-value store that keeps several values for each key, one per timestamp. Timestamps for the same key arrive in strictly increasing order.\n\n- `set(key, value, timestamp)` stores a value for the key at that timestamp.\n- `get(key, timestamp)` returns the value with the largest stored timestamp that is less than or equal to `timestamp`. If there is none, it returns the empty string `""`.\n\n**Example:** set `"foo"` to `"bar"` at time 1. `get("foo", 3)` returns `"bar"`. After set `"foo"` to `"bar2"` at time 4, `get("foo", 4)` returns `"bar2"`.',
      kind: 'class',
      fn: 'TimeMap',
      params: [],
      methods: [
        { name: 'set', params: [{ name: 'key', type: 'string' }, { name: 'value', type: 'string' }, { name: 'timestamp', type: 'number' }], returns: 'void' },
        { name: 'get', params: [{ name: 'key', type: 'string' }, { name: 'timestamp', type: 'number' }], returns: 'string' },
      ],
      returns: 'any',
      tests: [
        { args: [['TimeMap', 'set', 'get', 'get', 'set', 'get', 'get'], [[], ['foo', 'bar', 1], ['foo', 1], ['foo', 3], ['foo', 'bar2', 4], ['foo', 4], ['foo', 5]]], expected: [null, null, 'bar', 'bar', null, 'bar2', 'bar2'] },
        { args: [['TimeMap', 'get', 'set', 'get', 'set', 'get'], [[], ['a', 1], ['a', 'x', 2], ['a', 1], ['a', 'y', 5], ['a', 4]]], expected: [null, '', null, '', null, 'x'], note: 'before the first timestamp' },
        { args: [['TimeMap', 'set', 'set', 'get', 'get'], [[], ['k', 'a', 10], ['k', 'b', 20], ['k', 15], ['k', 100]]], expected: [null, null, null, 'a', 'b'] },
        { args: [['TimeMap', 'set', 'set', 'get', 'get'], [[], ['x', '1', 1], ['y', '2', 2], ['x', 5], ['y', 1]]], expected: [null, null, null, '1', ''], note: 'keys are independent' },
        { args: [['TimeMap', 'set', 'get', 'get'], [[], ['p', 'v', 7], ['p', 7], ['p', 6]]], expected: [null, null, 'v', ''], note: 'exact timestamp matches' },
      ],
      hints: [
        'Each key keeps a list of (timestamp, value) pairs in increasing timestamp order. Which search finds the last entry at or before a time?',
        'That is the upper bound minus one: find the first entry with timestamp greater than the query, then take the entry just before it.',
      ],
      solution: {
        js: String.raw`class TimeMap {
  constructor() {
    this.store = new Map()
  }
  set(key, value, timestamp) {
    if (!this.store.has(key)) this.store.set(key, [])
    this.store.get(key).push([timestamp, value])
  }
  get(key, timestamp) {
    const entries = this.store.get(key) ?? []
    let lo = 0
    let hi = entries.length
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2)
      if (entries[mid][0] <= timestamp) lo = mid + 1
      else hi = mid
    }
    return lo === 0 ? '' : entries[lo - 1][1]
  }
}`,
        py: String.raw`class TimeMap:
    def __init__(self):
        self.store = {}

    def set(self, key, value, timestamp):
        self.store.setdefault(key, []).append((timestamp, value))

    def get(self, key, timestamp):
        entries = self.store.get(key, [])
        lo, hi = 0, len(entries)
        while lo < hi:
            mid = (lo + hi) // 2
            if entries[mid][0] <= timestamp:
                lo = mid + 1
            else:
                hi = mid
        return entries[lo - 1][1] if lo else ''`,
      },
      explanation: 'Timestamps only grow when set is called, so each key\'s list is already sorted and set is an O(1) append. For get, the entries at or before the query form a prefix of the list. The upper-bound search finds the end of that prefix, and its last element is the answer. Without the binary search, a linear scan would be O(k) per query, where k is the number of stored values for the key.',
      complexity: { time: 'O(1) set, O(log k) get', space: 'O(total entries)' },
    },
    {
      id: 'median-of-two-sorted-arrays',
      title: 'Median of Two Sorted Arrays',
      difficulty: 'hard',
      pattern: 'Binary search on a partition',
      source: { site: 'LeetCode', slug: 'median-of-two-sorted-arrays' },
      lists: ['blind75', 'neetcode150', 'top150'],
      statement: 'Given two sorted arrays `nums1` and `nums2`, return the median of the combined set of values. The median is the middle value if the total count is odd, or the average of the two middle values if it is even.\n\nYour algorithm must run in O(log(min(m, n))) time.\n\n**Example:** `nums1 = [1,3]`, `nums2 = [2]` returns `2`. `nums1 = [1,2]`, `nums2 = [3,4]` returns `2.5`.',
      fn: 'findMedianSortedArrays',
      params: [{ name: 'nums1', type: 'number[]' }, { name: 'nums2', type: 'number[]' }],
      returns: 'number',
      compare: 'float',
      tests: [
        { args: [[1, 3], [2]], expected: 2 },
        { args: [[1, 2], [3, 4]], expected: 2.5 },
        { args: [[], [1]], expected: 1, note: 'first array empty' },
        { args: [[], [2, 3]], expected: 2.5, note: 'first array empty, even total' },
        { args: [[0, 0], [0, 0]], expected: 0, note: 'all zeros' },
        { args: [[1, 3, 5, 7, 9], [2, 4, 6, 8]], expected: 5, note: 'odd total of nine' },
        { args: [[-5, -3, -1], [-4, -2, 0, 10]], expected: -2, note: 'negatives' },
        { args: [[100000], [100001]], expected: 100000.5, note: 'large values' },
      ],
      hints: [
        'Merging the arrays costs O(m + n), which is too slow. You only need the middle value(s), so think about how many elements must sit on the left side of the median.',
        'Split the smaller array at index i and the larger one at index j so that the left halves together hold half the elements. Binary search i until every left value is at most every right value.',
      ],
      solution: {
        js: String.raw`function findMedianSortedArrays(nums1, nums2) {
  if (nums1.length > nums2.length) return findMedianSortedArrays(nums2, nums1)
  const m = nums1.length
  const n = nums2.length
  const half = Math.floor((m + n + 1) / 2)
  let lo = 0
  let hi = m
  while (lo <= hi) {
    const i = Math.floor((lo + hi) / 2)
    const j = half - i
    const left1 = i === 0 ? -Infinity : nums1[i - 1]
    const right1 = i === m ? Infinity : nums1[i]
    const left2 = j === 0 ? -Infinity : nums2[j - 1]
    const right2 = j === n ? Infinity : nums2[j]
    if (left1 <= right2 && left2 <= right1) {
      const maxLeft = Math.max(left1, left2)
      if ((m + n) % 2 === 1) return maxLeft
      return (maxLeft + Math.min(right1, right2)) / 2
    }
    if (left1 > right2) hi = i - 1
    else lo = i + 1
  }
  return 0
}`,
        py: String.raw`def findMedianSortedArrays(nums1, nums2):
    if len(nums1) > len(nums2):
        return findMedianSortedArrays(nums2, nums1)
    m, n = len(nums1), len(nums2)
    half = (m + n + 1) // 2
    lo, hi = 0, m
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        left1 = float('-inf') if i == 0 else nums1[i - 1]
        right1 = float('inf') if i == m else nums1[i]
        left2 = float('-inf') if j == 0 else nums2[j - 1]
        right2 = float('inf') if j == n else nums2[j]
        if left1 <= right2 and left2 <= right1:
            if (m + n) % 2 == 1:
                return max(left1, left2)
            return (max(left1, left2) + min(right1, right2)) / 2
        if left1 > right2:
            hi = i - 1
        else:
            lo = i + 1
    return 0`,
      },
      explanation: 'Take i elements from the shorter array and j = half - i from the longer one, so the left side holds half of all values. The split is correct when every left value is at most every right value, which only needs two cross checks, left1 against right2 and left2 against right1. If left1 is too big, move i left; otherwise move it right. Searching only the shorter array keeps the range small, which gives O(log min(m, n)). The sentinels `-Infinity` and `Infinity` handle empty sides.',
      complexity: { time: 'O(log min(m, n))', space: 'O(1)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Sqrt(x)', slug: 'sqrtx', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'First Bad Version', slug: 'first-bad-version', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'Guess Number Higher or Lower', slug: 'guess-number-higher-or-lower', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Find First and Last Position of Element in Sorted Array', slug: 'find-first-and-last-position-of-element-in-sorted-array', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Find Peak Element', slug: 'find-peak-element', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Peak Index in a Mountain Array', slug: 'peak-index-in-a-mountain-array', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Single Element in a Sorted Array', slug: 'single-element-in-a-sorted-array', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Capacity To Ship Packages Within D Days', slug: 'capacity-to-ship-packages-within-d-days', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Minimum Number of Days to Make m Bouquets', slug: 'minimum-number-of-days-to-make-m-bouquets', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Find K Closest Elements', slug: 'find-k-closest-elements', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Split Array Largest Sum', slug: 'split-array-largest-sum', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Kth Smallest Number in Multiplication Table', slug: 'kth-smallest-number-in-multiplication-table', difficulty: 'hard' },
  ],
  quiz: [
    { q: 'How many comparisons does binary search need in the worst case on a sorted array of n items?', options: ['n', 'about log2 n', 'about n log n', 'about sqrt n'], answer: 1, explain: 'Each comparison halves the range, so about log2 n steps reach a single candidate.' },
    { q: 'For search insert position, what does the loop return when the target is missing?', options: ['-1', 'The index of the largest value', 'The first index whose value is at least the target', 'The length of the array always'], answer: 2, explain: 'The loop finds the lower bound. When the target is missing, that index is where it would be inserted.' },
    { q: 'Why is "can Koko finish at speed k?" suitable for binary search?', options: ['The answer is an index', 'If she can finish at speed k, she can finish at any faster speed, so the answer flips only once', 'Piles are sorted', 'Speeds are even numbers'], answer: 1, explain: 'A monotonic yes/no question lets you binary search the answer space, not the input array.' },
    { q: 'In a rotated sorted array, what tells you that the left half from lo to mid is sorted?', options: ['nums[mid] is the largest value', 'nums[lo] is at most nums[mid]', 'hi is even', 'The array has an odd length'], answer: 1, explain: 'A rotation breaks sorted order in one place only, so if nums[lo] is at most nums[mid], the stretch from lo to mid cannot contain the break.' },
    { q: 'Why does the median-of-two-arrays solution binary search the shorter array?', options: ['It is easier to type', 'The search range is at most the shorter length, giving O(log min(m, n))', 'Shorter arrays are always sorted', 'Merging the shorter array first is required'], answer: 1, explain: 'The split index only ranges over the shorter array, so the number of steps depends on min(m, n).' },
  ],
}
