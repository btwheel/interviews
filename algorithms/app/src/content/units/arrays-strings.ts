import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'arrays-strings',
  title: 'Arrays and strings',
  phase: 1,
  icon: 'array',
  prereqs: ['complexity'],
  summary: 'Use O(1) indexing, one scan with a stored best value, and a write pointer to rewrite an array in place; collect string pieces and join them once.',
  why: 'Arrays and strings are the input of almost every interview question. The write pointer and the "best so far" scan come back in two-pointers, sliding window and prefix sums, and the grid skills come back in graphs and dynamic programming.',
  outcomes: [
    'Explain why arr[i] is O(1), and what insert and delete cost in the middle of an array.',
    'Rewrite an array in place with a read pointer and a write pointer, without losing values.',
    'Track the best value so far in a single pass instead of comparing every pair.',
    'Build a string from pieces with join, and explain why += in a loop is slow.',
    'Walk a 2D grid with correct row and column indexes and count its cost.',
  ],
  signals: [
    '"Rearrange in place", "remove", "move to the end", "keep the order": a write pointer.',
    '"Best price", "maximum profit", "largest difference" with one pass: a running minimum and a best value.',
    '"Merge two sorted arrays" with extra room at the end: fill from the back.',
    '"Build a string" or "reverse the words": collect pieces and join at the end.',
    '"Matrix", "grid", "rows and columns": nested loops with r and c.',
  ],
  terms: [
    { term: 'Index', tr: 'İndeks', meaning: 'The position of a value in an array, starting at 0 in JavaScript and Python.' },
    { term: 'Dynamic array', tr: 'Dinamik dizi', meaning: 'An array that grows when you push or append. The runtime reserves spare room and copies to a bigger block when that room is used up.' },
    { term: 'Amortized O(1)', tr: 'Amortize O(1)', meaning: 'The average cost per operation over many operations, even if a few are expensive. Appending is amortized O(1).' },
    { term: 'In-place', tr: 'Yerinde', meaning: 'Changing the input array directly, with only O(1) extra memory. The function returns nothing.' },
    { term: 'Read and write pointers', tr: 'Okuma ve yazma işaretçileri', meaning: 'Two indexes: read scans every item, write marks the next slot for a kept item. Items before write are final.' },
    { term: 'Immutable string', tr: 'Değiştirilemez metin', meaning: 'A string that cannot change. Any edit creates a new string, so build it from pieces.' },
    { term: 'Character code', tr: 'Karakter kodu', meaning: 'The number for a character. The code of "a" is 97 in JavaScript (charCodeAt) and in Python (ord).' },
    { term: 'Row-major order', tr: 'Satır öncelikli sıra', meaning: 'Storing a 2D grid row by row, so grid[r][c] reads row r first. Walking rows in order is cache-friendly.' },
    { term: 'Join', tr: 'Birleştirme', meaning: 'Combine an array of pieces into one string in one step: parts.join("") in JavaScript, "".join(parts) in Python.' },
  ],
  template: {
    title: 'One pass, with a write pointer',
    js: String.raw`function solve(nums) {
  let write = 0
  for (let read = 0; read < nums.length; read++) {
    if (keep(nums[read])) {
      nums[write] = nums[read]
      write++
    }
  }
  return write // nums[0..write-1] holds the kept values
}

// Best value so far in one pass
let best = 0
let low = Infinity
for (const x of nums) {
  low = Math.min(low, x)
  best = Math.max(best, x - low)
}`,
    py: String.raw`def solve(nums):
    write = 0
    for read in range(len(nums)):
        if keep(nums[read]):
            nums[write] = nums[read]
            write += 1
    return write  # nums[0:write] holds the kept values

# Best value so far in one pass
best = 0
low = float("inf")
for x in nums:
    low = min(low, x)
    best = max(best, x - low)`,
  },
  complexity: [
    { op: 'Read or write arr[i]', time: 'O(1)', space: 'O(1)' },
    { op: 'Push or pop at the end', time: 'O(1) amortized', space: 'O(1)' },
    { op: 'Insert or delete at the front or middle', time: 'O(n)', space: 'O(1)' },
    { op: 'Build a string with += in a loop', time: 'O(n²)', space: 'O(n)' },
    { op: 'Build a string with join of n pieces', time: 'O(n)', space: 'O(n)' },
    { op: 'Walk every cell of an r by c grid', time: 'O(r · c)', space: 'O(1)' },
  ],
  resources: [
    { kind: 'interactive', title: 'Array visualisation', url: 'https://visualgo.net/en', source: 'VisuAlgo', why: 'Step through array operations and watch the shifts that insert and delete cause.', minutes: 15 },
    { kind: 'article', title: 'Array cheatsheet for coding interviews', url: 'https://www.techinterviewhandbook.org/algorithms/array/', source: 'Tech Interview Handbook', why: 'The usual array tricks, edge cases and practice questions grouped by pattern.', minutes: 10 },
    { kind: 'docs', title: 'Array', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array', source: 'MDN', why: 'Which methods mutate the array (sort, reverse, splice) and which return a copy (map, slice).', minutes: 10 },
    { kind: 'docs', title: 'String', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String', source: 'MDN', why: 'Why strings are immutable, and the methods you will use: split, join, charCodeAt, slice.', minutes: 8 },
    { kind: 'docs', title: 'Sequence types: list, tuple, range', url: 'https://docs.python.org/3/library/stdtypes.html#sequence-types-list-tuple-range', source: 'Python docs', why: 'Lists are mutable, strings are not. The slicing rules and the cost of each operation.', minutes: 10 },
    { kind: 'video', title: 'Arrays and Strings', url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM', source: 'freeCodeCamp (William Fiset)', why: 'Chapters on array storage and string basics with clear drawings of memory.', minutes: 30 },
  ],
  problems: [
    {
      id: 'best-time-to-buy-and-sell-stock',
      title: 'Best Time to Buy and Sell Stock',
      difficulty: 'easy',
      pattern: 'Best so far',
      source: { site: 'LeetCode', slug: 'best-time-to-buy-and-sell-stock' },
      lists: ['blind75', 'neetcode150', 'grind75'],
      statement: 'You are given `prices`, where `prices[i]` is the price of one share on day `i`. Choose one day to buy and a later day to sell. Return the largest profit you can make. If no profit is possible, return `0`.\n\n**Example:** `prices = [7,1,5,3,6,4]` returns `5`: buy at 1, sell at 6.\n\n**Constraints:** `1 <= prices.length <= 10^5`',
      fn: 'maxProfit',
      params: [{ name: 'prices', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[7, 1, 5, 3, 6, 4]], expected: 5 },
        { args: [[7, 6, 4, 3, 1]], expected: 0, note: 'prices only fall' },
        { args: [[1, 2]], expected: 1, note: 'two days' },
        { args: [[2, 4, 1]], expected: 2, note: 'the best sell comes before the lowest buy' },
        { args: [[3, 3, 3]], expected: 0, note: 'flat prices' },
        { args: [[2, 1, 2, 1, 0, 1, 2]], expected: 2 },
        { args: [[10, 9, 8, 1, 5, 3, 20, 2]], expected: 19, note: 'buy at 1, sell at 20' },
      ],
      hints: [
        'Try every pair of days first. Which day is the best one to buy on, if you are standing on day i and want to sell today?',
        'Walk the prices once. Keep the lowest price so far, and at each day the best profit is today price minus that lowest price.',
      ],
      solution: {
        js: String.raw`function maxProfit(prices) {
  let minPrice = Infinity
  let best = 0
  for (const p of prices) {
    minPrice = Math.min(minPrice, p)
    best = Math.max(best, p - minPrice)
  }
  return best
}`,
        py: String.raw`def maxProfit(prices):
    min_price = float("inf")
    best = 0
    for p in prices:
        min_price = min(min_price, p)
        best = max(best, p - min_price)
    return best`,
      },
      explanation: 'The brute force checks every buy and sell pair, O(n²). A sell day only needs the lowest price seen before it, so one pass that tracks that lowest price and the best profit is enough. Each day does constant work, so the time is O(n) and the space is O(1). Starting best at 0 gives the "no profit" answer for free.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'move-zeroes',
      title: 'Move Zeroes',
      difficulty: 'easy',
      pattern: 'Write pointer',
      source: { site: 'LeetCode', slug: 'move-zeroes' },
      statement: 'Given an integer array `nums`, move all the `0`s to the end while keeping the order of the other values. Do this in place, without making a copy of the array.\n\n**Example:** `nums = [0,1,0,3,12]` becomes `[1,3,12,0,0]`.\n\n**Constraints:** `1 <= nums.length <= 10^4`',
      fn: 'moveZeroes',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number[]',
      inPlace: 0,
      tests: [
        { args: [[0, 1, 0, 3, 12]], expected: [1, 3, 12, 0, 0] },
        { args: [[0]], expected: [0], note: 'single zero' },
        { args: [[1, 2, 3]], expected: [1, 2, 3], note: 'no zeros' },
        { args: [[0, 0, 1]], expected: [1, 0, 0] },
        { args: [[4, 0, 0, 0]], expected: [4, 0, 0, 0], note: 'one value first' },
        { args: [[-1, 0, -2, 0, 0, 5]], expected: [-1, -2, 5, 0, 0, 0], note: 'negatives are not zeros' },
      ],
      hints: [
        'Copy the non-zero values forward, one after another, into the front of the array. What is left at the end?',
        'Keep a write index for the next free slot. Every non-zero value read goes to nums[write]. After the scan, fill from write to the end with zeros.',
      ],
      solution: {
        js: String.raw`function moveZeroes(nums) {
  let write = 0
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      nums[write] = nums[read]
      write++
    }
  }
  for (let i = write; i < nums.length; i++) nums[i] = 0
}`,
        py: String.raw`def moveZeroes(nums):
    write = 0
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write] = nums[read]
            write += 1
    for i in range(write, len(nums)):
        nums[i] = 0`,
      },
      explanation: 'The write pointer marks where the next non-zero value goes. The read pointer always moves forward and writes never overtake it, so no value is lost and the order of the non-zero values stays the same. A second loop fills the free tail with zeros. Two passes over n items is O(n) time and O(1) extra space. Swapping each non-zero with the write slot also works and does one pass, but it writes more.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'merge-sorted-array',
      title: 'Merge Sorted Array',
      difficulty: 'easy',
      pattern: 'Fill from the back',
      source: { site: 'LeetCode', slug: 'merge-sorted-array' },
      lists: ['top150'],
      statement: 'You are given two sorted arrays of integers, `nums1` and `nums2`, and two counts, `m` and `n`. `nums1` has length `m + n`: its first `m` values are sorted and the last `n` slots are zeros. `nums2` has `n` sorted values. Merge both into `nums1` so that it is sorted. Do this in place.\n\n**Example:** `nums1 = [1,2,3,0,0,0], m = 3, nums2 = [2,5,6], n = 3` becomes `[1,2,2,3,5,6]`.\n\n**Constraints:** `0 <= n, m <= 200`, `nums1.length == m + n`.',
      fn: 'merge',
      params: [{ name: 'nums1', type: 'number[]' }, { name: 'm', type: 'number' }, { name: 'nums2', type: 'number[]' }, { name: 'n', type: 'number' }],
      returns: 'number[]',
      inPlace: 0,
      tests: [
        { args: [[1, 2, 3, 0, 0, 0], 3, [2, 5, 6], 3], expected: [1, 2, 2, 3, 5, 6] },
        { args: [[1], 1, [], 0], expected: [1], note: 'nums2 is empty' },
        { args: [[0], 0, [1], 1], expected: [1], note: 'nums1 has no real values' },
        { args: [[4, 5, 6, 0, 0, 0], 3, [1, 2, 3], 3], expected: [1, 2, 3, 4, 5, 6], note: 'every value of nums2 is smaller' },
        { args: [[2, 0], 1, [1], 1], expected: [1, 2] },
        { args: [[1, 3, 5, 7, 0, 0, 0, 0], 4, [2, 4, 6, 8], 4], expected: [1, 2, 3, 4, 5, 6, 7, 8] },
        { args: [[1, 1, 0, 0], 2, [1, 1], 2], expected: [1, 1, 1, 1], note: 'duplicates' },
      ],
      hints: [
        'Writing from the front would overwrite values of nums1 you have not read yet. Which end is free?',
        'Put three pointers on the ends: the last real value of nums1, the last value of nums2, and the last slot. Write the larger of the two ends into the last slot, moving backwards.',
      ],
      solution: {
        js: String.raw`function merge(nums1, m, nums2, n) {
  let i = m - 1
  let j = n - 1
  let k = m + n - 1
  while (j >= 0) {
    if (i >= 0 && nums1[i] > nums2[j]) nums1[k--] = nums1[i--]
    else nums1[k--] = nums2[j--]
  }
}`,
        py: String.raw`def merge(nums1, m, nums2, n):
    i, j, k = m - 1, n - 1, m + n - 1
    while j >= 0:
        if i >= 0 and nums1[i] > nums2[j]:
            nums1[k] = nums1[i]
            i -= 1
        else:
            nums1[k] = nums2[j]
            j -= 1
        k -= 1`,
      },
      explanation: 'Filling from the front would overwrite the values of nums1 that are still waiting to be read. Filling from the back is safe, because the free slots are exactly at the end. The loop stops when nums2 is used up; any values left in nums1 are already in their final places. The work is one step per written slot, so O(m + n) time and O(1) extra space.',
      complexity: { time: 'O(m + n)', space: 'O(1)' },
    },
    {
      id: 'rotate-array',
      title: 'Rotate Array',
      difficulty: 'medium',
      pattern: 'Reverse three times',
      source: { site: 'LeetCode', slug: 'rotate-array' },
      lists: ['neetcode150', 'top150'],
      statement: 'Given an integer array `nums` and a non-negative integer `k`, rotate the array to the right by `k` steps. Do this in place, with O(1) extra space.\n\n**Example:** `nums = [1,2,3,4,5,6,7], k = 3` becomes `[5,6,7,1,2,3,4]`.\n\n**Constraints:** `1 <= nums.length <= 10^5`, `0 <= k <= 10^5`.',
      fn: 'rotate',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
      returns: 'number[]',
      inPlace: 0,
      tests: [
        { args: [[1, 2, 3, 4, 5, 6, 7], 3], expected: [5, 6, 7, 1, 2, 3, 4] },
        { args: [[-1, -100, 3, 99], 2], expected: [3, 99, -1, -100] },
        { args: [[1, 2], 0], expected: [1, 2], note: 'no rotation' },
        { args: [[1], 5], expected: [1], note: 'one item, k larger than the length' },
        { args: [[1, 2, 3], 4], expected: [3, 1, 2], note: 'k is reduced to k mod length' },
        { args: [[1, 2, 3, 4, 5, 6], 2], expected: [5, 6, 1, 2, 3, 4] },
      ],
      hints: [
        'A rotation by k moves the last k values to the front. Rotating by k mod n gives the same result, so reduce k first.',
        'Reverse the whole array, then reverse the first k values, then reverse the rest. Each reversal uses two pointers and no extra array.',
      ],
      solution: {
        js: String.raw`function rotate(nums, k) {
  const n = nums.length
  k %= n
  const reverse = (l, r) => {
    while (l < r) {
      const t = nums[l]
      nums[l] = nums[r]
      nums[r] = t
      l++
      r--
    }
  }
  reverse(0, n - 1)
  reverse(0, k - 1)
  reverse(k, n - 1)
}`,
        py: String.raw`def rotate(nums, k):
    n = len(nums)
    k %= n

    def reverse(l, r):
        while l < r:
            nums[l], nums[r] = nums[r], nums[l]
            l += 1
            r -= 1

    reverse(0, n - 1)
    reverse(0, k - 1)
    reverse(k, n - 1)`,
      },
      explanation: 'Copying the last k values to the front would need O(k) extra space. Reversing the whole array puts the moved values at the front, but in reverse order; reversing each part back fixes the order. Three reversals touch each value a constant number of times, so the time is O(n) and the extra space is O(1). The k mod n step matters: rotating by 7 in an array of length 7 changes nothing.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'plus-one',
      title: 'Plus One',
      difficulty: 'easy',
      pattern: 'Carry from the end',
      source: { site: 'LeetCode', slug: 'plus-one' },
      statement: 'You are given `digits`, an array where `digits[0]` is the most significant digit of a large non-negative integer. Add one to the integer and return the digits of the result.\n\n**Example:** `digits = [1,2,9]` returns `[1,3,0]`.\n\n**Constraints:** `1 <= digits.length <= 100`, each digit is 0 to 9, and there are no leading zeros.',
      fn: 'plusOne',
      params: [{ name: 'digits', type: 'number[]' }],
      returns: 'number[]',
      tests: [
        { args: [[1, 2, 3]], expected: [1, 2, 4] },
        { args: [[4, 3, 2, 1]], expected: [4, 3, 2, 2] },
        { args: [[0]], expected: [1], note: 'single zero' },
        { args: [[9]], expected: [1, 0], note: 'the length grows' },
        { args: [[9, 9, 9]], expected: [1, 0, 0, 0] },
        { args: [[1, 9, 9]], expected: [2, 0, 0], note: 'carry stops in the middle' },
        { args: [[8, 9, 9, 9]], expected: [9, 0, 0, 0] },
      ],
      hints: [
        'Start from the last digit. Only a 9 needs a carry, and a carry is just "this becomes 0, the one before gets one more".',
        'If you reach the front while still carrying, the answer is one digit longer, starting with 1.',
      ],
      solution: {
        js: String.raw`function plusOne(digits) {
  const out = digits.slice()
  for (let i = out.length - 1; i >= 0; i--) {
    if (out[i] < 9) {
      out[i]++
      return out
    }
    out[i] = 0
  }
  return [1, ...out]
}`,
        py: String.raw`def plusOne(digits):
    out = digits[:]
    for i in range(len(out) - 1, -1, -1):
        if out[i] < 9:
            out[i] += 1
            return out
        out[i] = 0
    return [1] + out`,
      },
      explanation: 'Adding one changes the digits from the right. Any digit below 9 takes the one and the work stops there. Each 9 turns into 0 and the carry moves left. If every digit was 9, the loop ends and a leading 1 is added. The loop does at most n steps, so O(n) time. The copy keeps the caller\'s array untouched, which costs O(n) extra space; an in-place version would use O(1) space and only needs to return the array after a length change.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'longest-common-prefix',
      title: 'Longest Common Prefix',
      difficulty: 'easy',
      pattern: 'Vertical scan',
      source: { site: 'LeetCode', slug: 'longest-common-prefix' },
      statement: 'Given an array of strings `strs`, return the longest prefix shared by all of them. Return an empty string if there is none.\n\n**Example:** `strs = ["flower","flow","flight"]` returns `"fl"`.\n\n**Constraints:** `1 <= strs.length <= 200`, lowercase English letters only.',
      fn: 'longestCommonPrefix',
      params: [{ name: 'strs', type: 'string[]' }],
      returns: 'string',
      tests: [
        { args: [['flower', 'flow', 'flight']], expected: 'fl' },
        { args: [['dog', 'racecar', 'car']], expected: '', note: 'no shared first letter' },
        { args: [['a']], expected: 'a', note: 'one string is its own prefix' },
        { args: [['ab', 'a']], expected: 'a', note: 'the shorter string limits the answer' },
        { args: [['cir', 'car']], expected: 'c' },
        { args: [['', 'b']], expected: '', note: 'an empty string' },
        { args: [['same', 'same', 'same']], expected: 'same' },
      ],
      hints: [
        'Take the first string as a starting prefix. Can you shorten it each time another string disagrees?',
        'For each string, find how many leading characters match the prefix, then cut the prefix to that length.',
      ],
      solution: {
        js: String.raw`function longestCommonPrefix(strs) {
  let prefix = strs[0]
  for (const s of strs) {
    let i = 0
    while (i < prefix.length && i < s.length && prefix[i] === s[i]) i++
    prefix = prefix.slice(0, i)
  }
  return prefix
}`,
        py: String.raw`def longestCommonPrefix(strs):
    prefix = strs[0]
    for s in strs:
        i = 0
        while i < len(prefix) and i < len(s) and prefix[i] == s[i]:
            i += 1
        prefix = prefix[:i]
    return prefix`,
      },
      explanation: 'The prefix can only get shorter, so one pass that trims it against each string is enough. Each comparison either matches a character or stops the loop, and the total work is at most the number of characters compared. In the worst case that is n strings times the shortest length m, so O(n · m) time. Space is O(m) for the prefix. Sorting the strings and comparing only the first and last also works, at O(n log n) for the sort.',
      complexity: { time: 'O(n · m)', space: 'O(m)' },
    },
    {
      id: 'reverse-words-in-a-string',
      title: 'Reverse Words in a String',
      difficulty: 'medium',
      pattern: 'Split, reverse, join',
      source: { site: 'LeetCode', slug: 'reverse-words-in-a-string' },
      statement: 'Given a string `s`, reverse the order of its words. A word is a run of non-space characters. Remove leading and trailing spaces, and use a single space between words in the result.\n\n**Example:** `s = "  the sky  is blue "` returns `"blue is sky the"`.\n\n**Constraints:** `1 <= s.length <= 10^4`, `s` contains at least one non-space character.',
      fn: 'reverseWords',
      params: [{ name: 's', type: 'string' }],
      returns: 'string',
      tests: [
        { args: ['the sky is blue'], expected: 'blue is sky the' },
        { args: ['  hello world  '], expected: 'world hello', note: 'leading and trailing spaces' },
        { args: ['a good   example'], expected: 'example good a', note: 'many spaces between words' },
        { args: ['  Bob    Loves  Alice   '], expected: 'Alice Loves Bob' },
        { args: ['a'], expected: 'a', note: 'one word' },
      ],
      hints: [
        'Split the string into words. Splitting on runs of whitespace also removes the empty pieces around the ends.',
        'Reverse the list of words, then join them with a single space.',
      ],
      solution: {
        js: String.raw`function reverseWords(s) {
  return s.trim().split(/\s+/).reverse().join(' ')
}`,
        py: String.raw`def reverseWords(s):
    return " ".join(reversed(s.split()))`,
      },
      explanation: 'Strings cannot be reversed in place, so the answer builds a new one. The split creates an array of words, reversing the array is O(w), and join builds the result once, which avoids the quadratic cost of concatenating in a loop. Total time is O(n) and the extra space is O(n). An interviewer may ask for the manual version: scan from the end, copy each word into an array of pieces, then join. That is the same complexity with the steps spelled out.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'two-d-array-hourglass',
      title: '2D Array: Maximum Hourglass Sum',
      difficulty: 'easy',
      pattern: 'Grid window',
      source: { site: 'HackerRank', slug: '2d-array' },
      lists: ['hackerrank-kit'],
      statement: 'You are given a 6 by 6 grid of integers. An hourglass is a 3 by 3 block of cells without the two side cells of its middle row, so it has 7 cells: the full top row (3 cells), the centre cell, and the full bottom row (3 cells). Find the largest hourglass sum over all places where an hourglass fits in the grid.\n\n**Example:** the grid in the first test has a largest hourglass sum of `19`.\n\n**Constraints:** values are between -9 and 9.',
      fn: 'hourglassSum',
      params: [{ name: 'arr', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[1, 1, 1, 0, 0, 0], [0, 1, 0, 0, 0, 0], [1, 1, 1, 0, 0, 0], [0, 0, 2, 4, 4, 0], [0, 0, 0, 2, 0, 0], [0, 0, 1, 2, 4, 0]]], expected: 19 },
        { args: [[[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]]], expected: 0, note: 'all zeros' },
        { args: [[[-9, -9, -9, -9, -9, -9], [-9, -9, -9, -9, -9, -9], [-9, -9, -9, -9, -9, -9], [-9, -9, -9, -9, -9, -9], [-9, -9, -9, -9, -9, -9], [-9, -9, -9, -9, -9, -9]]], expected: -63, note: 'all negative: 7 cells of -9' },
        { args: [[[1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1]]], expected: 7 },
        { args: [[[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 9]]], expected: 9, note: 'the best hourglass is in the bottom-right corner' },
      ],
      hints: [
        'There are 4 by 4 = 16 possible top-left corners for the 3 by 3 block. Try each one.',
        'Add the 7 cells of each hourglass by hand: row r columns c to c+2, row r+1 column c+1, row r+2 columns c to c+2.',
      ],
      solution: {
        js: String.raw`function hourglassSum(arr) {
  let best = -Infinity
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      const sum = arr[r][c] + arr[r][c + 1] + arr[r][c + 2] + arr[r + 1][c + 1] + arr[r + 2][c] + arr[r + 2][c + 1] + arr[r + 2][c + 2]
      best = Math.max(best, sum)
    }
  }
  return best
}`,
        py: String.raw`def hourglassSum(arr):
    best = float("-inf")
    for r in range(4):
        for c in range(4):
            total = (arr[r][c] + arr[r][c + 1] + arr[r][c + 2]
                     + arr[r + 1][c + 1]
                     + arr[r + 2][c] + arr[r + 2][c + 1] + arr[r + 2][c + 2])
            best = max(best, total)
    return best`,
      },
      explanation: 'The grid is fixed at 6 by 6, but the method is the general one for a grid: slide a window over every valid top-left corner and sum its cells. There are 16 corners and 7 cells each, so the work is a constant 112 additions. For an R by C grid with a fixed 3 by 3 shape the cost is O(R · C) time. Writing each hourglass out explicitly, instead of a generic loop over the shape, is clearer in an interview and avoids off-by-one mistakes with the middle column.',
      complexity: { time: 'O(r · c)', space: 'O(1)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Remove Element', slug: 'remove-element', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'Remove Duplicates from Sorted Array', slug: 'remove-duplicates-from-sorted-array', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'Find All Numbers Disappeared in an Array', slug: 'find-all-numbers-disappeared-in-an-array', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Sort Array By Parity', slug: 'sort-array-by-parity', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Find the Index of the First Occurrence in a String', slug: 'find-the-index-of-the-first-occurrence-in-a-string', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'Length of Last Word', slug: 'length-of-last-word', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'Transpose Matrix', slug: 'transpose-matrix', difficulty: 'easy' },
    { site: 'LeetCode', title: 'String to Integer (atoi)', slug: 'string-to-integer-atoi', difficulty: 'medium', lists: ['top150'] },
    { site: 'HackerRank', title: 'Array Left Rotation', slug: 'array-left-rotation', difficulty: 'easy', lists: ['hackerrank-kit'] },
    { site: 'HackerRank', title: 'Dynamic Array', slug: 'dynamic-array', difficulty: 'medium', lists: ['hackerrank-kit'] },
  ],
  quiz: [
    { q: 'Why is reading arr[i] O(1)?', options: ['The array is sorted', 'The address is start + i × slot size, so it is computed, not searched', 'The runtime caches every index', 'Arrays store only one value'], answer: 1, explain: 'Equal slots next to each other mean the position is simple arithmetic. No scan is needed.' },
    { q: 'In a write-pointer rewrite, why can the write pointer never pass the read pointer?', options: ['The loop stops early', 'Each write copies a value that was already read, so write is always at or behind read', 'Arrays cannot grow', 'JavaScript forbids it'], answer: 1, explain: 'The write index only moves when a value is kept at or behind the read index, so kept values are never lost.' },
    { q: 'Why fill the merged array from the back?', options: ['Back-to-front is faster on all machines', 'The free slots are at the end, so no unread value gets overwritten', 'Sorting requires it', 'Front-to-back is a syntax error'], answer: 1, explain: 'Writing from the front would overwrite nums1 values that have not been read yet.' },
    { q: 'What is the cost of building a string with s += piece in a loop of n pieces?', options: ['O(1) each', 'O(n²) in total, because each step can copy the string built so far', 'O(log n)', 'O(n) because strings are mutable'], answer: 1, explain: 'Strings are immutable, so each += may copy the whole string. Collecting pieces and joining once avoids this.' },
    { q: 'Rotating an array of length n by k steps: why reduce k with k mod n first?', options: ['Because k is always smaller than n', 'A rotation by n returns the same array, so only k mod n steps matter', 'Because mod makes the loop faster', 'Because reversal needs a positive k'], answer: 1, explain: 'Rotating by a full length changes nothing, so k and k mod n give the same result.' },
    { q: 'In grid[r][c], which index is the row?', options: ['c', 'r, the first index', 'Both, the grid is symmetric', 'Neither, it is a flat array'], answer: 1, explain: 'The first index picks the row (an inner array), the second picks the column inside that row.' },
  ],
}
