import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'bst',
  title: 'Binary search trees',
  phase: 3,
  icon: 'bst',
  prereqs: ['binary-trees', 'binary-search'],
  summary: 'A binary tree with one rule (left is smaller, right is bigger) that lets search, insert and sorted walks take one path instead of the whole tree.',
  why: 'Binary search on a sorted array needs a fixed array. A BST keeps the same ordering while you insert and delete, so it powers ordered sets and maps, range queries and many tree questions. Heaps and tries use the same tree vocabulary, and the range-query units build on the balanced-tree ideas you meet here.',
  outcomes: [
    'Search, insert and validate in a BST by following one root-to-leaf path, and explain why that path is O(h).',
    'Use the BST rule to prune half the tree: skip a whole subtree when its values cannot match.',
    'Get sorted output from a BST with an in-order walk, and find the k-th smallest value with a counter.',
    'Check a tree against a range of allowed values (lower and upper bounds), not only parent and child.',
    'Explain why a degenerate tree turns O(log n) operations into O(n) and name the self-balancing fix.',
  ],
  signals: [
    '"Sorted order with inserts and deletes": a BST or another ordered tree, not a sorted array.',
    '"Is this tree a valid BST?": pass a lower and upper bound down the recursion.',
    '"Find the k-th smallest or largest in a BST": in-order walk and count.',
    '"Values between low and high": use the BST rule to skip subtrees that cannot match.',
    '"Lowest common ancestor in a BST": the first node whose value lies between p and q is the answer.',
    'A tree question where the input is sorted: think about a balanced BST built from the middle.',
  ],
  terms: [
    { term: 'Binary search tree (BST)', tr: 'İkili arama ağacı', meaning: 'A binary tree where every value in the left subtree is smaller than the node and every value in the right subtree is bigger.' },
    { term: 'In-order traversal', tr: 'Ortada gezinti', meaning: 'Visit left subtree, then the node, then right subtree. On a BST this prints the values in sorted order.' },
    { term: 'Degenerate tree', tr: 'Dejenere ağaç', meaning: 'A tree that has become a chain, for example after inserting 1, 2, 3, 4 in order. Its height is n, so operations cost O(n).' },
    { term: 'Height', tr: 'Yükseklik', meaning: 'The number of edges on the longest path from the root down to a leaf. Search cost on a BST is proportional to the height.' },
    { term: 'Bounds', tr: 'Sınırlar', meaning: 'The lowest and highest values a node may hold. Passed down the recursion, they catch violations that are several levels deep.' },
    { term: 'Pruning', tr: 'Budama', meaning: 'Skipping a whole subtree because the BST rule proves none of its values can help the answer.' },
    { term: 'Successor', tr: 'Ardıl', meaning: 'The next larger value in sorted order. In a BST it is the leftmost node of the right subtree, or an ancestor.' },
    { term: 'Self-balancing tree', tr: 'Kendini dengeleyen ağaç', meaning: 'A BST that rotates nodes after inserts and deletes to keep its height near log n. AVL and red-black trees are the common examples.' },
  ],
  template: {
    title: 'Descend by comparison, validate by bounds',
    js: String.raw`// Follow one path: O(h), where h is the height
function search(root, target) {
  let node = root
  while (node && node.val !== target) node = target < node.val ? node.left : node.right
  return node
}

// Every node must fit between its ancestors' bounds
function isValid(node, lo, hi) {
  if (!node) return true
  if (node.val <= lo || node.val >= hi) return false
  return isValid(node.left, lo, node.val) && isValid(node.right, node.val, hi)
}
// call as isValid(root, -Infinity, Infinity)`,
    py: String.raw`# Follow one path: O(h), where h is the height
def search(root, target):
    node = root
    while node is not None and node.val != target:
        node = node.left if target < node.val else node.right
    return node

# Every node must fit between its ancestors' bounds
def is_valid(node, lo, hi):
    if node is None:
        return True
    if node.val <= lo or node.val >= hi:
        return False
    return is_valid(node.left, lo, node.val) and is_valid(node.right, node.val, hi)
# call as is_valid(root, float('-inf'), float('inf'))`,
  },
  complexity: [
    { op: 'Search, insert, delete (balanced tree)', time: 'O(log n)', space: 'O(log n) stack' },
    { op: 'Search, insert, delete (degenerate chain)', time: 'O(n)', space: 'O(n) stack' },
    { op: 'In-order walk of all n nodes', time: 'O(n)', space: 'O(h) stack' },
    { op: 'Validate with bounds', time: 'O(n)', space: 'O(h)' },
    { op: 'Build from a sorted array of n values (middle as root)', time: 'O(n)', space: 'O(log n)' },
  ],
  resources: [
    { kind: 'interactive', title: 'Binary Search Tree visualisation', url: 'https://visualgo.net/en/bst', source: 'VisuAlgo', why: 'Insert and delete values and watch the shape change, including the chain you get from sorted input.', minutes: 15 },
    { kind: 'article', title: 'Binary Search Tree', url: 'https://en.wikipedia.org/wiki/Binary_search_tree', source: 'Wikipedia', why: 'The definition, the operations with pseudocode and the balanced variants.', minutes: 12 },
    { kind: 'article', title: 'Binary Search Tree Data Structure', url: 'https://www.geeksforgeeks.org/binary-search-tree-data-structure/', source: 'GeeksforGeeks', why: 'Worked examples of insert, search and delete with diagrams for each case.', minutes: 12 },
    { kind: 'video', title: 'Data Structures Easy to Advanced Course', url: 'https://www.youtube.com/watch?v=RBSGKlAvoiM', source: 'freeCodeCamp (William Fiset)', why: 'The tree chapters walk through BST insert, delete and traversals with drawings.', minutes: 60 },
    { kind: 'course', title: 'Roadmap: trees and BST problems', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Practice list ordered from easy tree walks to validation and LCA questions.', minutes: 30 },
  ],
  problems: [
    {
      id: 'search-in-a-binary-search-tree',
      title: 'Search in a Binary Search Tree',
      difficulty: 'easy',
      pattern: 'Descend by comparison',
      source: { site: 'LeetCode', slug: 'search-in-a-binary-search-tree' },
      statement: 'You get the `root` of a binary search tree and an integer `val`. Return the subtree rooted at the node whose value is `val`, including all of its descendants. If no node has that value, return `null`.\n\nThe tests give the tree as a level-order array, for example `[4,2,7,1,3]`.\n\n**Example:** `root = [4,2,7,1,3], val = 2` returns `[2,1,3]`.\n\n**Constraints:** the tree has at most 5000 nodes and values are unique.',
      fn: 'searchBST',
      params: [{ name: 'root', type: 'TreeNode' }, { name: 'val', type: 'number' }],
      returns: 'TreeNode',
      tests: [
        { args: [[4, 2, 7, 1, 3], 2], expected: [2, 1, 3] },
        { args: [[4, 2, 7, 1, 3], 7], expected: [7], note: 'a leaf is a valid subtree' },
        { args: [[1], 1], expected: [1], note: 'single node' },
        { args: [[5, 3, 6, 2, 4, null, null, 1], 3], expected: [3, 2, 4, 1] },
        { args: [[5, 3, 6, 2, 4, null, null, 1], 1], expected: [1], note: 'value three levels down' },
        { args: [[4, 2, 7, 1, 3], 5], expected: [], note: 'value not in the tree returns null' },
      ],
      hints: [
        'Compare val with the current node. Which child could contain val if it is smaller, and which if it is bigger?',
        'Walk down one path with a loop. Stop when the node is null or its value matches.',
      ],
      solution: {
        js: String.raw`function searchBST(root, val) {
  let node = root
  while (node && node.val !== val) node = val < node.val ? node.left : node.right
  return node
}`,
        py: String.raw`def searchBST(root, val):
    node = root
    while node is not None and node.val != val:
        node = node.left if val < node.val else node.right
    return node`,
      },
      explanation: 'The BST rule tells you which side can hold `val`, so you never look at the other side. Each step moves one level down, which makes the work proportional to the tree height. A loop avoids recursion and uses O(1) extra space. If the value is missing, the walk reaches a null child and returns null.',
      complexity: { time: 'O(h)', space: 'O(1)' },
    },
    {
      id: 'range-sum-of-bst',
      title: 'Range Sum of BST',
      difficulty: 'easy',
      pattern: 'Prune by bounds',
      source: { site: 'LeetCode', slug: 'range-sum-of-bst' },
      statement: 'Given the `root` of a binary search tree and two integers `low` and `high`, return the sum of the values of all nodes whose value is in the inclusive range `[low, high]`.\n\n**Example:** `root = [10,5,15,3,7,13,18,1,null,6], low = 6, high = 10` returns `23`, because 6 + 7 + 10 = 23.\n\n**Constraints:** the tree has at most 2 * 10^4 nodes, and values are unique.',
      fn: 'rangeSumBST',
      params: [{ name: 'root', type: 'TreeNode' }, { name: 'low', type: 'number' }, { name: 'high', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[10, 5, 15, 3, 7, null, 18], 7, 15], expected: 32, note: '7 + 10 + 15' },
        { args: [[10, 5, 15, 3, 7, 13, 18, 1, null, 6], 6, 10], expected: 23 },
        { args: [[10, 5, 15, 3, 7, null, 18], 6, 10], expected: 17, note: '6 is not in the tree' },
        { args: [[5], 5, 5], expected: 5, note: 'single node in range' },
        { args: [[5], 6, 9], expected: 0, note: 'single node out of range' },
        { args: [[4, 2, 7, 1, 3], 0, 100], expected: 17, note: 'every value counts' },
        { args: [[-3, -5, 1], -5, -1], expected: -8, note: 'negative values' },
      ],
      hints: [
        'If a node is smaller than low, its whole left subtree is smaller too. Which side can you skip?',
        'Recurse into both children only when the node is inside the range. Otherwise skip the side the BST rule rules out.',
      ],
      solution: {
        js: String.raw`function rangeSumBST(root, low, high) {
  if (!root) return 0
  if (root.val < low) return rangeSumBST(root.right, low, high)
  if (root.val > high) return rangeSumBST(root.left, low, high)
  return root.val + rangeSumBST(root.left, low, high) + rangeSumBST(root.right, low, high)
}`,
        py: String.raw`def rangeSumBST(root, low, high):
    if root is None:
        return 0
    if root.val < low:
        return rangeSumBST(root.right, low, high)
    if root.val > high:
        return rangeSumBST(root.left, low, high)
    return root.val + rangeSumBST(root.left, low, high) + rangeSumBST(root.right, low, high)`,
      },
      explanation: 'A node below `low` means its left subtree is also below `low`, so only the right subtree can help, and the reverse for a node above `high`. Inside the range the node counts and both children must be checked. The BST rule prunes branches; a plain tree walk would visit every node.',
      complexity: { time: 'O(n) worst case, O(h + k) typical', space: 'O(h)' },
    },
    {
      id: 'insert-into-a-binary-search-tree',
      title: 'Insert into a Binary Search Tree',
      difficulty: 'medium',
      pattern: 'Walk to an empty slot',
      source: { site: 'LeetCode', slug: 'insert-into-a-binary-search-tree' },
      statement: 'You get the `root` of a binary search tree and an integer `val` that is not in the tree yet. Insert `val` so that the tree stays a binary search tree, then return the root.\n\nYou may choose any valid place for the new node. The tests use the shape that follows from the BST rule: each value goes down the one path that keeps the ordering, and it becomes a leaf.\n\n**Example:** `root = [4,2,7,1,3], val = 5` returns `[4,2,7,1,3,5]`.\n\n**Constraints:** the tree has at most 10^4 nodes and every value is unique.',
      fn: 'insertIntoBST',
      params: [{ name: 'root', type: 'TreeNode' }, { name: 'val', type: 'number' }],
      returns: 'TreeNode',
      tests: [
        { args: [[4, 2, 7, 1, 3], 5], expected: [4, 2, 7, 1, 3, 5], note: 'goes right, then left' },
        { args: [[4, 2, 7, 1, 3], 0], expected: [4, 2, 7, 1, 3, null, null, 0], note: 'goes left all the way down' },
        { args: [[40, 20, 60, 10, 30, 50, 70], 25], expected: [40, 20, 60, 10, 30, 50, 70, null, null, 25] },
        { args: [[5], 7], expected: [5, null, 7], note: 'one node, new right child' },
        { args: [[], 3], expected: [3], note: 'empty tree becomes a single node' },
      ],
      hints: [
        'Start at the root. Each node tells you which side the new value belongs to.',
        'Keep walking until the child you need is null, then put the new node there. You never move existing nodes.',
      ],
      solution: {
        js: String.raw`function insertIntoBST(root, val) {
  if (!root) return new TreeNode(val)
  let node = root
  while (true) {
    if (val < node.val) {
      if (!node.left) { node.left = new TreeNode(val); break }
      node = node.left
    } else {
      if (!node.right) { node.right = new TreeNode(val); break }
      node = node.right
    }
  }
  return root
}`,
        py: String.raw`def insertIntoBST(root, val):
    if root is None:
        return TreeNode(val)
    node = root
    while True:
        if val < node.val:
            if node.left is None:
                node.left = TreeNode(val)
                return root
            node = node.left
        else:
            if node.right is None:
                node.right = TreeNode(val)
                return root
            node = node.right`,
      },
      explanation: 'Insertion is a search that ends at an empty child. Because the new value is unique and the search follows the BST rule, the new node always lands in a valid place. No other node moves, so the rest of the tree keeps its shape. The loop stops once the new node is attached, which is also why an empty tree returns a single node.',
      complexity: { time: 'O(h)', space: 'O(1)' },
    },
    {
      id: 'validate-binary-search-tree',
      title: 'Validate Binary Search Tree',
      difficulty: 'medium',
      pattern: 'Bounds check',
      source: { site: 'LeetCode', slug: 'validate-binary-search-tree' },
      lists: ['blind75', 'neetcode150', 'grind75', 'top150'],
      statement: 'Given the `root` of a binary tree, return `true` if it is a valid binary search tree.\n\nA valid BST has every value in the left subtree of a node strictly smaller than that node, every value in the right subtree strictly bigger, and both subtrees are valid BSTs too.\n\n**Example:** `root = [5,1,4,null,null,3,6]` returns `false`, because 4 sits in the right subtree of 5 but 4 is smaller than 5.\n\n**Constraints:** the tree has between 1 and 10^4 nodes.',
      fn: 'isValidBST',
      params: [{ name: 'root', type: 'TreeNode' }],
      returns: 'boolean',
      tests: [
        { args: [[2, 1, 3]], expected: true },
        { args: [[5, 1, 4, null, null, 3, 6]], expected: false, note: 'a right child is smaller than its ancestor' },
        { args: [[5, 4, 6, null, null, 3, 7]], expected: false, note: 'a grandchild breaks the rule of an ancestor' },
        { args: [[1]], expected: true, note: 'single node' },
        { args: [[2, 2, 2]], expected: false, note: 'duplicates are not allowed' },
        { args: [[3, 1, 5, 0, 2, 4, 6]], expected: true },
        { args: [[10, 5, 15, null, null, 6, 20]], expected: false, note: 'a right descendant is below the root' },
        { args: [[]], expected: true, note: 'empty tree' },
      ],
      hints: [
        'Checking only each node against its direct children is not enough. Why?',
        'Pass each node the range of values it is allowed to hold, and shrink that range as you go down.',
      ],
      solution: {
        js: String.raw`function isValidBST(root) {
  const check = (node, low, high) => {
    if (!node) return true
    if (node.val <= low || node.val >= high) return false
    return check(node.left, low, node.val) && check(node.right, node.val, high)
  }
  return check(root, -Infinity, Infinity)
}`,
        py: String.raw`def isValidBST(root):
    def check(node, low, high):
        if node is None:
            return True
        if node.val <= low or node.val >= high:
            return False
        return check(node.left, low, node.val) and check(node.right, node.val, high)
    return check(root, float('-inf'), float('inf'))`,
      },
      explanation: 'Each node has an open range (low, high). The root gets (-inf, inf). A left child keeps the same low and takes the parent value as its high. A right child takes the parent value as its low and keeps the same high. A grandchild in the wrong subtree fails its inherited bound, even when it looks fine next to its parent. Equal values fail because the rule is strict.',
      complexity: { time: 'O(n)', space: 'O(h)' },
    },
    {
      id: 'kth-smallest-element-in-a-bst',
      title: 'Kth Smallest Element in a BST',
      difficulty: 'medium',
      pattern: 'In-order walk with a counter',
      source: { site: 'LeetCode', slug: 'kth-smallest-element-in-a-bst' },
      lists: ['top150'],
      statement: 'Given the `root` of a binary search tree and an integer `k` (1-indexed), return the k-th smallest value among all the node values.\n\n**Example:** `root = [3,1,4,null,2], k = 1` returns `1`.\n\n**Constraints:** `1 <= k <= n` and the tree has n nodes.',
      fn: 'kthSmallest',
      params: [{ name: 'root', type: 'TreeNode' }, { name: 'k', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[3, 1, 4, null, 2], 1], expected: 1 },
        { args: [[3, 1, 4, null, 2], 3], expected: 3 },
        { args: [[5, 3, 6, 2, 4, null, null, 1], 2], expected: 2 },
        { args: [[5, 3, 6, 2, 4, null, null, 1], 6], expected: 6, note: 'the largest value' },
        { args: [[1], 1], expected: 1, note: 'single node' },
        { args: [[2, 1, 3], 3], expected: 3 },
      ],
      hints: [
        'An in-order walk visits a BST in sorted order. What does the k-th visited node tell you?',
        'You do not need the whole list. Count nodes as you pop them and stop when the count reaches k.',
      ],
      solution: {
        js: String.raw`function kthSmallest(root, k) {
  const stack = []
  let node = root
  while (node || stack.length) {
    while (node) { stack.push(node); node = node.left }
    node = stack.pop()
    if (--k === 0) return node.val
    node = node.right
  }
}`,
        py: String.raw`def kthSmallest(root, k):
    stack = []
    node = root
    while stack or node is not None:
        while node is not None:
            stack.append(node)
            node = node.left
        node = stack.pop()
        k -= 1
        if k == 0:
            return node.val
        node = node.right`,
      },
      explanation: 'An in-order walk emits values in sorted order, so the k-th node you pop is the answer. An explicit stack replaces recursion and lets you stop early: the walk costs O(h + k), not O(n), when k is small. If the tree changes often and you ask this many times, augment each node with its subtree size so you can jump to the answer in O(h).',
      complexity: { time: 'O(h + k)', space: 'O(h)' },
    },
    {
      id: 'lowest-common-ancestor-of-a-binary-search-tree',
      title: 'Lowest Common Ancestor of a BST (values)',
      difficulty: 'medium',
      pattern: 'Split point',
      source: { site: 'LeetCode', slug: 'lowest-common-ancestor-of-a-binary-search-tree' },
      lists: ['blind75', 'top150'],
      statement: 'Given the `root` of a binary search tree and two values `p` and `q` that are both in the tree, return the value of their lowest common ancestor. The lowest common ancestor is the deepest node that has both `p` and `q` as descendants. A node counts as a descendant of itself.\n\nThe original problem passes nodes; here you get the values instead.\n\n**Example:** `root = [6,2,8,0,4,7,9,null,null,3,5], p = 2, q = 8` returns `6`.\n\n**Constraints:** all values are unique and both `p` and `q` appear in the tree.',
      fn: 'lowestCommonAncestor',
      params: [{ name: 'root', type: 'TreeNode' }, { name: 'p', type: 'number' }, { name: 'q', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 8], expected: 6, note: 'on opposite sides of the root' },
        { args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 2, 4], expected: 2, note: 'one value is the ancestor of the other' },
        { args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 3, 5], expected: 4 },
        { args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 0, 5], expected: 2 },
        { args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 7, 9], expected: 8 },
        { args: [[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5], 4, 9], expected: 6 },
        { args: [[2, 1], 1, 2], expected: 2, note: 'root is one of the two values' },
      ],
      hints: [
        'If both values are smaller than the current node, the answer is on the left. If both are bigger, it is on the right.',
        'Otherwise the values split around the current node (or one equals it), so the current node is the answer.',
      ],
      solution: {
        js: String.raw`function lowestCommonAncestor(root, p, q) {
  let node = root
  while (node) {
    if (p < node.val && q < node.val) node = node.left
    else if (p > node.val && q > node.val) node = node.right
    else return node.val
  }
  return null
}`,
        py: String.raw`def lowestCommonAncestor(root, p, q):
    node = root
    while node is not None:
        if p < node.val and q < node.val:
            node = node.left
        elif p > node.val and q > node.val:
            node = node.right
        else:
            return node.val
    return None`,
      },
      explanation: 'In a BST the values tell you where the two targets are. While both are on one side of the current node, the common ancestor must be on that side too. The first node where they split apart, or where one equals the node, is the answer. This uses only one path and needs no parent pointers, unlike the general tree version.',
      complexity: { time: 'O(h)', space: 'O(1)' },
    },
    {
      id: 'two-sum-iv-input-is-a-bst',
      title: 'Two Sum IV: Input Is a BST',
      difficulty: 'easy',
      pattern: 'Complement lookup over a traversal',
      source: { site: 'LeetCode', slug: 'two-sum-iv-input-is-a-bst' },
      statement: 'Given the `root` of a binary search tree and an integer `k`, return `true` if there exist two different nodes whose values add up to `k`, and `false` otherwise.\n\nA node cannot be paired with itself.\n\n**Example:** `root = [5,3,6,2,4,null,7], k = 9` returns `true`, because 2 + 7 = 9.\n\n**Constraints:** the tree has between 1 and 10^4 nodes.',
      fn: 'findTarget',
      params: [{ name: 'root', type: 'TreeNode' }, { name: 'k', type: 'number' }],
      returns: 'boolean',
      tests: [
        { args: [[5, 3, 6, 2, 4, null, 7], 9], expected: true },
        { args: [[5, 3, 6, 2, 4, null, 7], 28], expected: false },
        { args: [[5, 3, 6, 2, 4, null, 7], 4], expected: false, note: 'smallest pair sum is 5' },
        { args: [[5, 3, 6, 2, 4, null, 7], 11], expected: true, note: 'two pairs work' },
        { args: [[2, 1, 3], 4], expected: true, note: '1 + 3' },
        { args: [[2, 1, 3], 2], expected: false, note: 'one node cannot pair with itself' },
        { args: [[1], 2], expected: false, note: 'single node' },
      ],
      hints: [
        'For each value x you need k - x. Can you check that as you go, like Two Sum?',
        'Keep a Set of the values you have already visited. Check for the complement before you add the current value.',
      ],
      solution: {
        js: String.raw`function findTarget(root, k) {
  const seen = new Set()
  const stack = [root]
  while (stack.length) {
    const node = stack.pop()
    if (!node) continue
    if (seen.has(k - node.val)) return true
    seen.add(node.val)
    stack.push(node.left, node.right)
  }
  return false
}`,
        py: String.raw`def findTarget(root, k):
    seen = set()
    stack = [root]
    while stack:
        node = stack.pop()
        if node is None:
            continue
        if k - node.val in seen:
            return True
        seen.add(node.val)
        stack.append(node.left)
        stack.append(node.right)
    return False`,
      },
      explanation: 'This is Two Sum over the tree nodes. The BST rule is not needed for correctness, so the hash-set version is the simplest O(n) answer. A sorted in-order list plus two pointers gives the same bound with O(n) memory for the list; mention it as the alternative that uses the BST order directly.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'trim-a-binary-search-tree',
      title: 'Trim a Binary Search Tree',
      difficulty: 'medium',
      pattern: 'Prune and reattach',
      source: { site: 'LeetCode', slug: 'trim-a-binary-search-tree' },
      statement: 'Given the `root` of a binary search tree and the bounds `low` and `high`, remove every node whose value is outside `[low, high]`. The relative structure of the rest must stay the same: a node that is kept keeps its descendants that are also in range. Return the new root.\n\nNodes may change parents, but the BST rule must still hold.\n\n**Example:** `root = [1,0,2], low = 1, high = 2` returns `[1,null,2]`.\n\n**Constraints:** the tree has between 1 and 10^4 nodes, values are unique, and `low <= high`.',
      fn: 'trimBST',
      params: [{ name: 'root', type: 'TreeNode' }, { name: 'low', type: 'number' }, { name: 'high', type: 'number' }],
      returns: 'TreeNode',
      tests: [
        { args: [[1, 0, 2], 1, 2], expected: [1, null, 2] },
        { args: [[3, 0, 4, null, 2, null, null, 1], 1, 3], expected: [3, 2, null, 1], note: 'the root keeps a deep left descendant' },
        { args: [[2, 1, 3], 1, 1], expected: [1], note: 'only one value survives' },
        { args: [[5, 3, 6, 2, 4, null, 7], 3, 5], expected: [5, 3, null, null, 4] },
        { args: [[3, 1, 4, null, 2], 1, 2], expected: [1, null, 2], note: 'root is out of range' },
        { args: [[2, 1, 3], 2, 2], expected: [2] },
        { args: [[8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], 5, 13], expected: [8, 6, 10, null, 7, null, 13], note: 'removes nodes on both sides' },
      ],
      hints: [
        'If a node is below low, every node in its left subtree is too, so the answer is the trimmed right subtree. What about a node above high?',
        'For a node in range, trim both children and attach the results to it. Return the node.',
      ],
      solution: {
        js: String.raw`function trimBST(root, low, high) {
  if (!root) return null
  if (root.val < low) return trimBST(root.right, low, high)
  if (root.val > high) return trimBST(root.left, low, high)
  root.left = trimBST(root.left, low, high)
  root.right = trimBST(root.right, low, high)
  return root
}`,
        py: String.raw`def trimBST(root, low, high):
    if root is None:
        return None
    if root.val < low:
        return trimBST(root.right, low, high)
    if root.val > high:
        return trimBST(root.left, low, high)
    root.left = trimBST(root.left, low, high)
    root.right = trimBST(root.right, low, high)
    return root`,
      },
      explanation: 'When a node is out of range, the BST rule says which subtree can still hold in-range values, so the node is replaced by the trimmed result of that subtree. A node in range stays, and its children are trimmed and reattached. Each node is visited once, and the result stays a BST because you only replace a node by a subtree that already satisfies the bounds.',
      complexity: { time: 'O(n)', space: 'O(h)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Convert Sorted Array to Binary Search Tree', slug: 'convert-sorted-array-to-binary-search-tree', difficulty: 'easy', lists: ['top150'] },
    { site: 'LeetCode', title: 'Minimum Absolute Difference in BST', slug: 'minimum-absolute-difference-in-bst', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Minimum Distance Between BST Nodes', slug: 'minimum-distance-between-bst-nodes', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Convert BST to Greater Tree', slug: 'convert-bst-to-greater-tree', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Delete Node in a BST', slug: 'delete-node-in-a-bst', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Balance a Binary Search Tree', slug: 'balance-a-binary-search-tree', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Recover Binary Search Tree', slug: 'recover-binary-search-tree', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Construct Binary Search Tree from Preorder Traversal', slug: 'construct-binary-search-tree-from-preorder-traversal', difficulty: 'medium' },
    { site: 'LeetCode', title: 'BST Iterator', slug: 'binary-search-tree-iterator', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Serialize and Deserialize BST', slug: 'serialize-and-deserialize-bst', difficulty: 'medium' },
  ],
  quiz: [
    { q: 'An in-order walk of a valid BST produces which order?', options: ['Insertion order', 'Sorted ascending order', 'Level by level', 'Random order'], answer: 1, explain: 'Left, node, right visits the smaller values before the node and the bigger values after it, so the output is sorted.' },
    { q: 'Why does search on a degenerate BST become O(n)?', options: ['Each node has too many children', 'The height becomes n, so the path from root to leaf can visit every node', 'Comparisons get slower', 'The tree must be rebuilt each time'], answer: 1, explain: 'Inserting sorted values builds a chain. Search follows one path, and the path now has length n.' },
    { q: 'Why is checking only each node against its direct children not enough to validate a BST?', options: ['Children can be equal to the parent', 'A grandchild can be on the wrong side of an ancestor', 'The root has no parent', 'Leaves are always valid'], answer: 1, explain: 'Example: 5 with right child 6, and 6 with left child 3. 3 looks fine next to 6, but it is smaller than 5 and must not be in the right subtree of 5.' },
    { q: 'Where does a new value go when inserted into a BST?', options: ['At the root', 'Where the search path ends, as a new leaf', 'Next to the smallest value', 'Always at the bottom level'], answer: 1, explain: 'The insert walks the same path as a search and attaches the new node at the empty child it reaches. No other node moves.' },
    { q: 'You need the 3rd smallest value of a BST, and k is small. Which approach is best?', options: ['Sort all the values', 'Stop an in-order walk after the 3rd node is visited', 'Find the largest value', 'Build a heap of all values'], answer: 1, explain: 'In-order visits values in sorted order, so the walk can stop early. It costs O(h + k) and never builds the full list.' },
    { q: 'What makes a self-balancing BST such as an AVL tree useful?', options: ['It stores duplicate values', 'It rotates nodes so the height stays near log n even after many inserts', 'It removes the need for comparisons', 'It sorts the tree on every search'], answer: 1, explain: 'Rotations after inserts and deletes keep the height logarithmic, so search and update stay O(log n) on any input order.' },
  ],
}
