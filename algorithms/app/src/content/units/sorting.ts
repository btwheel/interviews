import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'sorting',
  title: 'Sorting',
  phase: 2,
  icon: 'sort',
  prereqs: ['recursion', 'arrays-strings'],
  summary: 'Put items in order in O(n log n) with merge sort or quicksort, and know which problems become easy once the data is sorted.',
  why: 'Sorting is a tool more than a topic. Once data is sorted, duplicates sit side by side, two pointers can walk pairs, and binary search applies. Intervals, greedy choices and heaps all start by sorting. Merge sort and quicksort also teach divide and conquer, which trees and DP reuse.',
  outcomes: [
    'Implement merge sort and explain why it is O(n log n) in time and stable.',
    'Explain quicksort partitioning and why its worst case is O(n²) and how a random or median pivot avoids it.',
    'Write a custom comparator in JavaScript and Python, including a tie-breaker.',
    'Know when a non-comparison sort (counting sort) beats O(n log n), and what it requires.',
    'Use sorting as the first step of a problem and say what it costs.',
  ],
  signals: [
    '"Order", "rank", "largest/smallest k", "sort by" with a rule: sort with a comparator.',
    '"Sorted input" or "after sorting": check duplicates neighbours, use two pointers or binary search.',
    '"Counting inversions" or "how many pairs are out of order": merge sort, count while merging.',
    'Small integer values in a known range: counting sort, O(n + k).',
    'k-th largest with no need to sort everything: quickselect, average O(n).',
  ],
  terms: [
    { term: 'Comparison sort', tr: 'Karşılaştırmalı sıralama', meaning: 'A sort that decides order only by comparing two items. Merge sort and quicksort are comparison sorts.' },
    { term: 'Stable sort', tr: 'Kararlı sıralama', meaning: 'Items with equal keys keep their original relative order. Matters when you sort by one field after another.' },
    { term: 'In-place', tr: 'Yerinde', meaning: 'Rearranges the input array without allocating a second array of the same size. Quicksort is in-place; standard merge sort is not.' },
    { term: 'Divide and conquer', tr: 'Böl ve fethet', meaning: 'Split the problem into smaller parts, solve each part, and combine the results. Merge sort is the textbook example.' },
    { term: 'Partition', tr: 'Bölümleme', meaning: 'Rearrange a range so values smaller than a pivot come before it and larger values after it.' },
    { term: 'Pivot', tr: 'Eksen elemanı', meaning: 'The value chosen to split a range during quicksort or quickselect.' },
    { term: 'Comparator', tr: 'Karşılaştırıcı', meaning: 'A function that says which of two items comes first. Return a negative number to put a first, positive to put b first, zero for a tie.' },
    { term: 'Counting sort', tr: 'Sayma sıralaması', meaning: 'Counts how many times each small integer appears and writes them out in order. It needs no comparisons.' },
    { term: 'Lexicographic order', tr: 'Sözlük sırası', meaning: 'Order by characters from left to right, so "10" comes before "2". JavaScript default sort compares as strings.' },
  ],
  template: {
    title: 'Merge sort and a custom comparator',
    js: String.raw`function solve(items) {
  if (items.length <= 1) return items
  const mid = Math.floor(items.length / 2)
  const left = solve(items.slice(0, mid))
  const right = solve(items.slice(mid))
  const out = []
  let i = 0
  let j = 0
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) out.push(left[i++]) // <= keeps equal items in order
    else out.push(right[j++])
  }
  return out.concat(left.slice(i), right.slice(j))
}

// Custom order: negative puts a first, positive puts b first, 0 is a tie
items.sort((a, b) => a.score - b.score || a.name.localeCompare(b.name))`,
    py: String.raw`def solve(items):
    if len(items) <= 1:
        return items
    mid = len(items) // 2
    left = solve(items[:mid])
    right = solve(items[mid:])
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:  # <= keeps equal items in order
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]

# Custom order: sort by a key tuple, the second part breaks ties
items.sort(key=lambda x: (x.score, x.name))`,
  },
  complexity: [
    { op: 'Merge sort', time: 'O(n log n) always', space: 'O(n)' },
    { op: 'Quicksort, random or median pivot', time: 'O(n log n) expected', space: 'O(log n) stack' },
    { op: 'Quicksort, always the first or last element, sorted input', time: 'O(n²) worst', space: 'O(n) stack' },
    { op: 'Quickselect (k-th element)', time: 'O(n) average, O(n²) worst', space: 'O(1) extra' },
    { op: 'Counting sort on values 0..k', time: 'O(n + k)', space: 'O(k)' },
    { op: 'Insertion sort on nearly sorted input', time: 'O(n) to O(n²)', space: 'O(1)' },
  ],
  resources: [
    { kind: 'interactive', title: 'Sorting visualisation', url: 'https://visualgo.net/en/sorting', source: 'VisuAlgo', why: 'Run merge sort, quicksort and others on the same input and compare the steps and comparisons.', minutes: 20 },
    { kind: 'article', title: 'Sorting algorithms', url: 'https://www.geeksforgeeks.org/sorting-algorithms/', source: 'GeeksforGeeks', why: 'One page per algorithm with the cost, stability and an example for each.', minutes: 20 },
    { kind: 'docs', title: 'Sorting HOW TO', url: 'https://docs.python.org/3/howto/sorting.html', source: 'Python docs', why: 'key functions, stable sorting, and how to sort by several fields. Read it before writing a Python comparator.', minutes: 12 },
    { kind: 'docs', title: 'Array.prototype.sort()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort', source: 'MDN', why: 'Explains the comparator contract and why the default sort compares strings.', minutes: 10 },
    { kind: 'course', title: 'Practice roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Sorting problems sit next to the patterns that use them, so you see when a sort helps.', minutes: 5 },
  ],
  problems: [
    {
      id: 'sort-an-array',
      title: 'Sort an Array',
      difficulty: 'medium',
      pattern: 'Merge sort',
      source: { site: 'LeetCode', slug: 'sort-an-array' },
      statement: 'Given an array of integers `nums`, sort it in ascending order and return the sorted array.\n\nDo not use the built-in sort. Write your own O(n log n) algorithm, such as merge sort.\n\n**Example:** `nums = [5,2,3,1]` returns `[1,2,3,5]`.\n\n**Constraints:** `1 <= nums.length <= 5 * 10^4`.',
      fn: 'sortArray',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number[]',
      tests: [
        { args: [[5, 2, 3, 1]], expected: [1, 2, 3, 5] },
        { args: [[5, 1, 1, 2, 0, 0]], expected: [0, 0, 1, 1, 2, 5], note: 'duplicates' },
        { args: [[1]], expected: [1], note: 'single element' },
        { args: [[-3, -1, -2]], expected: [-3, -2, -1], note: 'all negative' },
        { args: [[2, 2, 2]], expected: [2, 2, 2], note: 'all equal' },
        { args: [[9, -7, 4, 4, 0, 12, -1, 3]], expected: [-7, -1, 0, 3, 4, 4, 9, 12], note: 'mixed signs with a repeat' },
      ],
      hints: [
        'Split the array in half, sort each half, then merge two sorted lists. Why does the merge step take only linear time?',
        'Merge by comparing the front items of the two halves and taking the smaller one. Copy whatever is left at the end.',
      ],
      solution: {
        js: String.raw`function sortArray(nums) {
  if (nums.length <= 1) return nums
  const mid = Math.floor(nums.length / 2)
  const left = sortArray(nums.slice(0, mid))
  const right = sortArray(nums.slice(mid))
  const out = []
  let i = 0
  let j = 0
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) out.push(left[i++])
    else out.push(right[j++])
  }
  return out.concat(left.slice(i), right.slice(j))
}`,
        py: String.raw`def sortArray(nums):
    if len(nums) <= 1:
        return nums
    mid = len(nums) // 2
    left = sortArray(nums[:mid])
    right = sortArray(nums[mid:])
    out = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i])
            i += 1
        else:
            out.append(right[j])
            j += 1
    return out + left[i:] + right[j:]`,
      },
      explanation: 'The recursion splits the array into halves until each piece has one item, which is already sorted. Merging two sorted pieces takes time proportional to their total length. There are log n levels of splitting and each level touches all n items once, so the total is O(n log n). Using `<=` when comparing the fronts takes the left item on a tie, which keeps the sort stable. The slices make the code clear at the cost of O(n) extra space per level; a version that merges in one shared buffer avoids that.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'sort-colors',
      title: 'Sort Colors',
      difficulty: 'medium',
      pattern: 'Three-way partition (Dutch national flag)',
      source: { site: 'LeetCode', slug: 'sort-colors' },
      lists: ['blind75', 'neetcode150', 'top150'],
      statement: 'You are given an array `nums` with `n` values, each `0`, `1` or `2`. Sort it in place so the values with the same colour are adjacent and in the order `0`, then `1`, then `2`. Do not use the built-in sort. The solution must make one pass.\n\n**Example:** `nums = [2,0,2,1,1,0]` becomes `[0,0,1,1,2,2]`.',
      fn: 'sortColors',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number[]',
      inPlace: 0,
      tests: [
        { args: [[2, 0, 2, 1, 1, 0]], expected: [0, 0, 1, 1, 2, 2] },
        { args: [[2, 0, 1]], expected: [0, 1, 2] },
        { args: [[0]], expected: [0], note: 'single element' },
        { args: [[1]], expected: [1], note: 'single element, not zero' },
        { args: [[2, 2, 2]], expected: [2, 2, 2], note: 'all equal' },
        { args: [[1, 2, 0, 2, 1, 0, 1]], expected: [0, 0, 1, 1, 1, 2, 2] },
      ],
      hints: [
        'Keep three regions: zeros at the front, twos at the back, and the unknown middle. Which index moves where?',
        'Keep lo for the next slot of a zero and hi for the next slot of a two, and scan i. A zero swaps to lo, a two swaps to hi and does not advance i because the swapped-in value is still unknown.',
      ],
      solution: {
        js: String.raw`function sortColors(nums) {
  let lo = 0
  let i = 0
  let hi = nums.length - 1
  while (i <= hi) {
    if (nums[i] === 0) {
      [nums[lo], nums[i]] = [nums[i], nums[lo]]
      lo++
      i++
    } else if (nums[i] === 2) {
      [nums[i], nums[hi]] = [nums[hi], nums[i]]
      hi--
    } else {
      i++
    }
  }
}`,
        py: String.raw`def sortColors(nums):
    lo, i, hi = 0, 0, len(nums) - 1
    while i <= hi:
        if nums[i] == 0:
            nums[lo], nums[i] = nums[i], nums[lo]
            lo += 1
            i += 1
        elif nums[i] == 2:
            nums[i], nums[hi] = nums[hi], nums[i]
            hi -= 1
        else:
            i += 1`,
      },
      explanation: 'Everything before `lo` is 0, everything after `hi` is 2, and everything between `lo` and `i` is 1. A 1 is already in place, so it only advances `i`. A 0 swaps with the first 1 (or with itself) and both pointers advance. A 2 swaps with the last unknown value, and `i` stays put because that value has not been checked yet. One pass, O(1) extra space. Counting the colours and rewriting the array also works in two passes.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'relative-sort-array',
      title: 'Relative Sort Array',
      difficulty: 'easy',
      pattern: 'Counting with a reference order',
      source: { site: 'LeetCode', slug: 'relative-sort-array' },
      statement: 'You are given two arrays `arr1` and `arr2`. Every value in `arr2` is distinct and also appears in `arr1`. Sort `arr1` so that the values that appear in `arr2` come first, in the order they appear in `arr2`. The remaining values come after them, in ascending order.\n\n**Example:** `arr1 = [2,3,1,3,2,4,6,7,9,2,19]`, `arr2 = [2,1,4,3,9,6]` returns `[2,2,2,1,4,3,3,9,6,7,19]`.',
      fn: 'relativeSortArray',
      params: [{ name: 'arr1', type: 'number[]' }, { name: 'arr2', type: 'number[]' }],
      returns: 'number[]',
      tests: [
        { args: [[2, 3, 1, 3, 2, 4, 6, 7, 9, 2, 19], [2, 1, 4, 3, 9, 6]], expected: [2, 2, 2, 1, 4, 3, 3, 9, 6, 7, 19] },
        { args: [[28, 6, 22, 8, 44, 17], [22, 28, 8, 6]], expected: [22, 28, 8, 6, 17, 44], note: 'values not in arr2 sorted at the end' },
        { args: [[1], [1]], expected: [1], note: 'single element' },
        { args: [[5, 4, 3, 2, 1], [1, 2, 3, 4, 5]], expected: [1, 2, 3, 4, 5], note: 'arr2 is the full sorted order' },
        { args: [[3, 3, 3], [3]], expected: [3, 3, 3], note: 'duplicates of one value' },
        { args: [[9, 7, 8, 1], [8, 9]], expected: [8, 9, 1, 7], note: 'nothing from arr1 beyond arr2 except sorted rest' },
      ],
      hints: [
        'Count how many times each value appears in arr1. Then emit each value of arr2 that many times, in arr2 order.',
        'After that, the values left over are the ones not in arr2. Sort only those.',
      ],
      solution: {
        js: String.raw`function relativeSortArray(arr1, arr2) {
  const count = new Map()
  for (const x of arr1) count.set(x, (count.get(x) ?? 0) + 1)
  const out = []
  for (const x of arr2) {
    for (let k = 0; k < count.get(x); k++) out.push(x)
    count.delete(x)
  }
  const rest = []
  for (const [x, c] of count) for (let k = 0; k < c; k++) rest.push(x)
  rest.sort((a, b) => a - b)
  return out.concat(rest)
}`,
        py: String.raw`def relativeSortArray(arr1, arr2):
    count = Counter(arr1)
    out = []
    for x in arr2:
        out.extend([x] * count.pop(x))
    rest = sorted(count.elements())
    return out + rest`,
      },
      explanation: 'Counting turns the problem into a fixed order: first the values in `arr2`, each repeated by its count, then the rest. Only the leftover values need a real sort, and with the range of values in the problem this is cheap. Note the JavaScript comparator `(a, b) => a - b`: without it, `rest.sort()` would compare the numbers as strings and put 10 before 2.',
      complexity: { time: 'O(n + m + r log r)', space: 'O(n)' },
    },
    {
      id: 'largest-number',
      title: 'Largest Number',
      difficulty: 'medium',
      pattern: 'Custom comparator on strings',
      source: { site: 'LeetCode', slug: 'largest-number' },
      lists: ['top150'],
      statement: 'Given a list of non-negative integers `nums`, arrange them so that they form the largest possible number when joined together. Return that number as a string.\n\n**Example:** `nums = [3,30,34,5,9]` returns `"9534330"`.\n\n**Constraints:** `1 <= nums.length <= 100`, `0 <= nums[i] <= 10^9`.',
      fn: 'largestNumber',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'string',
      tests: [
        { args: [[10, 2]], expected: '210' },
        { args: [[3, 30, 34, 5, 9]], expected: '9534330' },
        { args: [[1, 10, 100]], expected: '110100', note: 'prefixes need care' },
        { args: [[432, 43243]], expected: '43243432', note: 'shared prefix' },
        { args: [[0, 0]], expected: '0', note: 'all zeros give one zero' },
        { args: [[0]], expected: '0' },
        { args: [[10]], expected: '10', note: 'single number keeps its digits' },
      ],
      hints: [
        'Two numbers a and b: which order is better, the string a+b or b+a? Compare those two strings.',
        'Sort the strings with that rule as the comparator. If the result starts with 0, every number was zero, so return "0".',
      ],
      solution: {
        js: String.raw`function largestNumber(nums) {
  const parts = nums.map(String)
  parts.sort((a, b) => {
    const ab = a + b
    const ba = b + a
    return ab === ba ? 0 : ab > ba ? -1 : 1
  })
  return parts[0] === '0' ? '0' : parts.join('')
}`,
        py: String.raw`def largestNumber(nums):
    parts = [str(x) for x in nums]
    def cmp(a, b):
        ab, ba = a + b, b + a
        if ab == ba:
            return 0
        return -1 if ab > ba else 1
    parts.sort(key=cmp_to_key(cmp))
    return '0' if parts[0] == '0' else ''.join(parts)`,
      },
      explanation: 'Plain numeric sort is wrong: 9 must beat 34 and 3 must lose to 30 even though 3 < 30 numerically. The right rule is to put a before b when `a + b` is larger as a string than `b + a`, which is a comparison of the two possible joins. Because this rule is transitive, sorting with it gives the best order. If the largest piece is "0", the answer is zero, so the leading-zero case is handled by a single check.',
      complexity: { time: 'O(n log n · L)', space: 'O(n · L)' },
    },
    {
      id: 'h-index',
      title: 'H-Index',
      difficulty: 'medium',
      pattern: 'Sort then count',
      source: { site: 'LeetCode', slug: 'h-index' },
      lists: ['top150'],
      statement: 'Given an array `citations`, where `citations[i]` is the number of citations of the i-th paper, return the researcher\'s h-index. The h-index is the largest value `h` such that at least `h` papers have at least `h` citations each.\n\n**Example:** `citations = [3,0,6,1,5]` returns `3`. Three papers have at least 3 citations each, but not four papers have at least 4.',
      fn: 'hIndex',
      params: [{ name: 'citations', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[3, 0, 6, 1, 5]], expected: 3 },
        { args: [[1, 3, 1]], expected: 1 },
        { args: [[0]], expected: 0, note: 'no citations' },
        { args: [[100]], expected: 1, note: 'one very cited paper' },
        { args: [[0, 0, 0]], expected: 0 },
        { args: [[4, 4, 4, 4]], expected: 4, note: 'four papers with four citations' },
        { args: [[1, 2, 3, 4, 5]], expected: 3 },
        { args: [[25, 8, 5, 3, 3]], expected: 3, note: 'the fourth paper has only three' },
      ],
      hints: [
        'Sort the citations from highest to lowest. If the paper at position i (counting from 1) has at least i citations, then at least i papers qualify.',
        'Walk down the sorted list while citations[i] >= i + 1. The count of papers you pass is the h-index.',
      ],
      solution: {
        js: String.raw`function hIndex(citations) {
  const sorted = [...citations].sort((a, b) => b - a)
  let h = 0
  while (h < sorted.length && sorted[h] >= h + 1) h++
  return h
}`,
        py: String.raw`def hIndex(citations):
    ranked = sorted(citations, reverse=True)
    h = 0
    while h < len(ranked) and ranked[h] >= h + 1:
        h += 1
    return h`,
      },
      explanation: 'Sorted in descending order, the citation count falls while the paper position rises, so the test "citations at position h is at least h + 1" is true up to some point and false after it. The first false position gives the h-index. Sorting costs O(n log n). A counting array of size n + 1 gives O(n), because a citation count above n can be capped at n, and you then sum from the top.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'mark-and-toys',
      title: 'Mark and Toys',
      difficulty: 'easy',
      pattern: 'Greedy after sorting',
      source: { site: 'HackerRank', slug: 'mark-and-toys' },
      lists: ['hackerrank-kit'],
      statement: 'Mark has a budget `k` and wants to buy as many toys as possible. He is given the price of each toy in the array `prices`. Each toy can be bought once. Return the maximum number of toys he can buy without going over the budget.\n\n**Example:** `prices = [1,2,3,4]`, `k = 7` returns `3`, for toys priced 1, 2 and 3.',
      fn: 'maximumToys',
      params: [{ name: 'prices', type: 'number[]' }, { name: 'k', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[1, 2, 3, 4], 7], expected: 3 },
        { args: [[1, 12, 5, 111, 200, 1000, 10], 50], expected: 4 },
        { args: [[10], 5], expected: 0, note: 'nothing affordable' },
        { args: [[5], 5], expected: 1, note: 'exactly the budget' },
        { args: [[3, 3, 3], 9], expected: 3, note: 'equal prices' },
        { args: [[7, 5, 3, 9, 2, 1], 10], expected: 3, note: 'input is not sorted' },
      ],
      hints: [
        'To buy the most toys, buy the cheapest ones first. Why does that beat any other choice of the same size?',
        'Sort the prices ascending and add them until the next one would exceed k.',
      ],
      solution: {
        js: String.raw`function maximumToys(prices, k) {
  const sorted = [...prices].sort((a, b) => a - b)
  let spent = 0
  let count = 0
  for (const p of sorted) {
    if (spent + p > k) break
    spent += p
    count++
  }
  return count
}`,
        py: String.raw`def maximumToys(prices, k):
    spent = 0
    count = 0
    for p in sorted(prices):
        if spent + p > k:
            break
        spent += p
        count += 1
    return count`,
      },
      explanation: 'Any set of m toys costs at least as much as the m cheapest toys, so the cheapest m are the best choice for each size m. Sorting makes that choice visible: take prices in order until one does not fit. Once a price does not fit, every later price is higher and does not fit either, so the loop can stop. The sort dominates at O(n log n).',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'count-inversions',
      title: 'Count Inversions',
      difficulty: 'medium',
      pattern: 'Count while merging',
      source: { site: 'HackerRank', slug: 'ctci-merge-sort' },
      statement: 'An inversion is a pair of positions `i < j` where `arr[i] > arr[j]`. Given the array `arr`, return the number of inversions.\n\n**Example:** `arr = [2,1,3,1,2]` returns `4`. The inversions are (2,1), (2,1), (3,1) and (3,2).',
      fn: 'countInversions',
      params: [{ name: 'arr', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[2, 1, 3, 1, 2]], expected: 4 },
        { args: [[1, 2, 3]], expected: 0, note: 'already sorted' },
        { args: [[3, 2, 1]], expected: 3, note: 'reversed' },
        { args: [[1, 1, 1]], expected: 0, note: 'equal values are not inversions' },
        { args: [[5]], expected: 0, note: 'single element' },
        { args: [[2, 4, 1, 3, 5]], expected: 3 },
        { args: [[8, 4, 2, 1]], expected: 6, note: 'every pair is inverted' },
      ],
      hints: [
        'Brute force checks every pair in O(n²). Merge sort already compares elements across the two halves. What happens to the left half when a right item is smaller than the current left item?',
        'When you take a right item before the rest of the left half, every remaining left item is greater than it. Add the number of remaining left items to the count.',
      ],
      solution: {
        js: String.raw`function countInversions(arr) {
  let count = 0
  function sort(a) {
    if (a.length <= 1) return a
    const mid = Math.floor(a.length / 2)
    const left = sort(a.slice(0, mid))
    const right = sort(a.slice(mid))
    const out = []
    let i = 0
    let j = 0
    while (i < left.length && j < right.length) {
      if (left[i] <= right[j]) {
        out.push(left[i++])
      } else {
        count += left.length - i
        out.push(right[j++])
      }
    }
    return out.concat(left.slice(i), right.slice(j))
  }
  sort(arr)
  return count
}`,
        py: String.raw`def countInversions(arr):
    count = 0
    def sort(a):
        nonlocal count
        if len(a) <= 1:
            return a
        mid = len(a) // 2
        left = sort(a[:mid])
        right = sort(a[mid:])
        out = []
        i = j = 0
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                out.append(left[i])
                i += 1
            else:
                count += len(left) - i
                out.append(right[j])
                j += 1
        return out + left[i:] + right[j:]
    sort(arr)
    return count`,
      },
      explanation: 'Each inversion is a pair that is split across the two halves or lies within one half. The recursion counts the ones within each half. While merging, the two halves are sorted, so when a right item is smaller than the current left item, it is smaller than every item still waiting in the left half. Those remaining items each form an inversion with it, so we add `left.length - i` at once. Equal values use `<=`, so they are not counted. The total is O(n log n).',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'kth-largest-via-quickselect',
      title: 'Kth Largest Element via Quickselect',
      difficulty: 'medium',
      pattern: 'Quickselect partition',
      source: { site: 'Classic' },
      statement: 'Given an unsorted array `nums` and an integer `k`, return the k-th largest value in the array, counting duplicates as separate positions. Do not sort the whole array. Aim for O(n) average time.\n\n**Example:** `nums = [3,2,1,5,6,4]`, `k = 2` returns `5`.',
      fn: 'findKthLargest',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[3, 2, 1, 5, 6, 4], 2], expected: 5 },
        { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4, note: 'duplicates count separately' },
        { args: [[1], 1], expected: 1, note: 'single element' },
        { args: [[-1, -1], 2], expected: -1, note: 'negatives and a repeat' },
        { args: [[7, 7, 7, 7], 3], expected: 7, note: 'all equal' },
        { args: [[5, 1, 9, -3, 0, 2, 8], 3], expected: 5 },
        { args: [[2, 1], 1], expected: 2, note: 'k is the largest' },
      ],
      hints: [
        'Sorting ascending puts the k-th largest at index length - k. Do you need the other values in order?',
        'Partition around a pivot. If the pivot lands on index length - k you are done; otherwise recurse only into the side that contains that index.',
      ],
      solution: {
        js: String.raw`function findKthLargest(nums, k) {
  const a = [...nums]
  const target = a.length - k
  let lo = 0
  let hi = a.length - 1
  while (true) {
    const p = partition(a, lo, hi)
    if (p === target) return a[p]
    if (p < target) lo = p + 1
    else hi = p - 1
  }
}

function partition(a, lo, hi) {
  const pivot = a[hi]
  let store = lo
  for (let i = lo; i < hi; i++) {
    if (a[i] < pivot) {
      [a[store], a[i]] = [a[i], a[store]]
      store++
    }
  }
  [a[store], a[hi]] = [a[hi], a[store]]
  return store
}`,
        py: String.raw`def findKthLargest(nums, k):
    a = list(nums)
    target = len(a) - k
    lo, hi = 0, len(a) - 1
    while True:
        p = partition(a, lo, hi)
        if p == target:
            return a[p]
        if p < target:
            lo = p + 1
        else:
            hi = p - 1

def partition(a, lo, hi):
    pivot = a[hi]
    store = lo
    for i in range(lo, hi):
        if a[i] < pivot:
            a[store], a[i] = a[i], a[store]
            store += 1
    a[store], a[hi] = a[hi], a[store]
    return store`,
      },
      explanation: 'The partition places the pivot at its final sorted position `p`, with smaller values to its left and larger or equal values to its right. If `p` is the target index, the answer is known. Otherwise only one side can contain the target, so the other side is discarded, as in binary search. Expected work is n + n/2 + n/4 + ... which is O(n). With the last element as pivot, an already-sorted input is O(n²), so a random pivot is the usual fix in production code.',
      complexity: { time: 'O(n) average, O(n²) worst', space: 'O(1) extra' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Sort List', slug: 'sort-list', difficulty: 'medium', lists: ['top150'] },
    { site: 'LeetCode', title: 'Insertion Sort List', slug: 'insertion-sort-list', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Sort Characters By Frequency', slug: 'sort-characters-by-frequency', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Top K Frequent Elements', slug: 'top-k-frequent-elements', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Wiggle Sort II', slug: 'wiggle-sort-ii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Maximum Gap', slug: 'maximum-gap', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Reorder Data in Log Files', slug: 'reorder-data-in-log-files', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Sort the People', slug: 'sort-the-people', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Custom Sort String', slug: 'custom-sort-string', difficulty: 'medium' },
    { site: 'HackerRank', title: 'Insertion Sort - Part 2', slug: 'insertionsort2', difficulty: 'easy', lists: ['hackerrank-kit'] },
    { site: 'CSES', title: 'Distinct Numbers', slug: '1621', difficulty: 'easy' },
    { site: 'CSES', title: 'Movie Festival', slug: '1629', difficulty: 'medium' },
  ],
  quiz: [
    { q: 'Which algorithm is stable and runs in O(n log n) in every case?', options: ['Typical quicksort', 'Merge sort', 'Selection sort', 'Heap sort'], answer: 1, explain: 'Merge sort always splits in half, so it is O(n log n) in the worst case. Taking the left item on ties keeps it stable. Heap sort is O(n log n) too but not stable.' },
    { q: 'Why does JavaScript sort [10, 2, 1] into [1, 10, 2] when no comparator is given?', options: ['The array contains duplicates', 'Items are compared as strings by default', 'sort always reverses', 'Numbers cannot be sorted'], answer: 1, explain: 'The default comparator converts values to strings, so "10" comes before "2". Pass (a, b) => a - b for numbers.' },
    { q: 'What is the lower bound on the time of any comparison-based sort?', options: ['Omega(n)', 'Omega(n log n)', 'Omega(n squared)', 'Omega(log n)'], answer: 1, explain: 'Distinguishing n! possible orders needs about log2(n!) yes-or-no comparisons, which is about n log n.' },
    { q: 'Quickselect finds the k-th largest element in what expected time?', options: ['O(1)', 'O(n)', 'O(n log n)', 'O(n squared) always'], answer: 1, explain: 'Each partition keeps only one side, so the work shrinks geometrically: n + n/2 + n/4 + ... is O(n) on average.' },
    { q: 'When can counting sort beat O(n log n)?', options: ['When values are small integers in a known range', 'When the array is already sorted', 'When the array has strings', 'When you use recursion'], answer: 0, explain: 'Counting sort runs in O(n + k) with no comparisons, so it needs the values to be integers in a small known range.' },
  ],
}
