import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'two-pointers',
  title: 'Two pointers',
  phase: 2,
  icon: 'pointers',
  prereqs: ['arrays-strings'],
  summary: 'Walk an array with two indexes that move toward each other or in the same direction, so one pass replaces a nested loop.',
  why: 'Two pointers turn many O(n²) pair and window searches into O(n) scans with O(1) extra space. They also appear inside linked lists (fast and slow pointers), sliding window and interval merging, so this unit is the base for the next few.',
  outcomes: [
    'Choose opposite-end or same-direction pointers from the shape of the problem.',
    'Explain why a sorted array lets you move one pointer and discard a whole set of pairs.',
    'Use a read pointer and a write pointer to change an array in place or build a filtered result.',
    'Fix one index in a loop and run two pointers over the rest (3Sum style) to remove a level of nesting.',
  ],
  signals: [
    '"Sorted array" and "find a pair": opposite ends, move the pointer that fixes the sum.',
    '"Palindrome" or "mirror": one pointer from each end, compare and step inward.',
    '"Remove or keep elements in place" or "O(1) extra space": read and write pointers.',
    '"Is A a subsequence of B" or "match two sequences in order": one pointer per sequence, advance on match.',
    '"Triplets", "k items that sum to x": sort, fix the first item, two pointers on the rest.',
    'Brute force is two nested loops over one array: two pointers often remove the inner loop.',
  ],
  terms: [
    { term: 'Pointer (index)', tr: 'İşaretçi (indeks)', meaning: 'A variable that holds an array index. Here it marks the place you are reading, comparing or writing.' },
    { term: 'Opposite ends', tr: 'Karşılıklı uçlar', meaning: 'Two pointers start at the first and last element and move toward each other until they meet.' },
    { term: 'Same-direction pointers', tr: 'Aynı yönde işaretçiler', meaning: 'Both pointers start at the front and move forward, at different speeds or with different jobs.' },
    { term: 'Read and write pointers', tr: 'Okuma ve yazma işaretçileri', meaning: 'The read pointer scans every element; the write pointer marks where the next kept element goes.' },
    { term: 'Sorted input', tr: 'Sıralı girdi', meaning: 'The values are in ascending order. Sorting makes the sum or the order of values predictable, so a pointer can be moved with confidence.' },
    { term: 'Invariant', tr: 'Değişmez (invariant)', meaning: 'A statement that stays true at every step of the loop, such as "no valid pair lies outside [l, r]". It is how you prove the loop is correct.' },
    { term: 'Safe discard', tr: 'Güvenli eleme', meaning: 'Dropping candidates that cannot be the answer, so the search never needs to check them again.' },
    { term: 'Brute force', tr: 'Kaba kuvvet', meaning: 'Try every candidate. Simple and correct, but usually O(n²) or worse. Name it first, then improve it.' },
  ],
  template: {
    title: 'Opposite ends on a sorted array',
    js: String.raw`function solve(arr, target) {
  let l = 0
  let r = arr.length - 1
  while (l < r) {
    const value = arr[l] + arr[r]
    if (value === target) return [l, r]
    if (value < target) l++
    else r--
  }
  return null
}

// Read and write pointers: keep elements that pass a test
let w = 0
for (let r = 0; r < arr.length; r++) {
  if (keep(arr[r])) arr[w++] = arr[r]
}`,
    py: String.raw`def solve(arr, target):
    l, r = 0, len(arr) - 1
    while l < r:
        value = arr[l] + arr[r]
        if value == target:
            return [l, r]
        if value < target:
            l += 1
        else:
            r -= 1
    return None

# Read and write pointers: keep elements that pass a test
w = 0
for r in range(len(arr)):
    if keep(arr[r]):
        arr[w] = arr[r]
        w += 1`,
  },
  complexity: [
    { op: 'Opposite-end scan on sorted input', time: 'O(n)', space: 'O(1)' },
    { op: 'Same-direction read/write pass', time: 'O(n)', space: 'O(1) in place' },
    { op: 'Brute-force pair search (for comparison)', time: 'O(n²)', space: 'O(1)' },
    { op: 'Sort first, then scan', time: 'O(n log n)', space: 'O(1) to O(n) for the sort' },
    { op: '3Sum: sort, fix one index, two pointers on the rest', time: 'O(n²)', space: 'O(1) extra, not counting the output' },
  ],
  resources: [
    { kind: 'course', title: 'Neetcode roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Two Pointers is its own block. The problems are ordered easy to hard, and the videos show the pointer moves on a drawing.', minutes: 30 },
    { kind: 'article', title: 'Array', url: 'https://www.techinterviewhandbook.org/algorithms/array/', source: 'Tech Interview Handbook', why: 'Short notes on in-place array tricks and the interview questions that use them.', minutes: 10 },
    { kind: 'article', title: 'Two Pointers Technique', url: 'https://www.geeksforgeeks.org/two-pointers-technique/', source: 'GeeksforGeeks', why: 'Explains the opposite-end and same-direction patterns with several small worked examples.', minutes: 12 },
    { kind: 'docs', title: 'Array.prototype.sort', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort', source: 'MDN', why: 'JavaScript sort is lexicographic unless you pass a comparator. Every sorted-input problem here needs (a, b) => a - b.', minutes: 8 },
    { kind: 'docs', title: 'Sorting HOW TO', url: 'https://docs.python.org/3/howto/sorting.html', source: 'Python docs', why: 'sorted() returns a new list and is stable. Use key= for custom order.', minutes: 8 },
  ],
  problems: [
    {
      id: 'valid-palindrome',
      title: 'Valid Palindrome',
      difficulty: 'easy',
      pattern: 'Opposite ends with skips',
      source: { site: 'LeetCode', slug: 'valid-palindrome' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'A phrase is a palindrome when, after turning uppercase letters into lowercase and removing every character that is not a letter or a digit, it reads the same forwards and backwards. Given a string `s`, return `true` if it is a palindrome and `false` otherwise.\n\n**Example:** `s = "A man, a plan, a canal: Panama"` returns `true`.\n\n**Constraints:** `1 <= s.length <= 2 * 10^5`',
      fn: 'isPalindrome',
      params: [{ name: 's', type: 'string' }],
      returns: 'boolean',
      tests: [
        { args: ['A man, a plan, a canal: Panama'], expected: true },
        { args: ['race a car'], expected: false },
        { args: [' '], expected: true, note: 'only spaces, so nothing is left to compare' },
        { args: ['0P'], expected: false, note: 'a digit against a letter' },
        { args: ['ab_a'], expected: true, note: 'underscore is removed, leaving "aba"' },
        { args: ["Madam, I'm Adam"], expected: true },
      ],
      hints: [
        'Build the cleaned string first, then check it with a reversed copy. That works, but it costs O(n) extra space.',
        'Put one pointer at each end. Skip characters that are not letters or digits, and compare the rest without building a new string.',
      ],
      solution: {
        js: String.raw`function isPalindrome(s) {
  let l = 0
  let r = s.length - 1
  while (l < r) {
    if (!/[a-z0-9]/i.test(s[l])) {
      l++
      continue
    }
    if (!/[a-z0-9]/i.test(s[r])) {
      r--
      continue
    }
    if (s[l].toLowerCase() !== s[r].toLowerCase()) return false
    l++
    r--
  }
  return true
}`,
        py: String.raw`def isPalindrome(s):
    l, r = 0, len(s) - 1
    while l < r:
        if not s[l].isalnum():
            l += 1
        elif not s[r].isalnum():
            r -= 1
        elif s[l].lower() != s[r].lower():
            return False
        else:
            l += 1
            r -= 1
    return True`,
      },
      explanation: 'Two pointers start at the ends and move inward. Each pointer first skips characters that do not count, then the two visible characters are compared in lowercase. The first mismatch proves the phrase is not a palindrome. Reaching the middle means every pair matched. No cleaned copy is built, so the extra space is O(1).',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'two-sum-ii-input-array-is-sorted',
      title: 'Two Sum II - Input Array Is Sorted',
      difficulty: 'medium',
      pattern: 'Opposite ends on sorted input',
      source: { site: 'LeetCode', slug: 'two-sum-ii-input-array-is-sorted' },
      lists: ['neetcode150', 'top150'],
      statement: 'You are given a 1-indexed array of integers `numbers` sorted in non-decreasing order, and an integer `target`. Find two numbers that add up to `target`. Return their 1-based positions as `[index1, index2]`, with `index1 < index2`.\n\nThere is exactly one valid pair. Do not use the same element twice, and use O(1) extra space.\n\n**Example:** `numbers = [2,7,11,15], target = 9` returns `[1,2]`.',
      fn: 'twoSumSorted',
      params: [{ name: 'numbers', type: 'number[]' }, { name: 'target', type: 'number' }],
      returns: 'number[]',
      tests: [
        { args: [[2, 7, 11, 15], 9], expected: [1, 2] },
        { args: [[2, 3, 4], 6], expected: [1, 3] },
        { args: [[-1, 0], -1], expected: [1, 2], note: 'the smallest possible input' },
        { args: [[1, 2, 3, 4, 4, 9, 56, 90], 8], expected: [4, 5], note: 'the answer uses two equal values' },
        { args: [[-5, -3, 0, 2, 6], 1], expected: [1, 5], note: 'negative numbers' },
        { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20], 39], expected: [19, 20], note: 'a bigger case' },
      ],
      hints: [
        'Start with one pointer at the smallest value and one at the largest. What does the sum tell you about which end to move?',
        'If the sum is too small, the left value is too small to pair with anything up to the right pointer, so move the left pointer. If it is too big, move the right pointer.',
      ],
      solution: {
        js: String.raw`function twoSumSorted(numbers, target) {
  let l = 0
  let r = numbers.length - 1
  while (l < r) {
    const sum = numbers[l] + numbers[r]
    if (sum === target) return [l + 1, r + 1]
    if (sum < target) l++
    else r--
  }
  return []
}`,
        py: String.raw`def twoSumSorted(numbers, target):
    l, r = 0, len(numbers) - 1
    while l < r:
        total = numbers[l] + numbers[r]
        if total == target:
            return [l + 1, r + 1]
        if total < target:
            l += 1
        else:
            r -= 1
    return []`,
      },
      explanation: 'Sorting does the work the hash map did in Two Sum. When the sum is below target, the left value is paired with the largest value still in range and it still falls short, so no partner exists for it: move the left pointer. When the sum is above target, the same argument removes the right value. Each step discards one index, so the loop runs at most n times. Compare with Two Sum (hashing unit), which needs O(n) space; here the input is sorted and the space is O(1).',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'squares-of-a-sorted-array',
      title: 'Squares of a Sorted Array',
      difficulty: 'easy',
      pattern: 'Largest value from the ends',
      source: { site: 'LeetCode', slug: 'squares-of-a-sorted-array' },
      statement: 'Given an integer array `nums` sorted in non-decreasing order, return an array of the squares of each number, also sorted in non-decreasing order.\n\n**Example:** `nums = [-4,-1,0,3,10]` returns `[0,1,9,16,100]`.\n\n**Follow-up:** can you do it in O(n) without sorting the squares afterwards?',
      fn: 'sortedSquares',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number[]',
      tests: [
        { args: [[-4, -1, 0, 3, 10]], expected: [0, 1, 9, 16, 100] },
        { args: [[-7, -3, 2, 3, 11]], expected: [4, 9, 9, 49, 121] },
        { args: [[]], expected: [], note: 'empty array' },
        { args: [[0]], expected: [0], note: 'single element' },
        { args: [[-5, -4, -3]], expected: [9, 16, 25], note: 'all negative' },
        { args: [[-2, -2, 1]], expected: [1, 4, 4], note: 'duplicates after squaring' },
        { args: [[1, 2, 3]], expected: [1, 4, 9], note: 'all positive' },
      ],
      hints: [
        'Squaring the whole array and sorting costs O(n log n). Can you avoid the sort?',
        'The largest square is always at one of the two ends, because the values grow away from zero in both directions.',
        'Fill the output from the back. Compare the two end squares, write the bigger one at the current output position, and move that pointer inward.',
      ],
      solution: {
        js: String.raw`function sortedSquares(nums) {
  const out = new Array(nums.length)
  let l = 0
  let r = nums.length - 1
  for (let k = nums.length - 1; k >= 0; k--) {
    const a = nums[l] * nums[l]
    const b = nums[r] * nums[r]
    if (a > b) {
      out[k] = a
      l++
    } else {
      out[k] = b
      r--
    }
  }
  return out
}`,
        py: String.raw`def sortedSquares(nums):
    n = len(nums)
    out = [0] * n
    l, r = 0, n - 1
    for k in range(n - 1, -1, -1):
        a = nums[l] * nums[l]
        b = nums[r] * nums[r]
        if a > b:
            out[k] = a
            l += 1
        else:
            out[k] = b
            r -= 1
    return out`,
      },
      explanation: 'Negative values become large when squared, so the biggest squares sit at the two ends of the sorted input. Filling the output from the back places the largest remaining square at the end each time. Ties are fine: whichever end is chosen, the value is the same. The output is correct without any sort.',
      complexity: { time: 'O(n)', space: 'O(n) for the output' },
    },
    {
      id: 'is-subsequence',
      title: 'Is Subsequence',
      difficulty: 'easy',
      pattern: 'Matching two sequences in order',
      source: { site: 'LeetCode', slug: 'is-subsequence' },
      statement: 'Given two strings `s` and `t`, return `true` if `s` is a subsequence of `t`, and `false` otherwise. A subsequence keeps the order of the characters but may skip any of them.\n\n**Example:** `s = "ace", t = "abcde"` returns `true`.\n\n**Constraints:** `0 <= s.length <= 100`, `0 <= t.length <= 10^4`',
      fn: 'isSubsequence',
      params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }],
      returns: 'boolean',
      tests: [
        { args: ['abc', 'ahbgdc'], expected: true },
        { args: ['axc', 'ahbgdc'], expected: false, note: 'x is missing from t' },
        { args: ['', 'ahbgdc'], expected: true, note: 'the empty string is a subsequence of anything' },
        { args: ['aaaa', 'aaa'], expected: false, note: 't is too short' },
        { args: ['ace', 'abcde'], expected: true },
        { args: ['b', 'c'], expected: false },
        { args: ['abc', 'acb'], expected: false, note: 'order matters' },
      ],
      hints: [
        'Walk t once. Keep a pointer into s that says which character you still need.',
        'When the current character of t equals the needed character of s, advance the pointer into s. Always advance the pointer into t.',
      ],
      solution: {
        js: String.raw`function isSubsequence(s, t) {
  let i = 0
  for (let j = 0; j < t.length && i < s.length; j++) {
    if (t[j] === s[i]) i++
  }
  return i === s.length
}`,
        py: String.raw`def isSubsequence(s, t):
    i = 0
    for ch in t:
        if i < len(s) and ch == s[i]:
            i += 1
    return i == len(s)`,
      },
      explanation: 'This is two pointers in the same direction, one over each string. The pointer into t always moves; the pointer into s moves only on a match. Because each character of t is visited once, the check is O(n) and needs no extra storage. Follow-up in practice: if many strings must be checked against the same t, precompute the positions of each letter in t and binary search them.',
      complexity: { time: 'O(|t|)', space: 'O(1)' },
    },
    {
      id: '3sum',
      title: '3Sum',
      difficulty: 'medium',
      pattern: 'Fix one, two pointers on the rest',
      source: { site: 'LeetCode', slug: '3sum' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Given an integer array `nums`, return all unique triplets `[nums[i], nums[j], nums[k]]` where `i`, `j` and `k` are different indices and the three values add up to 0. The answer must not contain duplicate triplets. The triplets and the order inside each triplet can be in any order.\n\n**Example:** `nums = [-1,0,1,2,-1,-4]` returns `[[-1,-1,2],[-1,0,1]]`.\n\n**Constraints:** `3 <= nums.length <= 3000`',
      fn: 'threeSum',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number[][]',
      compare: 'unordered-deep',
      tests: [
        { args: [[-1, 0, 1, 2, -1, -4]], expected: [[-1, -1, 2], [-1, 0, 1]] },
        { args: [[0, 1, 1]], expected: [], note: 'no triplet adds to zero' },
        { args: [[0, 0, 0]], expected: [[0, 0, 0]], note: 'the same value three times' },
        { args: [[]], expected: [], note: 'fewer than three numbers' },
        { args: [[-2, 0, 1, 1, 2]], expected: [[-2, 0, 2], [-2, 1, 1]] },
        { args: [[-1, -1, -1, 2, 2, 2]], expected: [[-1, -1, 2]], note: 'many duplicates must give one triplet' },
        { args: [[3, 0, -2, -1, 1, 2]], expected: [[-2, -1, 3], [-2, 0, 2], [-1, 0, 1]], note: 'a bigger mix' },
      ],
      hints: [
        'Two Sum on a sorted array is O(n). Can you turn 3Sum into one fixed value plus a Two Sum?',
        'Sort the array. For each index i, run opposite-end pointers on the values to the right of i, looking for a sum of -nums[i].',
        'Skip any i whose value equals the previous one, and after a match skip repeated values for l and r. That removes duplicate triplets.',
      ],
      solution: {
        js: String.raw`function threeSum(nums) {
  const a = [...nums].sort((x, y) => x - y)
  const out = []
  for (let i = 0; i < a.length - 2; i++) {
    if (i > 0 && a[i] === a[i - 1]) continue
    let l = i + 1
    let r = a.length - 1
    while (l < r) {
      const sum = a[i] + a[l] + a[r]
      if (sum < 0) l++
      else if (sum > 0) r--
      else {
        out.push([a[i], a[l], a[r]])
        l++
        r--
        while (l < r && a[l] === a[l - 1]) l++
      }
    }
  }
  return out
}`,
        py: String.raw`def threeSum(nums):
    a = sorted(nums)
    out = []
    for i in range(len(a) - 2):
        if i > 0 and a[i] == a[i - 1]:
            continue
        l, r = i + 1, len(a) - 1
        while l < r:
            total = a[i] + a[l] + a[r]
            if total < 0:
                l += 1
            elif total > 0:
                r -= 1
            else:
                out.append([a[i], a[l], a[r]])
                l += 1
                r -= 1
                while l < r and a[l] == a[l - 1]:
                    l += 1
    return out`,
      },
      explanation: 'Sorting puts equal values next to each other, which makes duplicates easy to skip. The outer loop fixes the first value; the inner pair search is Two Sum II on the rest of the array. The inner pointers move one step past every match, so repeated values cannot produce the same triplet twice. Sorting costs O(n log n), but the n inner scans dominate at O(n²) overall. A hash-set version exists, but it is harder to make free of duplicates.',
      complexity: { time: 'O(n²)', space: 'O(1) extra, plus the sorted copy and output' },
    },
    {
      id: 'container-with-most-water',
      title: 'Container With Most Water',
      difficulty: 'medium',
      pattern: 'Opposite ends, move the shorter wall',
      source: { site: 'LeetCode', slug: 'container-with-most-water' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'You are given an integer array `height`. Each entry is a vertical wall at that index. Choose two walls: the water they hold is the distance between their indices times the shorter of the two heights. Return the largest amount of water you can hold.\n\n**Example:** `height = [1,8,6,2,5,4,8,3,7]` returns `49`.\n\n**Constraints:** `2 <= height.length <= 10^5`',
      fn: 'maxArea',
      params: [{ name: 'height', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[1, 8, 6, 2, 5, 4, 8, 3, 7]], expected: 49 },
        { args: [[1, 1]], expected: 1, note: 'the smallest input' },
        { args: [[4, 3, 2, 1, 4]], expected: 16, note: 'the two ends win' },
        { args: [[1, 2, 1]], expected: 2 },
        { args: [[2, 3, 4, 5, 18, 17, 6]], expected: 17, note: 'a tall wall in the middle' },
        { args: [[5, 5, 5, 5, 5, 5, 5, 5, 5, 5]], expected: 45, note: 'all equal, so the widest pair wins' },
        { args: [[1, 0, 0, 0, 0, 1]], expected: 5, note: 'zeros in the middle' },
      ],
      hints: [
        'Try every pair first: O(n²). Which pairs can you skip without losing the best answer?',
        'Start with the widest container, the two ends. Its width can only shrink from here, so it only wins if its shorter wall is tall. Move the shorter wall: the taller one is still useful for later.',
      ],
      solution: {
        js: String.raw`function maxArea(height) {
  let l = 0
  let r = height.length - 1
  let best = 0
  while (l < r) {
    const water = Math.min(height[l], height[r]) * (r - l)
    best = Math.max(best, water)
    if (height[l] < height[r]) l++
    else r--
  }
  return best
}`,
        py: String.raw`def maxArea(height):
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        water = min(height[l], height[r]) * (r - l)
        best = max(best, water)
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best`,
      },
      explanation: 'Start at the two ends, where the width is largest. Say the left wall is shorter. Pairing it with any wall to its right gives less width and no more height than the current pair, since the shorter wall still limits the height. So that left wall can never win; discard it by moving l. The same holds for the right wall. Each step removes a wall that cannot be part of a better answer, so the scan is O(n).',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'trapping-rain-water',
      title: 'Trapping Rain Water',
      difficulty: 'hard',
      pattern: 'Opposite ends with running maxima',
      source: { site: 'LeetCode', slug: 'trapping-rain-water' },
      lists: ['blind75', 'neetcode150', 'top150'],
      statement: 'You are given an array `height` of non-negative integers. Each value is the height of a bar of width 1. After rain, water sits in the dips between taller bars. Return the total units of water that are trapped.\n\n**Example:** `height = [0,1,0,2,1,0,1,3,2,1,2,1]` returns `6`.\n\n**Constraints:** `1 <= height.length <= 2 * 10^4`',
      fn: 'trap',
      params: [{ name: 'height', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
        { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
        { args: [[]], expected: 0, note: 'empty input' },
        { args: [[1, 2, 3]], expected: 0, note: 'rising walls hold nothing' },
        { args: [[3, 0, 3]], expected: 3, note: 'one dip' },
        { args: [[2, 0, 2, 0, 2]], expected: 4, note: 'two dips' },
        { args: [[5, 5, 5]], expected: 0, note: 'flat ground' },
      ],
      hints: [
        'The water above bar i is min(tallest bar to the left, tallest bar to the right) minus height[i], when that is positive. Computing those maxima for every bar costs extra arrays.',
        'Keep two running maxima, one from each side, and two pointers. Process the side whose wall is lower: its running maximum is already the limiting wall.',
      ],
      solution: {
        js: String.raw`function trap(height) {
  let l = 0
  let r = height.length - 1
  let leftMax = 0
  let rightMax = 0
  let water = 0
  while (l < r) {
    if (height[l] < height[r]) {
      leftMax = Math.max(leftMax, height[l])
      water += leftMax - height[l]
      l++
    } else {
      rightMax = Math.max(rightMax, height[r])
      water += rightMax - height[r]
      r--
    }
  }
  return water
}`,
        py: String.raw`def trap(height):
    l, r = 0, len(height) - 1
    left_max = right_max = water = 0
    while l < r:
        if height[l] < height[r]:
            left_max = max(left_max, height[l])
            water += left_max - height[l]
            l += 1
        else:
            right_max = max(right_max, height[r])
            water += right_max - height[r]
            r -= 1
    return water`,
      },
      explanation: 'When height[l] is less than height[r], there is a taller wall on the right (at least height[r]), so the water above bar l is decided by the left side alone: leftMax. The same holds on the right. That is why we can move the lower pointer and trust its running maximum without knowing the far side. Each bar is processed once, and water is added as the pointer passes it. A prefix-max and suffix-max version uses O(n) extra space and is an equally good answer to mention first.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'remove-duplicates-from-sorted-array-ii',
      title: 'Remove Duplicates from Sorted Array II (keep at most two)',
      difficulty: 'medium',
      pattern: 'Read and write pointers',
      source: { site: 'Classic' },
      statement: 'Given a sorted array of integers `nums`, return a new array with the same values in the same order, except that each value may appear at most twice. Do not sort, and do not use a hash map. Use one pass over `nums` with O(1) extra variables, and build the result as you go.\n\nThis is a variant: the LeetCode problem of the same name returns a count and edits the array in place. Here you return the kept values.\n\n**Example:** `nums = [1,1,1,2,2,3]` returns `[1,1,2,2,3]`.',
      fn: 'removeDuplicates',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number[]',
      tests: [
        { args: [[1, 1, 1, 2, 2, 3]], expected: [1, 1, 2, 2, 3] },
        { args: [[0, 0, 1, 1, 1, 1, 2, 3, 3]], expected: [0, 0, 1, 1, 2, 3, 3] },
        { args: [[]], expected: [], note: 'empty input' },
        { args: [[1]], expected: [1], note: 'single element' },
        { args: [[7, 7, 7, 7]], expected: [7, 7], note: 'four copies become two' },
        { args: [[-3, -3, -1, 0, 0, 0, 4]], expected: [-3, -3, -1, 0, 0, 4], note: 'negative values' },
        { args: [[1, 2, 3, 4]], expected: [1, 2, 3, 4], note: 'no duplicates at all' },
      ],
      hints: [
        'Keep a write position. A new value can go into the result if the result has fewer than two items, or if it differs from the item two places back.',
        'Why two places back? In a sorted array, equal values are adjacent. If the item two places back is the same value, then the value already appears twice.',
      ],
      solution: {
        js: String.raw`function removeDuplicates(nums) {
  const kept = []
  for (const x of nums) {
    if (kept.length < 2 || x !== kept[kept.length - 2]) kept.push(x)
  }
  return kept
}`,
        py: String.raw`def removeDuplicates(nums):
    kept = []
    for x in nums:
        if len(kept) < 2 or x != kept[-2]:
            kept.append(x)
    return kept`,
      },
      explanation: 'The read pointer is the for loop over nums. The write pointer is the length of kept, the next free slot. Because the input is sorted, equal values are next to each other, so comparing with kept[length - 2] is the same as asking "is this the third copy?". Writing in place into nums uses the same logic with arr[w] = arr[r] and returns w; the array version here avoids mutating the caller input. Either way the time is O(n) and the extra space beyond the output is O(1).',
      complexity: { time: 'O(n)', space: 'O(1) extra, plus the output' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Remove Duplicates from Sorted Array', slug: 'remove-duplicates-from-sorted-array', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'Remove Element', slug: 'remove-element', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'Backspace String Compare', slug: 'backspace-string-compare', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Reverse Vowels of a String', slug: 'reverse-vowels-of-a-string', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Merge Strings Alternately', slug: 'merge-strings-alternately', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Sum of Square Numbers', slug: 'sum-of-square-numbers', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Boats to Save People', slug: 'boats-to-save-people', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Valid Triangle Number', slug: 'valid-triangle-number', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Max Number of K-Sum Pairs', slug: 'max-number-of-k-sum-pairs', difficulty: 'medium' },
    { site: 'LeetCode', title: '3Sum Closest', slug: '3sum-closest', difficulty: 'medium' },
    { site: 'LeetCode', title: '4Sum', slug: '4sum', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Bag of Tokens', slug: 'bag-of-tokens', difficulty: 'medium' },
  ],
  quiz: [
    { q: 'In Two Sum II (sorted input), the sum is smaller than the target. Which move is safe?', options: ['Move the right pointer left, because the sum must fall', 'Move the left pointer right, because the old left value cannot pair with any value at or left of r', 'Restart from the middle', 'Move both pointers'], answer: 1, explain: 'With sorted input, the old left value plus anything at or below r is at most its sum with the current r, which is still too small. Discarding it is safe.' },
    { q: 'What is the time complexity of Container With Most Water with the two-pointer method?', options: ['O(n²)', 'O(n log n)', 'O(n)', 'O(n³)'], answer: 2, explain: 'Each step moves one pointer inward, so there are at most n - 1 steps. The brute force over all pairs is O(n²).' },
    { q: 'In Remove Duplicates from Sorted Array II, what does the write position point at?', options: ['The next free slot in the kept result', 'The last element read', 'The largest value seen so far', 'The middle of the array'], answer: 0, explain: 'The read pointer scans every element. The write pointer marks where the next kept value goes, so the kept prefix always lies before it.' },
    { q: 'In 3Sum, why do you skip an index i whose value equals the one just before it?', options: ['It would be slower to check it', 'It would produce a duplicate triplet', 'JavaScript cannot compare equal values', 'The sum would change'], answer: 1, explain: 'After sorting, equal values give the same inner pair search. Skipping the repeat avoids outputting the same triplet twice.' },
    { q: 'Trapping Rain Water moves the pointer on the shorter wall. Why is the running maximum on that side enough?', options: ['The shorter wall is always the tallest', 'The opposite side has a wall at least as tall as this one, so this side alone limits the water', 'Running maxima are never needed', 'The pointers always meet at the tallest bar'], answer: 1, explain: 'If height[l] < height[r], there is a wall at least height[r] on the right, which is taller than height[l]. So the water above bar l depends only on the left running maximum.' },
  ],
}
