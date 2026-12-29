import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'hashing',
  title: 'Hash maps and sets',
  phase: 1,
  icon: 'hash',
  prereqs: ['arrays-strings'],
  summary: 'Trade memory for speed: remember what you have seen so each lookup costs O(1) instead of a scan.',
  why: 'Hash maps turn many O(n²) brute-force answers into O(n). They show up inside sliding window, prefix sums, graphs, tries and DP memo tables, so almost every later unit leans on this one.',
  outcomes: [
    'Explain how a hash table stores keys, what a collision is and why lookups are O(1) on average.',
    'Choose between a Set (membership) and a Map (key to value, usually a count or an index).',
    'Rewrite a nested-loop pair search as a single pass with a "seen" map.',
    'Build a canonical key (sorted letters, a count signature) to group equivalent items.',
  ],
  signals: [
    '"Have I seen this before?" or "find a duplicate": a Set.',
    '"How many times does each value appear?": a frequency Map.',
    '"Find two items that add up to / pair with X": store each item, look up its complement.',
    '"Group items that are the same in some way": Map from a canonical key to a list.',
    'Brute force is two nested loops over the same array: a Map often removes the inner loop.',
  ],
  terms: [
    { term: 'Hash table', tr: 'Hash tablosu', meaning: 'An array of buckets. A hash function turns a key into a bucket index, so the key can be found without scanning.' },
    { term: 'Hash function', tr: 'Hash fonksiyonu', meaning: 'A function that maps a key to an integer. The same key must always give the same number; different keys should spread out evenly.' },
    { term: 'Collision', tr: 'Çakışma', meaning: 'Two different keys land in the same bucket. Tables handle it with chaining (a small list per bucket) or open addressing (probe the next free slot).' },
    { term: 'Load factor', tr: 'Doluluk oranı', meaning: 'Entries divided by buckets. When it passes a limit (about 0.75) the table grows and rehashes, which keeps lookups O(1) on average.' },
    { term: 'Amortized O(1)', tr: 'Amortize O(1)', meaning: 'A single insert can be slow when the table resizes, but averaged over many inserts each one costs constant time.' },
    { term: 'Frequency map', tr: 'Frekans haritası', meaning: 'A Map from a value to how many times it appears. The workhorse of anagram, majority and top-k questions.' },
    { term: 'Complement', tr: 'Tümleyen', meaning: 'The value that completes a pair. In Two Sum the complement of x is target - x.' },
    { term: 'Canonical key', tr: 'Kanonik anahtar', meaning: 'One fixed representation shared by all equivalent items, such as the sorted letters of an anagram.' },
  ],
  template: {
    title: 'One pass with a "seen" map',
    js: String.raw`function solve(nums, target) {
  const seen = new Map() // value -> index where we saw it
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i]
    if (seen.has(need)) return [seen.get(need), i]
    seen.set(nums[i], i)
  }
  return []
}

// Frequency map
const count = new Map()
for (const x of items) count.set(x, (count.get(x) ?? 0) + 1)`,
    py: String.raw`def solve(nums, target):
    seen = {}  # value -> index where we saw it
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []

# Frequency map
count = Counter(items)  # or: count[x] = count.get(x, 0) + 1`,
  },
  complexity: [
    { op: 'Insert, lookup, delete (average)', time: 'O(1)', space: 'O(1) each' },
    { op: 'Insert, lookup, delete (worst case, all keys collide)', time: 'O(n)', space: '' },
    { op: 'Build a map of n items', time: 'O(n)', space: 'O(n)' },
    { op: 'Iterate all entries', time: 'O(n)', space: 'O(1)' },
    { op: 'Sorted-letters key for a word of length k', time: 'O(k log k)', space: 'O(k)' },
  ],
  resources: [
    { kind: 'interactive', title: 'Hash Table visualisation', url: 'https://visualgo.net/en/hashtable', source: 'VisuAlgo', why: 'Insert keys and watch linear probing, quadratic probing and separate chaining handle collisions.', minutes: 15 },
    { kind: 'article', title: 'Hash table cheatsheet for coding interviews', url: 'https://www.techinterviewhandbook.org/algorithms/hash-table/', source: 'Tech Interview Handbook', why: 'Short list of techniques, corner cases and the classic practice questions.', minutes: 10 },
    { kind: 'video', title: 'Data Structures Easy to Advanced Course', url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM', source: 'freeCodeCamp (William Fiset)', why: 'The hash table chapters explain hash functions, separate chaining and open addressing with clear drawings.', minutes: 60 },
    { kind: 'docs', title: 'Map', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map', source: 'MDN', why: 'Why Map beats a plain object for counting: any key type, insertion order, size in O(1).', minutes: 8 },
    { kind: 'docs', title: 'Dictionaries', url: 'https://docs.python.org/3/tutorial/datastructures.html#dictionaries', source: 'Python docs', why: 'dict, set and the collections module (Counter, defaultdict) you will use in Python answers.', minutes: 8 },
  ],
  problems: [
    {
      id: 'contains-duplicate',
      title: 'Contains Duplicate',
      difficulty: 'easy',
      pattern: 'Set membership',
      source: { site: 'LeetCode', slug: 'contains-duplicate' },
      lists: ['blind75', 'neetcode150', 'grind75'],
      statement: 'Given an integer array `nums`, return `true` if any value appears at least twice, and `false` if every element is distinct.\n\n**Example:** `nums = [1,2,3,1]` returns `true`.\n\n**Constraints:** `1 <= nums.length <= 10^5`',
      fn: 'containsDuplicate',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'boolean',
      tests: [
        { args: [[1, 2, 3, 1]], expected: true },
        { args: [[1, 2, 3, 4]], expected: false },
        { args: [[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]], expected: true },
        { args: [[7]], expected: false, note: 'single element' },
        { args: [[-1, 0, -1]], expected: true, note: 'negative numbers' },
        { args: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]], expected: false },
      ],
      hints: [
        'The brute force compares every pair: O(n²). What do you need to remember to answer in one pass?',
        'Keep a Set of values seen so far. Before adding a value, check whether it is already there.',
      ],
      solution: {
        js: String.raw`function containsDuplicate(nums) {
  const seen = new Set()
  for (const x of nums) {
    if (seen.has(x)) return true
    seen.add(x)
  }
  return false
}`,
        py: String.raw`def containsDuplicate(nums):
    seen = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False`,
      },
      explanation: 'Walk the array once and remember every value in a Set. The first value already in the Set is a duplicate, so we can stop early. A one-liner `new Set(nums).size !== nums.length` also works but always reads the whole array. Sorting first and comparing neighbours uses O(1) extra space but costs O(n log n).',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'valid-anagram',
      title: 'Valid Anagram',
      difficulty: 'easy',
      pattern: 'Frequency map',
      source: { site: 'LeetCode', slug: 'valid-anagram' },
      lists: ['blind75', 'neetcode150', 'grind75'],
      statement: 'Given two strings `s` and `t`, return `true` if `t` is an anagram of `s`: it uses exactly the same letters the same number of times.\n\n**Example:** `s = "anagram", t = "nagaram"` returns `true`.\n\n**Constraints:** lowercase English letters only.',
      fn: 'isAnagram',
      params: [{ name: 's', type: 'string' }, { name: 't', type: 'string' }],
      returns: 'boolean',
      tests: [
        { args: ['anagram', 'nagaram'], expected: true },
        { args: ['rat', 'car'], expected: false },
        { args: ['a', 'ab'], expected: false, note: 'different lengths' },
        { args: ['', ''], expected: true, note: 'empty strings' },
        { args: ['aacc', 'ccac'], expected: false, note: 'same letters, different counts' },
        { args: ['listen', 'silent'], expected: true },
      ],
      hints: [
        'If the lengths differ, the answer is false straight away.',
        'Count each letter of s up, and each letter of t down. Every count must end at zero.',
      ],
      solution: {
        js: String.raw`function isAnagram(s, t) {
  if (s.length !== t.length) return false
  const count = new Map()
  for (const c of s) count.set(c, (count.get(c) ?? 0) + 1)
  for (const c of t) {
    const n = count.get(c) ?? 0
    if (n === 0) return false
    count.set(c, n - 1)
  }
  return true
}`,
        py: String.raw`def isAnagram(s, t):
    if len(s) != len(t):
        return False
    count = {}
    for c in s:
        count[c] = count.get(c, 0) + 1
    for c in t:
        if count.get(c, 0) == 0:
            return False
        count[c] -= 1
    return True`,
      },
      explanation: 'Two strings are anagrams exactly when their letter counts match. Build counts from `s`, then spend them with `t`; running out of a letter means `t` has too many of it. Because the lengths are equal, no count can stay positive at the end. With only 26 letters an array of 26 ints works as the map and keeps space O(1).',
      complexity: { time: 'O(n)', space: 'O(1) for a fixed alphabet' },
    },
    {
      id: 'two-sum',
      title: 'Two Sum',
      difficulty: 'easy',
      pattern: 'Complement lookup',
      source: { site: 'LeetCode', slug: 'two-sum' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Given an array of integers `nums` and an integer `target`, return the indices of the two numbers that add up to `target`, smaller index first.\n\nExactly one solution exists, and you may not use the same element twice.\n\n**Example:** `nums = [2,7,11,15], target = 9` returns `[0,1]`.',
      fn: 'twoSum',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'target', type: 'number' }],
      returns: 'number[]',
      tests: [
        { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
        { args: [[3, 2, 4], 6], expected: [1, 2] },
        { args: [[3, 3], 6], expected: [0, 1], note: 'same value twice' },
        { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4], note: 'negatives' },
        { args: [[0, 4, 3, 0], 0], expected: [0, 3] },
        { args: [[1, 5, 9, 14, 20], 34], expected: [3, 4] },
      ],
      hints: [
        'For each number x you need target - x. Can you look that up instead of searching for it?',
        'Store each value with its index in a Map. Check for the complement before you store the current value, so you never pair an element with itself.',
      ],
      solution: {
        js: String.raw`function twoSum(nums, target) {
  const seen = new Map()
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i]
    if (seen.has(need)) return [seen.get(need), i]
    seen.set(nums[i], i)
  }
  return []
}`,
        py: String.raw`def twoSum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if target - x in seen:
            return [seen[target - x], i]
        seen[x] = i
    return []`,
      },
      explanation: 'The brute force tries every pair in O(n²). Instead, remember every value you have passed with its index. At index `i` the partner must be `target - nums[i]`; if it is in the map, it came earlier, so its index is the smaller one. Checking before inserting handles `[3,3]` correctly and stops an element pairing with itself. If the array were sorted, two pointers would solve it in O(1) space (see the Two pointers unit).',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'group-anagrams',
      title: 'Group Anagrams',
      difficulty: 'medium',
      pattern: 'Canonical key',
      source: { site: 'LeetCode', slug: 'group-anagrams' },
      lists: ['blind75', 'neetcode150', 'grind75'],
      statement: 'Given an array of strings `strs`, group the anagrams together. Return the groups in any order; the words inside a group may also be in any order.\n\n**Example:** `["eat","tea","tan","ate","nat","bat"]` returns `[["bat"],["nat","tan"],["ate","eat","tea"]]`.',
      fn: 'groupAnagrams',
      params: [{ name: 'strs', type: 'string[]' }],
      returns: 'string[][]',
      compare: 'unordered-deep',
      tests: [
        { args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], expected: [['bat'], ['nat', 'tan'], ['ate', 'eat', 'tea']] },
        { args: [['']], expected: [['']], note: 'one empty string' },
        { args: [['a']], expected: [['a']] },
        { args: [['abc', 'bca', 'cab', 'xyz', 'zyx', 'q']], expected: [['abc', 'bca', 'cab'], ['xyz', 'zyx'], ['q']] },
        { args: [['ab', 'ba', 'aab', 'aba', 'baa', 'abb']], expected: [['ab', 'ba'], ['aab', 'aba', 'baa'], ['abb']], note: 'same letters, different counts' },
      ],
      hints: [
        'Two words are anagrams when they share some fixed representation. What representation is the same for "eat" and "tea"?',
        'Use the sorted letters as a Map key and push each word into the list for its key.',
        'Faster key: a 26-number count signature such as "1#0#0#...", built in O(k) instead of O(k log k).',
      ],
      solution: {
        js: String.raw`function groupAnagrams(strs) {
  const groups = new Map()
  for (const s of strs) {
    const key = s.split('').sort().join('')
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(s)
  }
  return [...groups.values()]
}`,
        py: String.raw`def groupAnagrams(strs):
    groups = defaultdict(list)
    for s in strs:
        groups[''.join(sorted(s))].append(s)
    return list(groups.values())`,
      },
      explanation: 'Every anagram of a word has the same sorted letters, so the sorted word is a canonical key. One pass puts each word in its bucket. With n words of length up to k this costs O(n · k log k). A count signature (26 counts joined into a string) gives O(n · k), which is worth mentioning when the interviewer asks for better.',
      complexity: { time: 'O(n · k log k)', space: 'O(n · k)' },
    },
    {
      id: 'top-k-frequent',
      title: 'Top K Frequent Elements',
      difficulty: 'medium',
      pattern: 'Frequency map + bucket sort',
      source: { site: 'LeetCode', slug: 'top-k-frequent-elements' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given an integer array `nums` and an integer `k`, return the `k` most frequent elements, in any order. The answer is unique.\n\n**Example:** `nums = [1,1,1,2,2,3], k = 2` returns `[1,2]`.\n\n**Follow-up:** do better than O(n log n).',
      fn: 'topKFrequent',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
      returns: 'number[]',
      compare: 'unordered',
      tests: [
        { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
        { args: [[1], 1], expected: [1] },
        { args: [[4, 4, 4, 6, 6, 5, 5, 5, 5], 1], expected: [5] },
        { args: [[-1, -1, 2, 2, 2, 3], 2], expected: [2, -1] },
        { args: [[7, 8, 9, 7, 8, 7], 3], expected: [7, 8, 9] },
      ],
      hints: [
        'First count every value with a frequency map.',
        'Sorting the counts is O(n log n). A count is at most n, so you can bucket values by their count.',
        'buckets[c] holds the values that appear c times. Walk the buckets from n down to 1 until you have k values.',
      ],
      solution: {
        js: String.raw`function topKFrequent(nums, k) {
  const count = new Map()
  for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1)
  const buckets = Array.from({ length: nums.length + 1 }, () => [])
  for (const [x, c] of count) buckets[c].push(x)
  const out = []
  for (let c = nums.length; c > 0 && out.length < k; c--) {
    for (const x of buckets[c]) {
      out.push(x)
      if (out.length === k) break
    }
  }
  return out
}`,
        py: String.raw`def topKFrequent(nums, k):
    count = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for x, c in count.items():
        buckets[c].append(x)
    out = []
    for c in range(len(nums), 0, -1):
        for x in buckets[c]:
            out.append(x)
            if len(out) == k:
                return out
    return out`,
      },
      explanation: 'Count, then select. Sorting entries by count is O(n log n); a min-heap of size k is O(n log k) (see the Heaps unit). Bucket sort reaches O(n): a value occurs between 1 and n times, so an array indexed by count holds every value, and reading it from the high end gives the most frequent first.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'longest-consecutive',
      title: 'Longest Consecutive Sequence',
      difficulty: 'medium',
      pattern: 'Set + sequence starts',
      source: { site: 'LeetCode', slug: 'longest-consecutive-sequence' },
      lists: ['blind75', 'neetcode150', 'top150'],
      statement: 'Given an unsorted array of integers `nums`, return the length of the longest run of consecutive values (like 1, 2, 3, 4). The values do not need to be next to each other in the array.\n\nYour algorithm must run in O(n).\n\n**Example:** `[100,4,200,1,3,2]` returns `4` (the run 1, 2, 3, 4).',
      fn: 'longestConsecutive',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[100, 4, 200, 1, 3, 2]], expected: 4 },
        { args: [[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]], expected: 9 },
        { args: [[]], expected: 0, note: 'empty array' },
        { args: [[1, 2, 0, 1]], expected: 3, note: 'duplicates' },
        { args: [[9, 1, -3, 2, 4, 8, 3, -1, 6, -2, -4, 7]], expected: 4 },
        { args: [[5]], expected: 1 },
      ],
      hints: [
        'Sorting gives O(n log n). For O(n), put every value in a Set.',
        'Only start counting at a value x when x - 1 is not in the Set: x is the start of a run.',
        'From each start, step x + 1, x + 2, ... while the Set has it. Each value is visited at most twice in total.',
      ],
      solution: {
        js: String.raw`function longestConsecutive(nums) {
  const set = new Set(nums)
  let best = 0
  for (const x of set) {
    if (set.has(x - 1)) continue
    let len = 1
    while (set.has(x + len)) len++
    best = Math.max(best, len)
  }
  return best
}`,
        py: String.raw`def longestConsecutive(nums):
    s = set(nums)
    best = 0
    for x in s:
        if x - 1 in s:
            continue
        length = 1
        while x + length in s:
            length += 1
        best = max(best, length)
    return best`,
      },
      explanation: 'The trick is to count each run once, from its smallest value. A value is a run start exactly when its predecessor is missing. The inner while loop looks nested, but across the whole algorithm it walks each value only once, because it only runs from starts. That makes the total O(n). Iterating the Set instead of the array also skips duplicate starts.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'ransom-note',
      title: 'Ransom Note',
      difficulty: 'easy',
      pattern: 'Frequency map',
      source: { site: 'HackerRank', slug: 'ctci-ransom-note' },
      lists: ['hackerrank-kit', 'grind75'],
      statement: 'A kidnapper wants to cut whole words out of a magazine to build a note. Given the `magazine` words and the `note` words, return `true` if every word of the note can be taken from the magazine. Words are case-sensitive and each magazine word can be used once.\n\n**Example:** magazine `["give","me","one","grand","today","night"]`, note `["give","one","grand","today"]` returns `true`.',
      fn: 'checkMagazine',
      params: [{ name: 'magazine', type: 'string[]' }, { name: 'note', type: 'string[]' }],
      returns: 'boolean',
      tests: [
        { args: [['give', 'me', 'one', 'grand', 'today', 'night'], ['give', 'one', 'grand', 'today']], expected: true },
        { args: [['two', 'times', 'three', 'is', 'not', 'four'], ['two', 'times', 'two', 'is', 'four']], expected: false, note: 'needs "two" twice' },
        { args: [['ive', 'got', 'a', 'lovely', 'bunch', 'of', 'coconuts'], ['ive', 'got', 'some', 'coconuts']], expected: false },
        { args: [['Hello', 'world'], ['hello']], expected: false, note: 'case-sensitive' },
        { args: [['a', 'a', 'b'], ['a', 'b', 'a']], expected: true },
      ],
      hints: [
        'Count how many copies of each word the magazine offers.',
        'Spend one copy per note word; fail as soon as a word runs out.',
      ],
      solution: {
        js: String.raw`function checkMagazine(magazine, note) {
  const have = new Map()
  for (const w of magazine) have.set(w, (have.get(w) ?? 0) + 1)
  for (const w of note) {
    const n = have.get(w) ?? 0
    if (n === 0) return false
    have.set(w, n - 1)
  }
  return true
}`,
        py: String.raw`def checkMagazine(magazine, note):
    have = Counter(magazine)
    for w in note:
        if have[w] == 0:
            return False
        have[w] -= 1
    return True`,
      },
      explanation: 'Same shape as Valid Anagram, with words instead of letters and "at least" instead of "exactly". In Python `Counter(note) <= Counter(magazine)` (3.10+) states it in one line, which is nice to mention after writing the explicit loop.',
      complexity: { time: 'O(m + n)', space: 'O(m)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Valid Sudoku', slug: 'valid-sudoku', difficulty: 'medium', lists: ['neetcode150'] },
    { site: 'LeetCode', title: 'Isomorphic Strings', slug: 'isomorphic-strings', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'Word Pattern', slug: 'word-pattern', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'First Unique Character in a String', slug: 'first-unique-character-in-a-string', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Happy Number', slug: 'happy-number', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'Majority Element', slug: 'majority-element', difficulty: 'easy', lists: ['grind75', 'top150'] },
    { site: 'LeetCode', title: 'Insert Delete GetRandom O(1)', slug: 'insert-delete-getrandom-o1', difficulty: 'medium', lists: ['top150'] },
    { site: 'HackerRank', title: 'Two Strings', slug: 'two-strings', difficulty: 'easy', lists: ['hackerrank-kit'] },
    { site: 'HackerRank', title: 'Sherlock and Anagrams', slug: 'sherlock-and-anagrams', difficulty: 'medium', lists: ['hackerrank-kit'] },
    { site: 'HackerRank', title: 'Count Triplets', slug: 'count-triplets-1', difficulty: 'medium', lists: ['hackerrank-kit'] },
    { site: 'HackerRank', title: 'Frequency Queries', slug: 'frequency-queries', difficulty: 'medium', lists: ['hackerrank-kit'] },
    { site: 'Codewars', title: 'Find the odd int', slug: 'find-the-odd-int', difficulty: 'easy' },
    { site: 'Codewars', title: 'Duplicate Encoder', slug: 'duplicate-encoder', difficulty: 'easy' },
  ],
  quiz: [
    { q: 'Why is a hash map lookup O(1) on average but O(n) in the worst case?', options: ['The table is sorted', 'If many keys collide into one bucket, the lookup scans that bucket', 'Hashing a key always takes O(n)', 'Maps are implemented as linked lists'], answer: 1, explain: 'A good hash spreads keys so each bucket holds a few items. If all keys land in one bucket, the bucket becomes a list you must scan.' },
    { q: 'You need to know only whether a value has appeared before. Which structure fits best?', options: ['Map from value to count', 'Set', 'Sorted array', 'Stack'], answer: 1, explain: 'A Set answers membership in O(1) and stores nothing extra.' },
    { q: 'In Two Sum, why check for the complement before inserting the current number?', options: ['It is faster', 'So an element is never paired with itself', 'Maps cannot hold duplicates', 'To keep the map sorted'], answer: 1, explain: 'With target 6 and value 3, inserting first would find 3 itself. Checking first only matches earlier elements.' },
    { q: 'What key groups "eat", "tea" and "ate" together?', options: ['The first letter', 'The length', 'The sorted letters "aet"', 'The sum of char codes'], answer: 2, explain: 'Sorted letters are identical for all anagrams and differ otherwise. A char-code sum collides for non-anagrams like "ad" and "bc".' },
    { q: 'Longest Consecutive Sequence has a while loop inside a for loop. Why is it still O(n)?', options: ['The while loop runs at most once', 'The while loop only starts at run starts, so each value is stepped over once in total', 'Sets make loops free', 'It is actually O(n²)'], answer: 1, explain: 'Counting starts only where x - 1 is missing, so the runs never overlap and the total inner work is n.' },
  ],
}
