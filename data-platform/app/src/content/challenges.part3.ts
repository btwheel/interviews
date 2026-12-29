import type { Challenge } from '../types'

export const challengesPart3: Challenge[] = [
  {
    id: 'merge-sorted-partitions',
    title: 'Merge sorted partitions into one stream',
    difficulty: 'hard',
    topic: 'Heaps',
    algorithm: 'k-way merge with a min-heap',
    why: 'Merging sorted partition files without loading them all is the core of external sorts and of compaction in log-structured stores.',
    statement: `partitions is a list of sorted ascending arrays. Merge them into one sorted array that contains every value. Keep duplicates.

Use a heap of the current head of each partition, so that the merge does not sort the full output again.

Input: partitions is an array of sorted integer arrays.
Output: one sorted integer array.
Constraints: 0 <= partitions.length <= 16; the total number of values is at most 10^4; values are in [-10^9, 10^9].`,
    fn: 'mergeSortedPartitions',
    starter: `function mergeSortedPartitions(partitions: number[][]): number[] {
  throw new Error('not implemented')
}`,
    examples: `mergeSortedPartitions([[1, 4, 7], [2, 5, 8], [3, 6, 9]]) // [1, 2, 3, 4, 5, 6, 7, 8, 9]
mergeSortedPartitions([[], [0, 3]]) // [0, 3]`,
    edgeCases: [
      'No partitions returns []',
      'Empty partitions are skipped',
      'A single partition is returned as is',
      'Duplicate values across partitions all appear',
    ],
    complexity: 'Time O(N log k) for N total values and k partitions, space O(k) for the heap.',
    hints: [
      'Only the head of each partition can be the next smallest value.',
      'Put one entry per non-empty partition into a min-heap: value, partition index, position.',
      'Pop the smallest, emit it, then push the next value from the same partition.',
    ],
    tests: [
      { args: [[[1, 4, 7], [2, 5, 8], [3, 6, 9]]], expected: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
      { args: [[]], expected: [] },
      { args: [[[]]], expected: [] },
      { args: [[[1]]], expected: [1] },
      { args: [[[2, 2], [2, 2], [1]]], expected: [1, 2, 2, 2, 2] },
      { args: [[[1, 3, 5], []]], expected: [1, 3, 5] },
      { args: [[[10, 20], [5, 15], [1, 30]]], expected: [1, 5, 10, 15, 20, 30] },
      { args: [[[-3, 0, 2], [-5, -1]]], expected: [-5, -3, -1, 0, 2] },
      { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9], [0]]], expected: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] },
      { args: [[[5, 6, 7], [1, 2], [3, 4]]], expected: [1, 2, 3, 4, 5, 6, 7] },
      { args: [[[1, 1, 1], [1, 1]]], expected: [1, 1, 1, 1, 1] },
      { args: [[[0, 100], [50], [25, 75]]], expected: [0, 25, 50, 75, 100] },
    ],
    solution: `function mergeSortedPartitions(partitions: number[][]): number[] {
  type Entry = [number, number, number]
  const heap: Entry[] = []
  const less = (a: Entry, b: Entry) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1])
  const swap = (i: number, j: number) => {
    const t = heap[i]
    heap[i] = heap[j]
    heap[j] = t
  }
  const push = (item: Entry) => {
    heap.push(item)
    let i = heap.length - 1
    while (i > 0 && less(heap[i], heap[(i - 1) >> 1])) {
      swap(i, (i - 1) >> 1)
      i = (i - 1) >> 1
    }
  }
  const pop = () => {
    const top = heap[0]
    const last = heap.pop() as Entry
    if (heap.length > 0) {
      heap[0] = last
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        const r = l + 1
        let m = i
        if (l < heap.length && less(heap[l], heap[m])) m = l
        if (r < heap.length && less(heap[r], heap[m])) m = r
        if (m === i) break
        swap(i, m)
        i = m
      }
    }
    return top
  }
  partitions.forEach((p, idx) => {
    if (p.length > 0) push([p[0], idx, 0])
  })
  const out: number[] = []
  while (heap.length > 0) {
    const [value, list, pos] = pop()
    out.push(value)
    if (pos + 1 < partitions[list].length) push([partitions[list][pos + 1], list, pos + 1])
  }
  return out
}`,
    explanation: `The heap holds one entry per partition: its current head, the partition index, and the position inside it. The smallest entry in the heap is the smallest value not yet emitted, because each partition is sorted and only its head is a candidate. Popping that entry emits its value, and the same partition then contributes its next value. The partition index breaks ties so that the ordering is total. Each of the N values is pushed and popped once, and each operation costs O(log k) on a heap of at most k entries. The output is built in order, so no final sort is needed.`,
    alternatives: `- Concatenate and sort: join all partitions and sort the result. Time O(N log N), space O(N). Correct and short, and often fast in practice, but it ignores that the inputs are already sorted.
- Pairwise merging: merge partitions two at a time, like merge sort. Time O(N log k), space O(N). Same bound, but it copies data at each level.
- Min-heap of heads (this solution): Time O(N log k), space O(k) beyond the output. It fits streaming, because the partitions can be read lazily.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'running-median-price-ticks',
    title: 'Running median of price ticks',
    difficulty: 'hard',
    topic: 'Heaps',
    algorithm: 'Two heaps for a running median',
    why: 'Keeping a median over a live tick stream without resorting every time is how monitoring jobs track a robust price level.',
    statement: `prices is a sequence of price ticks. After each tick, return the median of all ticks seen so far. For an even count, the median is the mean of the two middle values.

Input: prices is an integer array.
Output: an array of numbers, one median per tick, in order.
Constraints: 0 <= prices.length <= 10^4; -10^5 <= prices[i] <= 10^5.`,
    fn: 'runningMedian',
    starter: `function runningMedian(prices: number[]): number[] {
  throw new Error('not implemented')
}`,
    examples: `runningMedian([2, 1, 5, 7, 2, 0, 5]) // [2, 1.5, 2, 3.5, 2, 2, 2]
runningMedian([1, 2]) // [1, 1.5]
runningMedian([]) // []`,
    edgeCases: [
      'An empty sequence returns []',
      'One tick returns that tick',
      'Repeated values keep the median at that value',
      'Decreasing and increasing sequences both balance correctly',
    ],
    complexity: 'Time O(n log n), space O(n).',
    hints: [
      'Split the seen values into a lower half and an upper half of nearly equal size.',
      'Keep the lower half in a max-heap and the upper half in a min-heap. The middle values are their tops.',
      'After each insert, move one element between the heaps if the sizes differ by more than one.',
    ],
    tests: [
      { args: [[5]], expected: [5] },
      { args: [[]], expected: [] },
      { args: [[1, 2]], expected: [1, 1.5] },
      { args: [[2, 1, 5, 7, 2, 0, 5]], expected: [2, 1.5, 2, 3.5, 2, 2, 2] },
      { args: [[3, 3, 3]], expected: [3, 3, 3] },
      { args: [[10, 20, 30, 40]], expected: [10, 15, 20, 25] },
      { args: [[4, 3, 2, 1]], expected: [4, 3.5, 3, 2.5] },
      { args: [[-1, -2, -3]], expected: [-1, -1.5, -2] },
      { args: [[1, 1000, 2, 999]], expected: [1, 500.5, 2, 500.5] },
      { args: [[7, 1, 8, 2, 9, 3]], expected: [7, 4, 7, 4.5, 7, 5] },
      { args: [[0, 0, 0, 0]], expected: [0, 0, 0, 0] },
    ],
    solution: `function runningMedian(prices: number[]): number[] {
  const lo: number[] = []
  const hi: number[] = []
  const push = (heap: number[], value: number) => {
    heap.push(value)
    let i = heap.length - 1
    while (i > 0) {
      const p = (i - 1) >> 1
      if (heap[p] <= heap[i]) break
      const t = heap[p]
      heap[p] = heap[i]
      heap[i] = t
      i = p
    }
  }
  const pop = (heap: number[]) => {
    const top = heap[0]
    const last = heap.pop() as number
    if (heap.length > 0) {
      heap[0] = last
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        const r = l + 1
        let m = i
        if (l < heap.length && heap[l] < heap[m]) m = l
        if (r < heap.length && heap[r] < heap[m]) m = r
        if (m === i) break
        const t = heap[m]
        heap[m] = heap[i]
        heap[i] = t
        i = m
      }
    }
    return top
  }
  const out: number[] = []
  for (const price of prices) {
    if (lo.length === 0 || price <= -lo[0]) push(lo, -price)
    else push(hi, price)
    if (lo.length > hi.length + 1) push(hi, -pop(lo))
    else if (hi.length > lo.length) push(lo, -pop(hi))
    out.push(lo.length > hi.length ? -lo[0] : (-lo[0] + hi[0]) / 2)
  }
  return out
}`,
    explanation: `The lower half lives in a max-heap, stored as negated values in a min-heap, and the upper half in a min-heap. Every value in the lower half is at most every value in the upper half. A new tick goes to the lower half if it is not above its top, otherwise to the upper half. Then the sizes are rebalanced so the lower half has either the same size as the upper half or one more element. If the lower half has one more element, its top is the median. If the sizes are equal, the median is the mean of the two tops. Each tick costs O(log n) for its push and at most one move between heaps.`,
    alternatives: `- Sort after each tick: insert into a sorted array and read the middle. Time O(n^2) with splicing, space O(n). Short to write and fast enough for small streams.
- Binary-search insertion into a sorted array: find the insertion index with binary search, then splice. Time O(n) per tick because of the shift, space O(n).
- Two heaps (this solution): Time O(n log n), space O(n). It is the standard streaming answer.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'dedup-idempotency-key',
    title: 'Drop duplicate events by idempotency key',
    difficulty: 'easy',
    topic: 'Hash sets and delivery semantics',
    algorithm: 'Keep first occurrence with a set',
    why: 'At-least-once delivery means every consumer must drop repeats by key, or a retried payment event is applied twice.',
    statement: `Events can arrive more than once because the producer retries. Each event has an idempotency key. Keep only the first event for each key, in the original order, and drop later events with the same key even when their value differs.

Input: events is an array of objects with a string key and a number value.
Output: the kept events in input order.
Constraints: 0 <= events.length <= 10^4; keys are strings of up to 64 characters, and the empty string is a valid key.`,
    fn: 'dedupByIdempotencyKey',
    starter: `function dedupByIdempotencyKey(events: { key: string; value: number }[]): { key: string; value: number }[] {
  throw new Error('not implemented')
}`,
    examples: `dedupByIdempotencyKey([
  { key: 't1', value: 100 },
  { key: 't2', value: 50 },
  { key: 't1', value: 999 },
]) // [{ key: 't1', value: 100 }, { key: 't2', value: 50 }]`,
    edgeCases: [
      'An empty list returns []',
      'A key that repeats with a different value keeps the first value',
      'Keys are case sensitive',
      'The empty string is a normal key',
    ],
    complexity: 'Time O(n), space O(n).',
    hints: [
      'Ask whether you have seen this key before.',
      'A Set of keys answers that question in constant time.',
      'Add the key the first time you see it, and skip the event on every later copy.',
    ],
    tests: [
      { args: [[{ key: 't1', value: 100 }, { key: 't2', value: 50 }, { key: 't1', value: 999 }]], expected: [{ key: 't1', value: 100 }, { key: 't2', value: 50 }] },
      { args: [[]], expected: [] },
      { args: [[{ key: 'a', value: 1 }]], expected: [{ key: 'a', value: 1 }] },
      { args: [[{ key: 'a', value: 1 }, { key: 'a', value: 1 }, { key: 'a', value: 1 }]], expected: [{ key: 'a', value: 1 }] },
      { args: [[{ key: 'x', value: 2 }, { key: 'y', value: 3 }, { key: 'x', value: 2 }, { key: 'z', value: 4 }, { key: 'y', value: 9 }]], expected: [{ key: 'x', value: 2 }, { key: 'y', value: 3 }, { key: 'z', value: 4 }] },
      { args: [[{ key: '', value: 0 }, { key: '', value: 1 }]], expected: [{ key: '', value: 0 }] },
      { args: [[{ key: 'K', value: 1 }, { key: 'k', value: 2 }]], expected: [{ key: 'K', value: 1 }, { key: 'k', value: 2 }] },
      { args: [[{ key: 'ord-1', value: 10 }, { key: 'ord-2', value: 20 }, { key: 'ord-3', value: 30 }, { key: 'ord-2', value: 20 }, { key: 'ord-1', value: 10 }]], expected: [{ key: 'ord-1', value: 10 }, { key: 'ord-2', value: 20 }, { key: 'ord-3', value: 30 }] },
      { args: [[{ key: 'p', value: 7 }, { key: 'p', value: 8 }, { key: 'q', value: 7 }]], expected: [{ key: 'p', value: 7 }, { key: 'q', value: 7 }] },
    ],
    solution: `function dedupByIdempotencyKey(events: { key: string; value: number }[]): { key: string; value: number }[] {
  const seen = new Set<string>()
  const out: { key: string; value: number }[] = []
  for (const event of events) {
    if (seen.has(event.key)) continue
    seen.add(event.key)
    out.push(event)
  }
  return out
}`,
    explanation: `An idempotency key identifies one logical event, so the first delivery is the one to apply and every retry is a no-op. The set records keys that have already been kept. For each event the code checks membership first: a hit means a duplicate, which is skipped, regardless of its value, because the first copy wins. A miss records the key and keeps the event. Input order is preserved because the output is built during the scan. In a real consumer the set would be backed by a store with a retention window, but the in-memory version shows the rule.`,
    alternatives: `- Pairwise comparison: for each event, scan the earlier kept events for its key. Time O(n^2), space O(n). Fine for a short batch.
- Group by key, then take the first of each group: build a map of arrays and keep index 0. Time O(n), space O(n), same result with more allocation.
- Set of seen keys (this solution): Time O(n), space O(n). The retention question is the real design choice: an unbounded set grows forever in production.`,
    roadmap: 'delivery-semantics',
  },
  {
    id: 'sessionize-clicks-gap',
    title: 'Sessionize clicks by inactivity gap',
    difficulty: 'hard',
    topic: 'Sorting and grouping',
    algorithm: 'Group by user, sort by time, split on gap',
    why: 'Splitting a user stream into sessions on an inactivity gap is the windowing pattern behind every session metric in a streaming job.',
    statement: `events is a list of [userId, epochSeconds] click events, not sorted. A user's events form sessions. A new session starts when the gap between two consecutive events of the same user is strictly greater than gap seconds. The first event of each user starts session 1.

For each event in the input order, return its session number for that user, starting at 1.

Input: events is an array of [string, number] pairs, gap is a non-negative integer.
Output: an array of session numbers, the same length as events.
Constraints: 0 <= events.length <= 10^4; timestamps are in [0, 10^9]; user ids are non-empty strings.`,
    fn: 'sessionizeClicks',
    starter: `function sessionizeClicks(events: [string, number][], gap: number): number[] {
  throw new Error('not implemented')
}`,
    examples: `sessionizeClicks([['a', 0], ['a', 5], ['a', 20], ['b', 3]], 10) // [1, 1, 2, 1]
sessionizeClicks([['u', 0], ['u', 10]], 10) // [1, 1]`,
    edgeCases: [
      'An empty list returns []',
      'A gap exactly equal to the limit does not start a session',
      'Unsorted input is sorted per user before the split',
      'Events of different users interleave without affecting each other',
    ],
    complexity: 'Time O(n log n), space O(n).',
    hints: [
      'Sessions are per user, so group events by user before anything else.',
      'Within one user, sort by time. Ties keep the input order.',
      'Walk each user in time order. Increase the session number when the gap is greater than the limit, and report it back by input position.',
    ],
    tests: [
      { args: [[['a', 0], ['a', 5], ['a', 20], ['b', 3]], 10], expected: [1, 1, 2, 1] },
      { args: [[], 5], expected: [] },
      { args: [[['u', 100]], 0], expected: [1] },
      { args: [[['u', 0], ['u', 10]], 10], expected: [1, 1] },
      { args: [[['u', 0], ['u', 11]], 10], expected: [1, 2] },
      { args: [[['u', 30], ['u', 0], ['u', 12], ['u', 25]], 10], expected: [3, 1, 2, 3] },
      { args: [[['a', 1], ['b', 1], ['a', 2], ['b', 50], ['a', 3]], 5], expected: [1, 1, 1, 2, 1] },
      { args: [[['x', 5], ['x', 5], ['x', 5]], 0], expected: [1, 1, 1] },
      { args: [[['x', 0], ['x', 1], ['x', 2], ['x', 3]], 0], expected: [1, 2, 3, 4] },
      { args: [[['p', 7], ['q', 7]], 1], expected: [1, 1] },
      { args: [[['m', 0], ['m', 1000], ['m', 2000]], 999], expected: [1, 2, 3] },
    ],
    solution: `function sessionizeClicks(events: [string, number][], gap: number): number[] {
  const order = events.map((_, i) => i).sort((a, b) => {
    const [ua, ta] = events[a]
    const [ub, tb] = events[b]
    if (ua !== ub) return ua < ub ? -1 : 1
    return ta - tb || a - b
  })
  const result = new Array<number>(events.length).fill(0)
  let prevUser: string | undefined
  let prevTs = 0
  let session = 0
  for (const i of order) {
    const [user, ts] = events[i]
    if (user !== prevUser) session = 1
    else if (ts - prevTs > gap) session++
    result[i] = session
    prevUser = user
    prevTs = ts
  }
  return result
}`,
    explanation: `Sorting the indices by user and then by time puts each user's clicks into one contiguous run in time order. Ties in time keep the input order, so the output is deterministic. Walking the sorted indices, the first click of a user resets the session counter to 1. Any later click whose gap to the previous click of the same user is strictly greater than the limit starts a new session. Otherwise it stays in the current one. The session number is written back to the original position, so the result lines up with the input. The sort dominates the cost, and the scan itself is linear.`,
    alternatives: `- Per-user map: group the events into arrays by user, sort each array, and walk it. Time O(n log n), space O(n). It reads more clearly and produces the same answer.
- Streaming state per user: keep the last timestamp and session number per user, processing events in arrival order. Time O(n), space O(users). It is what a real stream processor does, but it needs arrival order to match time order, which the batch input does not guarantee.
- Global sort with a user-first comparator (this solution): Time O(n log n), space O(n). It handles unsorted input and keeps the output in input order.`,
    roadmap: 'kafka-streams',
  },
  {
    id: 'lru-quote-cache',
    title: 'Simulate an LRU cache for price quotes',
    difficulty: 'hard',
    topic: 'Design and hash maps',
    algorithm: 'LRU cache with insertion-ordered map',
    why: 'Bounding a hot quote cache with least-recently-used eviction is a daily design choice for any service that serves prices faster than its store can.',
    statement: `Simulate a least-recently-used cache with a fixed capacity. You get a list of operations in order:

- ['put', key, value] stores or updates the value for key. It counts as a use. If the cache is full and key is new, evict the least recently used key first.
- ['get', key] returns the stored value and marks the key as most recently used. It returns -1 when the key is missing.

When capacity is 0, puts store nothing and every get returns -1.

Return the results of the get operations in order.

Input: capacity is a non-negative integer, ops is an array of operations.
Output: an array of integers, one per get.
Constraints: 0 <= capacity <= 10^4; 0 <= ops.length <= 10^4; keys and values are integers in [0, 10^9].`,
    fn: 'lruCacheSim',
    starter: `function lruCacheSim(capacity: number, ops: [string, number, number?][]): number[] {
  throw new Error('not implemented')
}`,
    examples: `lruCacheSim(2, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['put', 4, 4], ['get', 1], ['get', 3], ['get', 4]])
// [1, -1, -1, 3, 4]`,
    edgeCases: [
      'Capacity 0 stores nothing',
      'A put on an existing key updates the value and does not evict',
      'A get refreshes recency, so the next eviction picks another key',
      'No operations return []',
    ],
    complexity: 'Time O(1) per operation on average, space O(capacity).',
    hints: [
      'You need two things: fast lookup by key, and the order of use.',
      'A Map keeps insertion order. Deleting and re-inserting a key moves it to the end.',
      'The first key of the Map is the least recently used. Evict it with keys().next().',
    ],
    tests: [
      { args: [2, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['put', 4, 4], ['get', 1], ['get', 3], ['get', 4]]], expected: [1, -1, -1, 3, 4] },
      { args: [1, [['put', 1, 10], ['get', 1], ['put', 2, 20], ['get', 1], ['get', 2]]], expected: [10, -1, 20] },
      { args: [0, [['put', 1, 5], ['get', 1]]], expected: [-1] },
      { args: [3, []], expected: [] },
      { args: [2, [['get', 9]]], expected: [-1] },
      { args: [2, [['put', 1, 1], ['put', 1, 2], ['get', 1]]], expected: [2] },
      { args: [2, [['put', 1, 1], ['put', 2, 2], ['put', 1, 3], ['put', 3, 4], ['get', 2], ['get', 1], ['get', 3]]], expected: [-1, 3, 4] },
      { args: [3, [['put', 1, 1], ['put', 2, 2], ['put', 3, 3], ['get', 1], ['put', 4, 4], ['get', 2], ['get', 3], ['get', 4], ['get', 1]]], expected: [1, -1, 3, 4, 1] },
      { args: [1, [['put', 5, 50], ['put', 6, 60], ['get', 5], ['put', 5, 55], ['get', 6], ['get', 5]]], expected: [-1, -1, 55] },
      { args: [2, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['get', 1], ['put', 3, 3], ['get', 2], ['get', 3]]], expected: [1, 1, -1, 3] },
    ],
    solution: `function lruCacheSim(capacity: number, ops: [string, number, number?][]): number[] {
  const cache = new Map<number, number>()
  const out: number[] = []
  for (const [op, key, value] of ops) {
    if (op === 'get') {
      if (!cache.has(key)) {
        out.push(-1)
        continue
      }
      const v = cache.get(key) as number
      cache.delete(key)
      cache.set(key, v)
      out.push(v)
    } else {
      if (capacity === 0) continue
      cache.delete(key)
      if (cache.size >= capacity) cache.delete(cache.keys().next().value as number)
      cache.set(key, value as number)
    }
  }
  return out
}`,
    explanation: `A Map keeps its keys in insertion order, and that order is the recency order if every use moves the key to the end. A get on a hit deletes and re-inserts the key, which moves it to the back, and returns its value. A put first deletes any existing entry for the key, so an update never triggers an eviction. If the map is still full after that, the first key in iteration order is the least recently used, and it is removed. The new entry is then inserted at the back. A zero capacity skips puts entirely. Each operation is constant time on average, so the whole trace is linear in the number of operations.`,
    alternatives: `- Array of entries with linear search: a list ordered by recency, searched and moved on each access. Time O(capacity) per operation, space O(capacity). Simple, fine for small caches.
- Hash map plus doubly linked list: the textbook design. Time O(1) per operation with explicit node moves, space O(capacity). The Map-based version gets the same bounds using the language's ordering, with far less code.
- Map in insertion order (this solution): Time O(1) average per operation, space O(capacity). It is the shortest correct version in TypeScript.`,
    roadmap: 'coding-interview',
  },
  {
    id: 'tumbling-window-sums',
    title: 'Tumbling window sums per symbol',
    difficulty: 'medium',
    topic: 'Windowed aggregation',
    algorithm: 'Bucket by window start and key',
    why: 'Summing values into fixed, non-overlapping time buckets per key is the basic aggregation of every streaming dashboard and rollup job.',
    statement: `Each event is [timestamp, key, value]. A tumbling window of size seconds splits time into fixed buckets: a timestamp ts belongs to the window that starts at floor(ts / size) * size. Sum the values per window and key.

Return one row per (window, key) pair as [windowStart, key, sum]. Sort rows by windowStart ascending, then by key in code-unit order.

Input: events is an array of [timestamp, key, value], size is a positive integer.
Output: an array of [windowStart, key, sum] rows.
Constraints: 0 <= events.length <= 10^4; timestamps are integers; -10^9 <= timestamp <= 10^9; 1 <= size <= 10^6.`,
    fn: 'tumblingWindowSums',
    starter: `function tumblingWindowSums(events: [number, string, number][], size: number): [number, string, number][] {
  throw new Error('not implemented')
}`,
    examples: `tumblingWindowSums([[1, 'AAPL', 5], [9, 'AAPL', 3], [10, 'AAPL', 7]], 10) // [[0, 'AAPL', 8], [10, 'AAPL', 7]]
tumblingWindowSums([], 5) // []`,
    edgeCases: [
      'An empty list returns []',
      'Timestamps exactly on a boundary start the new window',
      'Negative timestamps use floor, so -1 belongs to the window starting at -size',
      'Keys in the same window are sorted by code-unit order',
    ],
    complexity: 'Time O(n + g log g) for n events and g output rows, space O(g).',
    hints: [
      'The window start is floor(ts / size) * size.',
      'Use the pair (window start, key) as the bucket key. JSON of the pair is a safe string key.',
      'Sort the buckets at the end by window start, then by key.',
    ],
    tests: [
      { args: [[[1, 'AAPL', 5], [9, 'AAPL', 3], [10, 'AAPL', 7], [12, 'MSFT', 2], [3, 'MSFT', 1]], 10], expected: [[0, 'AAPL', 8], [0, 'MSFT', 1], [10, 'AAPL', 7], [10, 'MSFT', 2]] },
      { args: [[], 5], expected: [] },
      { args: [[[0, 'A', 1]], 1], expected: [[0, 'A', 1]] },
      { args: [[[5, 'A', 1], [5, 'A', 2]], 5], expected: [[5, 'A', 3]] },
      { args: [[[4, 'A', 1], [5, 'A', 2]], 5], expected: [[0, 'A', 1], [5, 'A', 2]] },
      { args: [[[7, 'B', 1], [7, 'A', 1]], 10], expected: [[0, 'A', 1], [0, 'B', 1]] },
      { args: [[[0, 'X', 4], [59, 'X', 6], [60, 'X', 1]], 60], expected: [[0, 'X', 10], [60, 'X', 1]] },
      { args: [[[-1, 'N', 2], [0, 'N', 3]], 5], expected: [[-5, 'N', 2], [0, 'N', 3]] },
      { args: [[[100, 'Z', 1], [20, 'Y', 2], [25, 'Y', 3], [21, 'Z', 4]], 10], expected: [[20, 'Y', 5], [20, 'Z', 4], [100, 'Z', 1]] },
      { args: [[[1, 'K', 1], [2, 'K', 1], [3, 'K', 1]], 1], expected: [[1, 'K', 1], [2, 'K', 1], [3, 'K', 1]] },
    ],
    solution: `function tumblingWindowSums(events: [number, string, number][], size: number): [number, string, number][] {
  const acc = new Map<string, [number, string, number]>()
  for (const [ts, key, value] of events) {
    const start = Math.floor(ts / size) * size
    const id = JSON.stringify([start, key])
    const cell = acc.get(id)
    if (cell) cell[2] += value
    else acc.set(id, [start, key, value])
  }
  return [...acc.values()].sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0))
}`,
    explanation: `Each event maps to exactly one window: floor division by the size, then multiplied back, gives the window start even for negative timestamps. The bucket identity is the pair of window start and key. Encoding the pair with JSON avoids collisions when keys contain separator characters. The first event in a bucket creates its row, and later events add to its sum in place. At the end the rows are sorted by window start, then by key in code-unit order, which makes the output deterministic. This is a batch version of what a streaming engine does per window, and the tumbling windows never overlap, so each event contributes to exactly one row.`,
    alternatives: `- Nested maps: a map from window start to a map from key to sum. Time O(n + g log g), space O(g). It avoids JSON encoding and reads as a two-level group-by.
- Sort events, then scan: sort by window start and key, then sum adjacent runs. Time O(n log n), space O(g). Good when the events are already partly ordered.
- Pair-keyed map (this solution): Time O(n + g log g), space O(g). It is the shortest version and handles any key string.`,
    roadmap: 'kafka-streams',
  },
]
