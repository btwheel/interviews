## The idea in one minute

Imagine connecting a set of cities with roads. Every road costs money, and you want every city reachable from every other one while spending as little as possible. You never need a cycle: if three cities already reach each other, a fourth road between two of them adds cost and no connection.

A graph with `n` nodes that is connected and has no cycles is a **tree**, and it has exactly `n - 1` edges. A tree that touches every node is a **spanning tree**. The one with the smallest total weight is a **minimum spanning tree (MST)**.

The brute force would try every subset of `n - 1` edges and keep the cheapest one that is a tree. That is exponential. Two greedy algorithms find the MST in polynomial time, and both are safe because of the cut property explained below.

## How it works: the cut property

A **cut** splits the nodes into two groups. The **cut property** says: the lightest edge that crosses a cut belongs to some MST.

```text
nodes A B C D E,   edges AB 1, BC 2, DE 2, AC 3, BD 4, CD 5, CE 6

cut: {A, B} | {C, D, E}
crossing edges: AC 3, BC 2, BD 4
lightest crossing edge: BC 2  -> safe to take
```

Both algorithms below only ever add the lightest edge across some cut, so they never need to undo a choice.

## Kruskal: sort the edges, then union

Sort every edge by weight. Walk the list. Add an edge if its two ends are in different components, which union-find checks. Skip it otherwise, because it would close a cycle.

```text
sorted edges: AB 1, BC 2, DE 2, AC 3, BD 4, CD 5, CE 6

edge   same component?   action               total
AB 1   no                take                  1
BC 2   no                take                  3
DE 2   no                take                  5
AC 3   yes (A-B-C)       skip, would cycle     5
BD 4   no                take (joins {A,B,C} with {D,E})   9
CD 5   yes               skip                  9
CE 6   yes               skip                  9

stop: 4 edges for 5 nodes. MST weight = 9
```

Kruskal is the natural choice when the edges are already in a list, or when the graph is sparse. Its cost is dominated by the sort.

## Prim: grow one tree from a node

Start with any node in the tree. Keep a heap of every edge that leaves the tree. Each step, pop the cheapest edge whose far end is not yet in the tree, add that node, and push its edges.

```text
start at A. the heap holds edges that leave the tree.

step  pop     action                       heap after the step
 0    start   tree = {A}                   AB 1, AC 3
 1    AB 1    add B, push BC 2, BD 4       BC 2, AC 3, BD 4
 2    BC 2    add C, push CD 5, CE 6       AC 3 (stale now), BD 4, CD 5, CE 6
 3    AC 3    stale, C is in the tree: skip
      BD 4    add D, push DE 2             DE 2, CD 5 (stale), CE 6
 4    DE 2    add E                        done. total = 1 + 2 + 4 + 2 = 9
```

The heap gives the cheapest outside edge in O(log E). When the far node is already in the tree, the edge is stale and is skipped, the same lazy deletion used in Dijkstra.

Prim is the better choice when the graph is dense, because you can skip the sort entirely. With an O(V²) scan (no heap), each step finds the cheapest outside node in O(V), which beats sorting an almost complete edge list.

## Choosing between them

| Situation | Use | Time |
|---|---|---|
| Edges given as a list, sparse graph | Kruskal (sort + union-find) | O(E log E) |
| Dense graph, or a distance matrix | Prim with an O(V²) scan | O(V²) |
| Adjacency list, heap available | Prim with a heap | O(E log E) |
| Need the cheapest route to be a tree with a condition on each edge | Kruskal, test edges one by one | O(E² log E) |

Both give the same total weight. They can give different trees when weights tie.

## Virtual node: costs on nodes

Sometimes a node can be served in two ways, for example a house that can build its own well or get a pipe from a neighbour. Add a **virtual node** (here 0) that represents the water source, and an edge from 0 to every house whose weight is the well cost. Now the problem is an ordinary MST on `n + 1` nodes.

```text
wells = [1, 2, 2], pipes = [[1,2,1],[2,3,1]]

edges: 0-1 (well 1), 0-2 (well 2), 0-3 (well 2), 1-2 (pipe 1), 2-3 (pipe 1)
Kruskal: 0-1 (1), 1-2 (1), 2-3 (1) -> total 3 (skips the wells at 0-2 and 0-3)
```

## Worked example: critical edges

An edge is **critical** if every MST uses it, and **pseudo-critical** if some MST uses it. Find the MST weight `W` once. Then test each edge:

1. Remove the edge and run Kruskal. If the weight is larger than `W`, or the graph splits, the edge is critical.
2. Otherwise, force the edge in first and run Kruskal. If the weight is still `W`, the edge is pseudo-critical.

```text
edges: 0:(0,1,1) 1:(1,2,2) 2:(0,2,3)      W = 3 (edges 0 and 1)

edge 0: remove it -> edges 1 and 2 -> weight 5 > 3   critical
edge 1: remove it -> edges 0 and 2 -> weight 4 > 3   critical
edge 2: remove it -> still 3, not critical
        force it   -> 3 + 1 = 4 != 3                 neither
result: critical [0, 1], pseudo-critical []
```

## Complexity cheat sheet

| Operation | Time | Space |
|---|---|---|
| Kruskal | O(E log E) | O(V + E) |
| Prim with heap | O(E log E) | O(V + E) |
| Prim with O(V²) scan | O(V²) | O(V) |
| Sort the edges | O(E log E) | O(E) |
| Critical edges, all edges tested | O(E² log E) | O(V + E) |

The sort is the bottleneck in Kruskal. For a complete graph with V nodes, E is about V²/2, so the O(V²) Prim is the same order as just reading the edges.

## Common mistakes

- **Adding every cheap edge.** Taking edges in weight order without a union-find check builds cycles, which are not trees.
- **Forgetting that the graph is undirected.** In Prim's adjacency list, each edge must be pushed in both directions.
- **Ignoring disconnected input.** If Kruskal ends with more than one component, there is no spanning tree. Say so, or return -1 as the problem asks.
- **Counting edges instead of components.** Check `used === n - 1` or the component count, not just the number of edges you read.
- **Confusing MST with shortest paths.** The MST minimises the total weight of the tree. A shortest-path tree minimises the distance from one source to each node, so it can differ.
- **Using MST when the graph is directed.** The cut property and union-find assume undirected edges. Directed minimum spanning arborescences need a different algorithm.
- **Testing critical edges by removal only.** An edge can be avoidable and still not pseudo-critical. Test both the removal and the forced version.

## How to spot it in an interview

- "Connect all", "least total cost to link", "minimum cable", "cheapest network" with weights on the links.
- A question that asks for a tree rather than a single path. Shortest path asks for one route; MST asks for the whole network.
- A dense set of points with distances between each pair: Prim, or Kruskal on all pairs.
- A choice that can be made per node with its own cost (a well, a power plant): add a virtual node.
- "Is this edge necessary?", "could this edge be replaced?": critical and pseudo-critical checks.

## What to say while solving

1. "Every node must be connected with the least total weight, and a tree has no cycles, so this is a minimum spanning tree."
2. "The cut property means the cheapest edge leaving any group is safe, so a greedy choice works."
3. "I'll use Kruskal: sort the edges and union-find skips any edge that closes a cycle. The cost is O(E log E)."
4. "For a dense graph I would use Prim with an O(V²) scan, which avoids sorting."
5. "I check the result: it must have n - 1 edges, or one component. Otherwise the graph is disconnected."
6. "Edge cases: one node (no edges, total 0), parallel edges (the cheaper one wins), and equal weights (the total is the same, the tree may differ)."
