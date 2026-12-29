import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'union-find',
  title: 'Union-Find',
  phase: 4,
  icon: 'merge',
  prereqs: ['graph-traversal'],
  summary: 'Keep a family of disjoint groups in an array of parents, so you can ask "are these two in the same group?" and "join these two groups" in almost constant time.',
  why: 'Union-Find answers connectivity questions over a stream of edges without rebuilding a graph search each time. Kruskal\'s minimum spanning tree algorithm and many "accounts, friends or equal values" problems depend on it.',
  outcomes: [
    'Implement find and union on a parent array, with path compression and union by size.',
    'Count connected components by starting from n groups and subtracting one per successful union.',
    'Detect a cycle in an undirected graph: an edge whose two ends are already in one group.',
    'Choose Union-Find over DFS or BFS when edges arrive one at a time or you only need group membership.',
  ],
  signals: [
    '"Are these two in the same group / connected / friends of friends?": Union-Find.',
    '"How many groups or components are left after these joins?": start at n, subtract one per real union.',
    '"Which edge makes a cycle?" or "is this graph a tree?": union each edge, a repeat root means a cycle.',
    '"Equal" relations that chain (a == b, b == c): union them, then check the "not equal" pairs.',
    'Items that merge in groups, such as accounts that share an email: give each item an index and union them.',
  ],
  terms: [
    { term: 'Disjoint set', tr: 'Ayrık küme', meaning: 'A group of items with no item shared with another group. Together the groups cover everything once.' },
    { term: 'Parent array', tr: 'Ebeveyn dizisi', meaning: 'An array where parent[i] is the item that i points to. Each group is a tree of these pointers.' },
    { term: 'Root (representative)', tr: 'Kök', meaning: 'The item whose parent is itself. Every item in a group reaches the same root, which names the group.' },
    { term: 'Path compression', tr: 'Yol sıkıştırma', meaning: 'While finding a root, make each visited item point closer to it, so later finds get shorter.' },
    { term: 'Union by size (or rank)', tr: 'Boyuta göre birleştirme', meaning: 'When joining two groups, attach the smaller tree under the larger one, which keeps trees shallow.' },
    { term: 'Connected component', tr: 'Bağlantılı bileşen', meaning: 'A maximal set of nodes that can all reach each other in an undirected graph.' },
    { term: 'Cycle', tr: 'Döngü', meaning: 'A path that starts and ends at the same node without reusing an edge. In a tree there are no cycles.' },
    { term: 'Equivalence relation', tr: 'Denklik bağıntısı', meaning: 'A relation that is reflexive, symmetric and transitive, such as "same group". Union-Find stores exactly these classes.' },
    { term: 'Inverse Ackermann α(n)', tr: 'Ters Ackermann α(n)', meaning: 'A function that grows so slowly it is at most 4 for any input that fits in a computer, so we treat it as constant.' },
  ],
  template: {
    title: 'Union-Find with path compression and union by size',
    js: String.raw`const parent = Array.from({ length: n }, (_, i) => i)
const size = new Array(n).fill(1)

function find(x) {
  while (parent[x] !== x) {
    parent[x] = parent[parent[x]] // path halving: skip a level
    x = parent[x]
  }
  return x
}

// Returns false when a and b were already in one group (a cycle, for graphs).
function union(a, b) {
  let ra = find(a)
  let rb = find(b)
  if (ra === rb) return false
  if (size[ra] < size[rb]) [ra, rb] = [rb, ra]
  parent[rb] = ra
  size[ra] += size[rb]
  return true
}`,
    py: String.raw`parent = list(range(n))
size = [1] * n


def find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]  # path halving: skip a level
        x = parent[x]
    return x


def union(a, b):
    ra, rb = find(a), find(b)
    if ra == rb:
        return False  # already in one group
    if size[ra] < size[rb]:
        ra, rb = rb, ra
    parent[rb] = ra
    size[ra] += size[rb]
    return True`,
  },
  complexity: [
    { op: 'find or union, with path compression and union by size', time: 'O(α(n))', space: 'O(1)' },
    { op: 'Create n singleton groups', time: 'O(n)', space: 'O(n)' },
    { op: 'Process m edges to test connectivity', time: 'O(m · α(n))', space: 'O(n)' },
    { op: 'Without compression or ranking (worst case, long chains)', time: 'O(n) per find', space: 'O(n)' },
    { op: 'Kruskal: sort m edges, then union them', time: 'O(m log m)', space: 'O(m)' },
  ],
  resources: [
    { kind: 'article', title: 'Disjoint Set Union', url: 'https://cp-algorithms.com/data_structures/disjoint_set_union.html', source: 'CP-Algorithms', why: 'Precise write-up of both optimisations, with the reason the amortised bound is so close to constant.', minutes: 15 },
    { kind: 'article', title: 'Disjoint-set data structure', url: 'https://en.wikipedia.org/wiki/Disjoint-set_data_structure', source: 'Wikipedia', why: 'Formal definition, the analysis of α(n) and the history of the structure.', minutes: 12 },
    { kind: 'article', title: 'Graph algorithms cheatsheet', url: 'https://www.techinterviewhandbook.org/algorithms/graph/', source: 'Tech Interview Handbook', why: 'Short list of graph patterns and when each one fits in an interview.', minutes: 10 },
    { kind: 'video', title: 'Data Structures Easy to Advanced Course', url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM', source: 'freeCodeCamp (William Fiset)', why: 'The disjoint sets chapter draws the parent trees before and after each union.', minutes: 60 },
    { kind: 'docs', title: 'Array.prototype.fill', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/fill', source: 'MDN', why: 'Creating the size array in one line: new Array(n).fill(1).', minutes: 3 },
  ],
  problems: [
    {
      id: 'number-of-provinces',
      title: 'Number of Provinces',
      difficulty: 'medium',
      pattern: 'Count components',
      source: { site: 'LeetCode', slug: 'number-of-provinces' },
      lists: ['neetcode150'],
      statement: 'There are `n` cities. `isConnected[i][j] === 1` means city `i` and city `j` are directly connected. Connections are shared: if `i` links to `j`, then `j` links to `i`. A province is a group of cities that are connected directly or through other cities.\n\nReturn the number of provinces.\n\n**Example:** `isConnected = [[1,1,0],[1,1,0],[0,0,1]]` returns `2`: cities 0 and 1 form one province, city 2 is alone.\n\n**Constraints:** `1 <= n <= 200`, the matrix is `n x n` and symmetric.',
      fn: 'numberOfProvinces',
      params: [{ name: 'isConnected', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[1, 1, 0], [1, 1, 0], [0, 0, 1]]], expected: 2 },
        { args: [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], expected: 3, note: 'no connections at all' },
        { args: [[[1]]], expected: 1, note: 'single city' },
        { args: [[[1, 1, 1], [1, 1, 1], [1, 1, 1]]], expected: 1, note: 'everything connected' },
        { args: [[[1, 0, 0, 1], [0, 1, 1, 0], [0, 1, 1, 0], [1, 0, 0, 1]]], expected: 2 },
        { args: [[[1, 1, 0, 0, 0, 0], [1, 1, 1, 0, 0, 0], [0, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 0], [0, 0, 0, 1, 1, 0], [0, 0, 0, 0, 0, 1]]], expected: 3, note: 'a chain, a pair and a single' },
      ],
      hints: [
        'Start with n separate provinces. Every time two cities that were in different provinces get joined, the count drops by one.',
        'Only the upper triangle needs checking: for i < j, if isConnected[i][j] is 1, call union(i, j).',
        'Count the successful unions, then return n minus that count.',
      ],
      solution: {
        js: String.raw`function numberOfProvinces(isConnected) {
  const n = isConnected.length
  const parent = Array.from({ length: n }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  let provinces = n
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (isConnected[i][j] !== 1) continue
      const ri = find(i)
      const rj = find(j)
      if (ri !== rj) {
        parent[ri] = rj
        provinces--
      }
    }
  }
  return provinces
}`,
        py: String.raw`def numberOfProvinces(isConnected):
    n = len(isConnected)
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    provinces = n
    for i in range(n):
        for j in range(i + 1, n):
            if isConnected[i][j] != 1:
                continue
            ri, rj = find(i), find(j)
            if ri != rj:
                parent[ri] = rj
                provinces -= 1
    return provinces`,
      },
      explanation: 'Each city starts alone, so there are `n` provinces. Each direct link either joins two provinces (the count drops by one) or joins cities that are already together (nothing changes). Because links are symmetric, scanning only the upper triangle sees every link once. The matrix scan costs O(n²) on its own, so the union-find work adds only a near-constant factor per cell. A DFS from each unvisited city gives the same answer in the same time and is an equally good interview answer.',
      complexity: { time: 'O(n² · α(n))', space: 'O(n)' },
    },
    {
      id: 'redundant-connection',
      title: 'Redundant Connection',
      difficulty: 'medium',
      pattern: 'Cycle-closing edge',
      source: { site: 'LeetCode', slug: 'redundant-connection' },
      lists: ['neetcode150'],
      statement: 'A graph started as a tree with `n` nodes labelled `1` to `n`, then one extra edge was added. The extra edge joins two nodes that were already connected, so the graph now has exactly one cycle.\n\nGiven `edges`, where `edges[i] = [a, b]` is an edge between `a` and `b`, return the edge that can be removed to leave a tree. If several answers exist, return the one that appears last in `edges`.\n\n**Example:** `edges = [[1,2],[1,3],[2,3]]` returns `[2,3]`.\n\n**Constraints:** `edges.length == n`, the nodes are labelled `1` to `n`, and the graph has exactly one redundant edge.',
      fn: 'findRedundantConnection',
      params: [{ name: 'edges', type: 'number[][]' }],
      returns: 'number[]',
      tests: [
        { args: [[[1, 2], [1, 3], [2, 3]]], expected: [2, 3] },
        { args: [[[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]]], expected: [1, 4], note: 'the cycle is 1-2-3-4' },
        { args: [[[1, 2], [1, 2]]], expected: [1, 2], note: 'the same edge twice' },
        { args: [[[2, 1], [3, 1], [3, 2]]], expected: [3, 2], note: 'the closing edge is written in another order' },
        { args: [[[1, 3], [2, 3], [3, 4], [1, 4], [2, 4]]], expected: [1, 4], note: 'more than one cycle: report the first one that closes' },
        { args: [[[1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 5]]], expected: [10, 5], note: 'a long chain with a cycle at the end' },
      ],
      hints: [
        'Process the edges in input order. The first edge whose ends are already connected is the answer.',
        'Connected means "same root". Before you union an edge, check whether its two ends already share a root.',
        'Return the pair as it was written in the input, not sorted.',
      ],
      solution: {
        js: String.raw`function findRedundantConnection(edges) {
  const parent = Array.from({ length: edges.length + 1 }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  for (const [a, b] of edges) {
    const ra = find(a)
    const rb = find(b)
    if (ra === rb) return [a, b]
    parent[ra] = rb
  }
  return []
}`,
        py: String.raw`def findRedundantConnection(edges):
    parent = list(range(len(edges) + 1))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return [a, b]
        parent[ra] = rb
    return []`,
      },
      explanation: 'Adding edges one by one builds a forest until the first edge that joins two nodes already in one group. That edge closes a cycle, and removing any edge on that cycle leaves a tree. Taking the first closing edge in input order matches the rule "the last edge in the input" because the prefix up to that edge is a forest and no later edge can be needed. Sizing the array to `edges.length + 1` works because node labels run from 1 to n, and n equals the number of edges.',
      complexity: { time: 'O(n · α(n))', space: 'O(n)' },
    },
    {
      id: 'graph-valid-tree',
      title: 'Graph Valid Tree',
      difficulty: 'medium',
      pattern: 'Edges plus one group',
      source: { site: 'Classic' },
      lists: ['neetcode150'],
      statement: 'You are given `n` nodes labelled `0` to `n - 1` and a list of undirected edges `edges`, where `edges[i] = [a, b]`.\n\nReturn `true` if these edges form a valid tree. A valid tree is connected (every node can reach every other node) and has no cycle.\n\n**Example:** `n = 5`, `edges = [[0,1],[0,2],[0,3],[1,4]]` returns `true`. With `[[0,1],[1,2],[2,3],[1,3],[1,4]]` it returns `false` because of the cycle 1-2-3.\n\n**Constraints:** `1 <= n <= 2000`, no duplicate edges.',
      fn: 'validTree',
      params: [{ name: 'n', type: 'number' }, { name: 'edges', type: 'number[][]' }],
      returns: 'boolean',
      tests: [
        { args: [5, [[0, 1], [0, 2], [0, 3], [1, 4]]], expected: true },
        { args: [5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]], expected: false, note: 'a cycle 1-2-3' },
        { args: [1, []], expected: true, note: 'one node, no edges' },
        { args: [2, []], expected: false, note: 'two nodes that are not joined' },
        { args: [2, [[0, 1]]], expected: true },
        { args: [4, [[0, 1], [2, 3]]], expected: false, note: 'two pieces, no cycle' },
        { args: [4, [[0, 1], [1, 2], [0, 2]]], expected: false, note: 'enough edges, but a cycle and node 3 is alone' },
        { args: [6, [[0, 1], [0, 2], [0, 3], [3, 4], [3, 5]]], expected: true },
      ],
      hints: [
        'A tree on n nodes has exactly n - 1 edges. If the count is wrong, you can stop straight away.',
        'With n - 1 edges, the graph is connected exactly when it has no cycle. So check for cycles with union-find.',
        'If an edge joins two nodes that already share a root, there is a cycle: return false.',
      ],
      solution: {
        js: String.raw`function validTree(n, edges) {
  if (edges.length !== n - 1) return false
  const parent = Array.from({ length: n }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  for (const [a, b] of edges) {
    const ra = find(a)
    const rb = find(b)
    if (ra === rb) return false
    parent[ra] = rb
  }
  return true
}`,
        py: String.raw`def validTree(n, edges):
    if len(edges) != n - 1:
        return False
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra == rb:
            return False
        parent[ra] = rb
    return True`,
      },
      explanation: 'Two facts make this short. A tree on n nodes has n - 1 edges, so any other count fails at once. And if n - 1 edges contain no cycle, they must connect everything: each union merges two groups, so after n - 1 successful unions there is one group. A cycle would make one union find its ends already joined, so one check covers both conditions.',
      complexity: { time: 'O(n · α(n))', space: 'O(n)' },
    },
    {
      id: 'number-of-connected-components',
      title: 'Number of Connected Components in an Undirected Graph',
      difficulty: 'medium',
      pattern: 'Count components',
      source: { site: 'Classic' },
      lists: ['neetcode150'],
      statement: 'You are given `n` nodes labelled `0` to `n - 1` and an undirected edge list `edges`, where `edges[i] = [a, b]`.\n\nReturn the number of connected components in the graph. A single node with no edges is its own component.\n\n**Example:** `n = 5`, `edges = [[0,1],[1,2],[3,4]]` returns `2`.\n\n**Constraints:** `1 <= n <= 2000`. Duplicate edges are allowed.',
      fn: 'countComponents',
      params: [{ name: 'n', type: 'number' }, { name: 'edges', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [5, [[0, 1], [1, 2], [3, 4]]], expected: 2 },
        { args: [5, [[0, 1], [1, 2], [2, 3], [3, 4]]], expected: 1 },
        { args: [4, []], expected: 4, note: 'no edges: every node alone' },
        { args: [1, []], expected: 1, note: 'single node' },
        { args: [6, [[0, 1], [1, 2], [0, 2], [3, 4]]], expected: 3, note: 'a triangle, a pair and a single node' },
        { args: [5, [[0, 1], [1, 0], [0, 1]]], expected: 4, note: 'repeated edges change nothing' },
        { args: [8, [[0, 1], [2, 3], [1, 2], [4, 5], [6, 7], [5, 6]]], expected: 2, note: 'two chains of four' },
      ],
      hints: [
        'Start with n groups. Each union of two different groups removes one component.',
        'A repeated edge or an edge inside a group is a no-op: union returns "already together".',
        'Return the number of groups left after all edges are processed.',
      ],
      solution: {
        js: String.raw`function countComponents(n, edges) {
  const parent = Array.from({ length: n }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  let components = n
  for (const [a, b] of edges) {
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) {
      parent[ra] = rb
      components--
    }
  }
  return components
}`,
        py: String.raw`def countComponents(n, edges):
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    components = n
    for a, b in edges:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
            components -= 1
    return components`,
      },
      explanation: 'Every node begins as its own component. Each edge that joins two different components removes exactly one component from the count, and an edge inside a component removes none. A DFS or BFS from each unvisited node gives the same answer in O(n + m), which is just as good; union-find is the better choice when edges keep arriving and you need the count after each one.',
      complexity: { time: 'O(m · α(n))', space: 'O(n)' },
    },
    {
      id: 'satisfiability-of-equality-equations',
      title: 'Satisfiability of Equality Equations',
      difficulty: 'medium',
      pattern: 'Equal groups, then check',
      source: { site: 'LeetCode', slug: 'satisfiability-of-equality-equations' },
      statement: 'You are given `equations`, a list of strings. Each string has the form `"x==y"` or `"x!=y"`, where `x` and `y` are single lowercase letters (they may be the same letter).\n\nReturn `true` if you can give each letter a value so that every equation is true. Otherwise return `false`.\n\n**Example:** `["a==b","b!=a"]` returns `false`, because `a` must equal `b` and also differ from it. `["a==b","b==c","a==c"]` returns `true`.\n\n**Constraints:** `1 <= equations.length <= 500`.',
      fn: 'equationsPossible',
      params: [{ name: 'equations', type: 'string[]' }],
      returns: 'boolean',
      tests: [
        { args: [['a==b', 'b!=a']], expected: false },
        { args: [['b==a', 'a==b']], expected: true },
        { args: [['a==b', 'b==c', 'a==c']], expected: true },
        { args: [['a==b', 'b!=c', 'c==a']], expected: false, note: 'a equals c, and b equals a' },
        { args: [['a!=a']], expected: false, note: 'a letter that differs from itself' },
        { args: [['x==y', 'y==z', 'z!=w', 'w!=x']], expected: true, note: 'w is outside the group of x, y and z' },
        { args: [[]], expected: true, note: 'no equations' },
        { args: [['a==b', 'c==d', 'e==f', 'a==c', 'b!=d']], expected: false, note: 'b and d end up in one group' },
        { args: [['a==b', 'c==d', 'e==f', 'a==c', 'e!=d']], expected: true },
      ],
      hints: [
        'Handle all "==" equations first, with union. Only then do the "!=" checks, because equalities can connect letters in any order.',
        'Letters map to numbers with charCodeAt(0) - 97 (or ord(c) - 97 in Python), so a parent array of length 26 is enough.',
        'An inequality fails when its two letters have the same root after all the unions.',
      ],
      solution: {
        js: String.raw`function equationsPossible(equations) {
  const parent = Array.from({ length: 26 }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  const idx = (c) => c.charCodeAt(0) - 97
  for (const e of equations) {
    if (e[1] !== '=') continue
    const ra = find(idx(e[0]))
    const rb = find(idx(e[3]))
    if (ra !== rb) parent[ra] = rb
  }
  for (const e of equations) {
    if (e[1] !== '!') continue
    if (find(idx(e[0])) === find(idx(e[3]))) return false
  }
  return true
}`,
        py: String.raw`def equationsPossible(equations):
    parent = list(range(26))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for e in equations:
        if e[1] == '=':
            ra, rb = find(ord(e[0]) - 97), find(ord(e[3]) - 97)
            if ra != rb:
                parent[ra] = rb
    for e in equations:
        if e[1] == '!' and find(ord(e[0]) - 97) == find(ord(e[3]) - 97):
            return False
    return True`,
      },
      explanation: 'Equality is transitive, so every chain of "==" puts its letters in one group. Those groups are exactly what union-find stores. The order matters: if you check a "!=" before the equalities that link its letters, you miss the conflict. After all the unions, a "!=" is wrong precisely when both letters share a root. The string format is fixed, so the letter is at index 0 and the second letter at index 3 of `"a==b"`.',
      complexity: { time: 'O(n · α(26))', space: 'O(1)' },
    },
    {
      id: 'accounts-merge',
      title: 'Accounts Merge',
      difficulty: 'medium',
      pattern: 'Merge by shared key',
      source: { site: 'LeetCode', slug: 'accounts-merge' },
      statement: 'You are given `accounts`. Each account is a list: the first item is a name, and the others are email addresses that belong to that account. Two accounts that share at least one email belong to the same person, even if their names match only by chance. Accounts with the same name but no shared email are different people.\n\nMerge the accounts that belong together. For each merged person, return a list whose first item is the name and whose other items are all of that person\'s emails, each listed once. The emails of one person may be in any order, and the groups may be returned in any order.\n\n**Example:** `[["John","a@x.com","b@x.com"],["John","c@x.com"],["John","b@x.com","d@x.com"]]` gives one group for John with the four emails.\n\n**Constraints:** `1 <= accounts.length <= 1000`, every account has at least one email.',
      fn: 'accountsMerge',
      params: [{ name: 'accounts', type: 'string[][]' }],
      returns: 'string[][]',
      compare: 'unordered-deep',
      tests: [
        {
          args: [[['John', 'johnsmith@mail.com', 'john_newyork@mail.com'], ['John', 'johnsmith@mail.com', 'john00@mail.com'], ['Mary', 'mary@mail.com'], ['John', 'johnnybravo@mail.com']]],
          expected: [['John', 'john00@mail.com', 'john_newyork@mail.com', 'johnsmith@mail.com'], ['Mary', 'mary@mail.com'], ['John', 'johnnybravo@mail.com']],
        },
        { args: [[['A', 'a@x.com']]], expected: [['A', 'a@x.com']], note: 'one account' },
        { args: [[['Ann', 'a1@x.com'], ['Ann', 'a2@x.com']]], expected: [['Ann', 'a1@x.com'], ['Ann', 'a2@x.com']], note: 'same name, no shared email: two people' },
        { args: [[['Kim', 'k@x.com'], ['Kim', 'k@x.com']]], expected: [['Kim', 'k@x.com']], note: 'a duplicate account' },
        { args: [[['Bob', 'a@x.com', 'b@x.com'], ['Bob', 'c@x.com', 'd@x.com'], ['Bob', 'b@x.com', 'c@x.com']]], expected: [['Bob', 'a@x.com', 'b@x.com', 'c@x.com', 'd@x.com']], note: 'the third account joins the first two' },
        { args: [[['Zed', 'z1@m.com'], ['Zed', 'z2@m.com'], ['Zed', 'z1@m.com', 'z2@m.com']]], expected: [['Zed', 'z1@m.com', 'z2@m.com']], note: 'a bridge at the end' },
      ],
      hints: [
        'Give every distinct email a number, and remember which name it came from.',
        'Inside one account all emails belong together: union each one with the first email of that account.',
        'After all unions, group the emails by root and put the name in front of each group.',
      ],
      solution: {
        js: String.raw`function accountsMerge(accounts) {
  const parent = []
  const owner = []
  const index = new Map()
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  for (const [name, ...emails] of accounts) {
    for (const email of emails) {
      if (index.has(email)) continue
      index.set(email, parent.length)
      parent.push(parent.length)
      owner.push(name)
    }
  }
  for (const [, ...emails] of accounts) {
    const first = index.get(emails[0])
    for (const email of emails) {
      const ra = find(index.get(email))
      const rb = find(first)
      if (ra !== rb) parent[ra] = rb
    }
  }
  const groups = new Map()
  for (const [email, i] of index) {
    const root = find(i)
    if (!groups.has(root)) groups.set(root, [owner[i]])
    groups.get(root).push(email)
  }
  return [...groups.values()]
}`,
        py: String.raw`def accountsMerge(accounts):
    parent = []
    owner = []
    index = {}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for name, *emails in accounts:
        for email in emails:
            if email not in index:
                index[email] = len(parent)
                parent.append(len(parent))
                owner.append(name)
    for _, *emails in accounts:
        first = index[emails[0]]
        for email in emails:
            ra, rb = find(index[email]), find(first)
            if ra != rb:
                parent[ra] = rb
    groups = {}
    for email, i in index.items():
        root = find(i)
        if root not in groups:
            groups[root] = [owner[i]]
        groups[root].append(email)
    return list(groups.values())`,
      },
      explanation: 'Treat each email as a node. Emails in the same account are joined with each other, which is why we union each email with the first one. Two accounts that share an email then share a root without any extra work. The name is taken from the email\'s first account, and every account of one person carries the same name, so the result is correct. Sorting the emails inside each group is what LeetCode asks for, but the checker here accepts any order.',
      complexity: { time: 'O(E · α(E) + E log E)', space: 'O(E)' },
    },
    {
      id: 'most-stones-removed-with-same-row-or-column',
      title: 'Most Stones Removed with Same Row or Column',
      difficulty: 'medium',
      pattern: 'Rows and columns as nodes',
      source: { site: 'LeetCode', slug: 'most-stones-removed-with-same-row-or-column' },
      statement: 'Stones sit on a 2D grid, at most one per cell. `stones[i] = [row, col]` is the position of stone `i`. A stone can be removed when at least one other stone is in the same row or the same column.\n\nReturn the largest number of stones that can be removed. At least one stone must always remain in each connected group, so think about how many groups there are.\n\n**Example:** `stones = [[0,0],[0,1],[1,0]]` returns `2`: all three are linked, so only one stone can stay.\n\n**Constraints:** `1 <= stones.length <= 1000`, row and column numbers are between 0 and 10^4.',
      fn: 'removeStones',
      params: [{ name: 'stones', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[0, 0], [0, 1], [1, 0], [1, 2], [2, 1], [2, 2]]], expected: 5 },
        { args: [[[0, 0], [0, 2], [1, 1], [2, 0], [2, 2]]], expected: 3 },
        { args: [[[0, 0]]], expected: 0, note: 'one stone cannot be removed' },
        { args: [[[0, 0], [1, 1]]], expected: 0, note: 'no shared row or column' },
        { args: [[[0, 0], [0, 1], [0, 2], [0, 3]]], expected: 3, note: 'all in one row' },
        { args: [[[0, 0], [1, 0], [1, 1], [2, 2]]], expected: 2, note: 'one group of three and one alone' },
        { args: [[[0, 0], [0, 5], [3, 5], [7, 7], [7, 9], [4, 9]]], expected: 4, note: 'two separate groups of three' },
      ],
      hints: [
        'Two stones are linked when they share a row or a column. Stones that are linked (directly or through others) form one group.',
        'Use union-find on the rows and columns instead of the stones: each stone joins its row to its column.',
        'Each group of stones leaves exactly one stone behind, so the answer is stones.length minus the number of groups.',
      ],
      solution: {
        js: String.raw`function removeStones(stones) {
  const parent = new Map()
  const find = (x) => {
    if (!parent.has(x)) parent.set(x, x)
    while (parent.get(x) !== x) {
      parent.set(x, parent.get(parent.get(x)))
      x = parent.get(x)
    }
    return x
  }
  for (const [r, c] of stones) {
    const ra = find('r' + r)
    const rc = find('c' + c)
    if (ra !== rc) parent.set(ra, rc)
  }
  let groups = 0
  for (const key of parent.keys()) {
    if (find(key) === key) groups++
  }
  return stones.length - groups
}`,
        py: String.raw`def removeStones(stones):
    parent = {}

    def find(x):
        parent.setdefault(x, x)
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for r, c in stones:
        ra, rc = find(('r', r)), find(('c', c))
        if ra != rc:
            parent[ra] = rc
    groups = sum(1 for key in parent if find(key) == key)
    return len(stones) - groups`,
      },
      explanation: 'Make every row and every column a node. A stone at (r, c) is an edge between row r and column c. Stones that share a row or column become edges that touch the same node, so a connected component of rows and columns is exactly a group of linked stones. A component with k stones has k - 1 removable stones, and the total is stones minus components. Using strings like "r0" and "c0" keeps rows and columns apart as keys, since row 0 and column 0 are different nodes.',
      complexity: { time: 'O(n · α(n))', space: 'O(n)' },
    },
    {
      id: 'smallest-string-with-swaps',
      title: 'Smallest String With Swaps',
      difficulty: 'medium',
      pattern: 'Sort each group',
      source: { site: 'LeetCode', slug: 'smallest-string-with-swaps' },
      statement: 'You are given a string `s` and a list of index pairs `pairs`, where `pairs[i] = [a, b]`. You may swap the characters at the two indices of any pair, as many times as you like, in any order.\n\nReturn the lexicographically smallest string you can make. (Lexicographic order is dictionary order, so the first position where two strings differ decides.)\n\n**Example:** `s = "dcab"`, `pairs = [[0,3],[1,2]]` returns `"bacd"`.\n\n**Constraints:** `1 <= s.length <= 10^5`, lowercase letters only.',
      fn: 'smallestStringWithSwaps',
      params: [{ name: 's', type: 'string' }, { name: 'pairs', type: 'number[][]' }],
      returns: 'string',
      tests: [
        { args: ['dcab', [[0, 3], [1, 2]]], expected: 'bacd' },
        { args: ['dcab', [[0, 3], [1, 2], [0, 2]]], expected: 'abcd', note: 'all four indices can swap with each other' },
        { args: ['cba', []], expected: 'cba', note: 'no pairs, no swaps' },
        { args: ['zxy', [[0, 1], [1, 2]]], expected: 'xyz' },
        { args: ['abc', [[0, 1]]], expected: 'abc', note: 'already smallest' },
        { args: ['bcda', [[0, 3], [1, 2]]], expected: 'acdb' },
        { args: ['cbadfehg', [[0, 1], [1, 2], [3, 4], [4, 5], [6, 7]]], expected: 'abcdefgh', note: 'three groups' },
      ],
      hints: [
        'Indices joined by swaps form groups. Inside a group, any arrangement of its letters is reachable.',
        'Use union-find on the indices, then collect the letters of each group.',
        'Sort each group\'s letters, then write them back into the group\'s positions from left to right.',
      ],
      solution: {
        js: String.raw`function smallestStringWithSwaps(s, pairs) {
  const n = s.length
  const parent = Array.from({ length: n }, (_, i) => i)
  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }
  for (const [a, b] of pairs) {
    const ra = find(a)
    const rb = find(b)
    if (ra !== rb) parent[ra] = rb
  }
  const groups = new Map()
  for (let i = 0; i < n; i++) {
    const r = find(i)
    if (!groups.has(r)) groups.set(r, [])
    groups.get(r).push(s[i])
  }
  for (const chars of groups.values()) chars.sort()
  const used = new Map()
  const out = []
  for (let i = 0; i < n; i++) {
    const r = find(i)
    const k = used.get(r) ?? 0
    out.push(groups.get(r)[k])
    used.set(r, k + 1)
  }
  return out.join('')
}`,
        py: String.raw`def smallestStringWithSwaps(s, pairs):
    n = len(s)
    parent = list(range(n))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for a, b in pairs:
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[ra] = rb
    groups = defaultdict(list)
    for i, ch in enumerate(s):
        groups[find(i)].append(ch)
    for chars in groups.values():
        chars.sort(reverse=True)
    out = []
    for i in range(n):
        out.append(groups[find(i)].pop())
    return ''.join(out)`,
      },
      explanation: 'Swaps along pairs can move any letter to any position inside its connected group, so each group is a bag of letters that can be placed in any order. The smallest string puts the smallest letter at the earliest index of the group. Sorting each bag once and handing out letters in index order gives that result. In Python the bag is sorted in reverse so that `pop()` returns the smallest letter in O(1).',
      complexity: { time: 'O(n log n + m · α(n))', space: 'O(n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Number of Operations to Make Network Connected', slug: 'number-of-operations-to-make-network-connected', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Evaluate Division', slug: 'evaluate-division', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Lexicographically Smallest Equivalent String', slug: 'lexicographically-smallest-equivalent-string', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Regions Cut By Slashes', slug: 'regions-cut-by-slashes', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Largest Component Size by Common Factor', slug: 'largest-component-size-by-common-factor', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Couples Holding Hands', slug: 'couples-holding-hands', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Find All People With Secret', slug: 'find-all-people-with-secret', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Checking Existence of Edge Length Limited Paths', slug: 'checking-existence-of-edge-length-limited-paths', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Remove Max Number of Edges to Keep Graph Fully Traversable', slug: 'remove-max-number-of-edges-to-keep-graph-fully-traversable', difficulty: 'hard' },
    { site: 'LeetCode', title: 'Longest Consecutive Sequence', slug: 'longest-consecutive-sequence', difficulty: 'medium', lists: ['blind75', 'neetcode150', 'grind75', 'top150'] },
  ],
  quiz: [
    { q: 'You start with 6 nodes and no edges. After 3 successful unions (each joins two different groups), how many groups remain?', options: ['6', '3', '2', '9'], answer: 1, explain: 'Each successful union removes one group. 6 minus 3 leaves 3.' },
    { q: 'An undirected edge joins two nodes whose roots are already equal. What does that tell you?', options: ['The graph is a tree', 'The edge closes a cycle', 'The graph has no components', 'Nothing special happens'], answer: 1, explain: 'The two ends were already connected through other edges, so adding this edge creates a cycle.' },
    { q: 'What does path compression do during find?', options: ['Sorts the parent array', 'Points visited nodes closer to, or directly at, their root', 'Deletes edges that form cycles', 'Stores the size of each group'], answer: 1, explain: 'Later finds on the same nodes then take fewer steps. Union by size is the separate rule that keeps trees shallow.' },
    { q: 'Which question is NOT a natural fit for plain union-find?', options: ['Are these two items in the same group right now?', 'How many groups remain after these merges?', 'What is the shortest path between A and B by number of edges?', 'Which letters must be equal, given equality equations?'], answer: 2, explain: 'Union-Find tracks membership, not distances. Shortest paths need BFS, Dijkstra or another search.' },
    { q: 'Why should "==" equations be applied before "!=" checks?', options: ['Because "!=" is slower', 'Because an inequality can only be judged after every equality has merged the groups', 'Because the parent array must be sorted first', 'It makes no difference'], answer: 1, explain: 'Equality can chain through several equations. Checking an inequality too early may miss that two letters are already forced equal.' },
  ],
}
