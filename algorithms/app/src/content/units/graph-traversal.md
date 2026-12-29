## The idea in one minute

A graph is a set of **vertices** (things) joined by **edges** (links). A tree is a graph with no cycles and one root. Graphs drop those rules: a node can have several parents, a path can loop back, and the graph can be split into pieces with no link between them.

The question behind most graph problems is "what can I reach from here?". A traversal answers it by visiting each reachable vertex exactly once. There are two traversals, and they differ only in the order they take vertices from a waiting list:

- **BFS** takes the oldest waiting vertex (a queue). It explores in rings: everything one step away, then two steps, and so on.
- **DFS** takes the newest waiting vertex (a stack, or recursion). It follows one path as far as it goes, then backs up.

Both need a **visited set**. A graph can have cycles, so without a record of what you have seen, the search goes around a loop forever.

## How it works: the adjacency list

Problems often give you an edge list such as `[[0,1],[1,2],[2,0]]`. Before you search, turn it into an adjacency list, where each vertex has the list of its neighbours.

```text
edges: [0,1]  [1,2]  [2,0]     (undirected: each edge goes both ways)

vertex  neighbours
0       1, 2
1       0, 2
2       1, 0
```

```js
const adj = Array.from({ length: n }, () => [])
for (const [a, b] of edges) {
  adj[a].push(b)
  adj[b].push(a)   // skip this line for a directed graph
}
```

Two other representations exist. An **adjacency matrix** is an n × n table of 0s and 1s: fast to ask "is there an edge a-b?", but it costs n² space even when there are few edges. An **edge list** is cheap to store and bad for traversal, because finding a vertex's neighbours means scanning every edge. For most interview graphs (sparse, V + E small) the adjacency list is the right choice.

## BFS: rings and shortest paths

BFS keeps a queue. Put the start in the queue and mark it seen. Repeatedly take the front vertex, look at its neighbours, and queue any that are unseen.

```js
function bfs(adj, start) {
  const seen = new Set([start])
  const queue = [start]
  let head = 0                 // index of the front; shift() would be O(n)
  while (head < queue.length) {
    const u = queue[head++]
    for (const v of adj[u]) {
      if (seen.has(v)) continue
      seen.add(v)              // mark when queued, not when popped
      queue.push(v)
    }
  }
  return seen
}
```

Because the queue processes every vertex at distance d before any at distance d + 1, the first time BFS reaches a vertex is by a shortest route. That is why BFS answers "fewest steps" questions in an unweighted graph. To know the distance, store `dist[v] = dist[u] + 1` when you queue `v`, or process the queue one level at a time and count levels.

```text
graph: A-B, A-C, B-D, C-D, D-E        BFS from A

level 0: queue [A]                       seen {A}
level 1: pop A  -> queue B, C            seen {A,B,C}
level 2: pop B  -> D (C seen already)    seen {A,B,C,D}
         pop C  -> nothing new
level 3: pop D  -> E                     seen {A,B,C,D,E}
dist(E) = 3
```

> **Mark when you queue.** If you mark a vertex only when you pop it, the same vertex can be queued several times. On a grid that can blow the queue up to many times the size of the board.

## DFS: depth first, recursion or stack

DFS follows one neighbour, then its neighbour, until it cannot go further, then returns and tries the next. Recursion gives it for free:

```js
function dfs(adj, u, seen = new Set()) {
  seen.add(u)
  for (const v of adj[u]) if (!seen.has(v)) dfs(adj, v, seen)
  return seen
}
```

The same search with an explicit stack avoids deep recursion, which matters on large inputs (JavaScript and Python both have stack limits):

```js
const seen = new Set([start])
const stack = [start]
while (stack.length) {
  const u = stack.pop()
  for (const v of adj[u]) {
    if (!seen.has(v)) {
      seen.add(v)
      stack.push(v)
    }
  }
}
```

DFS does not find shortest paths. It goes deep first, so the first route it finds to a vertex may be long while a short route sits in another branch. DFS is the right tool for "is there any path?", "count the components", "list every path" and for orderings (topological sort, next unit).

## Grids are graphs

A grid of cells is a graph where each cell has up to four neighbours: up, down, left and right. The graph is never built; the neighbours are computed from the coordinates and bounds are checked before every step.

```js
const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]]
for (const [dr, dc] of dirs) {
  const nr = r + dr
  const nc = c + dc
  if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue
  // visit (nr, nc)
}
```

Diagonal moves are a different graph. Read the statement: "connected horizontally or vertically" means the four directions above.

## Connected components and islands

A **connected component** is a group of vertices that can all reach one another. To count components, loop over every vertex. Each time you find one that is not visited, it starts a new component: count it and traverse everything reachable from it.

```js
let count = 0
for (let v = 0; v < n; v++) {
  if (!seen.has(v)) {
    count++
    traverse(v)  // marks every vertex in v's component
  }
}
```

The same loop counts islands on a grid, and a version of it with a running total measures the largest island.

## Multi-source BFS

Sometimes several starting points spread at the same speed. Put all of them in the first queue together. The BFS then measures the distance to the nearest source, and one queue level is one time unit.

```text
grid (2 = rotten, 1 = fresh)     minute 0: queue = [(0,0)]  (only one source here)
2 1 1                            minute 1: (0,1), (1,0) rot
1 1 0                            minute 2: (0,2), (1,1) rot
0 1 1                            minute 3: (2,1) rot
                                 minute 4: (2,2) rot    -> answer 4
```

## Worked example: Keys and Rooms on `[[1,3],[3,0,1],[2],[0]]`

Room 0 is open. A key in room `i` opens room `k`. The graph has directed edges from each room to the rooms its keys open.

```text
start: seen {0}, stack [0]

pop 0:  keys [1,3]  -> add 1, add 3         seen {0,1,3}  stack [1,3]
pop 3:  keys [0]    -> 0 already seen       seen {0,1,3}  stack [1]
pop 1:  keys [3,0,1]-> all seen             seen {0,1,3}  stack []

seen.size = 3, rooms.length = 4  -> false
```

Room 2 is never opened: its key only sits in room 2 itself, and nothing reaches that room. The final test is "visited count equals the number of rooms", not "did I visit the last room in the list".

## Complexity cheat sheet

| Task | Time | Space |
|---|---|---|
| Build an adjacency list from E edges | O(V + E) | O(V + E) |
| BFS or DFS from one start | O(V + E) | O(V) |
| Count all components | O(V + E) | O(V) |
| Grid traversal, R × C cells | O(R · C) | O(R · C) |
| Adjacency matrix for V vertices | O(V²) to scan neighbours | O(V²) |

On a grid, V = R · C and E is at most 4 · R · C, so the time is linear in the number of cells.

## Common mistakes

- **Forgetting the visited set.** Every cycle becomes an infinite loop, or a stack overflow in recursive DFS.
- **Marking on pop, not on push.** The same vertex is queued many times. Mark as soon as you add it to the queue.
- **Using `shift()` for the queue.** In JavaScript and Python, removing the front of an array is O(n). Use an index (`head`) or `deque`.
- **Adding only one direction of an undirected edge.** Then some vertices look unreachable.
- **Missing bounds checks on the grid.** `grid[-1][0]` is `undefined` in JS, and `grid[-1]` wraps to the last row in Python. Both give bugs with no crash.
- **Confusing reachable with shortest.** DFS finds a path, not the shortest one.
- **Counting components from one start only.** Loop over every vertex; one traversal only covers its own component.

## How to spot it in an interview

- A grid of cells with "connected", "island", "region", "reachable" or "surrounded" wording.
- "Fewest moves", "minimum time", "shortest" on an unweighted network: BFS.
- "Can I get from A to B?" or "how many separate groups?": any traversal with a visited set.
- Several sources that act at once (fires, infections, rumours): multi-source BFS.
- Directed relations with "must come before" wording (courses, dependencies) lead to the next unit, topological sort.

## What to say while solving

1. "I'll model this as a graph: the vertices are ..., and the edges are ..."
2. "I need every reachable vertex once, so I'll use a visited set."
3. "For the shortest distance I'll use BFS with a queue. For a yes/no or a count I can use DFS with a stack, which is simpler."
4. "Complexity is O(V + E): each vertex and each edge is handled a constant number of times."
5. Edge cases: empty graph, a single vertex, disconnected parts, a cycle, and the source equal to the target.
