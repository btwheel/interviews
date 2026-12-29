import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'heaps',
  title: 'Heaps and priority queues',
  phase: 3,
  icon: 'heap',
  prereqs: ['binary-trees', 'sorting'],
  summary: 'A complete binary tree stored in an array where the top is always the smallest (or largest) item, so you can take it out in O(log n).',
  why: 'Many questions ask for "the next most urgent item": the biggest stone, the k-th largest value, the closest point, the next task. Sorting everything each time is too slow. A heap keeps just the top item correct at a cheap cost, and it powers Dijkstra, Prim and the merge of many sorted lists in later units.',
  outcomes: [
    'Store a heap in an array and compute the parent and child indexes of any position.',
    'Trace sift up after a push and sift down after a pop on a small example.',
    'Use a heap of size k to find the top k or the k-th largest value in O(n log k).',
    'Use two heaps (a max-heap and a min-heap) to keep a running median.',
    'Write a max-heap in JavaScript by flipping the comparison, and in Python by negating the values.',
  ],
  signals: [
    '"Repeatedly take the largest or smallest item and put new items in": a heap.',
    '"Top k", "k-th largest" or "k closest" in a stream or a big array: a heap of size k.',
    '"Merge many sorted lists" or "smallest item across several sources": a heap of the current heads.',
    '"Running median" or "middle of a growing set": two heaps split at the middle.',
    '"Schedule the most urgent task" or "always pick the cheapest next step": a priority queue.',
    'Sorting the whole input just to get one or a few answers: a heap is usually cheaper.',
  ],
  terms: [
    { term: 'Heap', tr: 'Yığın', meaning: 'A complete binary tree where every parent is smaller than its children (min-heap) or bigger than its children (max-heap). The root is always the extreme value.' },
    { term: 'Priority queue', tr: 'Öncelik kuyruğu', meaning: 'An abstract container where you push items and always pop the one with the highest priority. A heap is the usual way to build one.' },
    { term: 'Complete binary tree', tr: 'Tam ikili ağaç', meaning: 'A tree where every level is full except possibly the last, which fills from the left. This shape lets a heap live in a plain array with no gaps.' },
    { term: 'Sift up', tr: 'Yukarı süzme', meaning: 'After a push, move the new item up while it is smaller than its parent (for a min-heap), until the heap property holds again.' },
    { term: 'Sift down', tr: 'Aşağı süzme', meaning: 'After a pop, move the item that replaced the root down, swapping with its smaller child, until the heap property holds again.' },
    { term: 'Heapify', tr: 'Yığınlaştırma', meaning: 'Turn an unordered array into a heap in O(n) by sifting down from the middle to the start.' },
    { term: 'Top k', tr: 'İlk k', meaning: 'The k best items under some order. A size-k heap keeps only those while you scan the input once.' },
    { term: 'Two heaps', tr: 'İki yığın', meaning: 'A max-heap for the smaller half and a min-heap for the bigger half. Their tops sit next to the median.' },
  ],
  template: {
    title: 'Min-heap of size k: keep the k largest seen so far',
    js: String.raw`// A min-heap of size k keeps the k largest values seen so far.
// Its top is the k-th largest.
function kthLargest(nums, k) {
  const heap = new Heap((a, b) => a - b)   // min-heap
  for (const x of nums) {
    heap.push(x)
    if (heap.size > k) heap.pop()          // drop the smallest
  }
  return heap.peek()
}

// Max-heap: flip the comparison
const maxHeap = new Heap((a, b) => b - a)`,
    py: String.raw`# heapq is a min-heap. The top k largest values stay in a size-k heap.
def kth_largest(nums, k):
    heap = []
    for x in nums:
        heappush(heap, x)
        if len(heap) > k:
            heappop(heap)                  # drop the smallest
    return heap[0]

# Max-heap: push -x and read back -x`,
  },
  complexity: [
    { op: 'Push or pop (sift up or down)', time: 'O(log n)', space: 'O(1)' },
    { op: 'Peek at the top', time: 'O(1)', space: 'O(1)' },
    { op: 'Heapify an array of n items', time: 'O(n)', space: 'O(1)' },
    { op: 'Top k of n items with a size-k heap', time: 'O(n log k)', space: 'O(k)' },
    { op: 'Heap sort of n items', time: 'O(n log n)', space: 'O(1)' },
    { op: 'Running median, one add (two heaps)', time: 'O(log n)', space: 'O(n)' },
  ],
  resources: [
    { kind: 'interactive', title: 'Heap visualisation', url: 'https://visualgo.net/en/heap', source: 'VisuAlgo', why: 'Push and pop values and watch sift up and sift down move through the tree and the array.', minutes: 15 },
    { kind: 'article', title: 'Heap (data structure)', url: 'https://en.wikipedia.org/wiki/Heap_(data_structure)', source: 'Wikipedia', why: 'The array index formulas, the heap property and the O(n) heapify argument.', minutes: 12 },
    { kind: 'docs', title: 'heapq: heap queue algorithm', url: 'https://docs.python.org/3/library/heapq.html', source: 'Python docs', why: 'heappush, heappop, heapify, heappushpop and the trick of negating values for a max-heap.', minutes: 10 },
    { kind: 'course', title: 'Roadmap: heap and priority queue problems', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Practice list from the top-k problems to the running median, in the order most candidates use them.', minutes: 30 },
  ],
  problems: [
    {
      id: 'last-stone-weight',
      title: 'Last Stone Weight',
      difficulty: 'easy',
      pattern: 'Repeated max extraction',
      source: { site: 'LeetCode', slug: 'last-stone-weight' },
      statement: 'You have an array `stones`, where `stones[i]` is the weight of a stone. Each turn, take the two heaviest stones, `x` and `y` with `x <= y`. If they weigh the same, both are destroyed. If not, the lighter one is destroyed and the heavier one is replaced by a stone of weight `y - x`.\n\nKeep going until at most one stone is left. Return its weight, or `0` if none is left.\n\n**Example:** `stones = [2,7,4,1,8,1]` returns `1`.\n\n**Constraints:** `1 <= stones.length <= 30` and `1 <= stones[i] <= 1000`.',
      fn: 'lastStoneWeight',
      params: [{ name: 'stones', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[2, 7, 4, 1, 8, 1]], expected: 1, note: 'the example' },
        { args: [[1]], expected: 1, note: 'a single stone is left as it is' },
        { args: [[2, 2]], expected: 0, note: 'equal stones both vanish' },
        { args: [[1, 3]], expected: 2 },
        { args: [[5, 5, 5]], expected: 5, note: 'one pair vanishes, one stone is left' },
        { args: [[10, 4, 2, 10]], expected: 2, note: 'two pairs of equal and unequal stones' },
      ],
      hints: [
        'Each turn needs the two biggest values. Which structure gives you the biggest value quickly after you change it?',
        'Use a max-heap. Pop two, push back their difference if they differ, and stop when one item is left.',
      ],
      solution: {
        js: String.raw`function lastStoneWeight(stones) {
  const heap = new Heap((a, b) => b - a)
  for (const s of stones) heap.push(s)
  while (heap.size > 1) {
    const y = heap.pop()
    const x = heap.pop()
    if (y !== x) heap.push(y - x)
  }
  return heap.isEmpty() ? 0 : heap.peek()
}`,
        py: String.raw`def lastStoneWeight(stones):
    heap = [-s for s in stones]
    heapify(heap)
    while len(heap) > 1:
        y = -heappop(heap)
        x = -heappop(heap)
        if y != x:
            heappush(heap, -(y - x))
    return -heap[0] if heap else 0`,
      },
      explanation: 'Each smash removes one or two stones and adds at most one, so there are at most n rounds. Every round needs the two heaviest stones, which a max-heap gives in O(log n). Python has only a min-heap, so store negated weights: the smallest negative is the heaviest stone. Sorting once and re-sorting after each change would cost more.',
      complexity: { time: 'O(n log n)', space: 'O(n)' },
    },
    {
      id: 'kth-largest-element-in-a-stream',
      title: 'Kth Largest Element in a Stream',
      difficulty: 'easy',
      pattern: 'Size-k min-heap',
      source: { site: 'LeetCode', slug: 'kth-largest-element-in-a-stream' },
      lists: ['neetcode150'],
      statement: 'Design a class `KthLargest` that keeps track of the k-th largest value in a stream.\n\n- `new KthLargest(k, nums)` starts with the integers in `nums`.\n- `add(val)` adds `val` to the stream and returns the k-th largest value so far.\n\nThe tests call the methods in order and compare every return value. In Python the class is `KthLargest`, with the methods `__init__` and `add`.\n\n**Constraints:** `1 <= k <= 10^4`, and `add` is called only when at least `k` values are in the stream.',
      kind: 'class',
      fn: 'KthLargest',
      params: [{ name: 'k', type: 'number' }, { name: 'nums', type: 'number[]' }],
      methods: [{ name: 'add', params: [{ name: 'val', type: 'number' }], returns: 'number' }],
      returns: 'any',
      tests: [
        { args: [['KthLargest', 'add', 'add', 'add', 'add', 'add'], [[3, [4, 5, 8, 2]], [3], [5], [10], [9], [4]]], expected: [null, 4, 5, 5, 8, 8] },
        { args: [['KthLargest', 'add', 'add', 'add', 'add', 'add'], [[1, []], [-3], [-2], [-4], [0], [4]]], expected: [null, -3, -2, -2, 0, 4], note: 'starts empty, k = 1 is the maximum' },
        { args: [['KthLargest', 'add', 'add', 'add', 'add', 'add'], [[2, [0]], [-1], [1], [-2], [-4], [3]]], expected: [null, -1, 0, 0, 0, 1], note: 'negative values' },
        { args: [['KthLargest', 'add', 'add', 'add'], [[3, [1, 1, 1]], [1], [2], [0]]], expected: [null, 1, 1, 1], note: 'duplicates' },
        { args: [['KthLargest', 'add', 'add', 'add'], [[4, [10, 20, 30, 40, 50]], [25], [5], [60]]], expected: [null, 25, 25, 30], note: 'small values never enter the top k' },
        { args: [['KthLargest', 'add', 'add'], [[1, [7]], [7], [8]]], expected: [null, 7, 8], note: 'duplicate maximum' },
      ],
      hints: [
        'The k-th largest only depends on the k biggest values. Do you need to keep the other values at all?',
        'Keep a min-heap of exactly k values. Its top is the smallest of the k biggest, which is the answer. A new value only matters if it beats that top.',
      ],
      solution: {
        js: String.raw`class KthLargest {
  constructor(k, nums) {
    this.k = k
    this.heap = new Heap((a, b) => a - b)
    for (const x of nums) this.add(x)
  }
  add(val) {
    if (this.heap.size < this.k) this.heap.push(val)
    else if (val > this.heap.peek()) { this.heap.pop(); this.heap.push(val) }
    return this.heap.peek()
  }
}`,
        py: String.raw`class KthLargest:
    def __init__(self, k, nums):
        self.k = k
        self.heap = []
        for x in nums:
            self.add(x)

    def add(self, val):
        if len(self.heap) < self.k:
            heappush(self.heap, val)
        elif val > self.heap[0]:
            heappushpop(self.heap, val)
        return self.heap[0]`,
      },
      explanation: 'A heap of size k holds the k biggest values seen so far, and its top is the smallest of them, which is exactly the k-th largest. A new value smaller than that top cannot change the answer, so it is ignored in O(1). A value bigger than the top replaces it, which costs O(log k). The heap never grows past k, so memory stays O(k) however long the stream is.',
      complexity: { time: 'O(n log k) for n adds, O(log k) per add', space: 'O(k)' },
    },
    {
      id: 'kth-largest-element-in-an-array',
      title: 'Kth Largest Element in an Array',
      difficulty: 'medium',
      pattern: 'Size-k min-heap',
      source: { site: 'LeetCode', slug: 'kth-largest-element-in-an-array' },
      lists: ['neetcode150', 'top150'],
      statement: 'Given an integer array `nums` and an integer `k`, return the k-th largest element in the array. Count duplicates separately: the 2nd largest of `[3,3,1]` is `3`.\n\n**Example:** `nums = [3,2,1,5,6,4], k = 2` returns `5`.\n\n**Constraints:** `1 <= k <= nums.length <= 10^5`.',
      fn: 'findKthLargest',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[3, 2, 1, 5, 6, 4], 2], expected: 5, note: 'the example' },
        { args: [[3, 2, 3, 1, 2, 4, 5, 5, 6], 4], expected: 4, note: 'duplicates count separately' },
        { args: [[1], 1], expected: 1, note: 'single element' },
        { args: [[7, 7, 7, 7], 3], expected: 7, note: 'all equal' },
        { args: [[-1, -5, -3], 1], expected: -1, note: 'negative values' },
        { args: [[5, 4, 3, 2, 1], 5], expected: 1, note: 'k equals the length' },
        { args: [[1, 2, 3, 4, 5], 1], expected: 5, note: 'the largest value' },
      ],
      hints: [
        'Sorting in descending order and reading index k - 1 works. Can you get the same answer while keeping only k values?',
        'Keep a min-heap of size k while you scan. After the scan, its top is the k-th largest.',
      ],
      solution: {
        js: String.raw`function findKthLargest(nums, k) {
  const heap = new Heap((a, b) => a - b)
  for (const x of nums) {
    heap.push(x)
    if (heap.size > k) heap.pop()
  }
  return heap.peek()
}`,
        py: String.raw`def findKthLargest(nums, k):
    heap = []
    for x in nums:
        heappush(heap, x)
        if len(heap) > k:
            heappop(heap)
    return heap[0]`,
      },
      explanation: 'The heap works like the stream version, but over a whole array. Every value is pushed, and the smallest is dropped whenever the heap has k + 1 values. After the scan the heap holds the k largest values with the k-th largest on top. Sorting takes O(n log n); this is O(n log k), which matters when k is small. Quickselect is O(n) on average and is covered in the sorting unit.',
      complexity: { time: 'O(n log k)', space: 'O(k)' },
    },
    {
      id: 'k-closest-points-to-origin',
      title: 'K Closest Points to Origin',
      difficulty: 'medium',
      pattern: 'Size-k max-heap by distance',
      source: { site: 'LeetCode', slug: 'k-closest-points-to-origin' },
      lists: ['blind75', 'neetcode150', 'grind75'],
      statement: 'You get an array `points`, where `points[i] = [x, y]` is a point on the plane. Return the `k` points closest to the origin `(0, 0)`. The distance is the usual Euclidean distance, but you can compare squared distances to avoid a square root.\n\nYou may return the answer in any order.\n\n**Example:** `points = [[1,3],[-2,2]], k = 1` returns `[[-2,2]]`, because its squared distance is 8 and the other is 10.\n\n**Constraints:** `1 <= k <= points.length <= 10^4`, and no two points at the cut-off distance tie.',
      fn: 'kClosest',
      params: [{ name: 'points', type: 'number[][]' }, { name: 'k', type: 'number' }],
      returns: 'number[][]',
      compare: 'unordered',
      tests: [
        { args: [[[1, 3], [-2, 2]], 1], expected: [[-2, 2]], note: 'the example' },
        { args: [[[3, 3], [5, -1], [-2, 4]], 2], expected: [[3, 3], [-2, 4]] },
        { args: [[[0, 0]], 1], expected: [[0, 0]], note: 'the origin itself' },
        { args: [[[1, 1], [2, 2], [3, 3]], 2], expected: [[1, 1], [2, 2]] },
        { args: [[[-1, 0], [0, 2], [3, 3]], 1], expected: [[-1, 0]], note: 'negative coordinates' },
        { args: [[[2, -2], [-3, 1], [1, 1], [0, 4]], 3], expected: [[1, 1], [2, -2], [-3, 1]], note: 'k larger than one group' },
      ],
      hints: [
        'Use x * x + y * y as the distance. The square root does not change which points are closest.',
        'Keep a max-heap of size k by distance. Its top is the farthest of the current k, so pop it when a closer point arrives.',
      ],
      solution: {
        js: String.raw`function kClosest(points, k) {
  const dist = (p) => p[0] * p[0] + p[1] * p[1]
  const heap = new Heap((a, b) => dist(b) - dist(a))
  for (const p of points) {
    heap.push(p)
    if (heap.size > k) heap.pop()
  }
  const out = []
  while (!heap.isEmpty()) out.push(heap.pop())
  return out
}`,
        py: String.raw`def kClosest(points, k):
    heap = []
    for x, y in points:
        heappush(heap, (-(x * x + y * y), x, y))
        if len(heap) > k:
            heappop(heap)
    return [[x, y] for _, x, y in heap]`,
      },
      explanation: 'Sorting by distance costs O(n log n). A max-heap of size k keeps the k closest points: the top is the farthest of them, so any point that is closer replaces it. The Python tuple starts with the negated squared distance, which turns the min-heap into a max-heap on distance. The order of the output does not matter, which is why the tests use unordered comparison.',
      complexity: { time: 'O(n log k)', space: 'O(k)' },
    },
    {
      id: 'top-k-frequent-words',
      title: 'Top K Frequent Words',
      difficulty: 'medium',
      pattern: 'Frequency count and size-k heap',
      source: { site: 'LeetCode', slug: 'top-k-frequent-words' },
      statement: 'Given an array of strings `words` and an integer `k`, return the `k` most frequent words. Sort the answer by frequency from highest to lowest. Words with the same frequency are sorted in lexicographic (alphabetical) order.\n\n**Example:** `words = ["i","love","leetcode","i","love","coding"], k = 2` returns `["i","love"]`, because "i" and "love" appear twice and "i" comes first alphabetically.\n\n**Constraints:** `1 <= words.length <= 500`, and words are lowercase.',
      fn: 'topKFrequent',
      params: [{ name: 'words', type: 'string[]' }, { name: 'k', type: 'number' }],
      returns: 'string[]',
      tests: [
        { args: [['i', 'love', 'leetcode', 'i', 'love', 'coding'], 2], expected: ['i', 'love'], note: 'the example: a tie broken alphabetically' },
        { args: [['the', 'day', 'is', 'sunny', 'the', 'the', 'the', 'sunny', 'is', 'is'], 4], expected: ['the', 'is', 'sunny', 'day'], note: 'sorted by frequency' },
        { args: [['a'], 1], expected: ['a'], note: 'single word' },
        { args: [['b', 'a', 'c', 'a', 'b', 'c'], 3], expected: ['a', 'b', 'c'], note: 'all frequencies tie' },
        { args: [['x', 'y', 'x', 'z', 'z', 'z'], 2], expected: ['z', 'x'], note: 'the most frequent comes first' },
        { args: [['aaa', 'aa', 'a'], 1], expected: ['a'], note: 'all counts are 1, so alphabetical order decides' },
      ],
      hints: [
        'Count each word with a Map first. Then you have pairs of (word, count) and need the top k by a two-part order.',
        'Use a min-heap of size k whose top is the worst word kept so far: lowest count, and for equal counts the one that comes later alphabetically.',
      ],
      solution: {
        js: String.raw`function topKFrequent(words, k) {
  const count = new Map()
  for (const w of words) count.set(w, (count.get(w) ?? 0) + 1)
  const worstFirst = (a, b) => a[1] - b[1] || (a[0] < b[0] ? 1 : a[0] > b[0] ? -1 : 0)
  const heap = new Heap(worstFirst)
  for (const entry of count) {
    heap.push(entry)
    if (heap.size > k) heap.pop()
  }
  const out = []
  while (!heap.isEmpty()) out.push(heap.pop()[0])
  return out.reverse()
}`,
        py: String.raw`def topKFrequent(words, k):
    count = Counter(words)
    return nsmallest(k, count, key=lambda w: (-count[w], w))`,
      },
      explanation: 'Counting takes O(n). The order is two-part: higher count first, then alphabetical. In JavaScript a size-k heap keeps the best k seen, with the worst of them on top so it can be dropped. Popping gives worst first, so the output is reversed. In Python, heapq.nsmallest does the same heap work for you with a key that negates the count. Sorting all distinct words would also pass, at O(m log m) for m distinct words.',
      complexity: { time: 'O(n + m log k) for m distinct words', space: 'O(m)' },
    },
    {
      id: 'task-scheduler',
      title: 'Task Scheduler',
      difficulty: 'medium',
      pattern: 'Greedy rounds with a max-heap',
      source: { site: 'LeetCode', slug: 'task-scheduler' },
      lists: ['neetcode150', 'top150'],
      statement: 'You get a list of CPU tasks, each a single uppercase letter, and a cooldown `n`. Each time unit the CPU runs one task or stays idle. The same task must have at least `n` idle or different-task units between two of its runs.\n\nReturn the minimum number of time units needed to run all tasks.\n\n**Example:** `tasks = ["A","A","A","B","B","B"], n = 2` returns `8`: A B idle A B idle A B.\n\n**Constraints:** `1 <= tasks.length <= 10^4`, `0 <= n <= 100`.',
      fn: 'leastInterval',
      params: [{ name: 'tasks', type: 'string[]' }, { name: 'n', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [['A', 'A', 'A', 'B', 'B', 'B'], 2], expected: 8, note: 'the example' },
        { args: [['A', 'A', 'A', 'B', 'B', 'B'], 0], expected: 6, note: 'no cooldown, no idle time' },
        { args: [['A', 'A', 'A', 'A', 'A', 'A', 'B', 'C', 'D', 'E', 'F', 'G'], 2], expected: 16, note: 'one task dominates the schedule' },
        { args: [['A'], 2], expected: 1, note: 'single task' },
        { args: [['A', 'B', 'C'], 2], expected: 3, note: 'all different, no idle needed' },
        { args: [['A', 'A', 'B', 'B'], 2], expected: 5, note: 'two tasks, one idle slot' },
      ],
      hints: [
        'Think in rounds of n + 1 slots. Which tasks should fill the earliest slots of each round?',
        'Always run the task with the most copies left. Put a max-heap of counts; in each round pop up to n + 1 tasks, then push back the ones with copies left.',
      ],
      solution: {
        js: String.raw`function leastInterval(tasks, n) {
  const count = new Map()
  for (const t of tasks) count.set(t, (count.get(t) ?? 0) + 1)
  const heap = new Heap((a, b) => b - a)
  for (const c of count.values()) heap.push(c)
  let time = 0
  while (!heap.isEmpty()) {
    const round = []
    let slots = 0
    for (; slots < n + 1 && !heap.isEmpty(); slots++) {
      const c = heap.pop()
      if (c > 1) round.push(c - 1)
    }
    for (const c of round) heap.push(c)
    time += heap.isEmpty() ? slots : n + 1
  }
  return time
}`,
        py: String.raw`def leastInterval(tasks, n):
    heap = [-c for c in Counter(tasks).values()]
    heapify(heap)
    time = 0
    while heap:
        round_ = []
        slots = 0
        while slots < n + 1 and heap:
            c = -heappop(heap)
            if c > 1:
                round_.append(-(c - 1))
            slots += 1
        for c in round_:
            heappush(heap, c)
        time += n + 1 if heap else slots
    return time`,
      },
      explanation: 'The most frequent task is the hardest to place, so each round of n + 1 slots starts with the task that has the most copies left. The max-heap gives it in O(log m). A round runs up to n + 1 different tasks; if tasks run out before the round is full, the round ends early and only its used slots count. This greedy rule is optimal: the heaviest task sets the length, and the other tasks fill the gaps for free.',
      complexity: { time: 'O(T log m) with T total slots, m distinct tasks', space: 'O(m)' },
    },
    {
      id: 'merge-k-sorted-lists',
      title: 'Merge k Sorted Lists',
      difficulty: 'hard',
      pattern: 'Heap of list heads',
      source: { site: 'LeetCode', slug: 'merge-k-sorted-lists' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'You get an array `lists` of `k` linked lists, each sorted in ascending order. Merge them into one sorted linked list and return its head.\n\nThe tests give each list as a plain array, such as `[1,4,5]`, and compare the merged result as an array.\n\n**Example:** `lists = [[1,4,5],[1,3,4],[2,6]]` returns `[1,1,2,3,4,4,5,6]`.\n\n**Constraints:** `0 <= k <= 10^4`, and the total number of nodes is at most 10^4.',
      fn: 'mergeKLists',
      params: [{ name: 'lists', type: 'ListNode[]' }],
      returns: 'ListNode',
      tests: [
        { args: [[[1, 4, 5], [1, 3, 4], [2, 6]]], expected: [1, 1, 2, 3, 4, 4, 5, 6], note: 'the example' },
        { args: [[[5], [1]]], expected: [1, 5], note: 'two single-node lists' },
        { args: [[[], [7]]], expected: [7], note: 'one empty list' },
        { args: [[[1]]], expected: [1], note: 'one list is returned unchanged' },
        { args: [[[-2, -1, 5], [], [0]]], expected: [-2, -1, 0, 5], note: 'an empty list in the middle' },
        { args: [[[2], [1, 2, 2], [3]]], expected: [1, 2, 2, 2, 3], note: 'duplicates across lists' },
      ],
      hints: [
        'The smallest unused value is the smallest of the k current heads. Which structure finds the smallest of k items quickly?',
        'Push the head of each non-empty list into a min-heap. Pop the smallest, append it to the result, then push its next node.',
      ],
      solution: {
        js: String.raw`function mergeKLists(lists) {
  const heap = new Heap((a, b) => a.val - b.val)
  for (const node of lists) if (node) heap.push(node)
  const dummy = new ListNode()
  let tail = dummy
  while (!heap.isEmpty()) {
    const node = heap.pop()
    tail.next = node
    tail = node
    if (node.next) heap.push(node.next)
  }
  return dummy.next
}`,
        py: String.raw`def mergeKLists(lists):
    heap = []
    for i, node in enumerate(lists):
        if node is not None:
            heappush(heap, (node.val, i, node))
    dummy = ListNode()
    tail = dummy
    while heap:
        _, i, node = heappop(heap)
        tail.next = node
        tail = node
        if node.next is not None:
            heappush(heap, (node.next.val, i, node.next))
    return dummy.next`,
      },
      explanation: 'The heap never holds more than k nodes, one per list, so every step picks the smallest current head in O(log k). The Python tuple uses the list index as a tie-breaker, because ListNode objects cannot be compared. Merging the lists two at a time is also O(N log k) overall, but the heap version is the one interviewers expect to hear first. The dummy head removes the special case for the first node.',
      complexity: { time: 'O(N log k), N total nodes', space: 'O(k)' },
    },
    {
      id: 'find-median-from-data-stream',
      title: 'Find Median from Data Stream',
      difficulty: 'hard',
      pattern: 'Two heaps around the middle',
      source: { site: 'LeetCode', slug: 'find-median-from-data-stream' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Design a class `MedianFinder` that supports two operations:\n\n- `addNum(num)` adds an integer from the stream.\n- `findMedian()` returns the median of all numbers added so far. The median is the middle value, or the average of the two middle values when the count is even.\n\nIn Python the class has `__init__`, `addNum` and `findMedian`.\n\n**Constraints:** at most 5 * 10^4 calls in total, and `findMedian` is only called after at least one `addNum`.',
      kind: 'class',
      fn: 'MedianFinder',
      params: [],
      methods: [
        { name: 'addNum', params: [{ name: 'num', type: 'number' }], returns: 'void' },
        { name: 'findMedian', params: [], returns: 'number' },
      ],
      returns: 'any',
      compare: 'float',
      tests: [
        { args: [['MedianFinder', 'addNum', 'addNum', 'findMedian', 'addNum', 'findMedian'], [[], [1], [2], [], [3], []]], expected: [null, null, null, 1.5, null, 2], note: 'the example' },
        { args: [['MedianFinder', 'addNum', 'findMedian'], [[], [5], []]], expected: [null, null, 5], note: 'one value' },
        { args: [['MedianFinder', 'addNum', 'addNum', 'findMedian', 'addNum', 'findMedian'], [[], [-1], [-2], [], [-3], []]], expected: [null, null, null, -1.5, null, -2], note: 'negative values' },
        { args: [['MedianFinder', 'addNum', 'addNum', 'addNum', 'findMedian', 'addNum', 'findMedian'], [[], [0], [0], [0], [], [10], []]], expected: [null, null, null, null, 0, null, 0], note: 'duplicates and a large value' },
        { args: [['MedianFinder', 'addNum', 'addNum', 'addNum', 'findMedian', 'addNum', 'findMedian'], [[], [6], [10], [2], [], [7], []]], expected: [null, null, null, null, 6, null, 6.5], note: 'values arrive out of order' },
        { args: [['MedianFinder', 'addNum', 'addNum', 'addNum', 'addNum', 'findMedian'], [[], [4], [1], [3], [2], []]], expected: [null, null, null, null, null, 2.5], note: 'even count' },
      ],
      hints: [
        'The median only needs the values next to the middle. What if the smaller half and the bigger half each lived in a heap?',
        'Keep a max-heap for the smaller half and a min-heap for the bigger half, with the max-heap one value bigger when the count is odd. The median is then at the top of one or both.',
      ],
      solution: {
        js: String.raw`class MedianFinder {
  constructor() {
    this.lo = new Heap((a, b) => b - a)
    this.hi = new Heap((a, b) => a - b)
  }
  addNum(num) {
    this.lo.push(num)
    this.hi.push(this.lo.pop())
    if (this.hi.size > this.lo.size) this.lo.push(this.hi.pop())
  }
  findMedian() {
    if (this.lo.size > this.hi.size) return this.lo.peek()
    return (this.lo.peek() + this.hi.peek()) / 2
  }
}`,
        py: String.raw`class MedianFinder:
    def __init__(self):
        self.lo = []
        self.hi = []

    def addNum(self, num):
        heappush(self.lo, -num)
        heappush(self.hi, -heappop(self.lo))
        if len(self.hi) > len(self.lo):
            heappush(self.lo, -heappop(self.hi))

    def findMedian(self):
        if len(self.lo) > len(self.hi):
            return float(-self.lo[0])
        return (-self.lo[0] + self.hi[0]) / 2`,
      },
      explanation: 'Keep the smaller half in a max-heap (lo) and the bigger half in a min-heap (hi), with lo never smaller than hi in size and at most one bigger. Each addNum pushes into lo, moves lo maximum to hi, then rebalances if hi grew too big. The median is lo top when the counts differ, or the average of both tops when equal. Each call is O(log n); a sorted list with insertion would cost O(n) per insert.',
      complexity: { time: 'O(log n) per addNum, O(1) per findMedian', space: 'O(n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Top K Frequent Elements', slug: 'top-k-frequent-elements', difficulty: 'medium', lists: ['blind75', 'neetcode150', 'grind75', 'top150'] },
    { site: 'LeetCode', title: 'Reorganize String', slug: 'reorganize-string', difficulty: 'medium', lists: ['neetcode150'] },
    { site: 'LeetCode', title: 'Last Stone Weight II', slug: 'last-stone-weight-ii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Furthest Building You Can Reach', slug: 'furthest-building-you-can-reach', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Sort Characters By Frequency', slug: 'sort-characters-by-frequency', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Kth Smallest Element in a Sorted Matrix', slug: 'kth-smallest-element-in-a-sorted-matrix', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Find K Pairs with Smallest Sums', slug: 'find-k-pairs-with-smallest-sums', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Ugly Number II', slug: 'ugly-number-ii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Sliding Window Median', slug: 'sliding-window-median', difficulty: 'hard' },
    { site: 'HackerRank', title: 'Find the Running Median', slug: 'find-the-running-median', difficulty: 'hard', lists: ['hackerrank-kit'] },
  ],
  quiz: [
    { q: 'In a 0-indexed array heap, where are the children of the node at index i?', options: ['i / 2 and i / 2 + 1', '2i + 1 and 2i + 2', 'i + 1 and i + 2', '2i and 2i + 1'], answer: 1, explain: 'A complete binary tree stored level by level places the left child at 2i + 1 and the right child at 2i + 2. The parent of i is (i - 1) / 2 rounded down.' },
    { q: 'What is the time to push one value into a heap with n items?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], answer: 1, explain: 'The new value sifts up at most the height of the tree, which is about log n levels.' },
    { q: 'To find the k-th largest value of a stream using little memory, which heap do you keep?', options: ['A max-heap of all values', 'A min-heap of size k', 'A sorted array of all values', 'A max-heap of size k'], answer: 1, explain: 'A min-heap of size k keeps the k biggest values; its top is the smallest of them, which is the k-th largest. A max-heap of size k would keep the wrong end.' },
    { q: 'Python only has heapq, which is a min-heap. How do you get a max-heap?', options: ['Call heapq.reverse()', 'Store negated values and negate them back when you read', 'Use sorted() before each push', 'Push tuples with the largest first'], answer: 1, explain: 'If you push -x, the smallest negative is the largest x. Negate again when you read the value.' },
    { q: 'A running median uses which pair of heaps?', options: ['Two min-heaps', 'A max-heap for the smaller half and a min-heap for the bigger half', 'Two max-heaps', 'One heap per value'], answer: 1, explain: 'The two tops sit on either side of the middle, so the median is the top of the bigger-count heap or the average of both tops.' },
    { q: 'Which statement about heapify is correct?', options: ['It sorts the array in O(n log n)', 'It turns an unordered array into a heap in O(n)', 'It removes duplicates', 'It only works for max-heaps'], answer: 1, explain: 'Sifting down from the middle to the start costs O(n) in total, because most nodes are near the bottom and move only a few levels.' },
  ],
}
