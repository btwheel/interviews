import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'binary-trees',
  title: 'Binary trees',
  phase: 3,
  icon: 'tree',
  prereqs: ['recursion', 'stacks-queues'],
  summary: 'A node with at most two children. Most tree questions are one recursive rule: answer for the children, then combine.',
  why: 'Trees hold file systems, DOM nodes, expression parsers and the search structures of later units. Recursion over left and right subtrees is the pattern behind BSTs, heaps, tries and backtracking, so every later tree unit builds on it.',
  outcomes: [
    'Name the parts of a tree (root, leaf, depth, height, subtree) and read the level-order array used by the tests.',
    'Write a recursive function that returns a value up from the children and combines it at the node.',
    'Choose depth-first (DFS) or breadth-first (BFS) traversal for a question, and say why.',
    'Track a best answer in an outer variable when the value returned to the parent is not the answer.',
    'Rebuild a tree from two traversals by using the root position in the inorder list.',
  ],
  signals: [
    '"Depth", "height", "balanced", "is this tree the same": recurse on left and right, combine the two results.',
    '"Level by level", "right side view", "widest row": BFS with a queue, one level at a time.',
    '"Longest path", "diameter", "max path sum": return height up, record the best path at each node.',
    '"Lowest common ancestor": search both children, the node where the two results meet is the answer.',
    '"Build a tree from preorder and inorder": preorder gives the root, inorder splits left from right.',
    '"Mirror", "invert", "swap children": recurse and swap pointers after the recursive calls.',
  ],
  terms: [
    { term: 'Root', tr: 'Kök', meaning: 'The top node of a tree. It has no parent.' },
    { term: 'Leaf', tr: 'Yaprak', meaning: 'A node with no children. The recursion stops there.' },
    { term: 'Depth', tr: 'Derinlik', meaning: 'The number of edges from the root down to a node. The root has depth 0.' },
    { term: 'Height', tr: 'Yükseklik', meaning: 'The number of nodes (or edges, check the question) on the longest path from a node down to a leaf.' },
    { term: 'Subtree', tr: 'Alt ağaç', meaning: 'A node together with all of its descendants. Every subtree is itself a tree, which is why recursion fits.' },
    { term: 'Preorder, inorder, postorder', tr: 'Ön, orta ve son sıra', meaning: 'Three depth-first orders: visit the node before, between or after its two subtrees.' },
    { term: 'Level order (BFS)', tr: 'Seviye sırası (BFS)', meaning: 'Visit all nodes at depth 0, then depth 1, and so on, using a queue.' },
    { term: 'Path', tr: 'Yol', meaning: 'A sequence of nodes where each is a child of the previous one. A path does not have to start at the root or end at a leaf.' },
    { term: 'Lowest common ancestor', tr: 'En düşük ortak ata', meaning: 'The deepest node that has both given nodes as descendants (a node counts as its own descendant).' },
  ],
  template: {
    title: 'Recurse, combine, return',
    js: String.raw`function solve(root) {
  if (!root) return 0
  const left = solve(root.left)
  const right = solve(root.right)
  return 1 + Math.max(left, right)
}

// Level order with BFS
const out = []
let level = root ? [root] : []
while (level.length) {
  out.push(level.map((n) => n.val))
  level = level.flatMap((n) => [n.left, n.right]).filter(Boolean)
}`,
    py: String.raw`def solve(root):
    if root is None:
        return 0
    left = solve(root.left)
    right = solve(root.right)
    return 1 + max(left, right)

# Level order with BFS
out = []
level = [root] if root else []
while level:
    out.append([n.val for n in level])
    level = [c for n in level for c in (n.left, n.right) if c]`,
  },
  complexity: [
    { op: 'Visit every node once (DFS or BFS)', time: 'O(n)', space: 'O(h) for DFS, O(w) for BFS' },
    { op: 'Recursive DFS call stack', time: 'O(n)', space: 'O(h): log n balanced, n for a chain' },
    { op: 'BFS queue, w = widest level', time: 'O(n)', space: 'O(w), up to about n/2' },
    { op: 'Build from preorder and inorder with a value-to-index map', time: 'O(n)', space: 'O(n)' },
    { op: 'Diameter or max path sum (one pass, best kept in a variable)', time: 'O(n)', space: 'O(h)' },
  ],
  resources: [
    { kind: 'interactive', title: 'Binary Search Tree visualisation', url: 'https://visualgo.net/en/bst', source: 'VisuAlgo', why: 'Insert and traverse nodes to see the shape of a tree and the order each traversal visits them.', minutes: 15 },
    { kind: 'article', title: 'Binary Tree Data Structure', url: 'https://www.geeksforgeeks.org/binary-tree-data-structure/', source: 'GeeksForGeeks', why: 'Vocabulary (height, depth, levels) with diagrams that match the level-order encoding in the tests.', minutes: 15 },
    { kind: 'article', title: 'Tree Traversals (Inorder, Preorder and Postorder)', url: 'https://www.geeksforgeeks.org/tree-traversals-inorder-preorder-and-postorder/', source: 'GeeksForGeeks', why: 'Where each traversal puts the node visit, with a small worked tree.', minutes: 12 },
    { kind: 'video', title: 'Data Structures Easy to Advanced Course', url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM', source: 'freeCodeCamp (William Fiset)', why: 'Tree chapters draw traversal order step by step, which is the best way to learn the recursion.', minutes: 60 },
    { kind: 'interactive', title: 'NeetCode roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Binary tree section with short walkthroughs of the same problems as this unit.', minutes: 30 },
  ],
  problems: [
    {
      id: 'maximum-depth-of-binary-tree',
      title: 'Maximum Depth of Binary Tree',
      difficulty: 'easy',
      pattern: 'Return height up',
      source: { site: 'LeetCode', slug: 'maximum-depth-of-binary-tree' },
      lists: ['neetcode150'],
      statement: 'Given the `root` of a binary tree, return its maximum depth: the number of nodes on the longest path from the root down to the farthest leaf.\n\n**Example:** `[3,9,20,null,null,15,7]` has depth `3`.\n\n**Constraints:** the tree has 0 to 10^4 nodes.',
      fn: 'maxDepth',
      params: [{ name: 'root', type: 'TreeNode' }],
      returns: 'number',
      tests: [
        { args: [[3, 9, 20, null, null, 15, 7]], expected: 3 },
        { args: [[1, null, 2]], expected: 2, note: 'right chain' },
        { args: [[]], expected: 0, note: 'empty tree' },
        { args: [[1]], expected: 1, note: 'single node' },
        { args: [[1, 2, null, 3, null, 4]], expected: 4, note: 'left chain' },
        { args: [[1, null, 2, null, 3]], expected: 3 },
      ],
      hints: [
        'The depth of a tree is 1 plus the larger depth of its two subtrees. What is the depth of an empty tree?',
        'Return 0 for null. Otherwise recurse on both children and return 1 plus the maximum of the two results.',
      ],
      solution: {
        js: String.raw`function maxDepth(root) {
  if (!root) return 0
  return 1 + Math.max(maxDepth(root.left), maxDepth(root.right))
}`,
        py: String.raw`def maxDepth(root):
    if root is None:
        return 0
    return 1 + max(maxDepth(root.left), maxDepth(root.right))`,
      },
      explanation: 'This is the template in its purest form: the base case is an empty subtree, the answer for a node comes from its children, and the node adds one. The recursion walks every node once, so the cost is O(n). The call stack is as deep as the tree is tall.',
      complexity: { time: 'O(n)', space: 'O(h)' },
    },
    {
      id: 'invert-binary-tree',
      title: 'Invert Binary Tree',
      difficulty: 'easy',
      pattern: 'Recurse and swap children',
      source: { site: 'LeetCode', slug: 'invert-binary-tree' },
      lists: ['blind75'],
      statement: 'Given the `root` of a binary tree, invert the tree so that every node\'s left and right children are swapped, and return its root.\n\n**Example:** `[4,2,7,1,3,6,9]` becomes `[4,7,2,9,6,3,1]`.',
      fn: 'invertTree',
      params: [{ name: 'root', type: 'TreeNode' }],
      returns: 'TreeNode',
      tests: [
        { args: [[4, 2, 7, 1, 3, 6, 9]], expected: [4, 7, 2, 9, 6, 3, 1] },
        { args: [[2, 1, 3]], expected: [2, 3, 1] },
        { args: [[1]], expected: [1], note: 'single node' },
        { args: [[1, 2]], expected: [1, null, 2], note: 'left child moves to the right' },
        { args: [[5, 1]], expected: [5, null, 1] },
        { args: [[1, null, 2, null, 3]], expected: [1, 2, null, 3] },
        { args: [[]], expected: [], note: 'empty tree' },
      ],
      hints: [
        'Inverting a tree means inverting both subtrees, then swapping the two children of this node.',
        'Recurse on each child first and store the results, then assign them to the opposite pointers.',
      ],
      solution: {
        js: String.raw`function invertTree(root) {
  if (!root) return null
  const left = invertTree(root.left)
  root.left = invertTree(root.right)
  root.right = left
  return root
}`,
        py: String.raw`def invertTree(root):
    if root is None:
        return None
    left = invertTree(root.left)
    root.left = invertTree(root.right)
    root.right = left
    return root`,
      },
      explanation: 'The left result is saved in a local variable before the right child is written, otherwise the swap would lose the left subtree. The function changes the tree in place and also returns the root, so the caller can use either. Each node is visited once.',
      complexity: { time: 'O(n)', space: 'O(h)' },
    },
    {
      id: 'same-tree',
      title: 'Same Tree',
      difficulty: 'easy',
      pattern: 'Parallel recursion',
      source: { site: 'LeetCode', slug: 'same-tree' },
      lists: ['neetcode150'],
      statement: 'Given the roots `p` and `q` of two binary trees, return `true` if they are structurally identical and their node values are equal, and `false` otherwise.\n\n**Example:** `[1,2,3]` and `[1,2,3]` are the same. `[1,2]` and `[1,null,2]` are not.',
      fn: 'isSameTree',
      params: [{ name: 'p', type: 'TreeNode' }, { name: 'q', type: 'TreeNode' }],
      returns: 'boolean',
      tests: [
        { args: [[1, 2, 3], [1, 2, 3]], expected: true },
        { args: [[1, 2], [1, null, 2]], expected: false, note: 'same values, different shape' },
        { args: [[1, 2, 1], [1, 1, 2]], expected: false, note: 'same values, swapped' },
        { args: [[], []], expected: true, note: 'both empty' },
        { args: [[1], []], expected: false, note: 'one empty' },
        { args: [[1, 2, 3, 4], [1, 2, 3, 4]], expected: true },
        { args: [[0, 0, null], [0, null, 0]], expected: false, note: 'left and right differ' },
      ],
      hints: [
        'Walk both trees at the same time. Where can you stop with an answer?',
        'If either node is null, the trees match only when both are null. If both exist, compare the values, then recurse on the left pair and the right pair.',
      ],
      solution: {
        js: String.raw`function isSameTree(p, q) {
  if (!p || !q) return p === q
  return p.val === q.val && isSameTree(p.left, q.left) && isSameTree(p.right, q.right)
}`,
        py: String.raw`def isSameTree(p, q):
    if not p or not q:
        return p is q
    return p.val == q.val and isSameTree(p.left, q.left) and isSameTree(p.right, q.right)`,
      },
      explanation: 'Two null nodes are equal, and so are two nodes with equal values and equal subtrees. The first null check covers every shape mismatch, because one side has a child where the other does not. The `and` short-circuits, so the search stops at the first difference.',
      complexity: { time: 'O(min(n, m))', space: 'O(min(h1, h2))' },
    },
    {
      id: 'binary-tree-level-order-traversal',
      title: 'Binary Tree Level Order Traversal',
      difficulty: 'medium',
      pattern: 'BFS by levels',
      source: { site: 'LeetCode', slug: 'binary-tree-level-order-traversal' },
      lists: ['blind75'],
      statement: 'Given the `root` of a binary tree, return the values of its nodes level by level, from left to right, as a list of lists.\n\n**Example:** `[3,9,20,null,null,15,7]` returns `[[3],[9,20],[15,7]]`.',
      fn: 'levelOrder',
      params: [{ name: 'root', type: 'TreeNode' }],
      returns: 'number[][]',
      tests: [
        { args: [[3, 9, 20, null, null, 15, 7]], expected: [[3], [9, 20], [15, 7]] },
        { args: [[1]], expected: [[1]] },
        { args: [[]], expected: [], note: 'empty tree' },
        { args: [[1, 2, 3, 4, 5, 6, 7]], expected: [[1], [2, 3], [4, 5, 6, 7]] },
        { args: [[1, null, 2, null, 3]], expected: [[1], [2], [3]], note: 'a chain is one node per level' },
        { args: [[5, 1, 8, null, null, 6, 9]], expected: [[5], [1, 8], [6, 9]] },
      ],
      hints: [
        'Depth-first recursion visits nodes in the wrong order for this. What order does a queue give?',
        'Keep the current level as an array. For each level, record the values, then build the next level from the children of this one.',
      ],
      solution: {
        js: String.raw`function levelOrder(root) {
  const out = []
  let level = root ? [root] : []
  while (level.length) {
    out.push(level.map((n) => n.val))
    level = level.flatMap((n) => [n.left, n.right]).filter(Boolean)
  }
  return out
}`,
        py: String.raw`def levelOrder(root):
    out = []
    level = [root] if root else []
    while level:
        out.append([n.val for n in level])
        level = [c for n in level for c in (n.left, n.right) if c]
    return out`,
      },
      explanation: 'BFS processes a whole level before moving on, which is exactly what grouping by level needs. Keeping each level as its own array replaces an explicit queue with one list per depth. Missing children are dropped with `filter`, so every entry in `level` is a real node.',
      complexity: { time: 'O(n)', space: 'O(w)' },
    },
    {
      id: 'diameter-of-binary-tree',
      title: 'Diameter of Binary Tree',
      difficulty: 'easy',
      pattern: 'Return height, record best inside',
      source: { site: 'LeetCode', slug: 'diameter-of-binary-tree' },
      lists: ['blind75'],
      statement: 'Given the `root` of a binary tree, return the length of its diameter: the number of edges on the longest path between any two nodes. The path may or may not pass through the root.\n\n**Example:** `[1,2,3,4,5]` has diameter `3`, the path `4-2-1-3`.',
      fn: 'diameterOfBinaryTree',
      params: [{ name: 'root', type: 'TreeNode' }],
      returns: 'number',
      tests: [
        { args: [[1, 2, 3, 4, 5]], expected: 3 },
        { args: [[1, 2]], expected: 1 },
        { args: [[1]], expected: 0, note: 'single node has no edges' },
        { args: [[]], expected: 0, note: 'empty tree' },
        { args: [[1, 2, 3, 4, null, null, 5]], expected: 4, note: 'path does not pass through the root' },
        { args: [[1, 2, null, 3, null, 4, null, 5]], expected: 4, note: 'a chain of five nodes' },
      ],
      hints: [
        'A path through a node uses the deepest route down its left side and the deepest route down its right side. Which value does a parent need from each child?',
        'Recursion returns the height to the parent, but the best path can bend at any node. Store the best left-plus-right sum in an outer variable while you recurse.',
      ],
      solution: {
        js: String.raw`function diameterOfBinaryTree(root) {
  let best = 0
  function height(node) {
    if (!node) return 0
    const l = height(node.left)
    const r = height(node.right)
    best = Math.max(best, l + r)
    return 1 + Math.max(l, r)
  }
  height(root)
  return best
}`,
        py: String.raw`def diameterOfBinaryTree(root):
    best = 0
    def height(node):
        nonlocal best
        if node is None:
            return 0
        l = height(node.left)
        r = height(node.right)
        best = max(best, l + r)
        return 1 + max(l, r)
    height(root)
    return best`,
      },
      explanation: 'The function returns one value to the parent (the height), but the answer may be a path that bends at a node below the root. So the height is returned and the best bend is recorded in a variable that outlives the call. Here `l + r` counts edges: each child height is measured in nodes, and joining two downward paths through a node uses exactly those edges.',
      complexity: { time: 'O(n)', space: 'O(h)' },
    },
    {
      id: 'binary-tree-right-side-view',
      title: 'Binary Tree Right Side View',
      difficulty: 'medium',
      pattern: 'Last node of each level',
      source: { site: 'LeetCode', slug: 'binary-tree-right-side-view' },
      lists: ['neetcode150'],
      statement: 'Given the `root` of a binary tree, imagine standing on its right side. Return the values of the nodes you can see, ordered from top to bottom.\n\n**Example:** `[1,2,3,null,5,null,4]` returns `[1,3,4]`.',
      fn: 'rightSideView',
      params: [{ name: 'root', type: 'TreeNode' }],
      returns: 'number[]',
      tests: [
        { args: [[1, 2, 3, null, 5, null, 4]], expected: [1, 3, 4] },
        { args: [[1, null, 3]], expected: [1, 3] },
        { args: [[]], expected: [], note: 'empty tree' },
        { args: [[1, 2, 3, 4]], expected: [1, 3, 4], note: 'the left-only node still shows at its level' },
        { args: [[1, 2]], expected: [1, 2] },
        { args: [[1, 2, 3, null, null, 4]], expected: [1, 3, 4] },
      ],
      hints: [
        'The visible node at each depth is the last one in that level when you read it left to right.',
        'Use the level order traversal, and keep only the last value of each level.',
      ],
      solution: {
        js: String.raw`function rightSideView(root) {
  const out = []
  let level = root ? [root] : []
  while (level.length) {
    out.push(level[level.length - 1].val)
    level = level.flatMap((n) => [n.left, n.right]).filter(Boolean)
  }
  return out
}`,
        py: String.raw`def rightSideView(root):
    out = []
    level = [root] if root else []
    while level:
        out.append(level[-1].val)
        level = [c for n in level for c in (n.left, n.right) if c]
    return out`,
      },
      explanation: 'The right side view is the level order traversal with one value kept per level. The last node of a level is the rightmost one, and a node hidden behind it at the same depth is not visible. A depth-first version that visits the right child first and records the first node seen at each depth gives the same answer with O(h) extra space.',
      complexity: { time: 'O(n)', space: 'O(w)' },
    },
    {
      id: 'lowest-common-ancestor-of-a-binary-tree',
      title: 'Lowest Common Ancestor of a Binary Tree',
      difficulty: 'medium',
      pattern: 'Search both subtrees',
      source: { site: 'LeetCode', slug: 'lowest-common-ancestor-of-a-binary-tree' },
      lists: ['blind75'],
      statement: 'Given a binary tree and the values of two nodes `p` and `q` (all values are unique and both appear in the tree), return the value of their lowest common ancestor. The lowest common ancestor is the deepest node that has both `p` and `q` as descendants. A node counts as its own descendant.\n\n**Example:** in `[3,5,1,6,2,0,8,null,null,7,4]`, the ancestor of 5 and 1 is 3, and of 5 and 4 is 5.',
      fn: 'lowestCommonAncestor',
      params: [{ name: 'root', type: 'TreeNode' }, { name: 'p', type: 'number' }, { name: 'q', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 1], expected: 3 },
        { args: [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 5, 4], expected: 5, note: 'one node is an ancestor of the other' },
        { args: [[1, 2], 1, 2], expected: 1 },
        { args: [[1, 2], 2, 1], expected: 1, note: 'order of p and q does not matter' },
        { args: [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 7, 1], expected: 3 },
        { args: [[1, 2, 3], 2, 3], expected: 1, note: 'in different subtrees' },
        { args: [[3, 5, 1, 6, 2, 0, 8, null, null, 7, 4], 6, 4], expected: 5 },
      ],
      hints: [
        'If one child subtree contains p and the other contains q, the current node is the answer. How do you know which subtree holds a node?',
        'Search left and right. If a node is p or q, return it. If both sides return something, this node is the answer. Otherwise return whichever side found one.',
      ],
      solution: {
        js: String.raw`function lowestCommonAncestor(root, p, q) {
  const find = (node) => {
    if (!node) return null
    if (node.val === p || node.val === q) return node
    const left = find(node.left)
    const right = find(node.right)
    if (left && right) return node
    return left ?? right
  }
  return find(root).val
}`,
        py: String.raw`def lowestCommonAncestor(root, p, q):
    def find(node):
        if node is None:
            return None
        if node.val == p or node.val == q:
            return node
        left = find(node.left)
        right = find(node.right)
        if left and right:
            return node
        return left or right
    return find(root).val`,
      },
      explanation: 'When `find` reaches p or q it returns that node, which is correct even if the other target lies below it: then that node is the ancestor. Finding one target in each child means the current node is where the paths split. This needs no parent pointers and no path lists, and it visits each node once. The harness wants the value, so the final call reads `.val`.',
      complexity: { time: 'O(n)', space: 'O(h)' },
    },
    {
      id: 'construct-binary-tree-from-preorder-and-inorder-traversal',
      title: 'Construct Binary Tree from Preorder and Inorder Traversal',
      difficulty: 'medium',
      pattern: 'Root from preorder, split by inorder',
      source: { site: 'LeetCode', slug: 'construct-binary-tree-from-preorder-and-inorder-traversal' },
      lists: ['neetcode150'],
      statement: 'You are given two integer arrays `preorder` and `inorder`, the preorder and inorder traversals of the same binary tree. All values are unique. Build the tree and return its root.\n\n**Example:** `preorder = [3,9,20,15,7]` and `inorder = [9,3,15,20,7]` build the tree `[3,9,20,null,null,15,7]`.',
      fn: 'buildTree',
      params: [{ name: 'preorder', type: 'number[]' }, { name: 'inorder', type: 'number[]' }],
      returns: 'TreeNode',
      tests: [
        { args: [[3, 9, 20, 15, 7], [9, 3, 15, 20, 7]], expected: [3, 9, 20, null, null, 15, 7] },
        { args: [[-1], [-1]], expected: [-1], note: 'single node' },
        { args: [[1, 2], [2, 1]], expected: [1, 2], note: 'left child only' },
        { args: [[1, 2, 3], [2, 1, 3]], expected: [1, 2, 3] },
        { args: [[1, 2, 3], [3, 2, 1]], expected: [1, 2, null, 3], note: 'a left chain' },
        { args: [[4, 2, 1, 3, 6, 5, 7], [1, 2, 3, 4, 5, 6, 7]], expected: [4, 2, 6, 1, 3, 5, 7] },
        { args: [[1, 2, 4, 5, 3, 6, 7], [4, 2, 5, 1, 6, 3, 7]], expected: [1, 2, 3, 4, 5, 6, 7], note: 'complete tree' },
      ],
      hints: [
        'The first value in preorder is always the root. Where does the root sit in inorder?',
        'Everything left of the root in inorder is the left subtree, and everything right is the right subtree. Consume preorder from left to right, and build the left subtree before the right one.',
      ],
      solution: {
        js: String.raw`function buildTree(preorder, inorder) {
  const pos = new Map()
  inorder.forEach((v, i) => pos.set(v, i))
  let next = 0
  const build = (lo, hi) => {
    if (lo > hi) return null
    const val = preorder[next++]
    const node = new TreeNode(val)
    const mid = pos.get(val)
    node.left = build(lo, mid - 1)
    node.right = build(mid + 1, hi)
    return node
  }
  return build(0, inorder.length - 1)
}`,
        py: String.raw`def buildTree(preorder, inorder):
    pos = {v: i for i, v in enumerate(inorder)}
    next_idx = 0
    def build(lo, hi):
        nonlocal next_idx
        if lo > hi:
            return None
        val = preorder[next_idx]
        next_idx += 1
        mid = pos[val]
        node = TreeNode(val)
        node.left = build(lo, mid - 1)
        node.right = build(mid + 1, hi)
        return node
    return build(0, len(inorder) - 1)`,
      },
      explanation: 'Preorder visits the root, then the whole left subtree, then the whole right subtree. The shared index `next` walks preorder in exactly that order, so when `build` is called for a range of inorder, the next preorder value is the root of that range. A map from value to inorder index makes finding the root O(1). Building the left side before the right side is required, because `next` is consumed in that order.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'binary-tree-maximum-path-sum',
      title: 'Binary Tree Maximum Path Sum',
      difficulty: 'hard',
      pattern: 'Gain up, best bend recorded',
      source: { site: 'LeetCode', slug: 'binary-tree-maximum-path-sum' },
      lists: ['blind75'],
      statement: 'A path in a binary tree is a sequence of nodes where each pair of adjacent nodes is connected by an edge. A node appears at most once in a path, and the path does not have to pass through the root. Return the maximum sum of node values over any non-empty path.\n\n**Example:** `[1,2,3]` returns `6`, the path `2-1-3`. Values can be negative.',
      fn: 'maxPathSum',
      params: [{ name: 'root', type: 'TreeNode' }],
      returns: 'number',
      tests: [
        { args: [[1, 2, 3]], expected: 6 },
        { args: [[-10, 9, 20, null, null, 15, 7]], expected: 42, note: 'the path 15-20-7' },
        { args: [[-3]], expected: -3, note: 'single negative node' },
        { args: [[2, -1]], expected: 2, note: 'a single node beats extending into a negative' },
        { args: [[-2, 1, -3]], expected: 1 },
        { args: [[1, -2, -3, 1, 3, -2, null, -1]], expected: 3, note: 'best path is one node' },
      ],
      hints: [
        'A path that bends at a node uses its value plus two downward gains. Which subtree gains should you ignore?',
        'Return to the parent the best one-sided path: node value plus the larger non-negative gain from one child. Record node value plus both non-negative gains in an outer variable.',
      ],
      solution: {
        js: String.raw`function maxPathSum(root) {
  let best = -Infinity
  const gain = (node) => {
    if (!node) return 0
    const left = Math.max(gain(node.left), 0)
    const right = Math.max(gain(node.right), 0)
    best = Math.max(best, node.val + left + right)
    return node.val + Math.max(left, right)
  }
  gain(root)
  return best
}`,
        py: String.raw`def maxPathSum(root):
    best = float("-inf")
    def gain(node):
        nonlocal best
        if node is None:
            return 0
        left = max(gain(node.left), 0)
        right = max(gain(node.right), 0)
        best = max(best, node.val + left + right)
        return node.val + max(left, right)
    gain(root)
    return best`,
      },
      explanation: 'Two ideas combine, the same as in the diameter problem. A child that contributes a negative gain is ignored, which is why the gains are clamped with `max(..., 0)`. The value returned upwards is a path that can continue to the parent, so it can use only one child. The value recorded in `best` can use both children, because that path stops at the node. The answer is the best recorded value, not the value returned at the root.',
      complexity: { time: 'O(n)', space: 'O(h)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Symmetric Tree', slug: 'symmetric-tree', difficulty: 'easy', lists: ['blind75'] },
    { site: 'LeetCode', title: 'Balanced Binary Tree', slug: 'balanced-binary-tree', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Binary Tree Inorder Traversal', slug: 'binary-tree-inorder-traversal', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Binary Tree Preorder Traversal', slug: 'binary-tree-preorder-traversal', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Binary Tree Postorder Traversal', slug: 'binary-tree-postorder-traversal', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Path Sum', slug: 'path-sum', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Sum Root to Leaf Numbers', slug: 'sum-root-to-leaf-numbers', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Count Complete Tree Nodes', slug: 'count-complete-tree-nodes', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Flatten Binary Tree to Linked List', slug: 'flatten-binary-tree-to-linked-list', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Maximum Width of Binary Tree', slug: 'maximum-width-of-binary-tree', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Serialize and Deserialize Binary Tree', slug: 'serialize-and-deserialize-binary-tree', difficulty: 'hard', lists: ['blind75'] },
  ],
  quiz: [
    { q: 'Why does a recursive function over a tree need O(h) extra space, where h is the height?', options: ['It copies the tree', 'Each active call waits on the call stack, and the longest chain of calls has length h', 'It stores every node in a map', 'Trees are always balanced'], answer: 1, explain: 'The call stack holds one frame per level of recursion. Its depth is the height, not the number of nodes.' },
    { q: 'Which traversal of a binary search tree visits the values in sorted order?', options: ['Preorder', 'Inorder', 'Postorder', 'Level order'], answer: 1, explain: 'Inorder visits the left subtree, then the node, then the right subtree. In a BST the left values are smaller, so the output is sorted.' },
    { q: 'You need the nodes grouped by depth, or the last node of each depth. Which traversal fits?', options: ['Depth-first preorder', 'Breadth-first with a queue, one level at a time', 'Postorder', 'Random access'], answer: 1, explain: 'BFS finishes each level before starting the next, so each level is a clean group.' },
    { q: 'In the diameter problem, why does the recursion return the height but record the best path in a variable?', options: ['It returns the diameter directly', 'The parent needs a path that can continue upward, while the best path may bend at a node that is not the root', 'It returns both values in an array', 'The tree must be rebuilt'], answer: 1, explain: 'A returned path can use only one child. The answer can use two, so it is stored separately.' },
    { q: 'To rebuild a tree from preorder and inorder traversals, how do you find the root?', options: ['The last value of inorder', 'The first value of preorder', 'The smallest value', 'The middle value of inorder'], answer: 1, explain: 'Preorder always starts with the root. Inorder then shows which values are in the left and right subtrees.' },
  ],
}
