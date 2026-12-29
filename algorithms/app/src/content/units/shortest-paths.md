## The idea in one minute

A **shortest path** question asks for the cheapest route from a start node to a target node. The cost of a route is the sum of its edge costs. The brute force lists every route and adds up each one. In a graph with cycles, there are endlessly many routes, so listing them is impossible.

The fix is to grow the answer outwards from the start. Keep a **distance table**: for each node, the best cost found so far. Repeatedly pick the node whose distance is most certain, and try to improve its neighbours through it. This is called **relaxing** an edge: if going through `u` gives `v` a cheaper distance than it has, update `v`.

Which algorithm you use depends on the edge costs:

- all edges cost 1: **BFS** (you already know this from the graph unit),
- costs are zero or more: **Dijkstra**, with a heap to pick the next node,
- costs can be negative, or you must limit the number of edges: **Bellman-Ford**,
- you need the distance between every pair of nodes: **Floyd-Warshall**.

## How it works: BFS for equal costs

When every edge costs 1, the first time BFS reaches a node is the shortest distance to it. A queue explores by layers: all nodes at distance 1, then 2, then 3.

```text
graph: A - B - D
       |       |
       C ------+

BFS from A, queue shows (node, distance):
  start  queue [(A,0)]
  pop A  push B(1), C(1)     queue [(B,1),(C,1)]
  pop B  push D(2)           queue [(C,1),(D,2)]
  pop C  nothing new
  pop D  done: dist(D) = 2
```

## How it works: Dijkstra with a heap

When costs differ, a node reached first is not always cheapest. Dijkstra fixes this by always processing the node with the **smallest tentative distance** next. A heap gives that node in O(log V).

```text
edges: A-B 4, A-C 1, C-B 2, B-D 1, C-D 5      start A

step  pop        relax                         heap after step
 0    -          dist A=0                      (0,A)
 1    A(0)       B=4, C=1                      (1,C) (4,B)
 2    C(1)       B=1+2=3 (better), D=1+5=6     (3,B) (4,B) (6,D)
 3    B(3)       D=3+1=4 (better)              (4,B) (4,D) (6,D)
 4    (4,B)      stale: 4 > dist B=3, skip     (4,D) (6,D)
 5    D(4)       done, dist D=4                (6,D)
final: A=0, B=3, C=1, D=4   (route A -> C -> B -> D costs 1+2+1 = 4)
```

Two rules make this correct:

1. When a node is popped with the value equal to its best distance, that distance is final. Every other route would have to pass through a node still in the heap, and those are all at least as far.
2. Non-negative edges guarantee that extending a path never makes it cheaper. A node that is further away can never give a shorter route to a closer one.

**Lazy deletion.** The heap cannot update an entry in place, so we push a new `[distance, node]` on every improvement and skip old entries when they pop (`if (d > dist[u]) continue`). The heap can hold up to E entries, which is fine.

> **Why negative edges break it.** Dijkstra finalises `B` at distance 3 and never looks at it again. If a later edge of cost -5 led from `D` back to `B`, the true cost to `B` would be lower, but Dijkstra has already moved on. Use Bellman-Ford when negative costs are possible.

## Bellman-Ford and the k-stop variant

Bellman-Ford relaxes **every** edge, again and again. After round `i`, each distance is the cheapest cost using at most `i` edges. Each round can only add one edge to a route, so `k + 1` rounds cover routes with up to `k` stops.

```text
flights: 0->1 (100), 1->2 (100), 0->2 (500)   k = 1 (so at most 2 flights)

start            cost = [0, inf, inf]
round 1 (1 flight)   cost = [0, 100, 500]
round 2 (2 flights)  cost = [0, 100, 200]     0->1->2 costs 200
answer for dst=2: 200
```

The copy matters. Within one round, updates must read the **previous** round's costs. If you update in place, a single round can chain several flights and break the limit.

## 0-1 BFS: costs of 0 or 1

When every edge costs either 0 or 1, you do not need a heap. Use a deque: a zero-cost move goes to the **front**, a one-cost move to the **back**. The deque then stays sorted by distance, like Dijkstra, in O(V + E).

```text
move onto an empty cell costs 0  -> push front
move onto an obstacle costs 1    -> push back
```

## Floyd-Warshall: every pair

With a small `n` (up to a few hundred), all pair distances fit in an `n x n` table. The idea: try each node `k` as an intermediate stop, in turn.

```js
for (let k = 0; k < n; k++)
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      dist[i][j] = Math.min(dist[i][j], dist[i][k] + dist[k][j])
```

After round `k`, `dist[i][j]` is the best distance using only the first `k + 1` nodes as stops. It works with negative edges (but not negative cycles).

## Choosing the algorithm

| Situation | Algorithm | Cost |
|---|---|---|
| Unit edge costs, one source | BFS | O(V + E) |
| Costs 0 or 1 | 0-1 BFS (deque) | O(V + E) |
| Costs >= 0, one source | Dijkstra with a heap | O((V + E) log V) |
| Negative edges, or at most k edges | Bellman-Ford, k + 1 rounds | O(k · E) |
| All pairs, small n | Floyd-Warshall | O(V³) |
| Minimise the largest edge on a path | Dijkstra with max | O(E log V) |

## Worked example: a grid with heights

Move between neighbouring cells. The cost of a move is the difference in height, and the path's effort is the **largest** difference. Here the combine step is `max`, not `+`:

```text
heights:  1 2 2
          3 8 2
          5 3 5

route A: right, right, down, down   steps 1, 0, 0, 3   effort 3
route B: down, down, right, right   steps 2, 2, 2, 2   effort 2
```

Dijkstra with `max` pops cells in order of effort. Each cell keeps the smallest effort found so far, and the first time the bottom-right cell is popped, that effort is the answer: 2, via route B.

## Complexity cheat sheet

| Algorithm | Time | Space |
|---|---|---|
| BFS, unit costs | O(V + E) | O(V) |
| 0-1 BFS | O(V + E) | O(V) |
| Dijkstra, binary heap | O((V + E) log V) | O(V + E) |
| Bellman-Ford, k + 1 rounds | O(k · E) | O(V) |
| Floyd-Warshall | O(V³) | O(V²) |

Dense graphs (E close to V²) can use the O(V²) Dijkstra without a heap. In interviews, say the heap version unless the graph is dense.

## Common mistakes

- **Using BFS when costs differ.** BFS counts edges, not cost. A route with fewer edges can still be the more expensive one.
- **Forgetting stale heap entries.** Without `if (d > dist[u]) continue`, you re-expand nodes and the cost can blow up.
- **Setting `dist` when pushing and not when relaxing.** Only record the new distance when it is strictly smaller.
- **Running Dijkstra with a negative edge.** The answer may be wrong with no error message.
- **Using the wrong combine step.** Effort and bottleneck problems use `max`. Probability uses `*` with a max-heap. Total cost uses `+`.
- **Bellman-Ford with in-place updates when a flight count is limited.** Copy the array each round.
- **Missing an undirected edge.** For two-way roads, add the edge in both directions.
- **Starting the distance at 0 for an unreachable node.** Initialise every node to infinity except the start.

## How to spot it in an interview

- "Shortest", "cheapest", "fastest", "minimum time" with weights or costs on the edges.
- "Fewest moves" on a grid: BFS, with diagonals if the statement allows them.
- "At most k stops", "at most k edges": Bellman-Ford with a limited number of rounds.
- "Minimise the maximum" or "least effort" on a path: Dijkstra, combining with `max`.
- "Distance between every pair" with a small n: Floyd-Warshall.
- Costs that are only 0 or 1: 0-1 BFS. Ask the interviewer whether costs can be negative. That question decides between Dijkstra and Bellman-Ford.

## What to say while solving

1. "Costs are non-negative, so Dijkstra applies. For unit costs I would use BFS, which is simpler."
2. "I keep a distance table starting at infinity, with 0 for the start, and a heap of (distance, node)."
3. "I pop the smallest distance, skip stale entries, and relax each neighbour."
4. "The first time I pop the target, its distance is final."
5. "The time is O((V + E) log V) with a heap. Space is O(V + E) for the graph."
6. "Edge cases: an unreachable target, a single node, a self-loop, and the start equal to the target."
