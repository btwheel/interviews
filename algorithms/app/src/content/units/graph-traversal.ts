import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'graph-traversal',
  title: 'Graphs: BFS and DFS',
  phase: 4,
  icon: 'graph',
  prereqs: ['binary-trees', 'hashing'],
  summary: 'Visit every node reachable from a start point, using a queue for breadth-first search or a stack (recursion) for depth-first search, and a visited set so no node is handled twice.',
  why: 'Graphs model maps, networks, dependencies and grids. Almost every graph question reduces to one of these two traversals, and topological sort, shortest paths and union-find all reuse their queue and visited-set habits.',
  outcomes: [
    'Turn an edge list into an adjacency list and say why it is usually better than a matrix.',
    'Write BFS with a queue and explain why it finds shortest paths in unweighted graphs.',
    'Write DFS both recursively and with an explicit stack, using a visited set.',
    'Count connected components or islands with one outer loop that starts a traversal at each unvisited node.',
    'Recognise when several sources should spread together, and start them in one multi-source BFS.',
  ],
  signals: [
    '"Is there a path from A to B?": any traversal from A with a visited set.',
    '"Fewest steps, minimum minutes, shortest route" in an unweighted graph: BFS, level by level.',
    '"Count the islands, regions, groups or components": loop over all nodes, traverse from each unvisited one.',
    '"Everything spreads at the same time from several starts": multi-source BFS.',
    '"Grid cells connected to their four neighbours": the grid is a graph; each cell is a node.',
    '"Cells on the border that cannot be enclosed": start the search from the border and mark what you reach.',
  ],
  terms: [
    { term: 'Vertex (node)', tr: 'Düğüm', meaning: 'One thing in the graph: a city, a person, a course or a grid cell.' },
    { term: 'Edge', tr: 'Kenar', meaning: 'A link between two vertices. In an undirected graph the link works both ways; in a directed graph it works one way.' },
    { term: 'Adjacency list', tr: 'Komşuluk listesi', meaning: 'For each vertex, a list of the vertices it links to. It takes O(V + E) space, which suits sparse graphs.' },
    { term: 'Visited set', tr: 'Ziyaret edilmiş küme', meaning: 'The vertices already queued or explored. Without it, a cycle sends the search around forever.' },
    { term: 'Breadth-first search (BFS)', tr: 'Genişlik öncelikli arama', meaning: 'Explore all vertices at distance 1, then 2, and so on, using a queue (first in, first out).' },
    { term: 'Depth-first search (DFS)', tr: 'Derinlik öncelikli arama', meaning: 'Follow one path as far as it goes, then back up. It uses recursion or an explicit stack (last in, first out).' },
    { term: 'Connected component', tr: 'Bağlı bileşen', meaning: 'A maximal group of vertices that can all reach each other. Counting them means one traversal per group.' },
    { term: 'Multi-source BFS', tr: 'Çok kaynaklı BFS', meaning: 'Put every starting vertex in the first queue at once. The distance then measures the nearest source.' },
  ],
  template: {
    title: 'BFS with a queue, DFS with a stack',
    js: String.raw`function bfs(adj, start) {
  const seen = new Set([start])
  const queue = [start]
  let head = 0 // index of the front of the queue
  while (head < queue.length) {
    const u = queue[head++]
    for (const v of adj[u]) {
      if (seen.has(v)) continue
      seen.add(v)
      queue.push(v)
    }
  }
  return seen
}

function dfs(adj, u, seen = new Set()) {
  seen.add(u)
  for (const v of adj[u]) if (!seen.has(v)) dfs(adj, v, seen)
  return seen
}`,
    py: String.raw`from collections import deque

def bfs(adj, start):
    seen = {start}
    queue = deque([start])
    while queue:
        u = queue.popleft()
        for v in adj[u]:
            if v not in seen:
                seen.add(v)
                queue.append(v)
    return seen

def dfs(adj, u, seen=None):
    if seen is None:
        seen = set()
    seen.add(u)
    for v in adj[u]:
        if v not in seen:
            dfs(adj, v, seen)
    return seen`,
  },
  complexity: [
    { op: 'Build an adjacency list from E edges', time: 'O(V + E)', space: 'O(V + E)' },
    { op: 'Adjacency matrix for V vertices', time: 'O(V²) to build and to scan neighbours', space: 'O(V²)' },
    { op: 'BFS or DFS over V vertices and E edges', time: 'O(V + E)', space: 'O(V) for visited and queue or stack' },
    { op: 'Traversal of an R × C grid', time: 'O(R · C)', space: 'O(R · C)' },
    { op: 'Count connected components', time: 'O(V + E)', space: 'O(V)' },
    { op: 'Multi-source BFS from k sources', time: 'O(V + E), sources are not repeated', space: 'O(V)' },
  ],
  resources: [
    { kind: 'interactive', title: 'Graph Data Structure and Algorithms', url: 'https://visualgo.net/en/graphds', source: 'VisuAlgo', why: 'Step through BFS and DFS on a graph you draw. Watch the queue and the visited marks change.', minutes: 15 },
    { kind: 'article', title: 'Breadth First Search', url: 'https://cp-algorithms.com/graph/breadth-first-search.html', source: 'CP-Algorithms', why: 'Why BFS gives shortest distances in unweighted graphs, with the proof and the code in C++.', minutes: 12 },
    { kind: 'article', title: 'Depth First Search', url: 'https://cp-algorithms.com/graph/depth-first-search.html', source: 'CP-Algorithms', why: 'Entry and exit times, classification of edges, and why DFS is the base of many graph algorithms.', minutes: 12 },
    { kind: 'article', title: 'Graph cheatsheet for coding interviews', url: 'https://www.techinterviewhandbook.org/algorithms/graph/', source: 'Tech Interview Handbook', why: 'Short list of representations, traversals and the classic questions with their usual patterns.', minutes: 10 },
    { kind: 'docs', title: 'collections.deque', url: 'https://docs.python.org/3/library/collections.html#collections.deque', source: 'Python docs', why: 'popleft() is O(1). list.pop(0) is O(n), which quietly turns BFS into O(n²) in Python.', minutes: 5 },
  ],
  problems: [
    {
      id: 'find-if-path-exists-in-graph',
      title: 'Find if Path Exists in Graph',
      difficulty: 'easy',
      pattern: 'Reachability from a start',
      source: { site: 'LeetCode', slug: 'find-if-path-exists-in-graph' },
      lists: [],
      statement: 'There are `n` vertices numbered `0` to `n - 1`. `edges[i] = [a, b]` is an undirected edge between `a` and `b`. Return `true` if there is a path from `source` to `destination`, and `false` otherwise. A vertex is always connected to itself.\n\n**Example:** `n = 3, edges = [[0,1],[1,2],[2,0]], source = 0, destination = 2` returns `true`.',
      fn: 'validPath',
      params: [{ name: 'n', type: 'number' }, { name: 'edges', type: 'number[][]' }, { name: 'source', type: 'number' }, { name: 'destination', type: 'number' }],
      returns: 'boolean',
      tests: [
        { args: [3, [[0, 1], [1, 2], [2, 0]], 0, 2], expected: true },
        { args: [6, [[0, 1], [0, 2], [3, 5], [5, 4], [4, 3]], 0, 5], expected: false, note: 'two separate groups' },
        { args: [1, [], 0, 0], expected: true, note: 'a vertex with itself' },
        { args: [4, [[0, 1], [2, 3]], 0, 3], expected: false },
        { args: [5, [[0, 1], [1, 2], [3, 4]], 3, 4], expected: true },
      ],
      hints: [
        'Build the adjacency list first: every edge goes in both directions because the graph is undirected.',
        'Start a search at source with a visited set. If you pop destination, you are done. If the search ends first, there is no path.',
      ],
      solution: {
        js: String.raw`function validPath(n, edges, source, destination) {
  const adj = Array.from({ length: n }, () => [])
  for (const [a, b] of edges) {
    adj[a].push(b)
    adj[b].push(a)
  }
  const seen = new Set([source])
  const stack = [source]
  while (stack.length) {
    const u = stack.pop()
    if (u === destination) return true
    for (const v of adj[u]) {
      if (!seen.has(v)) {
        seen.add(v)
        stack.push(v)
      }
    }
  }
  return false
}`,
        py: String.raw`def validPath(n, edges, source, destination):
    adj = [[] for _ in range(n)]
    for a, b in edges:
        adj[a].append(b)
        adj[b].append(a)
    seen = {source}
    stack = [source]
    while stack:
        u = stack.pop()
        if u == destination:
            return True
        for v in adj[u]:
            if v not in seen:
                seen.add(v)
                stack.append(v)
    return False`,
      },
      explanation: 'The answer is a yes/no reachability question, so either traversal works. Here the search uses a stack, which is DFS with an explicit stack. The visited set is created with `source` already in it, so the start is never pushed twice. Checking `destination` when a vertex is popped is enough; it also returns at once when source equals destination.',
      complexity: { time: 'O(V + E)', space: 'O(V + E)' },
    },
    {
      id: 'number-of-islands',
      title: 'Number of Islands',
      difficulty: 'medium',
      pattern: 'Count components with a grid DFS',
      source: { site: 'LeetCode', slug: 'number-of-islands' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Given an `m x n` grid of `"1"` (land) and `"0"` (water), return the number of islands. An island is a group of land cells connected horizontally or vertically. Diagonal cells do not connect.\n\n**Example:** a grid whose top-left block of land is one island and whose isolated land cell on the right is another returns `2`.',
      fn: 'numIslands',
      params: [{ name: 'grid', type: 'string[][]' }],
      returns: 'number',
      tests: [
        { args: [[['1', '1', '1', '1', '0'], ['1', '1', '0', '1', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '0', '0', '0']]], expected: 1 },
        { args: [[['1', '1', '0', '0', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '1', '0', '0'], ['0', '0', '0', '1', '1']]], expected: 3 },
        { args: [[['0']]], expected: 0, note: 'no land' },
        { args: [[['1']]], expected: 1, note: 'single land cell' },
        { args: [[['1', '0', '1'], ['0', '1', '0'], ['1', '0', '1']]], expected: 5, note: 'diagonal cells are separate islands' },
      ],
      hints: [
        'Walk every cell. Each time you find land you have not visited, you have found a new island.',
        'When you find new land, traverse everything connected to it and mark it visited, so the outer loop skips it later.',
      ],
      solution: {
        js: String.raw`function numIslands(grid) {
  const rows = grid.length
  const cols = grid[0].length
  const seen = grid.map((row) => row.map(() => false))
  function sink(r, c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols) return
    if (seen[r][c] || grid[r][c] !== '1') return
    seen[r][c] = true
    sink(r + 1, c)
    sink(r - 1, c)
    sink(r, c + 1)
    sink(r, c - 1)
  }
  let count = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] === '1' && !seen[r][c]) {
        count++
        sink(r, c)
      }
    }
  }
  return count
}`,
        py: String.raw`def numIslands(grid):
    rows = len(grid)
    cols = len(grid[0])
    seen = [[False] * cols for _ in range(rows)]
    def sink(r, c):
        if r < 0 or c < 0 or r >= rows or c >= cols:
            return
        if seen[r][c] or grid[r][c] != '1':
            return
        seen[r][c] = True
        sink(r + 1, c)
        sink(r - 1, c)
        sink(r, c + 1)
        sink(r, c - 1)
    count = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1' and not seen[r][c]:
                count += 1
                sink(r, c)
    return count`,
      },
      explanation: 'The grid is a graph: each land cell is a vertex with up to four edges. Each island is one connected component, so the answer is the number of traversals that the outer loop starts. The `seen` grid is separate from `grid`, so the input is not changed. The recursive `sink` can go deep on a large all-land grid; an explicit stack avoids that limit, and the lesson shows the stack form.',
      complexity: { time: 'O(m · n)', space: 'O(m · n)' },
    },
    {
      id: 'max-area-of-island',
      title: 'Max Area of Island',
      difficulty: 'medium',
      pattern: 'Component size',
      source: { site: 'LeetCode', slug: 'max-area-of-island' },
      lists: ['grind75'],
      statement: 'You are given an `m x n` binary grid `grid` where `1` is land and `0` is water. An island is a group of land cells connected horizontally or vertically. Return the largest island area (the number of cells in it). If there is no land, return `0`.\n\n**Example:** the grid `[[1,1,0],[0,1,0],[1,0,1]]` returns `3`.',
      fn: 'maxAreaOfIsland',
      params: [{ name: 'grid', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[1, 1, 0], [0, 1, 0], [1, 0, 1]]], expected: 3 },
        { args: [[[0, 0], [0, 0]]], expected: 0, note: 'no land' },
        { args: [[[1]]], expected: 1 },
        { args: [[[1, 1, 1], [1, 1, 1], [1, 1, 1]]], expected: 9, note: 'the whole grid is one island' },
        { args: [[[1, 0, 1, 1], [1, 0, 1, 0], [0, 0, 0, 1]]], expected: 3, note: 'a 2-cell island and a 3-cell island' },
      ],
      hints: [
        'Same outer loop as Number of Islands, but count the cells that the traversal reaches instead of counting traversals.',
        'Make the traversal return its size: 1 for the current cell plus the sizes from the four neighbours, with 0 for water or visited cells.',
      ],
      solution: {
        js: String.raw`function maxAreaOfIsland(grid) {
  const rows = grid.length
  const cols = grid[0].length
  const seen = grid.map((row) => row.map(() => false))
  function area(r, c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols) return 0
    if (seen[r][c] || grid[r][c] === 0) return 0
    seen[r][c] = true
    return 1 + area(r + 1, c) + area(r - 1, c) + area(r, c + 1) + area(r, c - 1)
  }
  let best = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) best = Math.max(best, area(r, c))
  }
  return best
}`,
        py: String.raw`def maxAreaOfIsland(grid):
    rows = len(grid)
    cols = len(grid[0])
    seen = [[False] * cols for _ in range(rows)]
    def area(r, c):
        if r < 0 or c < 0 or r >= rows or c >= cols:
            return 0
        if seen[r][c] or grid[r][c] == 0:
            return 0
        seen[r][c] = True
        return 1 + area(r + 1, c) + area(r - 1, c) + area(r, c + 1) + area(r, c - 1)
    best = 0
    for r in range(rows):
        for c in range(cols):
            best = max(best, area(r, c))
    return best`,
      },
      explanation: 'A DFS that returns a count is the simplest form of a component computation. Each call adds 1 for itself and the sizes of the islands it reaches through its neighbours; calls on water or on visited cells return 0 so nothing is counted twice. The outer loop calls the function on every cell, and visited cells return 0 immediately, so each cell is paid for once.',
      complexity: { time: 'O(m · n)', space: 'O(m · n)' },
    },
    {
      id: 'keys-and-rooms',
      title: 'Keys and Rooms',
      difficulty: 'medium',
      pattern: 'Reachability in a directed graph',
      source: { site: 'LeetCode', slug: 'keys-and-rooms' },
      lists: ['grind75'],
      statement: 'There are `n` rooms numbered `0` to `n - 1`. You start in room `0`, which is unlocked. `rooms[i]` is the list of keys you find in room `i`, and each key opens the room with the same number. Return `true` if you can visit every room, `false` otherwise.\n\n**Example:** `rooms = [[1],[2],[3],[]]` returns `true`.',
      fn: 'canVisitAllRooms',
      params: [{ name: 'rooms', type: 'number[][]' }],
      returns: 'boolean',
      tests: [
        { args: [[[1], [2], [3], []]], expected: true },
        { args: [[[1, 3], [3, 0, 1], [2], [0]]], expected: false, note: 'nothing gives the key to room 2' },
        { args: [[[]]], expected: true, note: 'a single room' },
        { args: [[[], [0]]], expected: false, note: 'room 0 has no key to room 1' },
        { args: [[[1, 2], [], []]], expected: true },
      ],
      hints: [
        'Each room is a vertex, and each key is a directed edge from the room you are in to the room the key opens.',
        'Traverse from room 0 with a visited set. Answer true when the visited set has as many rooms as there are.',
      ],
      solution: {
        js: String.raw`function canVisitAllRooms(rooms) {
  const seen = new Set([0])
  const stack = [0]
  while (stack.length) {
    const room = stack.pop()
    for (const key of rooms[room]) {
      if (!seen.has(key)) {
        seen.add(key)
        stack.push(key)
      }
    }
  }
  return seen.size === rooms.length
}`,
        py: String.raw`def canVisitAllRooms(rooms):
    seen = {0}
    stack = [0]
    while stack:
        room = stack.pop()
        for key in rooms[room]:
            if key not in seen:
                seen.add(key)
                stack.append(key)
    return len(seen) == len(rooms)`,
      },
      explanation: 'Unlike an undirected graph, the edges here point one way: a key in room A opens room B, but room B does not open A. The traversal follows only those one-way edges, which is exactly what the problem allows. The graph is not symmetric, so the adjacency list is the rooms array itself; no extra build step is needed.',
      complexity: { time: 'O(V + E)', space: 'O(V)' },
    },
    {
      id: 'rotting-oranges',
      title: 'Rotting Oranges',
      difficulty: 'medium',
      pattern: 'Multi-source BFS by minute',
      source: { site: 'LeetCode', slug: 'rotting-oranges' },
      lists: ['grind75', 'top150'],
      statement: 'A grid holds `0` (empty), `1` (fresh orange) and `2` (rotten orange). Each minute, every fresh orange next to a rotten one (up, down, left or right) becomes rotten. Return the minimum number of minutes until no fresh orange is left, or `-1` if some fresh orange can never rot. If there are no fresh oranges at the start, return `0`.\n\n**Example:** `[[2,1,1],[1,1,0],[0,1,1]]` returns `4`.',
      fn: 'orangesRotting',
      params: [{ name: 'grid', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], expected: 4 },
        { args: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], expected: -1, note: 'the bottom-left orange is cut off' },
        { args: [[[0, 2]]], expected: 0, note: 'no fresh oranges' },
        { args: [[[1, 2]]], expected: 1 },
        { args: [[[1, 1, 1], [1, 2, 1], [1, 1, 1]]], expected: 2, note: 'the corners are two steps from the centre' },
      ],
      hints: [
        'Every rotten orange spreads at the same speed, so they all act at once. Put every rotten orange into the first queue together.',
        'Process the queue one level at a time. Each full level is one minute. Count fresh oranges, and if any remain when the queue is empty, return -1.',
      ],
      solution: {
        js: String.raw`function orangesRotting(grid) {
  const rows = grid.length
  const cols = grid[0].length
  const g = grid.map((row) => [...row])
  let queue = []
  let fresh = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (g[r][c] === 2) queue.push([r, c])
      else if (g[r][c] === 1) fresh++
    }
  }
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  let minutes = 0
  while (queue.length && fresh > 0) {
    const next = []
    for (const [r, c] of queue) {
      for (const [dr, dc] of dirs) {
        const nr = r + dr
        const nc = c + dc
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || g[nr][nc] !== 1) continue
        g[nr][nc] = 2
        fresh--
        next.push([nr, nc])
      }
    }
    queue = next
    minutes++
  }
  return fresh === 0 ? minutes : -1
}`,
        py: String.raw`def orangesRotting(grid):
    rows = len(grid)
    cols = len(grid[0])
    g = [row[:] for row in grid]
    queue = []
    fresh = 0
    for r in range(rows):
        for c in range(cols):
            if g[r][c] == 2:
                queue.append((r, c))
            elif g[r][c] == 1:
                fresh += 1
    dirs = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    minutes = 0
    while queue and fresh > 0:
        nxt = []
        for r, c in queue:
            for dr, dc in dirs:
                nr = r + dr
                nc = c + dc
                if nr < 0 or nc < 0 or nr >= rows or nc >= cols or g[nr][nc] != 1:
                    continue
                g[nr][nc] = 2
                fresh -= 1
                nxt.append((nr, nc))
        queue = nxt
        minutes += 1
    return minutes if fresh == 0 else -1`,
      },
      explanation: 'This is BFS with many starting points at distance 0. Because every rotten orange spreads in the same minute, the queue holds the whole frontier, and the loop over one queue snapshot is one minute. A fresh orange is marked rotten the moment it is queued, so it cannot be queued twice. If the queue empties while fresh oranges remain, those oranges were unreachable from every source.',
      complexity: { time: 'O(m · n)', space: 'O(m · n)' },
    },
    {
      id: 'pacific-atlantic-water-flow',
      title: 'Pacific Atlantic Water Flow',
      difficulty: 'medium',
      pattern: 'Search from the border, uphill',
      source: { site: 'LeetCode', slug: 'pacific-atlantic-water-flow' },
      lists: ['grind75', 'top150'],
      statement: 'An `m x n` grid `heights` gives the height of each cell. The Pacific Ocean touches the top and left edges. The Atlantic Ocean touches the bottom and right edges. Water can flow from a cell into a neighbour (up, down, left or right) when that neighbour is at the same height or lower. Return every cell from which water can flow to both oceans, as `[row, col]` pairs in any order.\n\n**Example:** `[[1,2],[4,3]]` returns `[[0,1],[1,0],[1,1]]` (in any order).',
      fn: 'pacificAtlantic',
      params: [{ name: 'heights', type: 'number[][]' }],
      returns: 'number[][]',
      compare: 'unordered',
      tests: [
        { args: [[[1, 2], [4, 3]]], expected: [[0, 1], [1, 0], [1, 1]] },
        { args: [[[5]]], expected: [[0, 0]], note: 'one cell touches every edge' },
        { args: [[[1, 2, 3]]], expected: [[0, 0], [0, 1], [0, 2]], note: 'a single row touches both oceans' },
        { args: [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], expected: [[0, 0], [0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1], [2, 2]], note: 'the centre is a dip and cannot flow out' },
        { args: [[[3, 3], [3, 3]]], expected: [[0, 0], [0, 1], [1, 0], [1, 1]], note: 'all equal heights' },
      ],
      hints: [
        'Searching from every cell is O(cells²). Search backwards instead: start at the ocean edges and go to neighbours that are at least as high.',
        'Run one search from the Pacific edge and one from the Atlantic edge, then return the cells that both searches reached.',
      ],
      solution: {
        js: String.raw`function pacificAtlantic(heights) {
  const rows = heights.length
  const cols = heights[0].length
  function reach(starts) {
    const seen = Array.from({ length: rows }, () => new Array(cols).fill(false))
    const stack = []
    for (const [r, c] of starts) {
      seen[r][c] = true
      stack.push([r, c])
    }
    while (stack.length) {
      const [r, c] = stack.pop()
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = r + dr
        const nc = c + dc
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue
        if (seen[nr][nc] || heights[nr][nc] < heights[r][c]) continue
        seen[nr][nc] = true
        stack.push([nr, nc])
      }
    }
    return seen
  }
  const pac = []
  const atl = []
  for (let r = 0; r < rows; r++) {
    pac.push([r, 0])
    atl.push([r, cols - 1])
  }
  for (let c = 0; c < cols; c++) {
    pac.push([0, c])
    atl.push([rows - 1, c])
  }
  const fromPac = reach(pac)
  const fromAtl = reach(atl)
  const out = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (fromPac[r][c] && fromAtl[r][c]) out.push([r, c])
    }
  }
  return out
}`,
        py: String.raw`def pacificAtlantic(heights):
    rows = len(heights)
    cols = len(heights[0])
    def reach(starts):
        seen = [[False] * cols for _ in range(rows)]
        stack = []
        for r, c in starts:
            seen[r][c] = True
            stack.append((r, c))
        while stack:
            r, c = stack.pop()
            for dr, dc in [(1, 0), (-1, 0), (0, 1), (0, -1)]:
                nr = r + dr
                nc = c + dc
                if nr < 0 or nc < 0 or nr >= rows or nc >= cols:
                    continue
                if seen[nr][nc] or heights[nr][nc] < heights[r][c]:
                    continue
                seen[nr][nc] = True
                stack.append((nr, nc))
        return seen
    pac = [(r, 0) for r in range(rows)] + [(0, c) for c in range(cols)]
    atl = [(r, cols - 1) for r in range(rows)] + [(rows - 1, c) for c in range(cols)]
    from_pac = reach(pac)
    from_atl = reach(atl)
    return [[r, c] for r in range(rows) for c in range(cols) if from_pac[r][c] and from_atl[r][c]]`,
      },
      explanation: 'Water flows downhill, so asking "where can this cell flow?" from every cell is slow. Reverse the question: start at the ocean edges and climb to neighbours that are at least as high. Everything a climb reaches can send water to that ocean. Two climbs, one per ocean, and the intersection is the answer. Each cell is visited at most once per climb.',
      complexity: { time: 'O(m · n)', space: 'O(m · n)' },
    },
    {
      id: 'surrounded-regions',
      title: 'Surrounded Regions',
      difficulty: 'medium',
      pattern: 'Mark from the border, then flip',
      source: { site: 'LeetCode', slug: 'surrounded-regions' },
      lists: ['grind75', 'top150'],
      statement: 'You are given an `m x n` board of `"X"` and `"O"` characters. Capture every region of `"O"` that is completely surrounded by `"X"` by changing its cells to `"X"`. An `"O"` that touches the border, directly or through other `"O"` cells, is not captured. Change the board in place; the function returns nothing.\n\n**Example:** the board in the tests with a pocket of two `"O"` cells in the middle becomes all `"X"` in that pocket.',
      fn: 'solve',
      params: [{ name: 'board', type: 'string[][]' }],
      returns: 'string[][]',
      inPlace: 0,
      tests: [
        { args: [[['X', 'X'], ['X', 'X']]], expected: [['X', 'X'], ['X', 'X']], note: 'no O at all' },
        { args: [[['O']]], expected: [['O']], note: 'a single O on the border is safe' },
        { args: [[['X', 'X', 'X'], ['X', 'O', 'X'], ['X', 'X', 'X']]], expected: [['X', 'X', 'X'], ['X', 'X', 'X'], ['X', 'X', 'X']] },
        { args: [[['O', 'X', 'X', 'X'], ['X', 'O', 'O', 'X'], ['X', 'X', 'O', 'X'], ['X', 'X', 'X', 'O']]], expected: [['O', 'X', 'X', 'X'], ['X', 'X', 'X', 'X'], ['X', 'X', 'X', 'X'], ['X', 'X', 'X', 'O']], note: 'the O pocket is captured, the border O cells are not' },
        { args: [[['X', 'O', 'X'], ['O', 'O', 'X'], ['X', 'X', 'X']]], expected: [['X', 'O', 'X'], ['O', 'O', 'X'], ['X', 'X', 'X']], note: 'the O group reaches the border, so nothing changes' },
      ],
      hints: [
        'An O is safe if some chain of adjacent O cells reaches the border. Which cells can you start from?',
        'Walk from every border O and mark each O you reach with a temporary letter such as "S". Then change every remaining O to X, and every S back to O.',
      ],
      solution: {
        js: String.raw`function solve(board) {
  const rows = board.length
  const cols = board[0].length
  function mark(r, c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols || board[r][c] !== 'O') return
    board[r][c] = 'S'
    mark(r + 1, c)
    mark(r - 1, c)
    mark(r, c + 1)
    mark(r, c - 1)
  }
  for (let r = 0; r < rows; r++) {
    mark(r, 0)
    mark(r, cols - 1)
  }
  for (let c = 0; c < cols; c++) {
    mark(0, c)
    mark(rows - 1, c)
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      board[r][c] = board[r][c] === 'S' ? 'O' : 'X'
    }
  }
}`,
        py: String.raw`def solve(board):
    rows = len(board)
    cols = len(board[0])
    def mark(r, c):
        if r < 0 or c < 0 or r >= rows or c >= cols or board[r][c] != 'O':
            return
        board[r][c] = 'S'
        mark(r + 1, c)
        mark(r - 1, c)
        mark(r, c + 1)
        mark(r, c - 1)
    for r in range(rows):
        mark(r, 0)
        mark(r, cols - 1)
    for c in range(cols):
        mark(0, c)
        mark(rows - 1, c)
    for r in range(rows):
        for c in range(cols):
            board[r][c] = 'O' if board[r][c] == 'S' else 'X'`,
      },
      explanation: 'Searching from each interior O would be wasteful. Flip the question: the O cells that must survive are exactly those connected to the border. So mark those first, with a letter that is neither O nor X. Whatever O is left is trapped and becomes X, and the marks go back to O. Three passes, each cell touched a constant number of times.',
      complexity: { time: 'O(m · n)', space: 'O(m · n) stack in the worst case' },
    },
    {
      id: 'clone-graph',
      title: 'Clone Graph',
      difficulty: 'medium',
      pattern: 'Copy with a map from old to new',
      source: { site: 'Classic' },
      lists: [],
      statement: 'A connected undirected graph has vertices labelled `0` to `n - 1`. It is given as an adjacency list `adj`, where `adj[i]` lists the neighbours of vertex `i`. Return a deep copy of the graph as an adjacency list. Label the copies in the order a depth-first search from vertex `0` first meets them (the first vertex met is `0`, the next new one is `1`, and so on). Each copy lists its neighbours in the same order as the original.\n\n**Example:** `adj = [[2,1],[0],[0]]` returns `[[1,2],[0],[0]]`, because the search from 0 meets vertex 2 before vertex 1.\n\n*Adapted from LeetCode Clone Graph: nodes become an adjacency list so the copy can be checked.*',
      fn: 'cloneGraph',
      params: [{ name: 'adj', type: 'number[][]' }],
      returns: 'number[][]',
      tests: [
        { args: [[]], expected: [], note: 'empty graph' },
        { args: [[[]]], expected: [[]], note: 'one vertex, no edges' },
        { args: [[[2, 1], [0], [0]]], expected: [[1, 2], [0], [0]], note: 'labels follow the search order, not the input order' },
        { args: [[[1], [0, 2], [1]]], expected: [[1], [0, 2], [1]] },
        { args: [[[1, 3], [0, 2], [1, 3], [0, 2]]], expected: [[1, 3], [0, 2], [1, 3], [0, 2]], note: 'a square' },
      ],
      hints: [
        'Keep a Map from each original vertex to its copy. Create a copy the first time you meet a vertex, and reuse it after that.',
        'Create the copy, record it in the map, then recurse into each neighbour and add the neighbour copy to this copy. The recursion stops at vertices that are already in the map.',
      ],
      solution: {
        js: String.raw`function cloneGraph(adj) {
  const label = new Map()
  const out = []
  function visit(u) {
    if (label.has(u)) return label.get(u)
    const id = label.size
    label.set(u, id)
    out.push([])
    for (const v of adj[u]) out[id].push(visit(v))
    return id
  }
  if (adj.length > 0) visit(0)
  return out
}`,
        py: String.raw`def cloneGraph(adj):
    label = {}
    out = []
    def visit(u):
        if u in label:
            return label[u]
        node_id = len(label)
        label[u] = node_id
        out.append([])
        for v in adj[u]:
            out[node_id].append(visit(v))
        return node_id
    if adj:
        visit(0)
    return out`,
      },
      explanation: 'With object nodes, the usual solution maps each original node to its clone and wires up neighbours. Here the nodes are plain numbers, so the copy is an adjacency list whose vertices are numbered in creation order. The map does the same job as in the classic version: the first visit creates the copy, every later visit returns the existing one, and cycles stop because a vertex already in the map is never visited again.',
      complexity: { time: 'O(V + E)', space: 'O(V + E)' },
    },
    {
      id: 'word-ladder',
      title: 'Word Ladder',
      difficulty: 'hard',
      pattern: 'BFS over implicit neighbours',
      source: { site: 'LeetCode', slug: 'word-ladder' },
      lists: ['blind75', 'neetcode150', 'top150'],
      statement: 'Given two words `beginWord` and `endWord`, and a list `wordList`, return the number of words in the shortest sequence that turns `beginWord` into `endWord`, where each step changes exactly one letter and every intermediate word must be in `wordList`. Count both ends. Return `0` if no such sequence exists. `endWord` must be in the list.\n\n**Example:** `beginWord = "hit"`, `endWord = "cog"` with a list containing `hot`, `dot`, `dog`, `lot`, `log` and `cog` returns `5`.',
      fn: 'ladderLength',
      params: [{ name: 'beginWord', type: 'string' }, { name: 'endWord', type: 'string' }, { name: 'wordList', type: 'string[]' }],
      returns: 'number',
      tests: [
        { args: ['hit', 'cog', ['hot', 'dot', 'dog', 'lot', 'log', 'cog']], expected: 5 },
        { args: ['cat', 'dog', ['cot', 'dot', 'dog']], expected: 4 },
        { args: ['cat', 'dog', ['cot', 'bat']], expected: 0, note: 'endWord is not in the list' },
        { args: ['a', 'c', ['b', 'c']], expected: 2, note: 'one step with single letters' },
        { args: ['hit', 'hot', ['hot']], expected: 2 },
      ],
      hints: [
        'Each word is a vertex. Two words are linked when they differ by one letter. You do not need to build those links: try every letter at every position.',
        'BFS from beginWord, level by level. Keep a set of words already queued. The first time you reach endWord, the level number is the answer.',
      ],
      solution: {
        js: String.raw`function ladderLength(beginWord, endWord, wordList) {
  const words = new Set(wordList)
  if (!words.has(endWord)) return 0
  let queue = [beginWord]
  const seen = new Set([beginWord])
  let steps = 1
  while (queue.length) {
    const next = []
    for (const word of queue) {
      if (word === endWord) return steps
      for (let i = 0; i < word.length; i++) {
        for (let code = 97; code <= 122; code++) {
          const cand = word.slice(0, i) + String.fromCharCode(code) + word.slice(i + 1)
          if (words.has(cand) && !seen.has(cand)) {
            seen.add(cand)
            next.push(cand)
          }
        }
      }
    }
    queue = next
    steps++
  }
  return 0
}`,
        py: String.raw`def ladderLength(beginWord, endWord, wordList):
    words = set(wordList)
    if endWord not in words:
        return 0
    queue = [beginWord]
    seen = {beginWord}
    steps = 1
    while queue:
        nxt = []
        for word in queue:
            if word == endWord:
                return steps
            for i in range(len(word)):
                for ch in 'abcdefghijklmnopqrstuvwxyz':
                    cand = word[:i] + ch + word[i + 1:]
                    if cand in words and cand not in seen:
                        seen.add(cand)
                        nxt.append(cand)
        queue = nxt
        steps += 1
    return 0`,
      },
      explanation: 'The graph is never written down. Each word has at most 26 × L neighbours, and each one is checked with a set lookup. BFS is the right tool because every step has the same cost, so the first level that contains endWord is the shortest. Marking a word as seen when it is queued (not when it is popped) keeps each word in the queue once. The answer counts words, so beginWord alone is step 1.',
      complexity: { time: 'O(W · L · 26)', space: 'O(W · L)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Flood Fill', slug: 'flood-fill', difficulty: 'easy' },
    { site: 'LeetCode', title: 'All Paths From Source to Target', slug: 'all-paths-from-source-to-target', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Minesweeper', slug: 'minesweeper', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Time Needed to Inform All Employees', slug: 'time-needed-to-inform-all-employees', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Number of Closed Islands', slug: 'number-of-closed-islands', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Shortest Bridge', slug: 'shortest-bridge', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Is Graph Bipartite?', slug: 'is-graph-bipartite', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Open the Lock', slug: 'open-the-lock', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Evaluate Division', slug: 'evaluate-division', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Find the Town Judge', slug: 'find-the-town-judge', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Making A Large Island', slug: 'making-a-large-island', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Reconstruct Itinerary', slug: 'reconstruct-itinerary', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Word Ladder II', slug: 'word-ladder-ii', difficulty: 'hard' },
  ],
  quiz: [
    { q: 'Why does BFS find the shortest path in an unweighted graph?', options: ['It tries shorter paths first by sorting', 'It visits vertices in order of distance, so the first time it reaches a vertex is by a shortest route', 'It always visits the start vertex twice', 'It uses a priority queue'], answer: 1, explain: 'A queue processes all distance-1 vertices before any distance-2 vertex, and so on. The first arrival at a vertex is therefore at its smallest distance.' },
    { q: 'What goes wrong in a graph with a cycle if you skip the visited set?', options: ['The answer is always too large', 'The search can loop around the cycle forever', 'Nothing, because cycles are harmless', 'The adjacency list becomes a matrix'], answer: 1, explain: 'Without a visited set, the traversal returns to a vertex it has already expanded, and the same edges are followed again without end.' },
    { q: 'For a sparse graph with V vertices and E edges, which representation uses less space?', options: ['Adjacency matrix, O(V²)', 'Adjacency list, O(V + E)', 'Both use the same space', 'Neither can store a graph'], answer: 1, explain: 'A matrix stores V² cells whether or not edges exist. A list stores only the edges that exist.' },
    { q: 'How do you count the connected components of an undirected graph?', options: ['Count the edges and divide by two', 'Loop over all vertices and start one traversal at each one not yet visited', 'Sort the vertices and count the gaps', 'Run BFS once from vertex 0'], answer: 1, explain: 'Each unvisited vertex belongs to a component no traversal has reached yet, so each new start is a new component. One BFS from 0 only covers its own component.' },
    { q: 'In multi-source BFS for Rotting Oranges, why are all rotten oranges put in the first queue together?', options: ['To save memory', 'Because they all spread at the same speed, so the distance measures the nearest rotten orange', 'Because a queue cannot hold more than one item', 'To sort the oranges by ripeness'], answer: 1, explain: 'Starting all sources at distance 0 makes each BFS level one minute for every source at once. The first time a fresh orange is reached is when the nearest rotten one reaches it.' },
    { q: 'Why does a stack-based DFS not give shortest paths?', options: ['It visits vertices twice', 'It follows one branch as deep as it can before trying others, so the first path it finds need not be the shortest', 'Stacks cannot store vertices', 'It ignores edges'], answer: 1, explain: 'DFS commits to a deep path first. The path it reaches the target by may be long even when a short one exists in another branch.' },
  ],
}
