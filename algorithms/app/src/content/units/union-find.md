## The idea in one minute

Many questions ask about **groups**. Are these two people friends, directly or through friends of friends? How many separate islands are there? Which edge would make a cycle? A graph search answers each question by walking the whole graph again. If the edges arrive one at a time, or you ask many questions in a row, that walk gets repeated over and over.

**Union-Find** (also called a *disjoint set union*) keeps the groups up to date as you go. It supports two operations:

- **find(x)**: which group does `x` belong to? It returns one item, the group's **root**, that names the group.
- **union(a, b)**: merge the group of `a` with the group of `b`.

Two items are in the same group exactly when `find` returns the same root for both. Each query costs almost constant time, so the whole structure is fast even for large inputs. The brute force, a DFS from every node for every question, costs O(n + m) per question.

## How it works: a forest of parent pointers

Store the groups in a plain array `parent`, where `parent[i]` is the item that `i` points to. A group is a tree that hangs from its root. A root points to itself.

Start with 6 items, each in its own group:

```text
index:   0  1  2  3  4  5
parent:  0  1  2  3  4  5      every item is its own root
```

Now union(0, 1), union(1, 2) and union(3, 4):

```text
union(0,1): parent[0] = 1      group {0,1}, root 1
union(1,2): parent[1] = 2      group {0,1,2}, root 2  (0 -> 1 -> 2)
union(3,4): parent[3] = 4      group {3,4}, root 4

index:   0  1  2  3  4  5
parent:  1  2  2  4  4  5
         |  |  ^  |  ^  root
         +--+     +--+
```

To answer `find(0)`, follow pointers until an item points to itself: `0 -> 1 -> 2`, so the root is 2. `find(3)` gives 4. They differ, so 0 and 3 are in different groups. `find(5)` is 5, its own group.

The naive version has one problem: a long chain makes `find` slow. Two small tricks fix it.

### Trick 1: path compression

While `find` walks up the chain, it points each visited item at its grandparent. Later finds on the same items take fewer steps.

```js
function find(x) {
  while (parent[x] !== x) {
    parent[x] = parent[parent[x]] // path halving: skip one level
    x = parent[x]
  }
  return x
}
```

The version above is called **path halving**: it is a single loop and it is nearly as good as full compression.

### Trick 2: union by size

When you join two groups, attach the **smaller** tree under the **larger** one. The depth of each item then grows only when its group doubles, so trees stay shallow.

```text
size = [1, 1, 1, 1]
union(0, 1): sizes equal, make 1 the root: parent = [1, 1, 2, 3], size[1] = 2
union(2, 1): size[2] = 1 < size[1] = 2, attach 2 under 1: parent[2] = 1, size[1] = 3
```

With both tricks, a sequence of m operations on n items costs O(m · α(n)). The function α is the inverse Ackermann function. It grows so slowly that it is at most 4 for every input you could ever store, so interviews treat each operation as O(1).

## Counting groups

Start with `n` groups. Each union that joins two **different** groups removes one group. A union whose ends already share a root changes nothing.

```text
n = 5, edges = [0-1, 1-2, 3-4]
start: 5 groups
0-1  join   -> 4 groups
1-2  join   -> 3 groups
3-4  join   -> 2 groups        answer: 2 components
```

## Spotting a cycle

In an undirected graph, an edge whose two ends already share a root closes a cycle. The first such edge, scanning in order, is the one that makes a cycle. This is why union-find solves "find the redundant connection" and "is this graph a tree?" in one pass.

```text
edges = [1-2, 2-3, 3-4, 1-4]
1-2  join
2-3  join
3-4  join        now 1, 2, 3, 4 are one group
1-4  same root   -> cycle, this edge is redundant
```

## A few short variants

**Counting connected components, live.** Keep the component count in a variable and update it on each successful union. You never have to rebuild anything.

```js
let components = n
for (const [a, b] of edges) {
  if (union(a, b)) components--
}
return components
```

**Equality relations.** Items that must be equal (`a == b`, `b == c`) go into one group. Inequalities are checked after all equalities, because equal items can chain through several equations.

**Merging by a shared key.** Accounts that share an email are one person. Give each distinct email a number, union the emails inside each account with each other, then group the emails by root.

**Mapping labels to indices.** Grid cells, letters or string keys are just items. Map each to an integer: `r * cols + c` for a grid, `ch.charCodeAt(0) - 97` for a letter. For arbitrary keys use a `Map` from key to index.

## Worked example: Number of Provinces

Input (cities 0, 1, 2, 3 and a matrix where 1 means directly linked):

```text
isConnected = [[1,1,0,0],
               [1,1,0,0],
               [0,0,1,1],
               [0,0,1,1]]
```

Start: `parent = [0, 1, 2, 3]`, provinces = 4.

| Pair (i < j) | isConnected | find(i), find(j) | Action | provinces |
|---|---|---|---|---|
| (0, 1) | 1 | 0, 1 | join, parent[0] = 1 | 3 |
| (2, 3) | 1 | 2, 3 | join, parent[2] = 3 | 2 |
| others | 0 | - | skip | 2 |

Answer: 2. Every pair is checked once because the matrix is symmetric, so the upper triangle is enough.

## Complexity cheat sheet

| Operation | Time | Space |
|---|---|---|
| find / union (path compression + union by size) | O(α(n)) amortised | O(1) |
| create n singletons | O(n) | O(n) |
| m edges, then query connectivity | O(m · α(n)) | O(n) |
| without compression or ranking | O(n) per find in the worst case | O(n) |
| Kruskal: sort m edges, then unions | O(m log m) | O(m) |

Say the time as "almost constant" and mention α(n) only if the interviewer asks. The sort in Kruskal dominates, not the unions.

## Common mistakes

- **Forgetting to follow to the root.** `parent[x] === y` does not mean the groups are the same. You must compare `find(x)` and `find(y)`.
- **Unioning two items without finding their roots.** `parent[a] = b` attaches `a` to the item `b`, not to the group of `b`. Always call `union` on the roots: `parent[find(a)] = find(b)`.
- **Off-by-one node labels.** If nodes are labelled 1 to n, the parent array needs `n + 1` slots, or index 0 is wasted with an incorrect root.
- **Counting unions that did nothing.** Decrement the component count only when the two roots differ.
- **Checking the cycle after a union.** Check the roots first. After the union they are the same and you lose the information.
- **Using it for shortest paths.** Union-Find knows who is connected, not how far apart they are. Use BFS or Dijkstra for distances.

## How to spot it in an interview

- Connectivity, groups, components or "in the same set" wording, especially when edges come in a stream.
- Undirected graph plus "remove an edge to make a tree" or "does adding this edge create a cycle?".
- Equality or identity rules that chain: "a equals b", "b equals c", then check a claim.
- Merging items that share some attribute (email, row, column, letter), where the attribute links items indirectly.
- A minimum spanning tree question: Kruskal's algorithm is union-find plus an edge sort.

## What to say while solving

1. "The naive check is a DFS from every node for every query. Union-Find keeps the groups as I go, so each query is almost O(1)."
2. "Each item starts as its own root. Union joins two roots, and find walks up the parent pointers."
3. "I'll add path halving and union by size, so the trees stay shallow and the bound is O(α(n))."
4. "A component count starts at n and drops by one for every successful union."
5. "For a cycle, I check whether the two ends already share a root before I union them."
6. "Edge cases: no edges, a single node, duplicate edges (they close a cycle of length 2), and a graph that is already one group."
