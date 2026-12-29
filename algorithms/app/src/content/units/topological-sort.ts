import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'topological-sort',
  title: 'Topological sort',
  phase: 4,
  icon: 'order',
  prereqs: ['graph-traversal'],
  summary: 'Order the items of a directed graph so every item comes after all of its prerequisites, or detect that no such order exists because the dependencies form a cycle.',
  why: 'Courses, build steps, package installs and spreadsheet formulas all have "this must come before that" rules. Topological sort is the tool for them, and the same in-degree and ordering habits return in shortest paths and dynamic programming on graphs.',
  outcomes: [
    'Explain in-degree and use Kahn\'s algorithm: a queue of vertices whose prerequisites are all done.',
    'Detect a cycle by counting how many vertices were placed in the order.',
    'Produce one valid order and explain that a DAG usually has many valid orders.',
    'Compute earliest finish times on a DAG with one pass in topological order.',
    'Turn pairwise ordering rules (such as an alien alphabet) into a graph and reject contradictions.',
  ],
  signals: [
    '"Order these tasks, courses or steps so that each one comes after its dependencies": topological sort.',
    '"Can everything be finished?" or "is there a circular dependency?": Kahn, then compare the count placed with the total.',
    '"Earliest time to finish when some work runs in parallel": topological order, and each task starts after its slowest prerequisite.',
    '"Which nodes never lead into a cycle?": reverse the edges and peel off nodes with no outgoing edges.',
    '"Letters or symbols with a before-after rule": compare neighbouring words, add an edge for each rule, then sort.',
  ],
  terms: [
    { term: 'DAG (directed acyclic graph)', tr: 'Yönlü çevrimsiz graf', meaning: 'A graph whose edges have a direction and which has no cycle. Only a DAG can be topologically sorted.' },
    { term: 'Topological order', tr: 'Topolojik sıralama', meaning: 'A list of all vertices in which every edge u -> v has u before v. A DAG can have several such lists.' },
    { term: 'In-degree', tr: 'Giriş derecesi', meaning: 'The number of edges pointing into a vertex. In-degree 0 means no unmet prerequisites.' },
    { term: 'Kahn\'s algorithm', tr: 'Kahn algoritması', meaning: 'Repeatedly remove a vertex with in-degree 0, add it to the order, and reduce the in-degree of its neighbours.' },
    { term: 'Cycle', tr: 'Çevrim', meaning: 'A path that leads back to its start. A cycle in a dependency graph means no task in it can go first.' },
    { term: 'Post-order', tr: 'Sonrasında sıra', meaning: 'The order in which DFS finishes a vertex, after all of its descendants. Reversing it gives a topological order.' },
    { term: 'Three-colour DFS', tr: 'Üç renkli DFS', meaning: 'DFS where a vertex is white (unseen), grey (on the current path) or black (finished). Meeting a grey vertex means a cycle.' },
    { term: 'Longest path in a DAG', tr: 'DAG üzerinde en uzun yol', meaning: 'Processing vertices in topological order lets you compute the longest chain of dependent work ending at each vertex.' },
  ],
  template: {
    title: 'Kahn\'s algorithm (BFS on in-degree)',
    js: String.raw`function topoSort(n, edges) {
  const adj = Array.from({ length: n }, () => [])
  const indeg = new Array(n).fill(0)
  for (const [u, v] of edges) { // u must come before v
    adj[u].push(v)
    indeg[v]++
  }
  const order = []
  for (let v = 0; v < n; v++) if (indeg[v] === 0) order.push(v)
  for (let head = 0; head < order.length; head++) {
    for (const v of adj[order[head]]) {
      indeg[v]--
      if (indeg[v] === 0) order.push(v)
    }
  }
  return order.length === n ? order : [] // fewer than n means a cycle
}`,
    py: String.raw`def topo_sort(n, edges):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for u, v in edges:  # u must come before v
        adj[u].append(v)
        indeg[v] += 1
    order = [v for v in range(n) if indeg[v] == 0]
    for u in order:  # the list grows while we loop over it
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                order.append(v)
    return order if len(order) == n else []  # fewer than n means a cycle`,
  },
  complexity: [
    { op: 'Kahn\'s algorithm on V vertices and E edges', time: 'O(V + E)', space: 'O(V + E)' },
    { op: 'DFS post-order with three colours', time: 'O(V + E)', space: 'O(V + E) including recursion' },
    { op: 'Earliest finish times (longest path) on a DAG', time: 'O(V + E)', space: 'O(V)' },
    { op: 'Alien alphabet from W words of total length T', time: 'O(T + V + E), where V is the number of letters', space: 'O(V + E)' },
    { op: 'Minimum height trees by peeling leaves', time: 'O(V + E)', space: 'O(V + E)' },
  ],
  resources: [
    { kind: 'article', title: 'Topological Sorting', url: 'https://cp-algorithms.com/graph/topological-sort.html', source: 'CP-Algorithms', why: 'Both methods, Kahn and DFS, with the proof that a DFS finish order is valid. Read the DFS part slowly.', minutes: 15 },
    { kind: 'article', title: 'Topological Sort (Gold module)', url: 'https://usaco.guide/gold/toposort', source: 'USACO Guide', why: 'Competitive-programming treatment with worked examples of ordering and longest paths in a DAG.', minutes: 20 },
    { kind: 'article', title: 'Topological Sorting', url: 'https://www.geeksforgeeks.org/dsa/topological-sorting/', source: 'GeeksforGeeks', why: 'Side-by-side DFS and in-degree versions with short code samples in several languages.', minutes: 12 },
    { kind: 'interactive', title: 'Graph Data Structure and Algorithms', url: 'https://visualgo.net/en/graphds', source: 'VisuAlgo', why: 'Build a small directed graph and watch in-degrees change when vertices are removed.', minutes: 10 },
  ],
  problems: [
    {
      id: 'course-schedule',
      title: 'Course Schedule',
      difficulty: 'medium',
      pattern: 'Cycle detection with Kahn',
      source: { site: 'LeetCode', slug: 'course-schedule' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'There are `numCourses` courses labelled `0` to `numCourses - 1`. `prerequisites[i] = [a, b]` means you must take course `b` before course `a`. Return `true` if you can take every course, and `false` if the prerequisites form a cycle.\n\n**Example:** `numCourses = 2, prerequisites = [[1,0]]` returns `true`.',
      fn: 'canFinish',
      params: [{ name: 'numCourses', type: 'number' }, { name: 'prerequisites', type: 'number[][]' }],
      returns: 'boolean',
      tests: [
        { args: [2, [[1, 0]]], expected: true },
        { args: [2, [[1, 0], [0, 1]]], expected: false, note: 'each course needs the other' },
        { args: [1, []], expected: true, note: 'one course, no prerequisites' },
        { args: [4, [[1, 0], [2, 1], [3, 2]]], expected: true, note: 'a chain' },
        { args: [3, [[0, 1], [1, 2], [2, 0]]], expected: false, note: 'a three-course cycle' },
        { args: [4, [[1, 0], [2, 0], [3, 1], [3, 2]]], expected: true, note: 'two paths merge' },
      ],
      hints: [
        'A course with no prerequisites can be taken now. Once it is taken, it unlocks the courses that listed it.',
        'Count the in-degree of each course. Repeatedly take a course with in-degree 0 and lower the in-degree of the courses it unlocks. If you cannot take all courses, something is in a cycle.',
      ],
      solution: {
        js: String.raw`function canFinish(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => [])
  const indeg = new Array(numCourses).fill(0)
  for (const [course, pre] of prerequisites) {
    adj[pre].push(course)
    indeg[course]++
  }
  const ready = []
  for (let c = 0; c < numCourses; c++) if (indeg[c] === 0) ready.push(c)
  let taken = 0
  for (let head = 0; head < ready.length; head++) {
    taken++
    for (const next of adj[ready[head]]) {
      indeg[next]--
      if (indeg[next] === 0) ready.push(next)
    }
  }
  return taken === numCourses
}`,
        py: String.raw`def canFinish(numCourses, prerequisites):
    adj = [[] for _ in range(numCourses)]
    indeg = [0] * numCourses
    for course, pre in prerequisites:
        adj[pre].append(course)
        indeg[course] += 1
    ready = [c for c in range(numCourses) if indeg[c] == 0]
    taken = 0
    for c in ready:
        taken += 1
        for nxt in adj[c]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                ready.append(nxt)
    return taken == numCourses`,
      },
      explanation: 'Only the count matters here, not the order. Kahn\'s algorithm takes courses whose prerequisites are all done. A course on a cycle never reaches in-degree 0, because each course in the cycle waits for another one in the cycle. So if fewer than `numCourses` courses are taken, a cycle exists. The `taken` counter is the whole cycle test.',
      complexity: { time: 'O(V + E)', space: 'O(V + E)' },
    },
    {
      id: 'course-schedule-ii',
      title: 'Course Schedule II',
      difficulty: 'medium',
      pattern: 'Output a topological order',
      source: { site: 'LeetCode', slug: 'course-schedule-ii' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'There are `numCourses` courses labelled `0` to `numCourses - 1`. `prerequisites[i] = [a, b]` means course `b` must be taken before course `a`. Return an order in which you can take all the courses, or `[]` if it is impossible. More than one order may be valid; any valid one is accepted.\n\n**Example:** `numCourses = 2, prerequisites = [[1,0]]` returns `[0,1]`.',
      fn: 'findOrder',
      params: [{ name: 'numCourses', type: 'number' }, { name: 'prerequisites', type: 'number[][]' }],
      returns: 'number[]',
      compare: 'custom',
      checker: String.raw`(args, out) => {
  const n = args[0]
  const pairs = args[1]
  if (out.length === 0) {
    const done = new Set()
    let moved = true
    while (moved) {
      moved = false
      for (let c = 0; c < n; c++) {
        if (!done.has(c) && pairs.every(([a, b]) => a !== c || done.has(b))) {
          done.add(c)
          moved = true
        }
      }
    }
    return done.size < n
  }
  const pos = new Map(out.map((c, i) => [c, i]))
  return out.length === n && Array.from({ length: n }, (_, c) => pos.has(c)).every(Boolean) && pairs.every(([a, b]) => pos.get(b) < pos.get(a))
}`,
      tests: [
        { args: [2, [[1, 0]]], expected: [0, 1] },
        { args: [4, [[1, 0], [2, 0], [3, 1], [3, 2]]], expected: [0, 1, 2, 3], note: 'any order that respects the diamond is fine' },
        { args: [2, [[1, 0], [0, 1]]], expected: [], note: 'a cycle, so the answer is empty' },
        { args: [1, []], expected: [0] },
        { args: [3, [[2, 1], [1, 0]]], expected: [0, 1, 2] },
        { args: [3, [[0, 1], [1, 2], [2, 0]]], expected: [], note: 'a three-course cycle' },
      ],
      hints: [
        'The same queue as Course Schedule works here. Record each course when you take it.',
        'If you took every course, the recorded list is the answer. Otherwise return [].',
      ],
      solution: {
        js: String.raw`function findOrder(numCourses, prerequisites) {
  const adj = Array.from({ length: numCourses }, () => [])
  const indeg = new Array(numCourses).fill(0)
  for (const [course, pre] of prerequisites) {
    adj[pre].push(course)
    indeg[course]++
  }
  const order = []
  for (let c = 0; c < numCourses; c++) if (indeg[c] === 0) order.push(c)
  for (let head = 0; head < order.length; head++) {
    for (const next of adj[order[head]]) {
      indeg[next]--
      if (indeg[next] === 0) order.push(next)
    }
  }
  return order.length === numCourses ? order : []
}`,
        py: String.raw`def findOrder(numCourses, prerequisites):
    adj = [[] for _ in range(numCourses)]
    indeg = [0] * numCourses
    for course, pre in prerequisites:
        adj[pre].append(course)
        indeg[course] += 1
    order = [c for c in range(numCourses) if indeg[c] == 0]
    for c in order:
        for nxt in adj[c]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                order.append(nxt)
    return order if len(order) == numCourses else []`,
      },
      explanation: 'The queue of ready courses is the answer itself: the order in which they were added is a valid schedule, because each course was added only after its prerequisites. Many orders are valid for most inputs, so the test uses a checker. It confirms the list is complete and that every prerequisite appears earlier, and it confirms that `[]` is returned only when a cycle really exists.',
      complexity: { time: 'O(V + E)', space: 'O(V + E)' },
    },
    {
      id: 'find-eventual-safe-states',
      title: 'Find Eventual Safe States',
      difficulty: 'medium',
      pattern: 'Peel terminal nodes on the reversed graph',
      source: { site: 'LeetCode', slug: 'find-eventual-safe-states' },
      lists: ['grind75'],
      statement: 'A directed graph has `n` nodes labelled `0` to `n - 1`, given as `graph[i]`, the list of nodes that node `i` points to. A node is **safe** if every path that starts from it ends at a node with no outgoing edges. Return all safe nodes in ascending order.\n\n**Example:** `graph = [[1],[2],[]]` returns `[0,1,2]`.',
      fn: 'eventualSafeNodes',
      params: [{ name: 'graph', type: 'number[][]' }],
      returns: 'number[]',
      tests: [
        { args: [[[1], [2], []]], expected: [0, 1, 2] },
        { args: [[[1], [0]]], expected: [], note: 'two nodes in a cycle are never safe' },
        { args: [[[1, 2], [3], [3], [4], []]], expected: [0, 1, 2, 3, 4], note: 'no cycle at all' },
        { args: [[[1], [2], [0], [4], []]], expected: [3, 4], note: 'a cycle on 0, 1, 2 that nothing escapes' },
        { args: [[[1, 3], [2], [1], []]], expected: [3], note: 'node 0 can reach the cycle 1 and 2' },
        { args: [[[]]], expected: [0], note: 'a single terminal node' },
      ],
      hints: [
        'A node that points into a cycle is unsafe, and so is any node that points to an unsafe node. Work out which nodes are unsafe from the outside in.',
        'Reverse the edges. A node with no outgoing edges in the original is a terminal node; peel terminal nodes off, and a node becomes safe once all of its outgoing targets have been peeled.',
      ],
      solution: {
        js: String.raw`function eventualSafeNodes(graph) {
  const n = graph.length
  const rev = Array.from({ length: n }, () => [])
  const outdeg = new Array(n).fill(0)
  for (let u = 0; u < n; u++) {
    outdeg[u] = graph[u].length
    for (const v of graph[u]) rev[v].push(u)
  }
  const safe = []
  for (let u = 0; u < n; u++) if (outdeg[u] === 0) safe.push(u)
  for (let head = 0; head < safe.length; head++) {
    for (const p of rev[safe[head]]) {
      outdeg[p]--
      if (outdeg[p] === 0) safe.push(p)
    }
  }
  return safe.sort((a, b) => a - b)
}`,
        py: String.raw`def eventualSafeNodes(graph):
    n = len(graph)
    rev = [[] for _ in range(n)]
    outdeg = [0] * n
    for u in range(n):
        outdeg[u] = len(graph[u])
        for v in graph[u]:
            rev[v].append(u)
    safe = [u for u in range(n) if outdeg[u] == 0]
    for v in safe:
        for p in rev[v]:
            outdeg[p] -= 1
            if outdeg[p] == 0:
                safe.append(p)
    return sorted(safe)`,
      },
      explanation: 'A node is safe exactly when it is removed by the same peeling process as Kahn, run on the reversed graph. Terminal nodes (outdegree 0) are safe to start with. When a safe node is found, each node that points to it loses one unmet target, and a node whose count reaches 0 is safe too. Nodes on a cycle or leading into one never reach 0, so they are never added.',
      complexity: { time: 'O(V + E)', space: 'O(V + E)' },
    },
    {
      id: 'minimum-height-trees',
      title: 'Minimum Height Trees',
      difficulty: 'medium',
      pattern: 'Trim leaves layer by layer',
      source: { site: 'LeetCode', slug: 'minimum-height-trees' },
      lists: [],
      statement: 'A tree has `n` nodes labelled `0` to `n - 1`, with `n - 1` undirected edges. Choosing a node as the root gives a tree whose height is the longest distance from the root to any node. Return every root that gives the minimum height. The answer may be in any order.\n\n**Example:** `n = 4, edges = [[0,1],[1,2],[2,3]]` returns `[1,2]`.',
      fn: 'findMinHeightTrees',
      params: [{ name: 'n', type: 'number' }, { name: 'edges', type: 'number[][]' }],
      returns: 'number[]',
      compare: 'unordered',
      tests: [
        { args: [1, []], expected: [0], note: 'a single node' },
        { args: [2, [[0, 1]]], expected: [0, 1] },
        { args: [4, [[1, 0], [1, 2], [1, 3]]], expected: [1], note: 'a star with a centre' },
        { args: [5, [[0, 1], [1, 2], [2, 3], [3, 4]]], expected: [2], note: 'a path of five' },
        { args: [4, [[0, 1], [1, 2], [2, 3]]], expected: [1, 2], note: 'a path of four has two centres' },
      ],
      hints: [
        'The best root is near the middle of the longest path. Which nodes are the ends of the longest path?',
        'Remove all leaves at once, layer by layer. Stop when two or one nodes remain: those are the roots.',
      ],
      solution: {
        js: String.raw`function findMinHeightTrees(n, edges) {
  if (n === 1) return [0]
  const adj = Array.from({ length: n }, () => [])
  const deg = new Array(n).fill(0)
  for (const [a, b] of edges) {
    adj[a].push(b)
    adj[b].push(a)
    deg[a]++
    deg[b]++
  }
  let leaves = []
  for (let v = 0; v < n; v++) if (deg[v] === 1) leaves.push(v)
  let remaining = n
  while (remaining > 2) {
    remaining -= leaves.length
    const next = []
    for (const leaf of leaves) {
      for (const v of adj[leaf]) {
        deg[v]--
        if (deg[v] === 1) next.push(v)
      }
    }
    leaves = next
  }
  return leaves
}`,
        py: String.raw`def findMinHeightTrees(n, edges):
    if n == 1:
        return [0]
    adj = [[] for _ in range(n)]
    deg = [0] * n
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
        deg[a] += 1
        deg[b] += 1
    leaves = [v for v in range(n) if deg[v] == 1]
    remaining = n
    while remaining > 2:
        remaining -= len(leaves)
        nxt = []
        for leaf in leaves:
            for v in adj[leaf]:
                deg[v] -= 1
                if deg[v] == 1:
                    nxt.append(v)
        leaves = nxt
    return leaves`,
      },
      explanation: 'This is topological-style peeling on an undirected tree. Each round removes every current leaf, which is one layer of the tree from the outside in. The last one or two nodes left are the centres, and a centre is the root with the smallest height. A tree with n nodes has at most two centres, so the loop stops when two or fewer remain. Each node is removed once, so the total work is linear.',
      complexity: { time: 'O(V + E)', space: 'O(V + E)' },
    },
    {
      id: 'sort-items-by-dependency',
      title: 'Sort Items by Dependency',
      difficulty: 'medium',
      pattern: 'Topological sort on dependency lists',
      source: { site: 'Classic' },
      lists: [],
      statement: 'There are `n` items labelled `0` to `n - 1`. `deps[i]` lists the items that must be placed before item `i`. Return one order of all items that respects every dependency. If the dependencies contain a cycle, return `[]`. Any valid order is accepted.\n\n**Example:** `n = 3, deps = [[],[0],[1]]` returns `[0,1,2]`.',
      fn: 'sortItems',
      params: [{ name: 'n', type: 'number' }, { name: 'deps', type: 'number[][]' }],
      returns: 'number[]',
      compare: 'custom',
      checker: String.raw`(args, out) => {
  const n = args[0]
  const deps = args[1]
  if (out.length === 0) {
    const done = new Set()
    let moved = true
    while (moved) {
      moved = false
      for (let i = 0; i < n; i++) {
        if (!done.has(i) && deps[i].every((d) => done.has(d))) {
          done.add(i)
          moved = true
        }
      }
    }
    return done.size < n
  }
  const pos = new Map(out.map((x, i) => [x, i]))
  return out.length === n && Array.from({ length: n }, (_, i) => pos.has(i)).every(Boolean) && deps.every((ds, i) => ds.every((d) => pos.get(d) < pos.get(i)))
}`,
      tests: [
        { args: [3, [[], [0], [1]]], expected: [0, 1, 2] },
        { args: [4, [[], [], [0, 1], [2]]], expected: [0, 1, 2, 3], note: 'two starting items' },
        { args: [2, [[1], [0]]], expected: [], note: 'a two-item cycle' },
        { args: [1, [[]]], expected: [0], note: 'one item' },
        { args: [3, [[2], [], []]], expected: [2, 0, 1], note: 'item 0 waits for item 2' },
        { args: [3, [[1], [2], [0]]], expected: [], note: 'a three-item cycle' },
      ],
      hints: [
        'Turn deps into edges: each d in deps[i] is an edge from d to i. Then this is the same problem as Course Schedule II.',
        'Use Kahn: items with no dependencies go first. Return the order if it contains all n items, otherwise [].',
      ],
      solution: {
        js: String.raw`function sortItems(n, deps) {
  const adj = Array.from({ length: n }, () => [])
  const indeg = new Array(n).fill(0)
  deps.forEach((ds, i) => {
    for (const d of ds) {
      adj[d].push(i)
      indeg[i]++
    }
  })
  const order = []
  for (let i = 0; i < n; i++) if (indeg[i] === 0) order.push(i)
  for (let head = 0; head < order.length; head++) {
    for (const v of adj[order[head]]) {
      indeg[v]--
      if (indeg[v] === 0) order.push(v)
    }
  }
  return order.length === n ? order : []
}`,
        py: String.raw`def sortItems(n, deps):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for i, ds in enumerate(deps):
        for d in ds:
            adj[d].append(i)
            indeg[i] += 1
    order = [i for i in range(n) if indeg[i] == 0]
    for u in order:
        for v in adj[u]:
            indeg[v] -= 1
            if indeg[v] == 0:
                order.append(v)
    return order if len(order) == n else []`,
      },
      explanation: 'Reading "deps[i]" as incoming edges is the only step that is easy to get backwards: the edge goes from the dependency to the item that needs it. After that the code is Kahn\'s algorithm. A cycle leaves some items with in-degree above 0 forever, so fewer than n items are placed and the answer is `[]`.',
      complexity: { time: 'O(V + E)', space: 'O(V + E)' },
    },
    {
      id: 'parallel-courses-iii',
      title: 'Parallel Courses III',
      difficulty: 'hard',
      pattern: 'Longest path in a DAG',
      source: { site: 'LeetCode', slug: 'parallel-courses-iii' },
      lists: [],
      statement: 'There are `n` courses labelled `0` to `n - 1`, and course `i` takes `time[i]` months. You may take any number of courses at the same time, as long as each course starts only after all of its prerequisites are finished. `relations` holds pairs `[a, b]` meaning course `a` must be finished before course `b` starts. Labels are 0-based here. Return the minimum number of months needed to finish every course. The relations never form a cycle.\n\n**Example:** `n = 3, relations = [[0,2],[1,2]], time = [3,2,5]` returns `8`.\n\n*Adapted from LeetCode Parallel Courses III, which labels courses from 1.*',
      fn: 'minimumTime',
      params: [{ name: 'n', type: 'number' }, { name: 'relations', type: 'number[][]' }, { name: 'time', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [3, [[0, 2], [1, 2]], [3, 2, 5]], expected: 8 },
        { args: [5, [[0, 1], [1, 2], [2, 3], [3, 4]], [1, 2, 3, 4, 5]], expected: 15, note: 'a chain: times add up' },
        { args: [3, [], [4, 1, 2]], expected: 4, note: 'no relations: the slowest course decides' },
        { args: [4, [[0, 2], [0, 3], [1, 3]], [2, 4, 1, 3]], expected: 7, note: 'course 3 waits for both 0 and 1' },
        { args: [1, [], [5]], expected: 5, note: 'one course' },
      ],
      hints: [
        'A course starts when its slowest prerequisite finishes, so each course finishes at (latest prerequisite finish) + its own time.',
        'Process courses in topological order (Kahn). When a course is taken, compute its finish time and push the maximum into each course it unlocks. The answer is the largest finish time.',
      ],
      solution: {
        js: String.raw`function minimumTime(n, relations, time) {
  const adj = Array.from({ length: n }, () => [])
  const indeg = new Array(n).fill(0)
  for (const [a, b] of relations) {
    adj[a].push(b)
    indeg[b]++
  }
  const ready = new Array(n).fill(0)
  const queue = []
  for (let c = 0; c < n; c++) if (indeg[c] === 0) queue.push(c)
  let answer = 0
  for (let head = 0; head < queue.length; head++) {
    const c = queue[head]
    const finish = ready[c] + time[c]
    answer = Math.max(answer, finish)
    for (const next of adj[c]) {
      ready[next] = Math.max(ready[next], finish)
      indeg[next]--
      if (indeg[next] === 0) queue.push(next)
    }
  }
  return answer
}`,
        py: String.raw`def minimumTime(n, relations, time):
    adj = [[] for _ in range(n)]
    indeg = [0] * n
    for a, b in relations:
        adj[a].append(b)
        indeg[b] += 1
    ready = [0] * n
    queue = [c for c in range(n) if indeg[c] == 0]
    answer = 0
    for c in queue:
        finish = ready[c] + time[c]
        answer = max(answer, finish)
        for nxt in adj[c]:
            ready[nxt] = max(ready[nxt], finish)
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                queue.append(nxt)
    return answer`,
      },
      explanation: 'Taking courses in parallel means the total time is the longest chain of dependent courses, weighted by their durations. That is the longest path in a DAG. Kahn\'s order guarantees that when a course is popped, every prerequisite has already pushed its finish time into `ready`. One pass in topological order therefore computes every finish time, and the answer is the largest one.',
      complexity: { time: 'O(V + E)', space: 'O(V + E)' },
    },
    {
      id: 'alien-dictionary',
      title: 'Alien Dictionary',
      difficulty: 'hard',
      pattern: 'Edges from neighbouring words',
      source: { site: 'Classic' },
      lists: [],
      statement: 'You are given a list of words, sorted in an unknown alien language, using its letters. Return a string of the distinct letters in the alien order. If the words cannot all be sorted (the rules contradict each other, or a word comes before its own prefix that is shorter), return `""`. Each letter that appears in any word must appear in the answer.\n\n**Example:** `["wrt","wrf","er","ett","rftt"]` returns `"wertf"`.',
      fn: 'alienOrder',
      params: [{ name: 'words', type: 'string[]' }],
      returns: 'string',
      tests: [
        { args: [['wrt', 'wrf', 'er', 'ett', 'rftt']], expected: 'wertf' },
        { args: [['z', 'x']], expected: 'zx' },
        { args: [['z', 'x', 'z']], expected: '', note: 'z before x and x before z: a cycle' },
        { args: [['abc', 'ab']], expected: '', note: 'a word comes before its shorter prefix' },
        { args: [['x', 'y', 'z']], expected: 'xyz' },
      ],
      hints: [
        'Compare each pair of neighbouring words. The first position where they differ gives one rule: the letter from the earlier word comes first.',
        'Make a graph with one vertex per letter and one edge per rule, then run Kahn. If not every letter is placed, the rules contradict each other.',
      ],
      solution: {
        js: String.raw`function alienOrder(words) {
  const adj = new Map()
  const indeg = new Map()
  for (const w of words) {
    for (const c of w) {
      if (!adj.has(c)) {
        adj.set(c, new Set())
        indeg.set(c, 0)
      }
    }
  }
  for (let i = 0; i + 1 < words.length; i++) {
    const a = words[i]
    const b = words[i + 1]
    const len = Math.min(a.length, b.length)
    let j = 0
    while (j < len && a[j] === b[j]) j++
    if (j === len) {
      if (a.length > b.length) return ''
      continue
    }
    if (!adj.get(a[j]).has(b[j])) {
      adj.get(a[j]).add(b[j])
      indeg.set(b[j], indeg.get(b[j]) + 1)
    }
  }
  const order = [...indeg.keys()].filter((c) => indeg.get(c) === 0)
  for (let head = 0; head < order.length; head++) {
    for (const d of adj.get(order[head])) {
      indeg.set(d, indeg.get(d) - 1)
      if (indeg.get(d) === 0) order.push(d)
    }
  }
  return order.length === indeg.size ? order.join('') : ''
}`,
        py: String.raw`def alienOrder(words):
    adj = {c: set() for w in words for c in w}
    indeg = {c: 0 for c in adj}
    for i in range(len(words) - 1):
        a = words[i]
        b = words[i + 1]
        n = min(len(a), len(b))
        j = 0
        while j < n and a[j] == b[j]:
            j += 1
        if j == n:
            if len(a) > len(b):
                return ''
            continue
        if b[j] not in adj[a[j]]:
            adj[a[j]].add(b[j])
            indeg[b[j]] += 1
    order = [c for c in adj if indeg[c] == 0]
    for c in order:
        for d in adj[c]:
            indeg[d] -= 1
            if indeg[d] == 0:
                order.append(d)
    return ''.join(order) if len(order) == len(adj) else ''`,
      },
      explanation: 'Only neighbouring words need comparing: if the list is sorted, every other pair follows by transitivity. The first differing position gives a rule between two letters. A prefix case (a longer word before its own prefix) is impossible in any alphabet, so it is rejected directly. Kahn then orders the letters, and a cycle of rules shows up as letters that never reach in-degree 0. Letters that appear only in one word still get placed, because they start with in-degree 0.',
      complexity: { time: 'O(T + V + E)', space: 'O(V + E)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Loud and Rich', slug: 'loud-and-rich', difficulty: 'medium' },
    { site: 'LeetCode', title: 'All Ancestors of a Node in a Directed Acyclic Graph', slug: 'all-ancestors-of-a-node-in-a-directed-acyclic-graph', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Course Schedule IV', slug: 'course-schedule-iv', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Longest Cycle in a Graph', slug: 'longest-cycle-in-a-graph', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Largest Color Value in a Directed Graph', slug: 'largest-color-value-in-a-directed-graph', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Maximum Employees to Be Invited to a Meeting', slug: 'maximum-employees-to-be-invited-to-a-meeting', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Longest Path With Different Adjacent Characters', slug: 'longest-path-with-different-adjacent-characters', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Sort Items by Groups Respecting Dependencies', slug: 'sort-items-by-groups-respecting-dependencies', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Build a Matrix With Conditions', slug: 'build-a-matrix-with-conditions', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Find All People With Secret', slug: 'find-all-people-with-secret', difficulty: 'hard' },
  ],
  quiz: [
    { q: 'What is the in-degree of a vertex?', options: ['The number of edges leaving it', 'The number of edges pointing into it', 'Its distance from the start', 'The number of neighbours it has in total'], answer: 1, explain: 'In-degree counts incoming edges. A vertex with in-degree 0 has no unfinished prerequisites, so it can go next.' },
    { q: 'How does Kahn\'s algorithm detect a cycle?', options: ['It runs DFS and looks for a loop', 'It finishes with fewer vertices in the order than the graph has', 'It checks whether any vertex has two parents', 'It counts the edges'], answer: 1, explain: 'Vertices on a cycle each wait for another vertex on the cycle, so their in-degree never reaches 0 and they are never added.' },
    { q: 'Why does reversing the DFS finish order give a valid topological order?', options: ['Finished vertices are always in alphabetical order', 'A vertex finishes only after everything reachable from it has finished, so reversed, it comes before them', 'The reversal removes cycles', 'Reversing makes every edge undirected'], answer: 1, explain: 'If u has an edge to v, v finishes before u. Reversing the list puts u before v, which is what a topological order requires.' },
    { q: 'Why can a DAG have several topological orders?', options: ['Because some vertices are not connected', 'Because the order is chosen at random', 'Because two vertices with no path between them can come in either order', 'Because edges can be weighted'], answer: 2, explain: 'Only the relations along edges are fixed. Unrelated vertices can appear in either order, so the answer is not unique.' },
    { q: 'In Parallel Courses III, what is the answer when every course is independent?', options: ['The sum of all times', 'The largest single course time', 'The average time', 'The number of courses'], answer: 1, explain: 'With no prerequisites all courses run at once, so the total time is the slowest course. The sum would apply only to a chain.' },
    { q: 'What makes a graph impossible to topologically sort?', options: ['Any vertex with two outgoing edges', 'A vertex with in-degree 0', 'A cycle', 'Unweighted edges'], answer: 2, explain: 'A cycle means each of its vertices must come before the others, which cannot hold. Every other graph, even one with many branches, can be sorted.' },
  ],
}
