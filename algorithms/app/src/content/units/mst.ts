import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'mst',
  title: 'Minimum spanning trees',
  phase: 4,
  icon: 'span',
  prereqs: ['union-find', 'heaps'],
  summary: 'Connect every node of a weighted undirected graph with the smallest total edge cost, using no cycles: sort the edges and add them with union-find (Kruskal), or grow one tree from a start node with a heap (Prim).',
  why: 'Network design, cabling, road building and clustering all ask for the cheapest set of links that keeps everything connected. Kruskal uses union-find from the previous unit, and Prim uses the heap from the heaps unit, so this unit joins both.',
  outcomes: [
    'Explain the cut property: the cheapest edge leaving any group of nodes belongs to some minimum spanning tree.',
    'Implement Kruskal with an edge sort and union-find, and say why it is O(E log E).',
    'Implement Prim with a heap and lazy deletion, and choose it over Kruskal for dense graphs.',
    'Model a problem as a graph with a virtual node when a choice (such as building a well) has its own cost.',
  ],
  signals: [
    '"Connect all nodes / cities / points with the least total cost": minimum spanning tree.',
    'Edges have weights and you may keep only enough edges to connect everything: Kruskal (sort, then union).',
    'Dense graph, or the graph is given as a complete distance matrix: Prim with an O(V²) scan or a heap.',
    'Each node can pay a fixed cost instead of an edge: add a virtual node 0 with those edges, then build the MST.',
    '"Is this edge in every cheapest tree?" or "in some cheapest tree?": compute the MST weight with and without the edge.',
  ],
  terms: [
    { term: 'Spanning tree', tr: 'Kapsayan ağaç', meaning: 'A set of edges that connects every node with no cycle. A graph with n nodes has exactly n - 1 edges in each spanning tree.' },
    { term: 'Minimum spanning tree (MST)', tr: 'Minimum kapsayan ağaç', meaning: 'The spanning tree whose total edge weight is the smallest. It can be non-unique when weights repeat.' },
    { term: 'Cut', tr: 'Kesit', meaning: 'A split of the nodes into two non-empty groups. The edges that cross it form the cut.' },
    { term: 'Cut property', tr: 'Kesit özelliği', meaning: 'The lightest edge across any cut belongs to some MST. This is why greedy choices are safe here.' },
    { term: 'Kruskal\'s algorithm', tr: 'Kruskal algoritması', meaning: 'Sort the edges by weight and add each one that joins two different components. Uses union-find to detect cycles.' },
    { term: 'Prim\'s algorithm', tr: 'Prim algoritması', meaning: 'Start from one node and repeatedly add the cheapest edge from the tree to a node outside it. Uses a heap.' },
    { term: 'Virtual node', tr: 'Sanal düğüm', meaning: 'An extra node added to the graph to model a choice, for example a common source with an edge to each house.' },
    { term: 'Dense graph', tr: 'Yoğun graf', meaning: 'A graph with many edges, close to V² of them. There Prim with an O(V²) scan can beat a heap.' },
    { term: 'Critical edge', tr: 'Kritik kenar', meaning: 'An edge that is in every MST. Removing it makes the MST heavier, or disconnects the graph.' },
  ],
  template: {
    title: 'Kruskal: sort edges, then union',
    js: String.raw`function kruskal(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  let total = 0
  for (const [u, v, w] of [...edges].sort((a, b) => a[2] - b[2])) {
    const ru = find(u)
    const rv = find(v)
    if (ru !== rv) {
      parent[ru] = rv
      total += w // this edge joins two components, so it is in the MST
    }
  }
  return total
}`,
    py: String.raw`def kruskal(n, edges):
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total = 0
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            total += w  # this edge joins two components, so it is in the MST
    return total`,
  },
  complexity: [
    { op: 'Kruskal: sort E edges, then union-find', time: 'O(E log E)', space: 'O(V + E)' },
    { op: 'Prim with a binary heap (lazy deletion)', time: 'O(E log E)', space: 'O(V + E)' },
    { op: 'Prim with an O(V²) scan (dense graphs)', time: 'O(V²)', space: 'O(V)' },
    { op: 'Build the adjacency list', time: 'O(V + E)', space: 'O(V + E)' },
    { op: 'Critical / pseudo-critical check for every edge', time: 'O(E² log E)', space: 'O(V + E)' },
  ],
  resources: [
    { kind: 'article', title: 'Minimum spanning tree', url: 'https://cp-algorithms.com/graph/mst_kruskal.html', source: 'CP-Algorithms', why: 'Kruskal with union-find, with the proof of why the greedy choice is safe.', minutes: 15 },
    { kind: 'article', title: 'Prim\'s algorithm', url: 'https://cp-algorithms.com/graph/mst_prim.html', source: 'CP-Algorithms', why: 'Prim with a heap and with the dense O(V²) version, with complexity for each.', minutes: 12 },
    { kind: 'interactive', title: 'Minimum Spanning Tree visualisation', url: 'https://visualgo.net/en/mst', source: 'VisuAlgo', why: 'Run Kruskal and Prim step by step on your own graph and watch the chosen edges grow.', minutes: 15 },
    { kind: 'article', title: 'Minimum spanning tree cheatsheet', url: 'https://www.techinterviewhandbook.org/algorithms/graph/', source: 'Tech Interview Handbook', why: 'Quick summary of Kruskal, Prim and the interview variants.', minutes: 10 },
    { kind: 'video', title: 'Data Structures Easy to Advanced Course', url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM', source: 'freeCodeCamp (William Fiset)', why: 'The minimum spanning tree chapter draws both algorithms on the same graph.', minutes: 60 },
  ],
  problems: [
    {
      id: 'min-cost-to-connect-all-points',
      title: 'Min Cost to Connect All Points',
      difficulty: 'medium',
      pattern: 'Dense graph MST',
      source: { site: 'LeetCode', slug: 'min-cost-to-connect-all-points' },
      lists: ['neetcode150'],
      statement: 'You are given `points[i] = [x, y]`, a list of distinct points on a plane. The cost of connecting two points is their Manhattan distance, `|x1 - x2| + |y1 - y2|`.\n\nReturn the minimum total cost to connect all the points, so that there is a path between any two of them.\n\n**Example:** `points = [[0,0],[2,2],[3,10],[5,2],[7,0]]` returns `20`.\n\n**Constraints:** `1 <= points.length <= 1000`, coordinates are between -10^6 and 10^6.',
      fn: 'minCostConnectPoints',
      params: [{ name: 'points', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]], expected: 20 },
        { args: [[[3, 12], [-2, 5], [-4, 1]]], expected: 18 },
        { args: [[[0, 0]]], expected: 0, note: 'one point needs no cable' },
        { args: [[[0, 0], [1, 1]]], expected: 2 },
        { args: [[[0, 0], [0, 5], [0, 10]]], expected: 10, note: 'points on one line' },
        { args: [[[0, 0], [3, 4], [6, 8]]], expected: 14, note: 'the long side is never needed' },
        { args: [[[-1, -1], [1, 1], [-1, 1], [1, -1]]], expected: 6, note: 'a square: three sides, each 2' },
      ],
      hints: [
        'Every pair of points is a possible edge, so the graph is complete. The problem is the MST of a complete graph.',
        'With n points there are n² pairs, so an O(n²) Prim that scans the nearest outside point each step is simple and fast enough.',
        'Keep dist[v] = the cheapest edge from the tree to point v. Each step, add the point with the smallest dist and update the others.',
      ],
      solution: {
        js: String.raw`function minCostConnectPoints(points) {
  const n = points.length
  const dist = new Array(n).fill(Infinity)
  const inTree = new Array(n).fill(false)
  dist[0] = 0
  let total = 0
  for (let step = 0; step < n; step++) {
    let u = -1
    for (let i = 0; i < n; i++) {
      if (!inTree[i] && (u === -1 || dist[i] < dist[u])) u = i
    }
    inTree[u] = true
    total += dist[u]
    for (let v = 0; v < n; v++) {
      if (inTree[v]) continue
      const d = Math.abs(points[u][0] - points[v][0]) + Math.abs(points[u][1] - points[v][1])
      if (d < dist[v]) dist[v] = d
    }
  }
  return total
}`,
        py: String.raw`def minCostConnectPoints(points):
    n = len(points)
    dist = [float('inf')] * n
    in_tree = [False] * n
    dist[0] = 0
    total = 0
    for _ in range(n):
        u = min((i for i in range(n) if not in_tree[i]), key=lambda i: dist[i])
        in_tree[u] = True
        total += dist[u]
        for v in range(n):
            if not in_tree[v]:
                d = abs(points[u][0] - points[v][0]) + abs(points[u][1] - points[v][1])
                if d < dist[v]:
                    dist[v] = d
    return total`,
      },
      explanation: 'The graph is complete, so it has about n²/2 edges. Sorting them and running Kruskal costs O(n² log n). Prim with an array scan needs O(n) per step and O(n) steps, so O(n²) in total, with no edge list at all. The Manhattan distance is computed on the fly. The tree grows from point 0, and the cheapest edge to each outside point is kept in `dist`.',
      complexity: { time: 'O(n²)', space: 'O(n)' },
    },
    {
      id: 'kruskal-mst',
      title: 'Really Special Subtree (Kruskal)',
      difficulty: 'medium',
      pattern: 'Sort edges, union',
      source: { site: 'HackerRank', slug: 'kruskalmstrsub' },
      statement: 'You are given a connected undirected graph with `n` nodes numbered `1` to `n`, and a list of weighted edges `[u, v, w]`.\n\nChoose a set of edges that connects all the nodes with no cycle, so that the total weight is as small as possible. Return that total weight.\n\n**Example:** `n = 4`, `edges = [[1,2,3],[1,3,2],[2,3,4],[3,4,5]]` returns `10`.\n\n**Constraints:** `1 <= n <= 3000`, weights are positive.',
      fn: 'kruskalMst',
      params: [{ name: 'n', type: 'number' }, { name: 'edges', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [4, [[1, 2, 3], [1, 3, 2], [2, 3, 4], [3, 4, 5]]], expected: 10 },
        { args: [2, [[1, 2, 7]]], expected: 7 },
        { args: [1, []], expected: 0, note: 'one node' },
        { args: [3, [[1, 2, 1], [2, 3, 1], [1, 3, 1]]], expected: 2, note: 'all weights equal' },
        { args: [4, [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 1, 1], [1, 3, 5]]], expected: 3 },
        { args: [6, [[1, 2, 6], [1, 3, 1], [1, 4, 5], [2, 3, 5], [2, 5, 3], [3, 4, 5], [3, 5, 6], [3, 6, 4], [4, 6, 2], [5, 6, 6]]], expected: 15, note: 'a bigger graph with a cheap bridge' },
      ],
      hints: [
        'Sort the edges by weight, cheapest first.',
        'Walk through the sorted list. Add an edge when its two ends are in different components, which union-find checks.',
        'Stop when you have n - 1 edges, or just finish the list: the total is the same.',
      ],
      solution: {
        js: String.raw`function kruskalMst(n, edges) {
  const parent = Array.from({ length: n + 1 }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  let total = 0
  for (const [u, v, w] of [...edges].sort((a, b) => a[2] - b[2])) {
    const ru = find(u)
    const rv = find(v)
    if (ru !== rv) {
      parent[ru] = rv
      total += w
    }
  }
  return total
}`,
        py: String.raw`def kruskalMst(n, edges):
    parent = list(range(n + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total = 0
    for u, v, w in sorted(edges, key=lambda e: e[2]):
        ru, rv = find(u), find(v)
        if ru != rv:
            parent[ru] = rv
            total += w
    return total`,
      },
      explanation: 'Kruskal\'s rule is simple: take the cheapest edge that does not close a cycle. Union-find answers "does this close a cycle?" in almost constant time. The sort dominates the cost, so the whole algorithm is O(E log E). The result is the same whichever cheapest edge is taken first among equal weights, although the tree itself may differ.',
      complexity: { time: 'O(E log E)', space: 'O(V + E)' },
    },
    {
      id: 'prims-mst',
      title: 'Prim\'s MST: Special Subtree',
      difficulty: 'medium',
      pattern: 'Grow one tree with a heap',
      source: { site: 'HackerRank', slug: 'primsmstsub' },
      statement: 'You are given a connected undirected graph with `n` nodes numbered `1` to `n`, and a list of weighted edges `[u, v, w]`. Several edges may join the same two nodes.\n\nStart from node `1` and grow a tree: at each step add the cheapest edge that leads from the tree to a node not yet in it. Return the total weight of the tree this produces, which is the weight of a minimum spanning tree.\n\n**Example:** `n = 3`, `edges = [[1,2,5],[1,2,2],[2,3,4]]` returns `6`.\n\n**Constraints:** `1 <= n <= 3000`, weights are positive.',
      fn: 'primMst',
      params: [{ name: 'n', type: 'number' }, { name: 'edges', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [5, [[1, 2, 2], [1, 3, 3], [2, 3, 1], [2, 4, 4], [3, 5, 5], [4, 5, 1]]], expected: 8 },
        { args: [4, [[1, 2, 10], [1, 3, 20], [1, 4, 30]]], expected: 60, note: 'a star' },
        { args: [2, [[1, 2, 7]]], expected: 7 },
        { args: [1, []], expected: 0, note: 'one node' },
        { args: [3, [[1, 2, 5], [1, 2, 2], [2, 3, 4]]], expected: 6, note: 'a parallel edge: only the cheaper one counts' },
        { args: [4, [[1, 2, 3], [1, 3, 2], [2, 3, 4], [3, 4, 5]]], expected: 10 },
      ],
      hints: [
        'Keep a set of nodes already in the tree, and a min-heap of candidate edges [weight, node] that leave it.',
        'Start with node 1. Each time you pop an edge to a node that is not in the tree, add that node and push all its edges.',
        'Skip popped edges whose node is already in the tree: these are the stale entries of lazy deletion.',
      ],
      solution: {
        js: String.raw`function primMst(n, edges) {
  const adj = Array.from({ length: n + 1 }, () => [])
  for (const [u, v, w] of edges) {
    adj[u].push([v, w])
    adj[v].push([u, w])
  }
  const inTree = new Array(n + 1).fill(false)
  const heap = new Heap((a, b) => a[0] - b[0])
  heap.push([0, 1])
  let total = 0
  while (!heap.isEmpty()) {
    const [w, u] = heap.pop()
    if (inTree[u]) continue
    inTree[u] = true
    total += w
    for (const [v, c] of adj[u]) {
      if (!inTree[v]) heap.push([c, v])
    }
  }
  return total
}`,
        py: String.raw`def primMst(n, edges):
    adj = defaultdict(list)
    for u, v, w in edges:
        adj[u].append((v, w))
        adj[v].append((u, w))
    in_tree = set()
    heap = [(0, 1)]
    total = 0
    while heap:
        w, u = heappop(heap)
        if u in in_tree:
            continue
        in_tree.add(u)
        total += w
        for v, c in adj[u]:
            if v not in in_tree:
                heappush(heap, (c, v))
    return total`,
      },
      explanation: 'Prim grows one tree. The heap holds every edge that leaves the tree, so the cheapest one is always on top. When a popped edge points to a node already in the tree, it is stale and skipped. The start node does not change the total weight, which is why the problem can fix it at 1. With E edges the heap receives at most 2E entries, so the time is O(E log E).',
      complexity: { time: 'O(E log E)', space: 'O(V + E)' },
    },
    {
      id: 'connecting-cities-with-minimum-cost',
      title: 'Connecting Cities With Minimum Cost',
      difficulty: 'medium',
      pattern: 'MST or report impossible',
      source: { site: 'Classic' },
      statement: 'There are `n` cities numbered `1` to `n`. You are given `connections[i] = [a, b, cost]`: building a road between cities `a` and `b` costs `cost`. Roads go both ways.\n\nReturn the minimum total cost to build roads so that every city is reachable from every other city. If it cannot be done, return `-1`.\n\n**Example:** `n = 3`, `connections = [[1,2,5],[1,3,6],[2,3,1]]` returns `6`.\n\n**Constraints:** `1 <= n <= 10^4`, `1 <= connections.length <= 10^4`.',
      fn: 'minimumCost',
      params: [{ name: 'n', type: 'number' }, { name: 'connections', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [3, [[1, 2, 5], [1, 3, 6], [2, 3, 1]]], expected: 6 },
        { args: [4, [[1, 2, 3], [3, 4, 4]]], expected: -1, note: 'two islands that cannot be joined' },
        { args: [1, []], expected: 0, note: 'one city needs no road' },
        { args: [2, [[1, 2, 5], [2, 1, 3]]], expected: 3, note: 'the same pair twice, the cheaper one wins' },
        { args: [5, [[1, 2, 2], [1, 3, 3], [1, 4, 1], [2, 4, 4], [3, 5, 2], [4, 5, 6]]], expected: 8 },
      ],
      hints: [
        'Roads are two-way edges with costs, so this is a minimum spanning tree problem.',
        'Kruskal gives the MST. Count the components: each road that joins two of them reduces the count by one.',
        'If there is one component at the end, return the total. Otherwise the cities cannot all be connected.',
      ],
      solution: {
        js: String.raw`function minimumCost(n, connections) {
  const parent = Array.from({ length: n + 1 }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  let components = n
  let total = 0
  for (const [a, b, cost] of [...connections].sort((x, y) => x[2] - y[2])) {
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) {
      parent[ra] = rb
      total += cost
      components--
    }
  }
  return components === 1 ? total : -1
}`,
        py: String.raw`def minimumCost(n, connections):
    parent = list(range(n + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    components = n
    total = 0
    for a, b, cost in sorted(connections, key=lambda c: c[2]):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            total += cost
            components -= 1
    return total if components == 1 else -1`,
      },
      explanation: 'Each road is an undirected edge with a cost, so Kruskal finds the cheapest set that connects everything. The component count is the cleanest test for success: a connected result has exactly one component. A road between two cities that are already connected is wasted money, and Kruskal never buys it. The answer is -1 when the graph has more than one component after all roads are tried.',
      complexity: { time: 'O(E log E)', space: 'O(n + E)' },
    },
    {
      id: 'optimize-water-distribution',
      title: 'Optimize Water Distribution in a Village',
      difficulty: 'hard',
      pattern: 'Virtual source node',
      source: { site: 'Classic' },
      statement: 'A village has `n` houses numbered `1` to `n`. House `i` can get water in two ways: build a well there for `wells[i - 1]` coins, or connect it by pipe to another house. `pipes[j] = [house1, house2, cost]` is a pipe that can join two houses for `cost` coins.\n\nReturn the minimum total cost so that every house has water. A house has water if it has its own well or is connected through pipes to a house with a well.\n\n**Example:** `n = 3`, `wells = [1,2,2]`, `pipes = [[1,2,1],[2,3,1]]` returns `3`.\n\n**Constraints:** `1 <= n <= 10^4`, `wells.length == n`.',
      fn: 'minCostToSupplyWater',
      params: [{ name: 'n', type: 'number' }, { name: 'wells', type: 'number[]' }, { name: 'pipes', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [3, [1, 2, 2], [[1, 2, 1], [2, 3, 1]]], expected: 3 },
        { args: [2, [1, 1], [[1, 2, 1], [1, 2, 2]]], expected: 2 },
        { args: [1, [5], []], expected: 5, note: 'one house, one well' },
        { args: [3, [5, 4, 4], [[1, 2, 1], [2, 3, 10]]], expected: 9, note: 'two wells and one pipe' },
        { args: [4, [10, 10, 10, 10], [[1, 2, 1], [2, 3, 1], [3, 4, 1], [1, 4, 5]]], expected: 13, note: 'one well, then pipes' },
        { args: [5, [1, 2, 2, 2, 2], [[1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1]]], expected: 5, note: 'a cheap well at one end of a chain' },
      ],
      hints: [
        'A well is like a pipe from a shared source. Add a virtual node 0 with an edge to each house, costing that house\'s well price.',
        'Now every house must be connected, and the cheapest way to connect everything is an MST over n + 1 nodes.',
        'Kruskal works directly: put the well edges and the pipes in one list, sort, and union.',
      ],
      solution: {
        js: String.raw`function minCostToSupplyWater(n, wells, pipes) {
  const edges = wells.map((w, i) => [0, i + 1, w]).concat(pipes)
  const parent = Array.from({ length: n + 1 }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  let total = 0
  for (const [a, b, cost] of edges.sort((x, y) => x[2] - y[2])) {
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) {
      parent[ra] = rb
      total += cost
    }
  }
  return total
}`,
        py: String.raw`def minCostToSupplyWater(n, wells, pipes):
    edges = [(0, i + 1, w) for i, w in enumerate(wells)] + [tuple(p) for p in pipes]
    parent = list(range(n + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    total = 0
    for a, b, cost in sorted(edges, key=lambda e: e[2]):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            total += cost
    return total`,
      },
      explanation: 'Instead of a special rule for wells, pretend all wells hang off one source node 0. Then "build a well" and "lay a pipe" are both just edges, and the cheapest way to connect every house to the source is the MST of this graph. Each well edge is used only when it is cheaper than reaching that house through pipes. The trick is the standard way to add a per-node cost to an MST problem.',
      complexity: { time: 'O((n + P) log (n + P))', space: 'O(n + P)' },
    },
    {
      id: 'find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree',
      title: 'Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree',
      difficulty: 'hard',
      pattern: 'Test each edge with and without',
      source: { site: 'LeetCode', slug: 'find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree' },
      statement: 'You are given a connected weighted undirected graph with `n` nodes numbered `0` to `n - 1`, and `edges[i] = [a, b, w]`. Edges are indexed by their position in `edges`.\n\nAn edge is **critical** if it appears in every minimum spanning tree (removing it makes the minimum weight go up). An edge is **pseudo-critical** if it appears in some minimum spanning tree but not in all of them.\n\nReturn `[critical, pseudoCritical]`: the indices of each kind. Both lists may be in any order.\n\n**Example:** `n = 4`, `edges = [[0,1,1],[1,2,1],[2,3,1],[0,3,1]]` returns `[[],[0,1,2,3]]`.\n\n**Constraints:** `2 <= n <= 100`, `n - 1 <= edges.length <= n(n-1)/2`.',
      fn: 'findCriticalAndPseudoCriticalEdges',
      params: [{ name: 'n', type: 'number' }, { name: 'edges', type: 'number[][]' }],
      returns: 'number[][]',
      compare: 'unordered-deep',
      tests: [
        {
          args: [5, [[0, 1, 1], [1, 2, 1], [2, 3, 2], [0, 3, 2], [0, 4, 3], [3, 4, 3], [1, 4, 6]]],
          expected: [[0, 1], [2, 3, 4, 5]],
        },
        { args: [4, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 1]]], expected: [[], [0, 1, 2, 3]], note: 'a cycle of equal edges: all are pseudo-critical' },
        { args: [2, [[0, 1, 5]]], expected: [[0], []], note: 'the only edge is critical' },
        { args: [3, [[0, 1, 1], [1, 2, 1], [0, 2, 1]]], expected: [[], [0, 1, 2]] },
        { args: [3, [[0, 1, 1], [1, 2, 2], [0, 2, 3]]], expected: [[0, 1], []], note: 'the heavy edge is in no MST' },
      ],
      hints: [
        'First find the MST weight W, with no edge forced or removed.',
        'An edge is critical when the MST without it is heavier than W (or the graph splits). Remove it and run Kruskal again.',
        'An edge is pseudo-critical when forcing it into the tree still gives weight W. Put it first, then run Kruskal.',
      ],
      solution: {
        js: String.raw`function findCriticalAndPseudoCriticalEdges(n, edges) {
  const order = edges.map((_, i) => i).sort((a, b) => edges[a][2] - edges[b][2])
  const mst = (skip, force) => {
    const parent = Array.from({ length: n }, (_, i) => i)
    const find = (x) => {
      while (parent[x] !== x) {
        parent[x] = parent[parent[x]]
        x = parent[x]
      }
      return x
    }
    const chosen = (force === -1 ? [] : [force]).concat(order.filter((i) => i !== skip))
    let weight = 0
    let used = 0
    for (const i of chosen) {
      const [u, v, w] = edges[i]
      const ru = find(u)
      const rv = find(v)
      if (ru === rv) continue
      parent[ru] = rv
      weight += w
      used++
    }
    return used === n - 1 ? weight : Infinity
  }
  const best = mst(-1, -1)
  const critical = []
  const pseudo = []
  for (let i = 0; i < edges.length; i++) {
    if (mst(i, -1) > best) critical.push(i)
    else if (mst(-1, i) === best) pseudo.push(i)
  }
  return [critical, pseudo]
}`,
        py: String.raw`def findCriticalAndPseudoCriticalEdges(n, edges):
    order = sorted(range(len(edges)), key=lambda i: edges[i][2])

    def mst(skip, force):
        parent = list(range(n))

        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        chosen = ([force] if force != -1 else []) + [i for i in order if i != skip]
        weight, used = 0, 0
        for i in chosen:
            u, v, w = edges[i]
            ru, rv = find(u), find(v)
            if ru != rv:
                parent[ru] = rv
                weight += w
                used += 1
        return weight if used == n - 1 else float('inf')

    best = mst(-1, -1)
    critical, pseudo = [], []
    for i in range(len(edges)):
        if mst(i, -1) > best:
            critical.append(i)
        elif mst(-1, i) == best:
            pseudo.append(i)
    return [critical, pseudo]`,
      },
      explanation: 'With at most about 10^4 edges, the direct test is fast enough: for each edge, run Kruskal twice, once without it and once with it forced in. If removing the edge makes the MST heavier, or disconnects the graph, it is critical. Otherwise, if forcing it in still reaches the minimum weight, some MST uses it, so it is pseudo-critical. Checking critical first matters: a critical edge also passes the forced test, and must not be reported twice.',
      complexity: { time: 'O(E² log E)', space: 'O(V + E)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Redundant Connection II', slug: 'redundant-connection-ii', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Minimum Score of a Path Between Two Cities', slug: 'minimum-score-of-a-path-between-two-cities', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Number of Ways to Arrive at Destination', slug: 'number-of-ways-to-arrive-at-destination', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Minimum Cost to Make at Least One Valid Path in a Grid', slug: 'minimum-cost-to-make-at-least-one-valid-path-in-a-grid', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Number of Good Paths', slug: 'number-of-good-paths', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Number of Operations to Make Network Connected', slug: 'number-of-operations-to-make-network-connected', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Redundant Connection', slug: 'redundant-connection', difficulty: 'medium' },
    { site: 'HackerRank', title: 'Torque and Development', slug: 'torque-and-development', difficulty: 'hard' },
    { site: 'HackerRank', title: 'Journey to the Moon', slug: 'journey-to-the-moon', difficulty: 'medium' },
  ],
  quiz: [
    { q: 'What does the cut property say about the lightest edge crossing a cut?', options: ['It is in no MST', 'It belongs to some MST', 'It is always the last edge added by Kruskal', 'It must be removed'], answer: 1, explain: 'The lightest edge across any cut is safe to add. That safety is why Kruskal and Prim can be greedy.' },
    { q: 'Kruskal is usually chosen for which kind of graph?', options: ['Dense, with about V² edges', 'Sparse, where sorting the edges is cheap', 'Directed graphs only', 'Graphs with negative weights only'], answer: 1, explain: 'Kruskal costs O(E log E) and works well when E is small. Prim with a heap or an O(V²) scan suits dense graphs.' },
    { q: 'What does the union-find check in Kruskal prevent?', options: ['Duplicate edge weights', 'Cycles in the chosen edges', 'Disconnected nodes', 'Negative sums'], answer: 1, explain: 'An edge whose ends are already connected would close a cycle, so Kruskal skips it.' },
    { q: 'In Prim\'s algorithm with a heap, why are stale entries skipped?', options: ['They are slower to compare', 'Their far node is already in the tree, so adding it again would create a cycle', 'Heaps cannot hold duplicate weights', 'They have negative weights'], answer: 1, explain: 'Lazy deletion leaves old edges in the heap. A popped edge whose target is already in the tree is ignored.' },
    { q: 'How do you model a per-house well cost in an MST problem?', options: ['Subtract it from every pipe', 'Add a virtual node connected to each house with the well cost as the edge weight', 'Use BFS instead', 'Multiply the wells by the number of houses'], answer: 1, explain: 'The virtual node stands for the water source. Wells become edges to it, and the MST chooses the cheapest mix of wells and pipes.' },
  ],
}
