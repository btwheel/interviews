## The idea in one minute

Many problems are lists of "A must happen before B": take course A before course B, install a library before the app that uses it, compile a file before the file that includes it. The relations form a directed graph. A **topological sort** is an ordering of all the vertices that puts every edge's start before its end.

Such an order exists only when the graph is a **DAG** (directed acyclic graph). If there is a cycle, the first vertex of the cycle would have to come before the last, and the last before the first. So a topological sort does two jobs: it gives a valid order, and it proves that no order exists when a cycle is present.

A DAG usually has many valid orders. Any order that respects every edge is correct.

## How it works: Kahn's algorithm

Kahn's algorithm works like a queue of work that is ready. Count each vertex's **in-degree**: the number of edges pointing into it, which is its unmet prerequisites. Vertices with in-degree 0 can be done now. Do one, then reduce the in-degree of everything it unlocks.

```text
edges: 0->2, 1->2, 2->3        (0 and 1 must come before 2, 2 before 3)

vertex   in-degree
0        0
1        0
2        2
3        1

queue: [0, 1]        order: []

pop 0  order [0]     2's in-degree 2 -> 1
pop 1  order [0,1]   2's in-degree 1 -> 0, push 2
pop 2  order [0,1,2] 3's in-degree 1 -> 0, push 3
pop 3  order [0,1,2,3]

placed 4 of 4 vertices: valid order
```

```js
function topoSort(n, edges) {
  const adj = Array.from({ length: n }, () => [])
  const indeg = new Array(n).fill(0)
  for (const [u, v] of edges) {   // u must come before v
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
  return order.length === n ? order : []   // fewer than n placed: a cycle
}
```

The `order` array is the queue. Its head pointer moves forward, and new vertices are appended when they become ready. Every vertex enters the queue once, so the loop is O(V + E).

**Cycle detection.** A vertex on a cycle waits for another vertex on the same cycle, so its in-degree never reaches 0. It is never added, and the final count falls short of n. Counting is the whole test.

## DFS: post-order with three colours

The other standard method uses DFS. A vertex finishes only after everything reachable from it has finished. If you record vertices as they finish and reverse the list, every edge points forward.

Colour the vertices as you go: **white** (not visited), **grey** (on the current DFS path), **black** (finished). An edge to a grey vertex is a back edge, and it means a cycle.

```js
function topoDfs(n, adj) {
  const colour = new Array(n).fill(0)   // 0 white, 1 grey, 2 black
  const post = []
  let cyclic = false
  function visit(u) {
    colour[u] = 1
    for (const v of adj[u]) {
      if (colour[v] === 1) cyclic = true       // back edge: cycle
      else if (colour[v] === 0) visit(v)
    }
    colour[u] = 2
    post.push(u)                               // finished
  }
  for (let u = 0; u < n; u++) if (colour[u] === 0) visit(u)
  return cyclic ? [] : post.reverse()
}
```

The two methods agree on the answer: Kahn works forward from sources, DFS works backward from sinks. Use Kahn when you need in-degrees anyway, or when the problem asks for the order directly. Use DFS when the problem already walks the graph, or when you need the finish times.

## Variant 1: longest path in a DAG (earliest finish)

When tasks take time and run in parallel, the total time is the longest chain of dependent tasks. Process vertices in topological order. Each vertex's earliest start is the latest finish of its prerequisites, so push each finish time into its neighbours.

```js
const ready = new Array(n).fill(0)   // earliest start of each task
let answer = 0
for (const c of order) {              // order is a topological order
  const finish = ready[c] + time[c]
  answer = Math.max(answer, finish)
  for (const next of adj[c]) ready[next] = Math.max(ready[next], finish)
}
```

Because every prerequisite of `c` is earlier in `order`, `ready[c]` is final before you read it.

## Variant 2: reversed graph (safe nodes)

Sometimes the question is about the other direction: "which nodes can never lead into a cycle?". Reverse every edge and peel off nodes with **outgoing** count 0 instead of in-degree 0. A node that is peeled was safe; a node left over leads into a cycle.

```js
const outdeg = graph.map((targets) => targets.length)
const rev = Array.from({ length: n }, () => [])
graph.forEach((targets, u) => { for (const v of targets) rev[v].push(u) })
// queue the nodes with outdeg 0, and when one is popped, decrement outdeg of each predecessor
```

## Variant 3: rules from neighbouring words

An alien alphabet gives a sorted word list. Two neighbouring words that differ first at position `j` tell you one letter rule: the letter from the earlier word comes before the one from the later word. Build a graph on the letters, one edge per rule, and sort it.

```text
words: "wrt", "wrf", "er", "ett", "rftt"

wrt vs wrf  -> first difference at index 2: t before f
wrf vs er   -> index 0: w before e
er  vs ett  -> index 1: r before t
ett vs rftt -> index 0: e before r

rules: w->e, e->r, r->t, t->f    order: w e r t f
```

Two cases break the rules. A longer word that starts with a shorter word (`"abc"` before `"ab"`) is impossible in any alphabet. A cycle of rules (`z` before `x`, `x` before `z`) means no order works. Both return `""`.

## Worked example: Course Schedule II on `[[2,1],[1,0]]`, 3 courses

Prerequisite pairs are `[course, prerequisite]`: course 2 needs 1, course 1 needs 0.

```text
adj:    0 -> [1]     1 -> [2]     2 -> []
indeg:  0            1           1           (indeg of 0 = 0, 1 = 1, 2 = 1)

ready = [0]
pop 0 : order [0]    indeg[1] 1 -> 0, push 1
pop 1 : order [0,1]  indeg[2] 1 -> 0, push 2
pop 2 : order [0,1,2]

placed 3 = numCourses  -> return [0, 1, 2]
```

If the prerequisites were `[[0,1],[1,0]]`, neither course would reach in-degree 0. `ready` would stay empty, the placed count would be 0, and the answer `[]` would signal the cycle.

## Complexity cheat sheet

| Task | Time | Space |
|---|---|---|
| Kahn: order or cycle check | O(V + E) | O(V + E) |
| DFS post-order with colours | O(V + E) | O(V + E) including recursion |
| Earliest finish (longest path) | O(V + E) | O(V) |
| Safe nodes by reversed peeling | O(V + E) | O(V + E) |
| Alien order from W words of total length T | O(T + V + E) | O(V + E) |

## Common mistakes

- **Reversing the edge in the input.** `[course, prerequisite]` means the edge goes from the prerequisite to the course. Read the statement twice before writing `adj[course].push(prereq)`.
- **Missing cycle check.** Returning the partial order is wrong. Check that the count placed equals n.
- **Using in-degree on undirected graphs.** Topological sort needs direction. A tree or undirected graph has no such order.
- **Processing a vertex before all its prerequisites.** Only vertices whose in-degree is 0 may be taken; the queue must hold them only.
- **Forgetting isolated vertices.** A vertex with no edges has in-degree 0 and must still be placed; start the queue from all vertices.
- **Comparing letters without the prefix rule.** `"ab"` after `"abc"` is an error, even though no letter pair differs.
- **Assuming one valid answer.** Many DAGs have several valid orders, so tests need a checker or a unique-order case.

## How to spot it in an interview

- "Before", "after", "prerequisite", "depends on", "must be done first", "order of tasks" in the statement.
- Input given as pairs `[a, b]` where one must come before the other.
- Asking "can it be done?" is a cycle question: Kahn and a count.
- Asking "how long in total with parallel work?" is a longest-path question on a DAG.
- Ordering letters or symbols from a list of rules, such as a dictionary in an unknown alphabet.

## What to say while solving

1. "The dependencies form a directed graph. A valid order exists exactly when the graph has no cycle."
2. "I'll use Kahn's algorithm: start with in-degree 0 vertices, take them, and unlock their neighbours."
3. "If I end with fewer than n vertices, there is a cycle, so the answer is empty."
4. "Complexity is O(V + E) for time and space, because every vertex and edge is handled once."
5. "If times are involved, I'll track the earliest finish of each task as I go in topological order."
