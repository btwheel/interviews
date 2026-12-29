export const phases = [
  { n: 1, title: 'Foundations', note: 'How to measure an algorithm, and the two structures nearly every answer uses: arrays and hash maps. Recursion comes here because trees, backtracking and DP all build on it.' },
  { n: 2, title: 'Core patterns', note: 'The patterns behind most easy and medium interview questions: two pointers, sliding window, prefix sums, stacks, binary search, sorting, linked lists and intervals.' },
  { n: 3, title: 'Trees', note: 'Recursive structures: traversals, binary search trees, heaps, tries and the backtracking search that walks a tree of choices.' },
  { n: 4, title: 'Graphs', note: 'Trees without the rules: traversal, ordering, connectivity, shortest paths and spanning trees.' },
  { n: 5, title: 'Greedy and dynamic programming', note: 'Optimisation problems: when a local choice is safe, and when you must remember sub-answers.' },
  { n: 6, title: 'Advanced toolkit', note: 'Bits, number theory, string matching and range-query structures. Asked less often, and they separate strong candidates.' },
] as const

export interface UnitMeta {
  id: string
  title: string
  phase: number
  prereqs: string[]
}

export const curriculum: UnitMeta[] = [
  { id: 'complexity', title: 'Big-O and complexity', phase: 1, prereqs: [] },
  { id: 'practise-with-ai', title: 'Practise with AI without losing the skill', phase: 1, prereqs: ['complexity'] },
  { id: 'arrays-strings', title: 'Arrays and strings', phase: 1, prereqs: ['complexity'] },
  { id: 'hashing', title: 'Hash maps and sets', phase: 1, prereqs: ['arrays-strings'] },
  { id: 'recursion', title: 'Recursion', phase: 1, prereqs: ['complexity'] },
  { id: 'two-pointers', title: 'Two pointers', phase: 2, prereqs: ['arrays-strings'] },
  { id: 'sliding-window', title: 'Sliding window', phase: 2, prereqs: ['two-pointers', 'hashing'] },
  { id: 'prefix-sums', title: 'Prefix sums', phase: 2, prereqs: ['arrays-strings', 'hashing'] },
  { id: 'stacks-queues', title: 'Stacks, queues and monotonic stacks', phase: 2, prereqs: ['arrays-strings'] },
  { id: 'binary-search', title: 'Binary search', phase: 2, prereqs: ['arrays-strings'] },
  { id: 'sorting', title: 'Sorting', phase: 2, prereqs: ['recursion', 'arrays-strings'] },
  { id: 'linked-lists', title: 'Linked lists', phase: 2, prereqs: ['two-pointers'] },
  { id: 'intervals', title: 'Intervals', phase: 2, prereqs: ['sorting'] },
  { id: 'binary-trees', title: 'Binary trees', phase: 3, prereqs: ['recursion', 'stacks-queues'] },
  { id: 'bst', title: 'Binary search trees', phase: 3, prereqs: ['binary-trees', 'binary-search'] },
  { id: 'heaps', title: 'Heaps and priority queues', phase: 3, prereqs: ['binary-trees', 'sorting'] },
  { id: 'tries', title: 'Tries', phase: 3, prereqs: ['binary-trees', 'hashing'] },
  { id: 'backtracking', title: 'Backtracking', phase: 3, prereqs: ['recursion', 'binary-trees'] },
  { id: 'graph-traversal', title: 'Graphs: BFS and DFS', phase: 4, prereqs: ['binary-trees', 'hashing'] },
  { id: 'topological-sort', title: 'Topological sort', phase: 4, prereqs: ['graph-traversal'] },
  { id: 'union-find', title: 'Union-Find', phase: 4, prereqs: ['graph-traversal'] },
  { id: 'shortest-paths', title: 'Shortest paths', phase: 4, prereqs: ['graph-traversal', 'heaps'] },
  { id: 'mst', title: 'Minimum spanning trees', phase: 4, prereqs: ['union-find', 'heaps'] },
  { id: 'greedy', title: 'Greedy', phase: 5, prereqs: ['sorting', 'heaps'] },
  { id: 'dp-1d', title: 'Dynamic programming: 1D', phase: 5, prereqs: ['recursion', 'hashing'] },
  { id: 'dp-2d', title: 'Dynamic programming: 2D', phase: 5, prereqs: ['dp-1d'] },
  { id: 'dp-advanced', title: 'Advanced DP', phase: 5, prereqs: ['dp-2d', 'binary-trees', 'binary-search'] },
  { id: 'bit-manipulation', title: 'Bit manipulation', phase: 6, prereqs: ['complexity'] },
  { id: 'math-geometry', title: 'Math and geometry', phase: 6, prereqs: ['arrays-strings'] },
  { id: 'string-algorithms', title: 'String algorithms', phase: 6, prereqs: ['hashing', 'sliding-window'] },
  { id: 'range-queries', title: 'Segment trees and Fenwick trees', phase: 6, prereqs: ['binary-trees', 'prefix-sums'] },
]
