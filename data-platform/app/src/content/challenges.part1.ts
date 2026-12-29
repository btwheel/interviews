import type { Challenge } from '../types'

export const challengesPart1: Challenge[] = [
  {
    id: 'two-sum-trades',
    title: 'Find the two trades that net to a target',
    difficulty: 'easy',
    topic: 'Hash maps',
    algorithm: 'Two sum with a hash map',
    why: 'Matching one leg of a trade against its offsetting leg in one pass is the same keyed lookup that reconciliation jobs run on every batch.',
    statement: `A settlement batch gives you a list of trade amounts. Find the first pair of positions i < j with amounts[i] + amounts[j] === target.

"First" means the smallest j. Among pairs that share that j, use the smallest i. Each position can be used once.

Input: amounts is an integer array, target is an integer.
Output: [i, j] for the pair, or [] if no pair exists.
Constraints: 0 <= amounts.length <= 10^4; every value and target is in [-10^9, 10^9].`,
    fn: 'findTradePair',
    starter: `function findTradePair(amounts: number[], target: number): number[] {
  throw new Error('not implemented')
}`,
    examples: `findTradePair([2, 7, 11, 15], 9) // [0, 1]
findTradePair([3, 2, 4], 6) // [1, 2]
findTradePair([1, 2], 10) // []`,
    edgeCases: [
      'An empty list returns []',
      'A single amount returns [] even when it equals the target',
      'Duplicate amounts such as [3, 3] with target 6 return [0, 1]',
      'Negative amounts and zero work the same way',
      'An amount never pairs with itself unless it appears twice',
    ],
    complexity: 'Time O(n), space O(n).',
    hints: [
      'For each amount, ask which earlier amount would complete the pair.',
      'Store each value with the index where it first appeared, scanning left to right.',
      'Check for the complement before you store the current amount, so one position never pairs with itself.',
    ],
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[1, 2], 10], expected: [] },
      { args: [[], 5], expected: [] },
      { args: [[5], 5], expected: [] },
      { args: [[-3, 4, 3, 90], 0], expected: [0, 2] },
      { args: [[1, 5, 1, 5], 6], expected: [0, 1] },
      { args: [[0, 4, 3, 0], 0], expected: [0, 3] },
      { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 19], expected: [8, 9] },
    ],
    solution: `function findTradePair(amounts: number[], target: number): number[] {
  const seen = new Map<number, number>()
  for (let j = 0; j < amounts.length; j++) {
    const i = seen.get(target - amounts[j])
    if (i !== undefined) return [i, j]
    if (!seen.has(amounts[j])) seen.set(amounts[j], j)
  }
  return []
}`,
    explanation: `The scan keeps every amount seen so far, mapped to the first index where it appeared. At position j the only partner that can finish the pair is target minus amounts[j]. If that value is already in the map, the stored index is the smallest i with that value, so [i, j] is the first pair by j. The lookup happens before the insert, which stops an amount from pairing with itself. Keeping only the first index per value makes duplicate amounts return the earliest position. The loop exits at the first match, so the rest of the batch is never read. Each position is visited once and each lookup is constant time on average.`,
    alternatives: `- Brute force: test every pair i < j. Time O(n^2), space O(1). Acceptable only for a handful of trades.
- Sort, then two pointers: O(n log n) time. You must sort (value, index) pairs to keep the original positions, and the first pair found is not the one with the smallest j, so the output order changes.
- Hash map of value to first index (this solution): O(n) time, O(n) space. It returns the pair in a single pass, which suits streamed batches.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'group-events-by-anagram',
    title: 'Group event names that use the same letters',
    difficulty: 'easy',
    topic: 'Hash maps',
    algorithm: 'Group by canonical key',
    why: 'Grouping records under a canonical key is how log pipelines bucket variant event names before counting them.',
    statement: `A logger emits event names. Two names belong to the same group when one is an anagram of the other: the same letters with the same counts. The comparison is case sensitive, and the empty string groups with other empty strings.

Return the groups. Groups appear in the order of their first member in the input. Members keep their input order.

Input: names is an array of strings.
Output: an array of groups, each group an array of strings.
Constraints: 0 <= names.length <= 10^4; each name has length <= 50.`,
    fn: 'groupEventsByAnagram',
    starter: `function groupEventsByAnagram(names: string[]): string[][] {
  throw new Error('not implemented')
}`,
    examples: `groupEventsByAnagram(['eat', 'tea', 'tan', 'ate']) // [['eat', 'tea', 'ate'], ['tan']]
groupEventsByAnagram(['Ab', 'ba']) // [['Ab'], ['ba']]
groupEventsByAnagram([]) // []`,
    edgeCases: [
      'An empty input returns []',
      'Case matters: Ab and ba are not anagrams here',
      'Repeated identical names stay in one group',
      'Empty strings form their own group',
    ],
    complexity: 'Time O(n * L log L) for n names of length L, space O(n * L).',
    hints: [
      'Two names are anagrams exactly when their sorted letters are equal.',
      'Use the sorted letters as a key in a Map.',
      'A Map keeps insertion order, so the groups come out in first-seen order.',
    ],
    tests: [
      { args: [['login', 'nigol', 'logout', 'lgoin', 'out', 'tuo']], expected: [['login', 'nigol', 'lgoin'], ['logout'], ['out', 'tuo']] },
      { args: [[]], expected: [] },
      { args: [['abc']], expected: [['abc']] },
      { args: [['a', 'a', 'a']], expected: [['a', 'a', 'a']] },
      { args: [['ab', 'ba', 'cd']], expected: [['ab', 'ba'], ['cd']] },
      { args: [['tea', 'eat', 'tan', 'ate', 'nat', 'bat']], expected: [['tea', 'eat', 'ate'], ['tan', 'nat'], ['bat']] },
      { args: [['x', 'y', 'z']], expected: [['x'], ['y'], ['z']] },
      { args: [['', '']], expected: [['', '']] },
      { args: [['Ab', 'ba']], expected: [['Ab'], ['ba']] },
      { args: [['listen', 'silent', 'enlist', 'google', 'gogole']], expected: [['listen', 'silent', 'enlist'], ['google', 'gogole']] },
    ],
    solution: `function groupEventsByAnagram(names: string[]): string[][] {
  const groups = new Map<string, string[]>()
  for (const name of names) {
    const key = name.split('').sort().join('')
    const group = groups.get(key)
    if (group) group.push(name)
    else groups.set(key, [name])
  }
  return [...groups.values()]
}`,
    explanation: `Two strings are anagrams exactly when sorting their characters gives the same string, so the sorted characters serve as a canonical key. The loop appends each name to the array stored under its key, creating the array on first sight. A Map keeps insertion order, so the groups come out in the order their first member appeared. Members are appended in scan order, which keeps the input order inside each group. Case and empty strings need no special handling because the key is built from the raw characters. The result is one array per distinct key.`,
    alternatives: `- Pairwise comparison: check every pair of names for anagram equality. Time O(n^2 * L), space O(1) extra. Fine for a few names only.
- Character count signature: build a 26-slot count array per name and use its joined form as the key. Time O(n * L), which beats sorting for long names, but it needs an alphabet, and this task allows any character.
- Sorted key (this solution): simple and correct for any characters, with O(n * L log L) time. The sort cost rarely matters for event names.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'top-k-frequent-symbols',
    title: 'Top k symbols by trade count',
    difficulty: 'medium',
    topic: 'Hash maps and heaps',
    algorithm: 'Frequency count, then top-k selection',
    why: 'Ranking the hottest keys by count is the first step of every top-N dashboard and hot-partition check.',
    statement: `Each trade gives one symbol string. Return the k symbols with the most trades.

Sort by trade count, highest first. On a tie, the symbol that is smaller in code-unit order comes first. If there are fewer than k distinct symbols, return all of them.

Input: symbols is an array of strings, k is a positive integer.
Output: an array of at most k symbols.
Constraints: 0 <= symbols.length <= 10^5; 1 <= k <= 10^5.`,
    fn: 'topKSymbols',
    starter: `function topKSymbols(symbols: string[], k: number): string[] {
  throw new Error('not implemented')
}`,
    examples: `topKSymbols(['AAPL', 'MSFT', 'AAPL', 'TSLA', 'MSFT', 'AAPL'], 2) // ['AAPL', 'MSFT']
topKSymbols(['BTC', 'ETH', 'BTC', 'ETH'], 1) // ['BTC']
topKSymbols([], 3) // []`,
    edgeCases: [
      'An empty list returns []',
      'k larger than the number of distinct symbols returns all of them',
      'Ties go to the code-unit smaller symbol',
      'Lowercase and uppercase symbols are different keys',
    ],
    complexity: 'Time O(n + d log d) where d is the number of distinct symbols, space O(d).',
    hints: [
      'First count trades per symbol with a Map.',
      'Then order the distinct symbols by count descending, and by name ascending for ties.',
      'Take the first k after sorting. A bounded heap of size k is the same idea with less work when d is large.',
    ],
    tests: [
      { args: [['AAPL', 'MSFT', 'AAPL', 'TSLA', 'MSFT', 'AAPL'], 2], expected: ['AAPL', 'MSFT'] },
      { args: [['BTC', 'ETH', 'BTC', 'ETH'], 1], expected: ['BTC'] },
      { args: [['X'], 1], expected: ['X'] },
      { args: [[], 3], expected: [] },
      { args: [['A', 'B', 'C'], 5], expected: ['A', 'B', 'C'] },
      { args: [['a', 'B', 'a'], 2], expected: ['a', 'B'] },
      { args: [['Z', 'Y', 'X', 'Y', 'Z'], 3], expected: ['Y', 'Z', 'X'] },
      { args: [['GOOG', 'AMZN', 'META', 'AMZN', 'GOOG', 'META', 'AMZN'], 2], expected: ['AMZN', 'GOOG'] },
      { args: [['s', 's', 's', 's'], 1], expected: ['s'] },
      { args: [['TSLA', 'NVDA', 'AMD', 'NVDA', 'TSLA', 'AMD', 'INTC'], 4], expected: ['AMD', 'NVDA', 'TSLA', 'INTC'] },
    ],
    solution: `function topKSymbols(symbols: string[], k: number): string[] {
  const counts = new Map<string, number>()
  for (const s of symbols) counts.set(s, (counts.get(s) ?? 0) + 1)
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
    .slice(0, k)
    .map(([s]) => s)
}`,
    explanation: `The first pass counts occurrences of each symbol in a Map, so the work per trade is constant. Each distinct symbol becomes one entry (symbol, count). The comparator sorts by count descending and breaks ties by code-unit order of the symbol, which makes the order total and the output deterministic. Slicing the first k entries gives the answer, and k larger than the number of entries simply returns all of them. The counting pass is linear in the batch. The sort runs on the distinct symbols only, which is usually far fewer than the trades.`,
    alternatives: `- Brute force: for each symbol, count it with a filter over the list, then sort. Time O(n * d), space O(d). Simple, but each count repeats a full scan.
- Bounded min-heap of size k: count first, then keep the k best in a heap. Time O(n + d log k), better when k is much smaller than d. This is the choice when the symbol universe is huge.
- Full sort (this solution): O(n + d log d) time, the simplest correct version. Prefer the heap only when d is large and k is small.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'merge-market-sessions',
    title: 'Merge overlapping market sessions',
    difficulty: 'easy',
    topic: 'Sorting and intervals',
    algorithm: 'Sort by start, then merge',
    why: 'Collapsing overlapping time windows into one span is how scheduling and billing jobs turn raw events into active periods.',
    statement: `Each market session is a pair [start, end] of minutes from midnight, with start <= end. Merge sessions that overlap or touch, meaning one starts at or before the previous one ends. Return the merged sessions sorted by start.

The input is not sorted.

Input: sessions is an array of [start, end] pairs.
Output: an array of merged [start, end] pairs, sorted by start.
Constraints: 0 <= sessions.length <= 10^4; 0 <= start <= end <= 1440.`,
    fn: 'mergeMarketSessions',
    starter: `function mergeMarketSessions(sessions: [number, number][]): [number, number][] {
  throw new Error('not implemented')
}`,
    examples: `mergeMarketSessions([[1, 3], [2, 6], [8, 10], [15, 18]]) // [[1, 6], [8, 10], [15, 18]]
mergeMarketSessions([[1, 4], [4, 5]]) // [[1, 5]]
mergeMarketSessions([]) // []`,
    edgeCases: [
      'An empty list returns []',
      'Touching sessions such as [1, 4] and [4, 5] merge',
      'A session fully inside another is absorbed',
      'Identical sessions collapse to one',
    ],
    complexity: 'Time O(n log n) for the sort, space O(n) for the output.',
    hints: [
      'Overlap is easiest to see when the sessions are sorted by start.',
      'Walk the sorted list and compare each start with the end of the last merged session.',
      'When they overlap, extend the last end to the larger of the two ends instead of adding a new entry.',
    ],
    tests: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { args: [[]], expected: [] },
      { args: [[[5, 7]]], expected: [[5, 7]] },
      { args: [[[1, 10], [2, 3], [4, 5]]], expected: [[1, 10]] },
      { args: [[[6, 8], [1, 2], [3, 4]]], expected: [[1, 2], [3, 4], [6, 8]] },
      { args: [[[2, 2], [2, 2]]], expected: [[2, 2]] },
      { args: [[[10, 12], [1, 3], [2, 5], [11, 11]]], expected: [[1, 5], [10, 12]] },
      { args: [[[0, 0]]], expected: [[0, 0]] },
      { args: [[[1, 2], [3, 4], [5, 6]]], expected: [[1, 2], [3, 4], [5, 6]] },
    ],
    solution: `function mergeMarketSessions(sessions: [number, number][]): [number, number][] {
  const sorted = [...sessions].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const merged: [number, number][] = []
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1]
    if (last && start <= last[1]) last[1] = Math.max(last[1], end)
    else merged.push([start, end])
  }
  return merged
}`,
    explanation: `Sorting by start puts every session that could overlap the current one next to it. The merged list always ends with the span built so far. A new session either begins after that span ends, so it opens a new entry, or begins at or before the end, so it extends the span. The end is set to the larger of the two ends, which handles a session nested inside another. Touching counts as overlap because the start equals the previous end. The output is already sorted by start because the input was sorted. The copy before sorting keeps the caller's array unchanged.`,
    alternatives: `- Pairwise check: compare every session with every other and merge repeatedly until nothing changes. Time O(n^3) in the worst case, space O(n). Correct, but it repeats work.
- Sweep over events: turn each session into a +1 at start and -1 at end, sort the events, and open a span when the count leaves zero. Time O(n log n), same bound, and it also gives concurrency counts for free.
- Sort then merge (this solution): O(n log n) time, O(n) space, one pass after the sort. It is the standard answer and easy to explain.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'longest-unique-order-id-run',
    title: 'Longest run of unique characters in an order id',
    difficulty: 'medium',
    topic: 'Sliding window',
    algorithm: 'Sliding window with last-seen index',
    why: 'A window that moves forward and jumps past a repeat is how stream processors track the longest clean span of keys without rescanning.',
    statement: `Given a string s of order ids, return the length of the longest contiguous substring that has no repeated character.

Input: s is a string.
Output: an integer length.
Constraints: 0 <= s.length <= 5 * 10^4; characters are ASCII.`,
    fn: 'longestUniqueSubstring',
    starter: `function longestUniqueSubstring(s: string): number {
  throw new Error('not implemented')
}`,
    examples: `longestUniqueSubstring('abcabcbb') // 3 ("abc")
longestUniqueSubstring('bbbbb') // 1
longestUniqueSubstring('pwwkew') // 3 ("wke")`,
    edgeCases: [
      'An empty string returns 0',
      'A string of one repeated letter returns 1',
      'A repeat in the middle moves the left edge past its earlier copy only',
      'A repeat that is already left of the window must not move the window back',
    ],
    complexity: 'Time O(n), space O(min(n, alphabet)).',
    hints: [
      'Keep a window [left, right] that never contains a repeat.',
      'Remember the last index of each character.',
      'When a character repeats inside the window, move left past its previous index. Ignore a previous index that is already left of the window.',
    ],
    tests: [
      { args: ['abcabcbb'], expected: 3 },
      { args: ['bbbbb'], expected: 1 },
      { args: ['pwwkew'], expected: 3 },
      { args: [''], expected: 0 },
      { args: ['a'], expected: 1 },
      { args: ['abba'], expected: 2 },
      { args: ['dvdf'], expected: 3 },
      { args: ['tmmzuxt'], expected: 5 },
      { args: ['ABCDEFabcdef'], expected: 12 },
      { args: ['aab'], expected: 2 },
    ],
    solution: `function longestUniqueSubstring(s: string): number {
  const last = new Map<string, number>()
  let best = 0
  let left = 0
  for (let right = 0; right < s.length; right++) {
    const ch = s[right]
    const prev = last.get(ch)
    if (prev !== undefined && prev >= left) left = prev + 1
    last.set(ch, right)
    best = Math.max(best, right - left + 1)
  }
  return best
}`,
    explanation: `The window [left, right] always holds distinct characters. Each new character either is new to the window or repeats one inside it. When it repeats, the window must start after the earlier copy, so left jumps to prev + 1. The check prev >= left matters: an old occurrence left of the window does not constrain it. The map records the most recent index of every character, so the jump is correct even when the repeat is far back. The length is measured after each step, and the best value over all right positions is the answer. Every index enters and leaves the window at most once, which gives linear time.`,
    alternatives: `- Brute force: test every substring for repeats. Time O(n^3) with a set per check, or O(n^2) with an incremental set. Fine only for very short strings.
- Window with a set and while-loop shrinking: a Set holds the window, and left advances until the new character fits. Time O(n), space O(alphabet). Same bound, more loop work.
- Last-index jump (this solution): one map lookup per character, no shrinking loop. Time O(n), space O(alphabet). Preferred because each index is visited once.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'max-sum-k-minutes',
    title: 'Busiest k consecutive minutes of volume',
    difficulty: 'easy',
    topic: 'Sliding window',
    algorithm: 'Fixed-size sliding window sum',
    why: 'Finding the peak window of a fixed length is how monitoring jobs locate the worst minute-level spike in a metric stream.',
    statement: `volumes[i] is the traded volume in minute i, a non-negative integer. Return the largest total volume over k consecutive minutes.

Input: volumes is an integer array, k is an integer.
Output: the maximum window sum as an integer.
Constraints: 1 <= k <= volumes.length <= 10^5; 0 <= volumes[i] <= 10^6.`,
    fn: 'maxSumKMinutes',
    starter: `function maxSumKMinutes(volumes: number[], k: number): number {
  throw new Error('not implemented')
}`,
    examples: `maxSumKMinutes([1, 3, 2, 5, 1, 1, 2], 3) // 10 (3 + 2 + 5)
maxSumKMinutes([4], 1) // 4`,
    edgeCases: [
      'A single minute with k = 1 returns that minute',
      'All zeros return 0',
      'k equal to the length returns the total',
      'The peak can sit at either end of the array',
    ],
    complexity: 'Time O(n), space O(1).',
    hints: [
      'Summing every window from scratch repeats most of the work.',
      'Moving the window one minute right changes the sum by one added and one removed value.',
      'Keep one running sum and update it in place.',
    ],
    tests: [
      { args: [[1, 3, 2, 5, 1, 1, 2], 3], expected: 10 },
      { args: [[4], 1], expected: 4 },
      { args: [[0, 0, 0], 2], expected: 0 },
      { args: [[2, 1, 3, 4], 4], expected: 10 },
      { args: [[5, 1, 1, 1, 5], 1], expected: 5 },
      { args: [[1, 2, 3, 4, 5], 5], expected: 15 },
      { args: [[9, 8, 7, 6], 2], expected: 17 },
      { args: [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 3], expected: 3 },
      { args: [[10, 0, 0, 0, 10], 3], expected: 10 },
      { args: [[3, 7, 1, 8, 2, 6, 4], 4], expected: 20 },
    ],
    solution: `function maxSumKMinutes(volumes: number[], k: number): number {
  let windowSum = 0
  for (let i = 0; i < k; i++) windowSum += volumes[i]
  let best = windowSum
  for (let i = k; i < volumes.length; i++) {
    windowSum += volumes[i] - volumes[i - k]
    best = Math.max(best, windowSum)
  }
  return best
}`,
    explanation: `The first window is summed directly. Each later window differs from the previous one by exactly two minutes: the one entering on the right and the one leaving on the left. Adding the entering minute and subtracting the leaving minute gives the next sum in constant time. The best value is updated after every shift, so the largest window seen is kept. Because volumes are non-negative this is safe, although the update rule would also work for signed values. Each minute is added once and removed once, so the work is linear.`,
    alternatives: `- Brute force: sum each window of length k from scratch. Time O(n * k), space O(1). Fine for short arrays.
- Prefix sums: build prefix totals once, then each window is prefix[i + k] - prefix[i]. Time O(n), space O(n). Same bound, but it stores an extra array.
- Running window (this solution): Time O(n), space O(1). It is the smallest version and needs no extra memory.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'closest-pair-sum-sorted-book',
    title: 'Closest pair sum in a sorted order book',
    difficulty: 'medium',
    topic: 'Two pointers',
    algorithm: 'Two pointers on a sorted array',
    why: 'Walking a sorted book from both ends to hit a target spread is the same pattern used to match bids and asks in a price-ordered feed.',
    statement: `prices is sorted in ascending order and has at least two entries. Pick two different positions i < j and return the sum prices[i] + prices[j] that is closest to target. If two sums are equally close, return the smaller sum.

Input: prices is a sorted integer array, target is an integer.
Output: the closest pair sum as an integer.
Constraints: 2 <= prices.length <= 10^5; -10^9 <= prices[i], target <= 10^9.`,
    fn: 'closestPairSum',
    starter: `function closestPairSum(prices: number[], target: number): number {
  throw new Error('not implemented')
}`,
    examples: `closestPairSum([1, 2, 4, 8, 16], 13) // 12 (4 + 8)
closestPairSum([1, 2, 6], 5) // 3 (3 and 7 are both 2 away from 5, smaller wins)`,
    edgeCases: [
      'Exactly two prices return their sum',
      'Duplicate prices can pair with each other',
      'A tie in distance returns the smaller sum',
      'Negative prices work the same way',
    ],
    complexity: 'Time O(n), space O(1).',
    hints: [
      'Start with one pointer at each end. The sum tells you which pointer to move.',
      'If the sum is below the target, the left value is too small for this right value.',
      'Track the best sum and its distance, and update the best on a tie by keeping the smaller sum.',
    ],
    tests: [
      { args: [[1, 3, 5, 9], 10], expected: 10 },
      { args: [[1, 2, 4, 8, 16], 13], expected: 12 },
      { args: [[1, 2], 100], expected: 3 },
      { args: [[-5, -1, 2, 7], 0], expected: 1 },
      { args: [[10, 10], 15], expected: 20 },
      { args: [[1, 4, 6, 8], 10], expected: 10 },
      { args: [[1, 2, 6], 5], expected: 3 },
      { args: [[7, 7, 7], 14], expected: 14 },
      { args: [[2, 2, 2, 8], 4], expected: 4 },
      { args: [[1, 4, 6], 7], expected: 7 },
    ],
    solution: `function closestPairSum(prices: number[], target: number): number {
  let lo = 0
  let hi = prices.length - 1
  let best = prices[lo] + prices[hi]
  while (lo < hi) {
    const sum = prices[lo] + prices[hi]
    const d = Math.abs(sum - target)
    const bestD = Math.abs(best - target)
    if (d < bestD || (d === bestD && sum < best)) best = sum
    if (sum < target) lo++
    else hi--
  }
  return best
}`,
    explanation: `Because the array is sorted, the sum of the two ends is the largest and smallest achievable values for that pair of positions. If the sum is below the target, raising the left end is the only way to get closer, since every pair that keeps the current right end and uses a smaller left end gives a smaller sum. If the sum is above the target, lowering the right end is the symmetric move. Each step discards one position that cannot improve the answer. The best sum and its distance are updated at every step, and ties keep the smaller sum. The loop ends when the pointers meet, after visiting every candidate that could matter.`,
    alternatives: `- Brute force: try every pair i < j. Time O(n^2), space O(1). Fine for short lists.
- Binary search for each left value: for each prices[i], binary search the complement of target. Time O(n log n), space O(1). It does not use the two-pointer shrink argument and is slower.
- Two pointers (this solution): Time O(n), space O(1). It relies on the input being sorted, so an unsorted book needs a sort first.`,
    roadmap: 'coding-interview',
  },
]
