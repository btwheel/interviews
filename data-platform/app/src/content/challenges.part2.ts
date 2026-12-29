import type { Challenge } from '../types'

export const challengesPart2: Challenge[] = [
  {
    id: 'balance-changes-sum-to-k',
    title: 'Count stretches of balance changes that sum to k',
    difficulty: 'medium',
    topic: 'Prefix sums',
    algorithm: 'Prefix sums with a count map',
    why: 'Counting windows whose signed deltas hit a target is how ledger checks find periods where a balance moved by an exact amount.',
    statement: `changes[i] is the signed balance change of event i, in order. Count the contiguous, non-empty subarrays whose sum equals k. Two subarrays are different when their start or end position differs.

Input: changes is an integer array, k is an integer.
Output: the number of matching subarrays.
Constraints: 0 <= changes.length <= 10^5; -10^9 <= changes[i], k <= 10^9.`,
    fn: 'subarrayBalanceCount',
    starter: `function subarrayBalanceCount(changes: number[], k: number): number {
  throw new Error('not implemented')
}`,
    examples: `subarrayBalanceCount([1, 1, 1], 2) // 2
subarrayBalanceCount([1, -1, 1], 1) // 3
subarrayBalanceCount([], 0) // 0`,
    edgeCases: [
      'An empty array returns 0',
      'A zero k with zero entries counts every zero-sum run',
      'Negative changes can cancel earlier positives',
      'A single element equal to k counts once',
    ],
    complexity: 'Time O(n), space O(n).',
    hints: [
      'The sum of a subarray from i to j is prefix[j] minus prefix[i].',
      'For each prefix, ask how many earlier prefixes equal it minus k.',
      'Seed the map with prefix 0 once, so subarrays that start at position 0 are counted.',
    ],
    tests: [
      { args: [[1, 1, 1], 2], expected: 2 },
      { args: [[1, 2, 3], 3], expected: 2 },
      { args: [[], 0], expected: 0 },
      { args: [[0, 0, 0], 0], expected: 6 },
      { args: [[1, -1, 1], 1], expected: 3 },
      { args: [[-1, -1, 1], 0], expected: 1 },
      { args: [[5], 5], expected: 1 },
      { args: [[5], 4], expected: 0 },
      { args: [[3, 4, 7, 2, -3, 4, 2, -1, 5], 7], expected: 3 },
      { args: [[2, 2, 2, 2], 4], expected: 3 },
    ],
    solution: `function subarrayBalanceCount(changes: number[], k: number): number {
  const counts = new Map<number, number>([[0, 1]])
  let prefix = 0
  let total = 0
  for (const c of changes) {
    prefix += c
    total += counts.get(prefix - k) ?? 0
    counts.set(prefix, (counts.get(prefix) ?? 0) + 1)
  }
  return total
}`,
    explanation: `A subarray from position i+1 to j sums to prefix[j] minus prefix[i]. So each subarray that ends at j and sums to k corresponds to an earlier prefix equal to prefix[j] minus k. The map stores how many times each prefix value has occurred so far. At each step the code adds that count before recording the current prefix, so a prefix never pairs with itself. The initial entry for 0 covers subarrays that start at the first element. The total is accumulated over every end position, so overlapping and nested subarrays are all counted. The whole pass is linear, with one map update per element.`,
    alternatives: `- Brute force: sum every subarray with two nested loops. Time O(n^2), space O(1). Fine for a few hundred entries.
- Sliding window: works only when every change is non-negative, because the window can then shrink monotonically. Time O(n), space O(1). It fails on signed changes, which is the real case here.
- Prefix sums with a count map (this solution): Time O(n), space O(n). It handles any sign and any k.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'validate-rule-brackets',
    title: 'Check that rule brackets are balanced',
    difficulty: 'easy',
    topic: 'Stack',
    algorithm: 'Bracket matching with a stack',
    why: 'Matching openers to closers with a stack is how query and rule parsers reject malformed expressions before they run.',
    statement: `s contains only the characters ( ) [ ] { }. Return true when every opening bracket is closed by the same kind of bracket, and the pairs are properly nested. The empty string is balanced.

Input: s is a string made of bracket characters.
Output: a boolean.
Constraints: 0 <= s.length <= 10^4.`,
    fn: 'isBalancedRule',
    starter: `function isBalancedRule(s: string): boolean {
  throw new Error('not implemented')
}`,
    examples: `isBalancedRule('()[]{}') // true
isBalancedRule('([)]') // false
isBalancedRule('{[()()]}') // true`,
    edgeCases: [
      'An empty string is balanced',
      'A lone closer is not balanced',
      'Interleaved pairs such as ([)] are not balanced',
      'Unclosed openers at the end are not balanced',
    ],
    complexity: 'Time O(n), space O(n).',
    hints: [
      'Each closer must match the most recent unmatched opener.',
      'Push openers on a stack. When you see a closer, pop and compare.',
      'At the end the stack must be empty.',
    ],
    tests: [
      { args: ['()'], expected: true },
      { args: ['()[]{}'], expected: true },
      { args: ['(]'], expected: false },
      { args: ['([)]'], expected: false },
      { args: ['{[]}'], expected: true },
      { args: [''], expected: true },
      { args: ['(('], expected: false },
      { args: ['))'], expected: false },
      { args: ['{[()()]}'], expected: true },
      { args: ['(()'], expected: false },
      { args: [']'], expected: false },
    ],
    solution: `function isBalancedRule(s: string): boolean {
  const opener: Record<string, string> = { ')': '(', ']': '[', '}': '{' }
  const stack: string[] = []
  for (const ch of s) {
    if (ch === '(' || ch === '[' || ch === '{') stack.push(ch)
    else if (stack.pop() !== opener[ch]) return false
  }
  return stack.length === 0
}`,
    explanation: `The stack holds the openers that are still waiting for a closer, in nesting order. A closer is valid only if it matches the most recent unmatched opener, which is the top of the stack. If the stack is empty when a closer arrives, pop returns undefined, which never equals an opener, so the input fails. Any mismatch returns false immediately. Openers left over at the end mean something was never closed, so the final check requires an empty stack. Each character is pushed and popped at most once.`,
    alternatives: `- Repeated replacement: delete every adjacent "()", "[]" or "{}" until none remain, then check for an empty string. Time O(n^2) in the worst case, space O(n) for the copies. Correct and short, but slow on long input.
- Counting per kind: count openers and closers per type. Time O(n), space O(1). It cannot detect bad nesting such as ([)], so it is wrong here.
- Stack (this solution): Time O(n), space O(n). It is the standard answer and catches every failure mode.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'daily-price-next-higher',
    title: 'Days until the next higher close',
    difficulty: 'medium',
    topic: 'Monotonic stack',
    algorithm: 'Next greater element with a stack',
    why: 'Finding the next larger value for every row is how time-series jobs compute waiting times for signals and threshold crossings.',
    statement: `prices[i] is the daily close on day i. For each day, return how many days later the close is strictly higher. If no later day is higher, return 0 for that day.

Input: prices is an integer array.
Output: an array of the same length with the day counts.
Constraints: 0 <= prices.length <= 10^5; 0 <= prices[i] <= 10^9.`,
    fn: 'daysUntilHigherPrice',
    starter: `function daysUntilHigherPrice(prices: number[]): number[] {
  throw new Error('not implemented')
}`,
    examples: `daysUntilHigherPrice([73, 74, 75, 71, 69, 72, 76, 73]) // [1, 1, 4, 2, 1, 1, 0, 0]
daysUntilHigherPrice([4, 3, 2, 1]) // [0, 0, 0, 0]`,
    edgeCases: [
      'An empty array returns []',
      'A strictly decreasing series returns all zeros',
      'Equal closes do not count as higher',
      'The last day always returns 0',
    ],
    complexity: 'Time O(n), space O(n).',
    hints: [
      'For each day, look for the first later day with a higher close.',
      'Keep a stack of days still waiting for a higher close, with their closes in decreasing order.',
      'When today is higher than the stack top, the top is answered by today.',
    ],
    tests: [
      { args: [[73, 74, 75, 71, 69, 72, 76, 73]], expected: [1, 1, 4, 2, 1, 1, 0, 0] },
      { args: [[]], expected: [] },
      { args: [[5]], expected: [0] },
      { args: [[1, 2, 3, 4]], expected: [1, 1, 1, 0] },
      { args: [[4, 3, 2, 1]], expected: [0, 0, 0, 0] },
      { args: [[2, 2, 2]], expected: [0, 0, 0] },
      { args: [[1, 3, 1, 3]], expected: [1, 0, 1, 0] },
      { args: [[10, 5, 8, 6, 12]], expected: [4, 1, 2, 1, 0] },
      { args: [[1, 1, 2, 1, 1, 3]], expected: [2, 1, 3, 2, 1, 0] },
    ],
    solution: `function daysUntilHigherPrice(prices: number[]): number[] {
  const result = new Array<number>(prices.length).fill(0)
  const stack: number[] = []
  for (let i = 0; i < prices.length; i++) {
    while (stack.length && prices[i] > prices[stack[stack.length - 1]]) {
      const j = stack.pop() as number
      result[j] = i - j
    }
    stack.push(i)
  }
  return result
}`,
    explanation: `The stack holds indices of days whose higher close has not been found yet. Their closes are non-increasing from bottom to top, because a higher close would have answered the lower ones earlier. When day i has a higher close than the top, that top day is answered with the distance i minus its index, and it is popped. The loop repeats until the top is at least as high as today, which keeps the stack ordered. Then today is pushed. Days still on the stack at the end have no later higher close and keep the default 0. Each index is pushed once and popped at most once.`,
    alternatives: `- Brute force: for each day, scan forward until a higher close appears. Time O(n^2), space O(1) extra. Simple, and fine for a few thousand days.
- Right-to-left with a jump table: start at the day after i and follow next-greater pointers. Time O(n) on average, space O(n). It is the same idea without an explicit stack, and it is harder to read.
- Monotonic stack (this solution): Time O(n), space O(n). It answers every day in one pass.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'first-log-entry-at-or-after',
    title: 'First log entry at or after a time',
    difficulty: 'medium',
    topic: 'Binary search',
    algorithm: 'Lower bound binary search',
    why: 'Seeking the first record at or after a cutoff in a sorted log is how replay and backfill jobs avoid scanning whole partitions.',
    statement: `timestamps is sorted in ascending order and may contain duplicates. Return the index of the first entry whose timestamp is greater than or equal to t. If every entry is before t, return timestamps.length.

Input: timestamps is a sorted array of integers, t is a number.
Output: an integer index.
Constraints: 0 <= timestamps.length <= 10^5; timestamps values and t are in [0, 10^12].`,
    fn: 'firstAtOrAfter',
    starter: `function firstAtOrAfter(timestamps: number[], t: number): number {
  throw new Error('not implemented')
}`,
    examples: `firstAtOrAfter([1, 3, 5, 7, 9], 4) // 2
firstAtOrAfter([1, 3, 5, 7, 9], 10) // 5
firstAtOrAfter([4, 4, 4, 8], 4) // 0`,
    edgeCases: [
      'An empty array returns 0',
      'A t below every entry returns 0',
      'A t above every entry returns the length',
      'Duplicates of t return the first of them',
    ],
    complexity: 'Time O(log n), space O(1).',
    hints: [
      'The predicate timestamps[i] >= t is false, then true, across the sorted array.',
      'Binary search for the boundary where the predicate first becomes true.',
      'Keep the search half-open so that an answer equal to the length is reachable.',
    ],
    tests: [
      { args: [[1, 3, 5, 7, 9], 4], expected: 2 },
      { args: [[1, 3, 5, 7, 9], 5], expected: 2 },
      { args: [[1, 3, 5, 7, 9], 10], expected: 5 },
      { args: [[1, 3, 5, 7, 9], 0], expected: 0 },
      { args: [[], 3], expected: 0 },
      { args: [[4, 4, 4, 8], 4], expected: 0 },
      { args: [[1, 2, 2, 2, 3], 2], expected: 1 },
      { args: [[1, 2, 2, 2, 3], 2.5], expected: 4 },
      { args: [[10], 10], expected: 0 },
      { args: [[10], 11], expected: 1 },
      { args: [[0, 1000, 2000, 3000], 1500], expected: 2 },
    ],
    solution: `function firstAtOrAfter(timestamps: number[], t: number): number {
  let lo = 0
  let hi = timestamps.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (timestamps[mid] < t) lo = mid + 1
    else hi = mid
  }
  return lo
}`,
    explanation: `Every entry before the answer is below t and every entry from the answer onward is at least t, so the predicate timestamps[i] >= t switches once. The search keeps the candidate range as the half-open interval [lo, hi). When the middle entry is below t, the answer must be to its right. Otherwise the middle entry is a valid answer and the search keeps the left side, including it. The range shrinks by half each step, and it ends with lo at the first qualifying index, or at the length when none qualifies. Duplicates do not break the rule because the search always moves left on a hit.`,
    alternatives: `- Linear scan: return the first index where the entry is at least t. Time O(n), space O(1). Fine for a short list.
- Built-in findIndex: same result in O(n), easy to read, but it scans from the start every time.
- Lower-bound binary search (this solution): Time O(log n), space O(1). It is the right tool for repeated queries against the same sorted log.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'search-rotated-tick-ladder',
    title: 'Find a price in a rotated sorted tick ladder',
    difficulty: 'medium',
    topic: 'Binary search',
    algorithm: 'Binary search on a rotated sorted array',
    why: 'Locating a level in a sorted ladder that was cut and rotated after a feed reset is a common search over partially ordered market data.',
    statement: `A sorted array of distinct integers was rotated at an unknown pivot. For example [1, 2, 3, 4, 5] may become [3, 4, 5, 1, 2]. Return the index of target, or -1 when it is absent.

Input: prices is a rotated array of distinct integers, target is an integer.
Output: an index or -1.
Constraints: 0 <= prices.length <= 10^4; values in [-10^9, 10^9].`,
    fn: 'searchRotatedPrices',
    starter: `function searchRotatedPrices(prices: number[], target: number): number {
  throw new Error('not implemented')
}`,
    examples: `searchRotatedPrices([4, 5, 6, 7, 0, 1, 2], 0) // 4
searchRotatedPrices([4, 5, 6, 7, 0, 1, 2], 3) // -1
searchRotatedPrices([], 5) // -1`,
    edgeCases: [
      'An empty array returns -1',
      'A single element is found or not',
      'An array that is not rotated is searched normally',
      'The minimum and the maximum are found at the pivot and at the ends',
    ],
    complexity: 'Time O(log n), space O(1).',
    hints: [
      'At least one half of any window of the rotated array is still sorted.',
      'Check whether the left half is sorted, then check whether target lies inside it.',
      'Discard the half that cannot contain target and repeat.',
    ],
    tests: [
      { args: [[4, 5, 6, 7, 0, 1, 2], 0], expected: 4 },
      { args: [[4, 5, 6, 7, 0, 1, 2], 3], expected: -1 },
      { args: [[1], 0], expected: -1 },
      { args: [[1], 1], expected: 0 },
      { args: [[], 5], expected: -1 },
      { args: [[1, 3], 3], expected: 1 },
      { args: [[3, 1], 1], expected: 1 },
      { args: [[6, 7, 1, 2, 3, 4, 5], 6], expected: 0 },
      { args: [[6, 7, 1, 2, 3, 4, 5], 5], expected: 6 },
      { args: [[2, 3, 4, 5, 6, 7, 8, 9, 1], 9], expected: 7 },
      { args: [[2, 3, 4, 5, 6, 7, 8, 9, 1], 10], expected: -1 },
      { args: [[5, 1, 3], 4], expected: -1 },
    ],
    solution: `function searchRotatedPrices(prices: number[], target: number): number {
  let lo = 0
  let hi = prices.length - 1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (prices[mid] === target) return mid
    if (prices[lo] <= prices[mid]) {
      if (prices[lo] <= target && target < prices[mid]) hi = mid - 1
      else lo = mid + 1
    } else {
      if (prices[mid] < target && target <= prices[hi]) lo = mid + 1
      else hi = mid - 1
    }
  }
  return -1
}`,
    explanation: `For any mid, one side of the range [lo, hi] is sorted, because the rotation point lies on at most one side. The code first decides which side is sorted by comparing prices[lo] with prices[mid]. If the left side is sorted and target lies strictly inside its bounds, the target must be there, so the search keeps the left side. Otherwise it keeps the right side. The right-sorted case is the mirror image. The range halves on every step, so the search ends after logarithmically many probes, either at the target or with an empty range.`,
    alternatives: `- Linear scan: check each element. Time O(n), space O(1). Simple and fine for short arrays.
- Find the pivot, then binary search one of two sorted halves. Time O(log n) for two searches, space O(1). It is correct but needs two passes and more code.
- Modified binary search (this solution): Time O(log n), space O(1), one pass with the sorted-half test.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'topo-order-pipeline-tasks',
    title: 'Order pipeline tasks by their dependencies',
    difficulty: 'medium',
    topic: 'Graphs',
    algorithm: 'Topological sort with Kahn algorithm',
    why: 'Running batch tasks only after their upstream tasks finish is the core of every DAG scheduler, and a cycle is the first thing it must catch.',
    statement: `There are n tasks numbered 0 to n-1. Each dependency [a, b] means task a must finish before task b starts.

Return one valid run order. When several tasks are ready at the same time, run the one with the smallest number first. If the dependencies contain a cycle, return [].

Input: n is a non-negative integer, deps is an array of [a, b] pairs.
Output: an array of task numbers, or [] when a cycle exists.
Constraints: 0 <= n <= 10^4; 0 <= deps.length <= 10^4; a and b are in [0, n-1]. Self-loops count as cycles.`,
    fn: 'topoOrderTasks',
    starter: `function topoOrderTasks(n: number, deps: [number, number][]): number[] {
  throw new Error('not implemented')
}`,
    examples: `topoOrderTasks(4, [[0, 1], [1, 2], [0, 3]]) // [0, 1, 2, 3]
topoOrderTasks(3, [[0, 1], [1, 2], [2, 0]]) // []`,
    edgeCases: [
      'Zero tasks returns []',
      'No dependencies returns the tasks in number order',
      'A cycle returns []',
      'A self-loop counts as a cycle',
      'A cycle in a part of the graph that is unreachable from the start still returns []',
    ],
    complexity: 'Time O((n + m) log n) with a priority queue, or O(n^2 + m) with a scan, space O(n + m).',
    hints: [
      'A task is ready when every task that points to it has been emitted.',
      'Count incoming edges per task. Start with the tasks that have zero.',
      'If you emit fewer than n tasks, the leftover tasks sit on a cycle.',
    ],
    tests: [
      { args: [4, [[0, 1], [1, 2], [0, 3]]], expected: [0, 1, 2, 3] },
      { args: [3, []], expected: [0, 1, 2] },
      { args: [3, [[0, 1], [1, 2], [2, 0]]], expected: [] },
      { args: [0, []], expected: [] },
      { args: [1, [[0, 0]]], expected: [] },
      { args: [5, [[3, 0], [4, 0], [1, 2]]], expected: [1, 2, 3, 4, 0] },
      { args: [4, [[2, 3], [0, 3], [1, 2]]], expected: [0, 1, 2, 3] },
      { args: [3, [[2, 0], [2, 1]]], expected: [2, 0, 1] },
      { args: [4, [[1, 0], [2, 0], [3, 1]]], expected: [2, 3, 1, 0] },
      { args: [6, [[5, 0], [5, 2], [4, 0], [4, 1], [2, 3], [3, 1]]], expected: [4, 5, 0, 2, 3, 1] },
    ],
    solution: `function topoOrderTasks(n: number, deps: [number, number][]): number[] {
  const indegree = new Array<number>(n).fill(0)
  const next: number[][] = Array.from({ length: n }, () => [])
  for (const [a, b] of deps) {
    next[a].push(b)
    indegree[b]++
  }
  const ready = new Set<number>()
  for (let i = 0; i < n; i++) if (indegree[i] === 0) ready.add(i)
  const order: number[] = []
  while (ready.size > 0) {
    const task = Math.min(...ready)
    ready.delete(task)
    order.push(task)
    for (const b of next[task]) {
      indegree[b]--
      if (indegree[b] === 0) ready.add(b)
    }
  }
  return order.length === n ? order : []
}`,
    explanation: `Kahn's algorithm starts with every task that has no unfinished predecessors. Emitting a task removes its outgoing edges, and any successor whose count reaches zero becomes ready. Picking the smallest ready number makes the order unique, so the tests can compare it exactly. A cycle means that no task on it ever reaches zero, so those tasks are never emitted. The final length check therefore detects every cycle, including self-loops, and returns the empty list in that case. Each edge is processed once, and the min scan keeps the choice deterministic.`,
    alternatives: `- Depth-first search with three colours: visit nodes, mark grey while on the stack, and report a cycle when a grey node is reached again. Time O(n + m), space O(n). Efficient, and it produces a reverse post-order.
- Repeated scanning: on each round, scan all tasks for one with zero in-degree. Time O(n^2 + m), space O(n). Easy to write, slow for large graphs.
- Kahn with a min-heap (this solution in spirit): Time O((n + m) log n), space O(n + m). It is the best fit when the output must be stable, which batch schedulers usually want.`,
    roadmap: 'batch-orchestration',
  },
  {
    id: 'fewest-hops-between-services',
    title: 'Fewest hops between two services',
    difficulty: 'medium',
    topic: 'Graphs',
    algorithm: 'Breadth-first search for shortest path',
    why: 'Shortest hop counts on a service or lineage graph tell you how far a bad record can travel before a pipeline stops it.',
    statement: `There are n services numbered 0 to n-1. edges lists undirected links [a, b]. Return the fewest number of links on a path from from to to. Return 0 when from and to are the same service. Return -1 when no path exists.

Input: n is an integer, edges is an array of [a, b] pairs, from and to are service numbers.
Output: an integer.
Constraints: 1 <= n <= 10^4; 0 <= edges.length <= 10^4; there are no self-loops or duplicate edges.`,
    fn: 'shortestHops',
    starter: `function shortestHops(n: number, edges: [number, number][], from: number, to: number): number {
  throw new Error('not implemented')
}`,
    examples: `shortestHops(5, [[0, 1], [1, 2], [2, 3], [0, 4], [4, 3]], 0, 3) // 2
shortestHops(3, [[0, 1]], 0, 2) // -1`,
    edgeCases: [
      'from equal to to returns 0',
      'A disconnected target returns -1',
      'Edges given in either direction work',
      'A single service with no edges returns 0 for itself',
    ],
    complexity: 'Time O(n + m), space O(n + m).',
    hints: [
      'In an unweighted graph, breadth-first search finds shortest hop counts.',
      'Build an adjacency list in both directions, then expand a queue level by level.',
      'Record the distance when you first reach a node. Stop as soon as to gets a distance.',
    ],
    tests: [
      { args: [5, [[0, 1], [1, 2], [2, 3], [0, 4], [4, 3]], 0, 3], expected: 2 },
      { args: [3, [[0, 1]], 0, 2], expected: -1 },
      { args: [1, [], 0, 0], expected: 0 },
      { args: [4, [[0, 1], [1, 2], [2, 3]], 3, 0], expected: 3 },
      { args: [2, [[0, 1]], 1, 0], expected: 1 },
      { args: [6, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]], 0, 4], expected: 3 },
      { args: [4, [[0, 1], [2, 3]], 0, 3], expected: -1 },
      { args: [5, [[0, 1], [1, 2], [2, 0]], 2, 2], expected: 0 },
      { args: [7, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [0, 6]], 0, 3], expected: 3 },
      { args: [3, [[2, 0], [0, 1]], 1, 2], expected: 2 },
    ],
    solution: `function shortestHops(n: number, edges: [number, number][], from: number, to: number): number {
  const adj: number[][] = Array.from({ length: n }, () => [])
  for (const [a, b] of edges) {
    adj[a].push(b)
    adj[b].push(a)
  }
  const dist = new Array<number>(n).fill(-1)
  dist[from] = 0
  const queue = [from]
  for (let head = 0; head < queue.length; head++) {
    const node = queue[head]
    for (const next of adj[node]) {
      if (dist[next] === -1) {
        dist[next] = dist[node] + 1
        queue.push(next)
      }
    }
  }
  return dist[to]
}`,
    explanation: `Breadth-first search explores nodes in order of their hop count from the source, so the first time a node is reached is along a shortest path. The adjacency list stores each undirected edge in both directions. The distance array starts at -1, meaning unvisited, and the source is set to 0. Each dequeued node offers its unvisited neighbours a distance one larger, and they join the queue at the back. Because the queue is processed in order, distances never need correcting. The answer is the stored distance for to, which stays -1 when the target is unreachable. Each node and each edge is handled once.`,
    alternatives: `- Depth-first search with a visited set: finds a path, not the shortest one, unless you track depth and keep the minimum. Time O(n + m), but the result is not the fewest hops.
- Bidirectional BFS: expand from both ends and stop when the frontiers meet. Time close to O(b^(d/2)) on large sparse graphs, more code.
- Plain BFS (this solution): Time O(n + m), space O(n + m). It is the standard answer for unweighted shortest paths.`,
    roadmap: 'coding-interview',
  },
]
