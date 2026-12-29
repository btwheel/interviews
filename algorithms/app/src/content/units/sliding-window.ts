import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'sliding-window',
  title: 'Sliding window',
  phase: 2,
  icon: 'window',
  prereqs: ['two-pointers', 'hashing'],
  summary: 'Keep a contiguous window over the array, grow it on one side and shrink it on the other, so each element enters and leaves once.',
  why: 'Sliding window answers "longest or shortest contiguous piece with property X" in O(n) instead of checking every start and end. It combines two pointers with a hash map or counter for the window state, and it is the base for string matching and many DP-on-subarray questions.',
  outcomes: [
    'Choose a fixed-size or variable-size window from the wording of the problem.',
    'Write the expand-right, shrink-left loop and say when the window is valid.',
    'Keep window state in a counter or map and update it in O(1) per step.',
    'Use a monotonic deque to read the maximum of every window in O(n).',
  ],
  signals: [
    '"Contiguous subarray" or "substring" with a sum, length or character condition: a window.',
    '"Longest" or "smallest" window that satisfies X: grow until valid, then shrink while still valid.',
    '"Exactly k" or "at most k" distinct values: count "at most k" and subtract.',
    '"Every window of size k": a fixed window that moves one step at a time.',
    '"Maximum or minimum of each window": a monotonic deque.',
    'Brute force is two nested loops, start and end: the window removes the inner recomputation.',
  ],
  terms: [
    { term: 'Window', tr: 'Pencere', meaning: 'A contiguous range of indices [l, r] that you are currently considering.' },
    { term: 'Fixed-size window', tr: 'Sabit boyutlu pencere', meaning: 'A window whose length k never changes. You add the new element and remove the one that leaves.' },
    { term: 'Variable-size window', tr: 'Değişken boyutlu pencere', meaning: 'A window whose length grows and shrinks to keep a condition true.' },
    { term: 'Window state', tr: 'Pencere durumu', meaning: 'What you remember about the window, such as a sum, a count per letter or the number of distinct values.' },
    { term: 'Valid window', tr: 'Geçerli pencere', meaning: 'A window that meets the problem condition. Grow it while it is valid, shrink it when it breaks.' },
    { term: 'Monotonic deque', tr: 'Monoton kuyruk (deque)', meaning: 'A double-ended queue whose values are kept in order, so the front is always the window maximum or minimum.' },
    { term: 'Amortized O(1)', tr: 'Amortize O(1)', meaning: 'Each index enters and leaves the window once, so the total work is O(n) even though a step may shrink the window many times.' },
    { term: 'At most k', tr: 'En fazla k', meaning: 'Count windows with at most k distinct values; then "exactly k" is that count minus the count for k - 1.' },
  ],
  template: {
    title: 'Variable window: longest valid',
    js: String.raw`function solve(arr) {
  const state = new Map()
  let l = 0
  let best = 0
  for (let r = 0; r < arr.length; r++) {
    // add arr[r] to the window state
    while (/* window is invalid */) {
      // remove arr[l] from the state
      l++
    }
    best = Math.max(best, r - l + 1)
  }
  return best
}

// Fixed window of size k
let sum = 0
for (let r = 0; r < arr.length; r++) {
  sum += arr[r]
  if (r >= k) sum -= arr[r - k]
  if (r >= k - 1) best = Math.max(best, sum)
}`,
    py: String.raw`def solve(arr):
    state = {}
    l = 0
    best = 0
    for r in range(len(arr)):
        # add arr[r] to the window state
        while window_is_invalid():
            # remove arr[l] from the state
            l += 1
        best = max(best, r - l + 1)
    return best

# Fixed window of size k
total = 0
for r in range(len(arr)):
    total += arr[r]
    if r >= k:
        total -= arr[r - k]
    if r >= k - 1:
        best = max(best, total)`,
  },
  complexity: [
    { op: 'Fixed-size window over n items', time: 'O(n)', space: 'O(1)' },
    { op: 'Variable window with a counter (letters, values)', time: 'O(n)', space: 'O(alphabet) or O(n)' },
    { op: 'Monotonic deque for window max or min', time: 'O(n)', space: 'O(k)' },
    { op: 'Brute force over every start and end (for comparison)', time: 'O(n²) or O(n³)', space: 'O(1)' },
  ],
  resources: [
    { kind: 'course', title: 'Neetcode roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Sliding Window is a block with fixed and variable window problems in increasing difficulty.', minutes: 30 },
    { kind: 'article', title: 'Sliding Window Technique', url: 'https://www.geeksforgeeks.org/window-sliding-technique/', source: 'GeeksforGeeks', why: 'Fixed-size window examples with the add-and-remove step drawn out.', minutes: 12 },
    { kind: 'article', title: 'Array', url: 'https://www.techinterviewhandbook.org/algorithms/array/', source: 'Tech Interview Handbook', why: 'Short notes on subarray questions and when a window beats prefix sums.', minutes: 10 },
    { kind: 'docs', title: 'Map', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map', source: 'MDN', why: 'The counter in most window problems is a Map. size tells you the number of distinct keys in O(1).', minutes: 8 },
    { kind: 'docs', title: 'collections: deque and Counter', url: 'https://docs.python.org/3/library/collections.html', source: 'Python docs', why: 'deque gives O(1) pops from both ends for the monotonic deque, and Counter handles the window counts.', minutes: 10 },
  ],
  problems: [
    {
      id: 'maximum-average-subarray-i',
      title: 'Maximum Average Subarray I',
      difficulty: 'easy',
      pattern: 'Fixed-size window',
      source: { site: 'LeetCode', slug: 'maximum-average-subarray-i' },
      statement: 'Given an integer array `nums` and an integer `k`, find the contiguous subarray of length `k` that has the largest average. Return that average. Answers within 10^-5 of the true value are accepted.\n\n**Example:** `nums = [1,12,-5,-6,50,3], k = 4` returns `12.75`, from the subarray `[12,-5,-6,50]`.\n\n**Constraints:** `1 <= k <= nums.length <= 10^5`',
      fn: 'findMaxAverage',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
      returns: 'number',
      compare: 'float',
      tests: [
        { args: [[1, 12, -5, -6, 50, 3], 4], expected: 12.75 },
        { args: [[5], 1], expected: 5, note: 'one element' },
        { args: [[0, 4, 0, 3, 2], 1], expected: 4, note: 'k = 1 is just the maximum' },
        { args: [[-1, -2, -3, -4], 2], expected: -1.5, note: 'all negative' },
        { args: [[7, 7, 7, 7], 4], expected: 7 },
        { args: [[4, 2, 1, 3, 3], 2], expected: 3 },
        { args: [[0, 0, 0, 0, 0, 0, 0, 0, 0, 10], 3], expected: 10 / 3, note: 'the window at the very end wins' },
      ],
      hints: [
        'Summing every window of length k from scratch costs O(n·k). What changes between two neighbouring windows?',
        'Moving the window one step right adds one value and removes one value. Keep a running sum and update it.',
      ],
      solution: {
        js: String.raw`function findMaxAverage(nums, k) {
  let sum = 0
  for (let i = 0; i < k; i++) sum += nums[i]
  let best = sum
  for (let i = k; i < nums.length; i++) {
    sum += nums[i] - nums[i - k]
    best = Math.max(best, sum)
  }
  return best / k
}`,
        py: String.raw`def findMaxAverage(nums, k):
    total = sum(nums[:k])
    best = total
    for i in range(k, len(nums)):
        total += nums[i] - nums[i - k]
        best = max(best, total)
    return best / k`,
      },
      explanation: 'The first window is summed once. Each move right adds the new value and drops the value that leaves, so each step is O(1). Compare the sums and divide by k only at the end: the largest sum gives the largest average because k is fixed.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'minimum-size-subarray-sum',
      title: 'Minimum Size Subarray Sum',
      difficulty: 'medium',
      pattern: 'Variable window, shrink while valid',
      source: { site: 'LeetCode', slug: 'minimum-size-subarray-sum' },
      lists: ['neetcode150', 'top150'],
      statement: 'Given a positive integer `target` and an array of positive integers `nums`, find the length of the smallest contiguous subarray whose sum is at least `target`. Return `0` if no such subarray exists.\n\n**Example:** `target = 7, nums = [2,3,1,2,4,3]` returns `2`, because `[4,3]` sums to 7.\n\n**Constraints:** `1 <= target <= 10^9`, `1 <= nums.length <= 10^5`',
      fn: 'minSubArrayLen',
      params: [{ name: 'target', type: 'number' }, { name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [7, [2, 3, 1, 2, 4, 3]], expected: 2 },
        { args: [4, [1, 4, 4]], expected: 1, note: 'one element is enough' },
        { args: [11, [1, 1, 1, 1, 1, 1, 1, 1]], expected: 0, note: 'the total is too small' },
        { args: [11, [1, 2, 3, 4, 5]], expected: 3 },
        { args: [15, [5]], expected: 0, note: 'one element, not enough' },
        { args: [20, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]], expected: 3, note: 'bigger case: 10 + 9 is only 19' },
      ],
      hints: [
        'Trying every start and end is O(n²). Since all values are positive, adding an element always raises the sum. What does that tell you about a window that already reaches the target?',
        'Grow the window on the right until the sum reaches target. Then shrink from the left as long as the sum still reaches target, and record the length each time.',
      ],
      solution: {
        js: String.raw`function minSubArrayLen(target, nums) {
  let best = Infinity
  let sum = 0
  let l = 0
  for (let r = 0; r < nums.length; r++) {
    sum += nums[r]
    while (sum >= target) {
      best = Math.min(best, r - l + 1)
      sum -= nums[l]
      l++
    }
  }
  return best === Infinity ? 0 : best
}`,
        py: String.raw`def minSubArrayLen(target, nums):
    best = float('inf')
    total = 0
    l = 0
    for r, x in enumerate(nums):
        total += x
        while total >= target:
            best = min(best, r - l + 1)
            total -= nums[l]
            l += 1
    return 0 if best == float('inf') else best`,
      },
      explanation: 'The window is valid when its sum reaches target. Growing on the right keeps the sum rising; once valid, shrinking on the left finds the shortest valid window that ends at r. Positive values make this safe: removing the left element can only lower the sum, so the shrink loop stops at the right moment. Every index enters and leaves at most once, so the total is O(n).',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'longest-substring-without-repeating-characters',
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 'medium',
      pattern: 'Variable window with last-seen index',
      source: { site: 'LeetCode', slug: 'longest-substring-without-repeating-characters' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Given a string `s`, find the length of the longest substring that contains no repeated character.\n\n**Example:** `s = "abcabcbb"` returns `3`, for the substring `"abc"`.\n\n**Constraints:** `0 <= s.length <= 5 * 10^4`. The string may contain letters, digits, symbols and spaces.',
      fn: 'lengthOfLongestSubstring',
      params: [{ name: 's', type: 'string' }],
      returns: 'number',
      tests: [
        { args: ['abcabcbb'], expected: 3 },
        { args: ['bbbbb'], expected: 1 },
        { args: ['pwwkew'], expected: 3, note: 'the answer is not at the start' },
        { args: [''], expected: 0, note: 'empty string' },
        { args: [' '], expected: 1, note: 'a single space is one character' },
        { args: ['dvdf'], expected: 3 },
        { args: ['abba'], expected: 2, note: 'the repeat must move l back past the first b' },
        { args: ['tmmzuxt'], expected: 5 },
      ],
      hints: [
        'Start with a window that is always valid and grow it. When a repeat appears, which element must leave the window?',
        'Remember the last index of each character. When a character repeats inside the window, move the left edge just past its previous index.',
      ],
      solution: {
        js: String.raw`function lengthOfLongestSubstring(s) {
  const last = new Map()
  let best = 0
  let l = 0
  for (let r = 0; r < s.length; r++) {
    const c = s[r]
    if (last.has(c) && last.get(c) >= l) l = last.get(c) + 1
    last.set(c, r)
    best = Math.max(best, r - l + 1)
  }
  return best
}`,
        py: String.raw`def lengthOfLongestSubstring(s):
    last = {}
    best = 0
    l = 0
    for r, c in enumerate(s):
        if c in last and last[c] >= l:
            l = last[c] + 1
        last[c] = r
        best = max(best, r - l + 1)
    return best`,
      },
      explanation: 'Store the index where each character was last seen. A repeat only matters if that earlier copy is still inside the window (last >= l); otherwise it is old news. When it is inside, jump the left edge straight past it instead of stepping one index at a time. The window only moves right, so the whole scan is O(n).',
      complexity: { time: 'O(n)', space: 'O(min(n, alphabet))' },
    },
    {
      id: 'longest-repeating-character-replacement',
      title: 'Longest Repeating Character Replacement',
      difficulty: 'medium',
      pattern: 'Window minus most frequent letter',
      source: { site: 'LeetCode', slug: 'longest-repeating-character-replacement' },
      lists: ['neetcode150', 'grind75'],
      statement: 'You are given an uppercase string `s` and an integer `k`. You may change up to `k` characters to any other uppercase letter. Return the length of the longest substring that can be made to contain only one repeated letter.\n\n**Example:** `s = "ABAB", k = 2` returns `4`: change the two `B`s to `A`s.\n\n**Constraints:** `1 <= s.length <= 10^5`, `0 <= k <= s.length`',
      fn: 'characterReplacement',
      params: [{ name: 's', type: 'string' }, { name: 'k', type: 'number' }],
      returns: 'number',
      tests: [
        { args: ['ABAB', 2], expected: 4 },
        { args: ['AABABBA', 1], expected: 4, note: 'the best window is AABA' },
        { args: ['A', 0], expected: 1 },
        { args: ['AAAA', 0], expected: 4, note: 'no changes needed' },
        { args: ['ABCDE', 1], expected: 2 },
        { args: ['AAABBBCCC', 2], expected: 5, note: 'AAABB needs two changes' },
      ],
      hints: [
        'A window can be fixed to one letter if its length minus the count of its most common letter is at most k.',
        'Count letters in the window and keep the largest count seen so far. Shrink the window while the length minus that count is more than k.',
      ],
      solution: {
        js: String.raw`function characterReplacement(s, k) {
  const count = new Array(26).fill(0)
  let l = 0
  let maxCount = 0
  let best = 0
  for (let r = 0; r < s.length; r++) {
    const i = s.charCodeAt(r) - 65
    count[i]++
    maxCount = Math.max(maxCount, count[i])
    while (r - l + 1 - maxCount > k) {
      count[s.charCodeAt(l) - 65]--
      l++
    }
    best = Math.max(best, r - l + 1)
  }
  return best
}`,
        py: String.raw`def characterReplacement(s, k):
    count = [0] * 26
    l = 0
    max_count = 0
    best = 0
    for r, c in enumerate(s):
        count[ord(c) - ord('A')] += 1
        max_count = max(max_count, count[ord(c) - ord('A')])
        while r - l + 1 - max_count > k:
            count[ord(s[l]) - ord('A')] -= 1
            l += 1
        best = max(best, r - l + 1)
    return best`,
      },
      explanation: 'In a window, every letter except the most common one must be changed. So the window is fixable when (length - most common count) <= k. The trick is that maxCount never needs to decrease: a window only grows past the old best when a bigger count appears, so a stale maximum never produces a wrong longer answer. The window stays the same size or grows, giving O(n) with a 26-slot array.',
      complexity: { time: 'O(n)', space: 'O(1) for 26 letters' },
    },
    {
      id: 'permutation-in-string',
      title: 'Permutation in String',
      difficulty: 'medium',
      pattern: 'Fixed window with letter counts',
      source: { site: 'LeetCode', slug: 'permutation-in-string' },
      lists: ['neetcode150', 'grind75'],
      statement: 'Given two strings `s1` and `s2`, return `true` if `s2` contains a permutation of `s1` as a substring. A permutation is a rearrangement of the same letters with the same counts.\n\n**Example:** `s1 = "ab", s2 = "eidbaooo"` returns `true`, because `s2` contains `"ba"`.\n\n**Constraints:** lowercase English letters only.',
      fn: 'checkInclusion',
      params: [{ name: 's1', type: 'string' }, { name: 's2', type: 'string' }],
      returns: 'boolean',
      tests: [
        { args: ['ab', 'eidbaooo'], expected: true },
        { args: ['ab', 'eidboaoo'], expected: false },
        { args: ['a', 'a'], expected: true, note: 'the same single letter' },
        { args: ['abc', 'a'], expected: false, note: 's1 is longer than s2' },
        { args: ['adc', 'dcda'], expected: true, note: 'cda is a permutation of adc' },
        { args: ['ab', 'ba'], expected: true },
        { args: ['hello', 'ooolleoooleh'], expected: false, note: 'the counts are close but not equal' },
      ],
      hints: [
        'A permutation has the same letter counts as s1. The window must have length s1.length.',
        'Keep a count array for s1 and one for the window. Slide the window one step, update two counts, then compare the arrays.',
      ],
      solution: {
        js: String.raw`function checkInclusion(s1, s2) {
  const m = s1.length
  const need = new Array(26).fill(0)
  const have = new Array(26).fill(0)
  for (const c of s1) need[c.charCodeAt(0) - 97]++
  for (let r = 0; r < s2.length; r++) {
    have[s2.charCodeAt(r) - 97]++
    if (r >= m) have[s2.charCodeAt(r - m) - 97]--
    if (r >= m - 1 && have.every((v, i) => v === need[i])) return true
  }
  return false
}`,
        py: String.raw`def checkInclusion(s1, s2):
    m = len(s1)
    need = [0] * 26
    have = [0] * 26
    for c in s1:
        need[ord(c) - 97] += 1
    for r, c in enumerate(s2):
        have[ord(c) - 97] += 1
        if r >= m:
            have[ord(s2[r - m]) - 97] -= 1
        if r >= m - 1 and have == need:
            return True
    return False`,
      },
      explanation: 'A permutation of s1 is a window of exactly s1.length characters with the same letter counts. Fix the window size and slide it: add the new right letter, remove the letter that leaves, and compare the two count arrays. Comparing 26 numbers per step is constant work, so the total is O(26 · n), which is O(n).',
      complexity: { time: 'O(n)', space: 'O(1) for 26 letters' },
    },
    {
      id: 'minimum-window-substring',
      title: 'Minimum Window Substring',
      difficulty: 'hard',
      pattern: 'Variable window with needed counts',
      source: { site: 'LeetCode', slug: 'minimum-window-substring' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Given strings `s` and `t`, return the smallest substring of `s` that contains every character of `t`, counting repeats: if `t` has two `a`s, the window needs two `a`s. Return the empty string `""` if no such substring exists. If several windows have the same smallest length, return the leftmost one.\n\n**Example:** `s = "ADOBECODEBANC", t = "ABC"` returns `"BANC"`.\n\n**Constraints:** `1 <= s.length, t.length <= 10^5`',
      fn: 'minWindow',
      params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }],
      returns: 'string',
      tests: [
        { args: ['ADOBECODEBANC', 'ABC'], expected: 'BANC' },
        { args: ['a', 'a'], expected: 'a' },
        { args: ['a', 'aa'], expected: '', note: 'not enough copies of a' },
        { args: ['ab', 'b'], expected: 'b', note: 'the window can be a single letter' },
        { args: ['aa', 'aa'], expected: 'aa' },
        { args: ['cabwefgewcwaefgcf', 'cae'], expected: 'cwae', note: 'a bigger case' },
      ],
      hints: [
        'Count what t needs. Then grow the window until it has everything, and only then look for a shorter one.',
        'Track how many needed characters are still missing. When it reaches zero, record the window and shrink from the left. Each time a needed letter leaves, the missing count goes up again.',
      ],
      solution: {
        js: String.raw`function minWindow(s, t) {
  const need = new Map()
  for (const c of t) need.set(c, (need.get(c) ?? 0) + 1)
  let missing = t.length
  let bestL = 0
  let bestLen = Infinity
  let l = 0
  for (let r = 0; r < s.length; r++) {
    const c = s[r]
    if ((need.get(c) ?? 0) > 0) missing--
    need.set(c, (need.get(c) ?? 0) - 1)
    while (missing === 0) {
      if (r - l + 1 < bestLen) {
        bestLen = r - l + 1
        bestL = l
      }
      const d = s[l]
      need.set(d, (need.get(d) ?? 0) + 1)
      if (need.get(d) > 0) missing++
      l++
    }
  }
  return bestLen === Infinity ? '' : s.slice(bestL, bestL + bestLen)
}`,
        py: String.raw`def minWindow(s, t):
    need = Counter(t)
    missing = len(t)
    best_l, best_len = 0, float('inf')
    l = 0
    for r, c in enumerate(s):
        if need[c] > 0:
            missing -= 1
        need[c] -= 1
        while missing == 0:
            if r - l + 1 < best_len:
                best_len = r - l + 1
                best_l = l
            d = s[l]
            need[d] += 1
            if need[d] > 0:
                missing += 1
            l += 1
    return '' if best_len == float('inf') else s[best_l:best_l + best_len]`,
      },
      explanation: 'need[c] is how many copies of c the window still lacks; it goes negative when the window has extra copies. missing counts the total shortfall across all letters. When missing is 0 the window is valid, so record it and shrink from the left. Shrinking is valid only while missing stays 0. Each index enters and leaves once, so the scan is O(|s| + |t|).',
      complexity: { time: 'O(|s| + |t|)', space: 'O(|t|) for the counts' },
    },
    {
      id: 'sliding-window-maximum',
      title: 'Sliding Window Maximum',
      difficulty: 'hard',
      pattern: 'Monotonic deque',
      source: { site: 'LeetCode', slug: 'sliding-window-maximum' },
      lists: ['neetcode150', 'grind75', 'top150'],
      statement: 'Given an integer array `nums` and a window size `k`, return an array with the maximum value of each window of `k` consecutive elements, from left to right.\n\n**Example:** `nums = [1,3,-1,-3,5,3,6,7], k = 3` returns `[3,3,5,5,6,7]`.\n\n**Constraints:** `1 <= k <= nums.length <= 10^5`. Aim for O(n).',
      fn: 'maxSlidingWindow',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
      returns: 'number[]',
      tests: [
        { args: [[1, 3, -1, -3, 5, 3, 6, 7], 3], expected: [3, 3, 5, 5, 6, 7] },
        { args: [[1], 1], expected: [1], note: 'single element' },
        { args: [[1, -1], 1], expected: [1, -1], note: 'window of one' },
        { args: [[9, 11], 2], expected: [11] },
        { args: [[4, -2], 2], expected: [4] },
        { args: [[7, 7, 7, 7], 2], expected: [7, 7, 7], note: 'equal values' },
        { args: [[1, 2, 3, 4, 5], 5], expected: [5], note: 'the window is the whole array' },
        { args: [[-7, -8, 7, 5, 7, 1, 6, 0], 4], expected: [7, 7, 7, 7, 7], note: 'a bigger case' },
      ],
      hints: [
        'Taking the max of each window from scratch is O(n·k). Which values can never be the maximum again?',
        'Keep indices in a deque whose values decrease from front to back. When a new value arrives, drop smaller values from the back. Drop the front index when it leaves the window.',
      ],
      solution: {
        js: String.raw`function maxSlidingWindow(nums, k) {
  const dq = []
  let head = 0
  const out = []
  for (let i = 0; i < nums.length; i++) {
    while (dq.length > head && nums[dq[dq.length - 1]] <= nums[i]) dq.pop()
    dq.push(i)
    if (dq[head] <= i - k) head++
    if (i >= k - 1) out.push(nums[dq[head]])
  }
  return out
}`,
        py: String.raw`def maxSlidingWindow(nums, k):
    dq = deque()
    out = []
    for i, x in enumerate(nums):
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out`,
      },
      explanation: 'The deque holds indices of values that could still be a window maximum, in decreasing order. A new value that is bigger than the ones at the back makes them useless, because the new value is larger and stays in the window longer. The front is always the maximum of the current window; it is removed only when its index leaves. Each index is pushed and popped once, so the total is O(n) even though one step can pop several items.',
      complexity: { time: 'O(n)', space: 'O(k)' },
    },
    {
      id: 'fruit-into-baskets',
      title: 'Fruit Into Baskets',
      difficulty: 'medium',
      pattern: 'At most two distinct values',
      source: { site: 'LeetCode', slug: 'fruit-into-baskets' },
      lists: ['grind75'],
      statement: 'You walk along a row of trees. `fruits[i]` is the type of fruit on tree `i`. You have two baskets, and each can hold one type of fruit. Starting from any tree, you must take exactly one fruit from each tree you pass, moving right, and you must stop when the next tree has a third type. Return the largest number of fruits you can collect.\n\n**Example:** `fruits = [1,2,1]` returns `3`.\n\n**Constraints:** `1 <= fruits.length <= 10^5`',
      fn: 'totalFruit',
      params: [{ name: 'fruits', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[1, 2, 1]], expected: 3 },
        { args: [[0, 1, 2, 2]], expected: 3, note: 'the window is 1, 2, 2' },
        { args: [[1, 2, 3, 2, 2]], expected: 4, note: 'the window is 2, 3, 2, 2' },
        { args: [[3, 3, 3, 1, 2, 1, 1, 2, 3, 3, 4]], expected: 5, note: 'bigger case' },
        { args: [[1]], expected: 1 },
        { args: [[1, 2, 3]], expected: 2, note: 'the third fruit stops the walk' },
      ],
      hints: [
        'This is the longest contiguous piece with at most two distinct values.',
        'Count each fruit type in the window. While there are more than two types, shrink from the left and drop counts to zero when a type leaves.',
      ],
      solution: {
        js: String.raw`function totalFruit(fruits) {
  const count = new Map()
  let l = 0
  let best = 0
  for (let r = 0; r < fruits.length; r++) {
    count.set(fruits[r], (count.get(fruits[r]) ?? 0) + 1)
    while (count.size > 2) {
      const f = fruits[l]
      const n = count.get(f) - 1
      if (n === 0) count.delete(f)
      else count.set(f, n)
      l++
    }
    best = Math.max(best, r - l + 1)
  }
  return best
}`,
        py: String.raw`def totalFruit(fruits):
    count = {}
    l = 0
    best = 0
    for r, f in enumerate(fruits):
        count[f] = count.get(f, 0) + 1
        while len(count) > 2:
            g = fruits[l]
            count[g] -= 1
            if count[g] == 0:
                del count[g]
            l += 1
        best = max(best, r - l + 1)
    return best`,
      },
      explanation: 'The walk is a contiguous window that may contain at most two fruit types. Extend it to the right, and while it holds three types, shrink it from the left. Deleting a key whose count reaches zero keeps size equal to the number of distinct types, so the check is O(1). This is the "at most 2 distinct" template; the same code with a different limit solves "at most k distinct".',
      complexity: { time: 'O(n)', space: 'O(1) (at most three keys)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Max Consecutive Ones III', slug: 'max-consecutive-ones-iii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Longest Substring with At Least K Repeating Characters', slug: 'longest-substring-with-at-least-k-repeating-characters', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Subarray Product Less Than K', slug: 'subarray-product-less-than-k', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Find All Anagrams in a String', slug: 'find-all-anagrams-in-a-string', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Longest Subarray of 1s After Deleting One Element', slug: 'longest-subarray-of-1s-after-deleting-one-element', difficulty: 'medium' },
    { site: 'LeetCode', title: 'K Radius Subarray Averages', slug: 'k-radius-subarray-averages', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Get Equal Substrings Within Budget', slug: 'get-equal-substrings-within-budget', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Minimum Operations to Reduce X to Zero', slug: 'minimum-operations-to-reduce-x-to-zero', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Maximum Points You Can Obtain from Cards', slug: 'maximum-points-you-can-obtain-from-cards', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Count Number of Nice Subarrays', slug: 'count-number-of-nice-subarrays', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Contains Duplicate II', slug: 'contains-duplicate-ii', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Defuse the Bomb', slug: 'defuse-the-bomb', difficulty: 'easy' },
  ],
  quiz: [
    { q: 'When should a variable-size window grow on the right?', options: ['Only when the window is invalid', 'Every step, always', 'Only when a value is negative', 'Never; only the left moves'], answer: 1, explain: 'The right pointer always advances to include the next element. The left pointer then shrinks the window only as needed to restore validity.' },
    { q: 'In Longest Substring Without Repeating Characters, why does the left edge jump when a repeat is inside the window?', options: ['Because maps are slow', 'Because the repeated character must leave the window, and jumping past its last index is the fastest way', 'Because the left edge must reach the end', 'Because the window must always be length 1'], answer: 1, explain: 'The left edge moves just past the earlier copy, which removes that copy. A plain step-by-step shrink would reach the same window in more steps.' },
    { q: 'What is the purpose of the monotonic deque in Sliding Window Maximum?', options: ['To sort the whole array', 'To keep candidate maxima in order, so the front is always the current window maximum', 'To store every window sum', 'To count distinct values'], answer: 1, explain: 'Values smaller than a newer value can never be the window maximum again, so they are removed from the back. The front is the largest remaining candidate.' },
    { q: 'Minimum Size Subarray Sum relies on the values being positive. Why?', options: ['Positive values make the array sorted', 'Shrinking from the left can only lower the sum, so the shrink loop can stop at the right moment', 'Negative values break hash maps', 'The answer is always 1 with positive values'], answer: 1, explain: 'With only positive values, removing an element from the left never raises the sum, so the window logic is monotonic and the loop is correct.' },
    { q: 'How do you count subarrays with exactly k distinct values using a sliding window?', options: ['Count at most k, then subtract the count at most k - 1', 'Sort the array first', 'Use two nested loops', 'Count only windows of length k'], answer: 0, explain: 'Windows with at most k distinct values include all windows with exactly k plus those with fewer. Subtracting the at-most-(k-1) count leaves exactly k.' },
  ],
}
