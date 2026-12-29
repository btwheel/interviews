import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'shortest-paths',
  title: 'Shortest paths',
  phase: 4,
  icon: 'route',
  prereqs: ['graph-traversal', 'heaps'],
  summary: 'Find the cheapest way from one place to another when edges have costs: BFS for equal steps, Dijkstra with a heap for non-negative costs, Bellman-Ford when you can afford to relax every edge several times, and Floyd-Warshall for every pair.',
  why: 'Routing, maps, network delay, grids with costs and "fewest transfers" questions all reduce to shortest paths. Dijkstra is the most common answer in interviews, and its heap and lazy deletion reappear in greedy and graph problems.',
  outcomes: [
    'Pick BFS, Dijkstra, Bellman-Ford or Floyd-Warshall from the edge costs and the question asked.',
    'Write Dijkstra with a heap and lazy deletion, and explain why it is wrong for negative edges.',
    'Model a grid as a graph where a move costs the value of the cell you enter, or the change in height.',
    'Handle a limit on the number of edges (k stops) by relaxing one layer at a time.',
  ],
  signals: [
    '"Fewest steps" with every step costing the same: BFS, no heap needed.',
    '"Cheapest / fastest / minimum total cost" with costs of zero or more: Dijkstra with a heap.',
    '"At most k edges" or "at most k stops": Bellman-Ford with k + 1 rounds, copying the array each round.',
    '"Minimise the largest edge or step on the path" (effort, elevation): Dijkstra where the combine step is max, not plus.',
    '"Shortest distance between every pair" with a small n (up to about 400): Floyd-Warshall.',
    'Costs of 0 or 1 only: 0-1 BFS with a deque, faster than Dijkstra.',
  ],
  terms: [
    { term: 'Shortest path', tr: 'En kısa yol', meaning: 'A path between two nodes whose total edge cost is as small as possible.' },
    { term: 'Relax an edge', tr: 'Kenarı gevşetmek', meaning: 'If going through u gives a cheaper way to v than the best known, update v\'s distance and remember the new value.' },
    { term: 'Dijkstra', tr: 'Dijkstra algoritması', meaning: 'Repeatedly take the unvisited node with the smallest known distance, finalise it, and relax its edges. Needs non-negative costs.' },
    { term: 'Lazy deletion', tr: 'Tembel silme', meaning: 'Push a new heap entry on every improvement and skip stale entries when they pop, instead of removing them from the heap.' },
    { term: 'Negative cycle', tr: 'Negatif döngü', meaning: 'A cycle whose total cost is below zero. Shortest paths are undefined if one is reachable, because you can loop forever to lower the cost.' },
    { term: 'Bellman-Ford', tr: 'Bellman-Ford algoritması', meaning: 'Relax every edge n - 1 times. Slower than Dijkstra, but it handles negative edges and limited-length paths.' },
    { term: 'Floyd-Warshall', tr: 'Floyd-Warshall algoritması', meaning: 'Dynamic programming over all pairs: allow each node k in turn as an intermediate stop. Runs in O(n³).' },
    { term: 'Bottleneck path', tr: 'Darboğaz yolu', meaning: 'A path judged by its largest (or smallest) edge rather than the sum. Dijkstra works with max as the combine step.' },
    { term: '0-1 BFS', tr: '0-1 BFS', meaning: 'A BFS over a graph whose edges cost 0 or 1: push zero-cost neighbours to the front of a deque, one-cost neighbours to the back.' },
  ],
  template: {
    title: 'Dijkstra with a heap and lazy deletion',
    js: String.raw`function dijkstra(adj, start) {
  const dist = new Array(adj.length).fill(Infinity)
  dist[start] = 0
  const heap = new Heap((a, b) => a[0] - b[0]) // [distance, node]
  heap.push([0, start])
  while (!heap.isEmpty()) {
    const [d, u] = heap.pop()
    if (d > dist[u]) continue // stale entry: a shorter one was already processed
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w
        heap.push([dist[v], v])
      }
    }
  }
  return dist
}`,
    py: String.raw`def dijkstra(adj, start):
    dist = [float('inf')] * len(adj)
    dist[start] = 0
    heap = [(0, start)]  # (distance, node)
    while heap:
        d, u = heappop(heap)
        if d > dist[u]:
            continue  # stale entry
        for v, w in adj[u]:
            if d + w < dist[v]:
                dist[v] = d + w
                heappush(heap, (dist[v], v))
    return dist`,
  },
  complexity: [
    { op: 'BFS, unit edge costs', time: 'O(V + E)', space: 'O(V)' },
    { op: 'Dijkstra with a binary heap', time: 'O((V + E) log V)', space: 'O(V + E)' },
    { op: '0-1 BFS with a deque', time: 'O(V + E)', space: 'O(V)' },
    { op: 'Bellman-Ford, k + 1 rounds over E edges', time: 'O(k · E)', space: 'O(V)' },
    { op: 'Floyd-Warshall, all pairs', time: 'O(V³)', space: 'O(V²)' },
  ],
  resources: [
    { kind: 'interactive', title: 'Dijkstra visualisation', url: 'https://visualgo.net/en/sssp', source: 'VisuAlgo', why: 'Step through single-source shortest paths and watch the distance table change as each node is settled.', minutes: 15 },
    { kind: 'article', title: 'Dijkstra\'s algorithm', url: 'https://cp-algorithms.com/graph/dijkstra.html', source: 'CP-Algorithms', why: 'Correctness proof, the lazy-deletion version and the reason negative edges break it.', minutes: 20 },
    { kind: 'article', title: 'Shortest path cheatsheet', url: 'https://www.techinterviewhandbook.org/algorithms/graph/', source: 'Tech Interview Handbook', why: 'Quick guide to choosing BFS, Dijkstra, Bellman-Ford or Floyd-Warshall for an interview question.', minutes: 10 },
    { kind: 'video', title: 'Dijkstra\'s Algorithm', url: 'https://www.youtube.com/watch?v=pSqmAO-m7Lk', source: 'Back To Back SWE', why: 'Walks through a small weighted graph with the priority queue shown at every step.', minutes: 15 },
    { kind: 'docs', title: 'heapq', url: 'https://docs.python.org/3/library/heapq.html', source: 'Python docs', why: 'The heap module used by the Python solutions: heappush, heappop and the min-heap convention.', minutes: 8 },
  ],
  problems: [
    {
      id: 'shortest-path-in-binary-matrix',
      title: 'Shortest Path in Binary Matrix',
      difficulty: 'medium',
      pattern: 'BFS on a grid',
      source: { site: 'LeetCode', slug: 'shortest-path-in-binary-matrix' },
      lists: ['neetcode150'],
      statement: 'You are given an `n x n` grid of `0`s (open) and `1`s (blocked). Find the length of the shortest path from the top-left cell to the bottom-right cell. You may move to any of the eight neighbouring cells, including diagonals, and you may only stand on open cells. The length counts every cell on the path, including both ends.\n\nReturn `-1` if there is no such path.\n\n**Example:** `grid = [[0,1],[1,0]]` returns `2`.\n\n**Constraints:** `1 <= n <= 100`.',
      fn: 'shortestPathBinaryMatrix',
      params: [{ name: 'grid', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[0, 1], [1, 0]]], expected: 2 },
        { args: [[[0, 0, 0], [1, 1, 0], [1, 1, 0]]], expected: 4 },
        { args: [[[1, 0, 0], [1, 1, 0], [1, 1, 0]]], expected: -1, note: 'start is blocked' },
        { args: [[[0, 0], [0, 1]]], expected: -1, note: 'end is blocked' },
        { args: [[[0]]], expected: 1, note: 'one open cell is the whole path' },
        { args: [[[1]]], expected: -1, note: 'one blocked cell' },
        { args: [[[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]], expected: 4, note: 'three diagonal steps' },
      ],
      hints: [
        'Every step costs one, so breadth-first search finds the fewest steps.',
        'Keep a queue of (row, column, distance). Mark a cell as seen when you enqueue it, not when you pop it.',
        'Check the start and the end before you begin: either being blocked means -1.',
      ],
      solution: {
        js: String.raw`function shortestPathBinaryMatrix(grid) {
  const n = grid.length
  if (grid[0][0] === 1 || grid[n - 1][n - 1] === 1) return -1
  const seen = Array.from({ length: n }, () => new Array(n).fill(false))
  seen[0][0] = true
  const queue = [[0, 0, 1]]
  for (let head = 0; head < queue.length; head++) {
    const [r, c, d] = queue[head]
    if (r === n - 1 && c === n - 1) return d
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr
        const nc = c + dc
        if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue
        if (seen[nr][nc] || grid[nr][nc] === 1) continue
        seen[nr][nc] = true
        queue.push([nr, nc, d + 1])
      }
    }
  }
  return -1
}`,
        py: String.raw`def shortestPathBinaryMatrix(grid):
    n = len(grid)
    if grid[0][0] == 1 or grid[n - 1][n - 1] == 1:
        return -1
    seen = [[False] * n for _ in range(n)]
    seen[0][0] = True
    queue = deque([(0, 0, 1)])
    while queue:
        r, c, d = queue.popleft()
        if r == n - 1 and c == n - 1:
            return d
        for dr in (-1, 0, 1):
            for dc in (-1, 0, 1):
                nr, nc = r + dr, c + dc
                if 0 <= nr < n and 0 <= nc < n and not seen[nr][nc] and grid[nr][nc] == 0:
                    seen[nr][nc] = True
                    queue.append((nr, nc, d + 1))
    return -1`,
      },
      explanation: 'BFS visits cells in order of distance, so the first time it reaches the bottom-right cell, the distance it carries is the shortest. Marking cells as seen when they are enqueued stops the same cell being added many times. The eight directions are the two nested loops over -1, 0 and 1, skipping the centre cell because it is already seen. Each cell is queued at most once, so the work is proportional to the number of cells.',
      complexity: { time: 'O(n²)', space: 'O(n²)' },
    },
    {
      id: 'network-delay-time',
      title: 'Network Delay Time',
      difficulty: 'medium',
      pattern: 'Dijkstra from a source',
      source: { site: 'LeetCode', slug: 'network-delay-time' },
      lists: ['neetcode150'],
      statement: 'A network has `n` nodes labelled `1` to `n`. `times` is a list of directed edges `[u, v, w]`: a signal sent from `u` reaches `v` after `w` milliseconds.\n\nA signal starts at node `k` and is passed on along the edges. Return the time it takes until every node has received the signal. If some node can never receive it, return `-1`.\n\n**Example:** `times = [[2,1,1],[2,3,1],[3,4,1]]`, `n = 4`, `k = 2` returns `2`.\n\n**Constraints:** `1 <= k <= n <= 100`, all times are between 1 and 100.',
      fn: 'networkDelayTime',
      params: [{ name: 'times', type: 'number[][]' }, { name: 'n', type: 'number' }, { name: 'k', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], expected: 2 },
        { args: [[[1, 2, 1]], 2, 1], expected: 1 },
        { args: [[[1, 2, 1]], 2, 2], expected: -1, note: 'node 1 cannot be reached from 2' },
        { args: [[[1, 2, 1], [2, 3, 2], [1, 3, 4]], 3, 1], expected: 3, note: 'the two-hop path is cheaper than the direct edge' },
        { args: [[[1, 2, 5], [1, 3, 1], [3, 2, 1]], 3, 1], expected: 2, note: 'a detour through node 3 wins' },
        { args: [[], 1, 1], expected: 0, note: 'one node: it already has the signal' },
        { args: [[[1, 2, 9], [1, 4, 2], [4, 5, 3], [5, 2, 1], [2, 3, 4], [4, 3, 2]], 5, 1], expected: 6, note: 'a longer graph' },
      ],
      hints: [
        'The answer is the largest shortest-path distance from k to any node.',
        'Run Dijkstra from k. Keep a heap of (time, node) pairs, and skip entries whose time is larger than the best known.',
        'If any node still has an infinite distance, return -1.',
      ],
      solution: {
        js: String.raw`function networkDelayTime(times, n, k) {
  const adj = Array.from({ length: n + 1 }, () => [])
  for (const [u, v, w] of times) adj[u].push([v, w])
  const dist = new Array(n + 1).fill(Infinity)
  dist[k] = 0
  const heap = new Heap((a, b) => a[0] - b[0])
  heap.push([0, k])
  while (!heap.isEmpty()) {
    const [d, u] = heap.pop()
    if (d > dist[u]) continue
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        dist[v] = d + w
        heap.push([dist[v], v])
      }
    }
  }
  const worst = Math.max(...dist.slice(1))
  return worst === Infinity ? -1 : worst
}`,
        py: String.raw`def networkDelayTime(times, n, k):
    adj = defaultdict(list)
    for u, v, w in times:
        adj[u].append((v, w))
    dist = {}
    heap = [(0, k)]
    while heap:
        d, u = heappop(heap)
        if u in dist:
            continue
        dist[u] = d
        for v, w in adj[u]:
            if v not in dist:
                heappush(heap, (d + w, v))
    if len(dist) < n:
        return -1
    return max(dist.values())`,
      },
      explanation: 'Every edge has a non-negative time, so Dijkstra applies: the first time a node is popped from the heap, its distance is final. The signal reaches everyone at the moment the last node is reached, so the answer is the maximum distance. The Python version marks a node done when it first pops, which is the same as skipping stale entries. If the heap runs out before all `n` nodes are settled, some node is unreachable.',
      complexity: { time: 'O(E log V)', space: 'O(V + E)' },
    },
    {
      id: 'path-with-minimum-effort',
      title: 'Path With Minimum Effort',
      difficulty: 'medium',
      pattern: 'Minimise the largest step',
      source: { site: 'LeetCode', slug: 'path-with-minimum-effort' },
      lists: ['neetcode150'],
      statement: 'You are given `heights`, an `rows x cols` grid of heights. You start at the top-left cell and want to reach the bottom-right cell, moving up, down, left or right.\n\nThe effort of a path is the largest absolute height difference between two neighbouring cells on it. Return the smallest effort over all possible paths.\n\n**Example:** `heights = [[1,2,2],[3,8,2],[5,3,5]]` returns `2`.\n\n**Constraints:** `1 <= rows, cols <= 100`, `1 <= heights[i][j] <= 10^6`.',
      fn: 'minimumEffortPath',
      params: [{ name: 'heights', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[1, 2, 2], [3, 8, 2], [5, 3, 5]]], expected: 2 },
        { args: [[[1, 2, 3], [3, 8, 4], [5, 3, 5]]], expected: 1 },
        { args: [[[1, 2, 1, 1, 1], [1, 2, 1, 2, 1], [1, 2, 1, 2, 1], [1, 2, 1, 2, 1], [1, 1, 1, 2, 1]]], expected: 0, note: 'a path that never changes height' },
        { args: [[[1]]], expected: 0, note: 'one cell' },
        { args: [[[1, 10]]], expected: 9, note: 'a single step' },
        { args: [[[1, 2], [3, 4]]], expected: 2 },
        { args: [[[1, 1, 1], [9, 9, 1], [1, 1, 1]]], expected: 0, note: 'go round the wall through the flat edge' },
      ],
      hints: [
        'Treat each cell as a node. The cost to move into a neighbour is its height difference, and a path is judged by its largest cost, not the sum.',
        'Dijkstra still works if you combine costs with max instead of +: effort = max(effort so far, step difference).',
        'Keep the best effort for each cell, and stop when the bottom-right cell is popped.',
      ],
      solution: {
        js: String.raw`function minimumEffortPath(heights) {
  const rows = heights.length
  const cols = heights[0].length
  const effort = Array.from({ length: rows }, () => new Array(cols).fill(Infinity))
  effort[0][0] = 0
  const heap = new Heap((a, b) => a[0] - b[0])
  heap.push([0, 0, 0])
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  while (!heap.isEmpty()) {
    const [e, r, c] = heap.pop()
    if (e > effort[r][c]) continue
    for (const [dr, dc] of dirs) {
      const nr = r + dr
      const nc = c + dc
      if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue
      const next = Math.max(e, Math.abs(heights[nr][nc] - heights[r][c]))
      if (next < effort[nr][nc]) {
        effort[nr][nc] = next
        heap.push([next, nr, nc])
      }
    }
  }
  return effort[rows - 1][cols - 1]
}`,
        py: String.raw`def minimumEffortPath(heights):
    rows, cols = len(heights), len(heights[0])
    effort = [[float('inf')] * cols for _ in range(rows)]
    effort[0][0] = 0
    heap = [(0, 0, 0)]
    while heap:
        e, r, c = heappop(heap)
        if e > effort[r][c]:
            continue
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols:
                nxt = max(e, abs(heights[nr][nc] - heights[r][c]))
                if nxt < effort[nr][nc]:
                    effort[nr][nc] = nxt
                    heappush(heap, (nxt, nr, nc))
    return effort[rows - 1][cols - 1]`,
      },
      explanation: 'The usual Dijkstra adds costs along a path. Here the path cost is the largest step, so we combine with max. That combination never decreases as a path grows, which is the property Dijkstra needs: extending a path can never make it look cheaper, so the first time a cell is settled its effort is final. The alternative is binary search on the answer with a flood fill that only crosses steps up to the limit, which gives the same result in O(V log H) time.',
      complexity: { time: 'O(R · C · log(R · C))', space: 'O(R · C)' },
    },
    {
      id: 'cheapest-flights-within-k-stops',
      title: 'Cheapest Flights Within K Stops',
      difficulty: 'medium',
      pattern: 'Bellman-Ford with k + 1 rounds',
      source: { site: 'LeetCode', slug: 'cheapest-flights-within-k-stops' },
      lists: ['neetcode150'],
      statement: 'There are `n` cities numbered `0` to `n - 1`. `flights[i] = [from, to, price]` is a one-way flight. You are given a start city `src`, a destination `dst` and a number `k`.\n\nReturn the cheapest price to get from `src` to `dst` using at most `k` stops, where a stop is a city you change planes in (not the start or the end). Return `-1` if no such trip exists.\n\n**Example:** `n = 4`, flights `[[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]]`, `src = 0`, `dst = 3`, `k = 1` returns `700`.\n\n**Constraints:** `2 <= n <= 100`, prices are positive.',
      fn: 'findCheapestPrice',
      params: [{ name: 'n', type: 'number' }, { name: 'flights', type: 'number[][]' }, { name: 'src', type: 'number' }, { name: 'dst', type: 'number' }, { name: 'k', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1], expected: 700 },
        { args: [4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 2], expected: 400, note: 'two stops: the cheap chain wins' },
        { args: [4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 0], expected: -1, note: 'no direct flight' },
        { args: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1], expected: 200 },
        { args: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0], expected: 500, note: 'only the direct flight' },
        { args: [3, [[0, 1, 100], [1, 2, 100]], 0, 2, 0], expected: -1, note: 'needs a stop but k is 0' },
        { args: [5, [[0, 1, 5], [1, 2, 5], [0, 3, 2], [3, 1, 2], [1, 4, 1], [4, 2, 1]], 0, 2, 1], expected: 10, note: 'one stop only: the direct route through 1' },
        { args: [5, [[0, 1, 5], [1, 2, 5], [0, 3, 2], [3, 1, 2], [1, 4, 1], [4, 2, 1]], 0, 2, 2], expected: 7, note: 'a cheaper route with two stops' },
      ],
      hints: [
        'Dijkstra finds the cheapest route, but not the cheapest route with few stops. Stops are a second dimension.',
        'Bellman-Ford handles this naturally: after round i, cost[v] is the cheapest price to v using at most i flights.',
        'Run k + 1 rounds (k stops means k + 1 flights). Each round starts from a copy of the previous costs, so a round cannot chain two flights.',
      ],
      solution: {
        js: String.raw`function findCheapestPrice(n, flights, src, dst, k) {
  let cost = new Array(n).fill(Infinity)
  cost[src] = 0
  for (let round = 0; round <= k; round++) {
    const next = cost.slice()
    for (const [u, v, w] of flights) {
      if (cost[u] + w < next[v]) next[v] = cost[u] + w
    }
    cost = next
  }
  return cost[dst] === Infinity ? -1 : cost[dst]
}`,
        py: String.raw`def findCheapestPrice(n, flights, src, dst, k):
    cost = [float('inf')] * n
    cost[src] = 0
    for _ in range(k + 1):
        nxt = cost[:]
        for u, v, w in flights:
            if cost[u] + w < nxt[v]:
                nxt[v] = cost[u] + w
        cost = nxt
    return cost[dst] if cost[dst] != float('inf') else -1`,
      },
      explanation: 'Dijkstra would pick the cheapest route, which may use more stops than allowed, and it cannot track the stop count without extra state. Bellman-Ford keeps the best price to each city for "at most i flights", for i from 0 to k + 1. Copying the array each round stops one round from using a flight found in the same round, which would count as two flights in one step. The result is O(k · E), fast for these limits.',
      complexity: { time: 'O(k · E)', space: 'O(n)' },
    },
    {
      id: 'path-with-maximum-probability',
      title: 'Path with Maximum Probability',
      difficulty: 'medium',
      pattern: 'Dijkstra with products',
      source: { site: 'LeetCode', slug: 'path-with-maximum-probability' },
      lists: ['neetcode150'],
      statement: 'You are given `n` nodes and an undirected list of edges. `edges[i] = [a, b]` is a link that succeeds with probability `succProb[i]`. Links succeed independently.\n\nFind the path from `start` to `end` with the highest chance that every link on it succeeds, and return that probability. If `end` cannot be reached, return `0`. Answers within `1e-5` of the true value are accepted.\n\n**Example:** `edges = [[0,1],[1,2],[0,2]]`, `succProb = [0.5,0.5,0.2]`, `start = 0`, `end = 2` returns `0.25`.\n\n**Constraints:** `2 <= n <= 1000`, `0 <= succProb[i] <= 1`.',
      fn: 'maxProbability',
      params: [{ name: 'n', type: 'number' }, { name: 'edges', type: 'number[][]' }, { name: 'succProb', type: 'number[]' }, { name: 'start', type: 'number' }, { name: 'end', type: 'number' }],
      returns: 'number',
      compare: 'float',
      tests: [
        { args: [3, [[0, 1], [1, 2], [0, 2]], [0.5, 0.5, 0.2], 0, 2], expected: 0.25 },
        { args: [3, [[0, 1], [1, 2], [0, 2]], [0.5, 0.5, 0.3], 0, 2], expected: 0.3, note: 'the direct link is now better' },
        { args: [3, [[0, 1]], [0.5], 0, 2], expected: 0, note: 'node 2 cannot be reached' },
        { args: [2, [[0, 1]], [0.6], 0, 1], expected: 0.6 },
        { args: [4, [[0, 1], [1, 2], [2, 3]], [0.9, 0.9, 0.9], 0, 3], expected: 0.729, note: 'three links in a row' },
        { args: [4, [[0, 1], [0, 2], [2, 3], [1, 3]], [0.5, 0.9, 0.8, 0.7], 0, 3], expected: 0.72, note: 'the route through node 2 beats the one through node 1' },
        { args: [5, [[0, 1], [1, 2], [2, 3], [3, 4], [0, 4]], [0.5, 0.5, 0.5, 0.5, 0.1], 0, 4], expected: 0.1, note: 'the direct link beats four halves' },
      ],
      hints: [
        'Multiplying probabilities along a path is like adding costs, except that a larger number is better.',
        'Run Dijkstra with a max-heap: pop the node with the highest probability so far, and multiply by each link\'s probability.',
        'Start at probability 1, and stop as soon as the end node is popped.',
      ],
      solution: {
        js: String.raw`function maxProbability(n, edges, succProb, start, end) {
  const adj = Array.from({ length: n }, () => [])
  edges.forEach(([a, b], i) => {
    adj[a].push([b, succProb[i]])
    adj[b].push([a, succProb[i]])
  })
  const best = new Array(n).fill(0)
  best[start] = 1
  const heap = new Heap((x, y) => y[0] - x[0])
  heap.push([1, start])
  while (!heap.isEmpty()) {
    const [p, u] = heap.pop()
    if (p < best[u]) continue
    if (u === end) return p
    for (const [v, w] of adj[u]) {
      if (p * w > best[v]) {
        best[v] = p * w
        heap.push([best[v], v])
      }
    }
  }
  return 0
}`,
        py: String.raw`def maxProbability(n, edges, succProb, start, end):
    adj = defaultdict(list)
    for (a, b), p in zip(edges, succProb):
        adj[a].append((b, p))
        adj[b].append((a, p))
    best = [0.0] * n
    best[start] = 1.0
    heap = [(-1.0, start)]
    while heap:
        neg, u = heappop(heap)
        p = -neg
        if p < best[u]:
            continue
        if u == end:
            return p
        for v, w in adj[u]:
            if p * w > best[v]:
                best[v] = p * w
                heappush(heap, (-best[v], v))
    return 0.0`,
      },
      explanation: 'Probabilities between 0 and 1 only shrink when multiplied, so extending a path never makes it better. That is the property Dijkstra needs, just with the order reversed: pop the largest probability first, and the first pop of the end node is final. Python stores negated values because `heapq` is a min-heap. Floating-point products may differ in the last digits, which is why the checker compares with a tolerance.',
      complexity: { time: 'O(E log V)', space: 'O(V + E)' },
    },
    {
      id: 'swim-in-rising-water',
      title: 'Swim in Rising Water',
      difficulty: 'hard',
      pattern: 'Minimise the highest cell on a path',
      source: { site: 'LeetCode', slug: 'swim-in-rising-water' },
      lists: ['neetcode150'],
      statement: 'You are given an `n x n` grid where `grid[r][c]` is the elevation of that cell. All elevations are different and are the numbers `0` to `n * n - 1`.\n\nThe water level rises over time. At time `t`, you can swim through any cell whose elevation is at most `t`, moving up, down, left or right. You start at the top-left cell and must reach the bottom-right cell. Return the least time `t` at which this is possible.\n\n**Example:** `grid = [[0,2],[1,3]]` returns `3`.\n\n**Constraints:** `1 <= n <= 50`.',
      fn: 'swimInWater',
      params: [{ name: 'grid', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[0, 2], [1, 3]]], expected: 3 },
        { args: [[[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]]], expected: 16, note: 'a spiral that forces the water to be high' },
        { args: [[[0]]], expected: 0, note: 'one cell' },
        { args: [[[5, 4], [9, 3]]], expected: 5, note: 'the start cell alone sets the level' },
        { args: [[[3, 2, 0], [1, 4, 8], [6, 5, 7]]], expected: 7, note: 'the cheapest route avoids the 8' },
      ],
      hints: [
        'The time t must be at least the highest cell on the path. Find the path whose highest cell is the lowest.',
        'Use Dijkstra, but combine costs with max: the cost of reaching a cell is the highest elevation seen so far on the way.',
        'The first time the bottom-right cell is popped, its cost is the answer.',
      ],
      solution: {
        js: String.raw`function swimInWater(grid) {
  const n = grid.length
  const best = Array.from({ length: n }, () => new Array(n).fill(Infinity))
  best[0][0] = grid[0][0]
  const heap = new Heap((a, b) => a[0] - b[0])
  heap.push([grid[0][0], 0, 0])
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  while (!heap.isEmpty()) {
    const [t, r, c] = heap.pop()
    if (t > best[r][c]) continue
    for (const [dr, dc] of dirs) {
      const nr = r + dr
      const nc = c + dc
      if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue
      const next = Math.max(t, grid[nr][nc])
      if (next < best[nr][nc]) {
        best[nr][nc] = next
        heap.push([next, nr, nc])
      }
    }
  }
  return best[n - 1][n - 1]
}`,
        py: String.raw`def swimInWater(grid):
    n = len(grid)
    best = [[float('inf')] * n for _ in range(n)]
    best[0][0] = grid[0][0]
    heap = [(grid[0][0], 0, 0)]
    while heap:
        t, r, c = heappop(heap)
        if t > best[r][c]:
            continue
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < n and 0 <= nc < n:
                nxt = max(t, grid[nr][nc])
                if nxt < best[nr][nc]:
                    best[nr][nc] = nxt
                    heappush(heap, (nxt, nr, nc))
    return best[n - 1][n - 1]`,
      },
      explanation: 'This is the same bottleneck idea as the minimum-effort path. The time needed to be at a cell is the largest elevation along the way, and that value only grows as the path extends, so Dijkstra with max is correct. Exploring always the cheapest frontier cell first means the water level rises no more than needed. A union-find over cells sorted by elevation (add cells in order until the corners connect) is an equally valid answer and is worth mentioning.',
      complexity: { time: 'O(n² log n²)', space: 'O(n²)' },
    },
    {
      id: 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance',
      title: 'Find the City With the Smallest Number of Neighbors at a Threshold Distance',
      difficulty: 'medium',
      pattern: 'All pairs, then count',
      source: { site: 'LeetCode', slug: 'find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance' },
      lists: ['neetcode150'],
      statement: 'There are `n` cities numbered `0` to `n - 1`. `edges[i] = [a, b, w]` is a two-way road of length `w` between cities `a` and `b`.\n\nFor each city, count the other cities that you can reach with a total road distance of at most `distanceThreshold`. Return the city with the fewest such reachable cities. If several cities tie, return the one with the largest number.\n\n**Example:** `n = 4`, `edges = [[0,1,3],[1,2,1],[1,3,4],[2,3,1]]`, `distanceThreshold = 4` returns `3`.\n\n**Constraints:** `2 <= n <= 100`, lengths are positive.',
      fn: 'findTheCity',
      params: [{ name: 'n', type: 'number' }, { name: 'edges', type: 'number[][]' }, { name: 'distanceThreshold', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [4, [[0, 1, 3], [1, 2, 1], [1, 3, 4], [2, 3, 1]], 4], expected: 3 },
        { args: [5, [[0, 1, 2], [0, 4, 8], [1, 2, 3], [1, 4, 2], [2, 3, 1], [3, 4, 1]], 2], expected: 0 },
        { args: [2, [[0, 1, 1]], 0], expected: 1, note: 'no city can reach another, so every count is zero and the largest wins' },
        { args: [3, [[0, 1, 1], [1, 2, 1]], 1], expected: 2, note: 'cities 0 and 2 tie with one neighbour: take the larger' },
        { args: [3, [[0, 1, 1], [1, 2, 1], [0, 2, 3]], 2], expected: 2, note: 'the road 0-2 is longer than the route through 1' },
        { args: [4, [[0, 1, 1], [1, 2, 1], [2, 3, 1]], 10], expected: 3, note: 'every city reaches all others: all counts are equal' },
      ],
      hints: [
        'Compute the shortest distance between every pair of cities, not just from one city.',
        'Floyd-Warshall does this in a few lines: allow each city k in turn as an intermediate stop.',
        'After the table is complete, count each row, and keep the city whose count is at most the best so far, so later cities win ties.',
      ],
      solution: {
        js: String.raw`function findTheCity(n, edges, distanceThreshold) {
  const dist = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)))
  for (const [a, b, w] of edges) {
    dist[a][b] = w
    dist[b][a] = w
  }
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (dist[i][k] + dist[k][j] < dist[i][j]) dist[i][j] = dist[i][k] + dist[k][j]
      }
    }
  }
  let best = -1
  let bestCount = Infinity
  for (let i = 0; i < n; i++) {
    let count = 0
    for (let j = 0; j < n; j++) {
      if (i !== j && dist[i][j] <= distanceThreshold) count++
    }
    if (count <= bestCount) {
      bestCount = count
      best = i
    }
  }
  return best
}`,
        py: String.raw`def findTheCity(n, edges, distanceThreshold):
    INF = float('inf')
    dist = [[0 if i == j else INF for j in range(n)] for i in range(n)]
    for a, b, w in edges:
        dist[a][b] = w
        dist[b][a] = w
    for k in range(n):
        for i in range(n):
            for j in range(n):
                if dist[i][k] + dist[k][j] < dist[i][j]:
                    dist[i][j] = dist[i][k] + dist[k][j]
    best, best_count = -1, INF
    for i in range(n):
        count = sum(1 for j in range(n) if i != j and dist[i][j] <= distanceThreshold)
        if count <= best_count:
            best, best_count = i, count
    return best`,
      },
      explanation: 'With at most 100 cities, all-pairs shortest paths is cheap, and Floyd-Warshall is the shortest code for it. The outer loop over k means: "can the route from i to j get shorter by passing through k?" After all k are tried, every pair has its true shortest distance. Counting uses `<=` in the comparison of counts, so a later city replaces an earlier one with the same count, which gives the required tie rule.',
      complexity: { time: 'O(n³)', space: 'O(n²)' },
    },
    {
      id: 'minimum-obstacle-removal-to-reach-corner',
      title: 'Minimum Obstacle Removal to Reach Corner',
      difficulty: 'hard',
      pattern: '0-1 BFS',
      source: { site: 'LeetCode', slug: 'minimum-obstacle-removal-to-reach-corner' },
      statement: 'You are given a grid where `0` is an empty cell and `1` is an obstacle. You start at the top-left cell and want to reach the bottom-right cell, moving up, down, left or right. Both corners are empty.\n\nYou may remove obstacles. Each time you step onto an obstacle, it costs one removal. Return the smallest number of obstacles you must remove to reach the bottom-right cell.\n\n**Example:** `grid = [[0,1,1],[1,1,0],[1,1,0]]` returns `2`.\n\n**Constraints:** `1 <= rows * cols <= 10^5`.',
      fn: 'minimumObstacles',
      params: [{ name: 'grid', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[0, 1, 1], [1, 1, 0], [1, 1, 0]]], expected: 2 },
        { args: [[[0, 1, 0], [0, 1, 0], [0, 0, 0]]], expected: 0, note: 'a free route down the left column and along the bottom' },
        { args: [[[0]]], expected: 0, note: 'one empty cell' },
        { args: [[[0, 1], [1, 0]]], expected: 1, note: 'every route needs one obstacle' },
        { args: [[[0, 1, 1], [1, 1, 1], [1, 1, 0]]], expected: 3, note: 'the shortest route crosses three obstacles' },
        { args: [[[0, 0, 0], [1, 1, 0], [0, 0, 0]]], expected: 0 },
      ],
      hints: [
        'Stepping onto an empty cell costs 0, stepping onto an obstacle costs 1. This is a graph with 0 and 1 edge costs.',
        'A 0-1 BFS uses a deque: push a zero-cost neighbour to the front and a one-cost neighbour to the back, so the deque stays ordered by cost.',
        'A plain Dijkstra with a heap also works, and gives the same answer.',
      ],
      solution: {
        js: String.raw`function minimumObstacles(grid) {
  const m = grid.length
  const n = grid[0].length
  const cost = Array.from({ length: m }, () => new Array(n).fill(Infinity))
  cost[0][0] = 0
  const heap = new Heap((a, b) => a[0] - b[0])
  heap.push([0, 0, 0])
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  while (!heap.isEmpty()) {
    const [d, r, c] = heap.pop()
    if (d > cost[r][c]) continue
    for (const [dr, dc] of dirs) {
      const nr = r + dr
      const nc = c + dc
      if (nr < 0 || nc < 0 || nr >= m || nc >= n) continue
      const next = d + grid[nr][nc]
      if (next < cost[nr][nc]) {
        cost[nr][nc] = next
        heap.push([next, nr, nc])
      }
    }
  }
  return cost[m - 1][n - 1]
}`,
        py: String.raw`def minimumObstacles(grid):
    m, n = len(grid), len(grid[0])
    cost = [[float('inf')] * n for _ in range(m)]
    cost[0][0] = 0
    dq = deque([(0, 0)])
    while dq:
        r, c = dq.popleft()
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < m and 0 <= nc < n:
                nxt = cost[r][c] + grid[nr][nc]
                if nxt < cost[nr][nc]:
                    cost[nr][nc] = nxt
                    if grid[nr][nc] == 0:
                        dq.appendleft((nr, nc))
                    else:
                        dq.append((nr, nc))
    return cost[m - 1][n - 1]`,
      },
      explanation: 'Every edge costs 0 or 1, so a deque can keep the cells ordered by cost: free moves go to the front, paid moves go to the back. The front of the deque always has the lowest cost, which is the same guarantee a heap gives in O(log V) per step. The deque gives O(V) total, so the Python version uses it. JavaScript has no built-in deque, so the JS solution uses the heap, which is correct and slightly slower. The Python deque version is the answer to give when the interviewer asks for the best complexity.',
      complexity: { time: 'O(R · C)', space: 'O(R · C)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Cheapest Flights Within K Stops', slug: 'cheapest-flights-within-k-stops', difficulty: 'medium', lists: ['neetcode150'] },
    { site: 'LeetCode', title: 'Rotting Oranges', slug: 'rotting-oranges', difficulty: 'medium', lists: ['neetcode150'] },
    { site: 'LeetCode', title: 'Path With Minimum Effort', slug: 'path-with-minimum-effort', difficulty: 'medium', lists: ['neetcode150'] },
    { site: 'LeetCode', title: 'Min Cost to Connect All Points', slug: 'min-cost-to-connect-all-points', difficulty: 'medium', lists: ['neetcode150'] },
    { site: 'LeetCode', title: 'Reachable Nodes In Subdivided Graph', slug: 'reachable-nodes-in-subdivided-graph', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Second Minimum Time to Reach Destination', slug: 'second-minimum-time-to-reach-destination', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Minimum Cost to Reach Destination in Time', slug: 'minimum-cost-to-reach-destination-in-time', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Sliding Puzzle', slug: 'sliding-puzzle', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Minimum Time to Visit a Cell In a Grid', slug: 'minimum-time-to-visit-a-cell-in-a-grid', difficulty: 'hard' },
    { site: 'LeetCode', title: 'As Far from Land as Possible', slug: 'as-far-from-land-as-possible', difficulty: 'medium' },
    { site: 'HackerRank', title: 'Dijkstra: Shortest Reach 2', slug: 'dijkstrashortreach', difficulty: 'medium' },
  ],
  quiz: [
    { q: 'Which algorithm fits a graph where every edge costs exactly 1?', options: ['Floyd-Warshall', 'Breadth-first search', 'Kruskal', 'Topological sort'], answer: 1, explain: 'BFS visits nodes in order of distance, so with unit edges its first arrival at a node is the shortest.' },
    { q: 'Why does Dijkstra fail when an edge has a negative cost?', options: ['It runs out of memory', 'A node popped as final can later be improved through a negative edge', 'The heap cannot store negative numbers', 'It loops forever on every graph'], answer: 1, explain: 'Dijkstra finalises a node when it is popped. A later negative edge can give that node a cheaper distance it already passed.' },
    { q: 'In the minimum-effort grid problem, what combines the costs along a path?', options: ['Addition', 'Multiplication', 'Maximum', 'Minimum'], answer: 2, explain: 'The effort of a path is the largest step, so each new step is combined with max. Max never decreases along a path, which keeps Dijkstra correct.' },
    { q: 'Cheapest flight with at most k stops: how many rounds does Bellman-Ford need?', options: ['k', 'k + 1', 'n squared', 'Until nothing changes'], answer: 1, explain: 'k stops means k + 1 flights, and each round lets the route add one more flight.' },
    { q: 'Why does the k-stop Bellman-Ford copy the cost array at the start of each round?', options: ['To sort the flights', 'So one round cannot chain two flights, which would count as a single flight', 'Because arrays are passed by value', 'To make the answer float'], answer: 1, explain: 'Updates made in the same round must not feed each other, or a route would use more flights than the round allows.' },
  ],
}
