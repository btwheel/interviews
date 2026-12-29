## The idea in one minute

A binary tree has no order: to find one value you may have to visit every node. A **binary search tree (BST)** adds one rule to every node:

- every value in the **left** subtree is **smaller** than the node,
- every value in the **right** subtree is **bigger** than the node.

With that rule, each comparison throws away one whole side of the tree. Search, insert and delete follow a single path from the root, just like binary search on a sorted array. The brute force is to visit every node; the BST answer costs one path, O(h), where h is the height.

You also get sorted output for free. Walking the tree in order (left, node, right) visits values from smallest to biggest.

## How a BST is stored

A BST is an ordinary binary tree of `TreeNode`s: each node has a `val`, a `left` and a `right`. Here is a valid BST drawn as a tree, and the same tree as a level-order array (the form the tests use):

```text
          5
        /   \
       3     6
      / \     \
     2   4     7

level order: [5, 3, 6, 2, 4, null, 7]
```

Check the rule at every node. 3 has 2 on the left (smaller) and 4 on the right (bigger). 6 has nothing smaller on the left and 7 bigger on the right. Every value in the left subtree of 5 (2, 3, 4) is below 5, and the right subtree (6, 7) is above it.

Two shapes matter:

```text
balanced (height 2)        degenerate chain (height 4)
        4                    1
      /   \                   \
     2     6                   2
    / \   / \                   \
   1   3 5   7                   3
                                  \
                                   4

n = 7, h = 2                n = 4, h = 3
```

The number of comparisons in any search is at most h + 1. Balanced trees have h ≈ log n; chains have h = n. Most of this lesson is about staying on the left-hand shape.

## Search: follow one path

To find `target`, compare it with the current node and move one level down on the side that can hold it:

```js
function search(root, target) {
  let node = root
  while (node && node.val !== target) node = target < node.val ? node.left : node.right
  return node   // null when the value is not in the tree
}
```

```text
search 4 in the tree above:
  node 5: 4 < 5  -> go left
  node 3: 4 > 3  -> go right
  node 4: match  -> found after 3 nodes
```

## Insert: always a new leaf

Insert is a search that ends at an empty child. The new value goes exactly where a search would look for it, so the BST rule still holds, and no existing node moves.

```text
insert 8 into the tree above:
  5 -> 8 > 5, right to 6
  6 -> 8 > 6, right to 7
  7 -> 8 > 7, right is empty: 7.right = 8
```

Delete is harder because a node may have two children. The standard fix replaces the node with its in-order successor (the smallest value in its right subtree) and then removes that successor. You rarely need to write it in an interview, but know the idea.

## In-order traversal gives sorted order

Left, node, right. Because every left value is smaller and every right value bigger, the visit order is ascending:

```js
function inorder(node, out = []) {
  if (!node) return out
  inorder(node.left, out)
  out.push(node.val)
  inorder(node.right, out)
  return out
}
// inorder(root) on the tree above -> [2, 3, 4, 5, 6, 7]
```

Use this whenever a question says "k-th smallest", "sorted order" or "differences between neighbours". The walk does not need to build the whole list: stop as soon as you have what you need.

## Validate with bounds, not only with children

A node can look correct next to its parent and still be wrong. Take this tree:

```text
        5
       / \
      4   6
         / \
        3   7       <- 3 is inside the right subtree of 5: wrong
```

Parent and child checks pass for 6 and 3 (3 is smaller than 6), but 3 is also smaller than 5, so it must not sit on the right. The fix is to pass each node the **range** of values it may hold. The root may hold anything. A left child inherits the parent's value as its upper bound; a right child inherits it as its lower bound.

```js
function isValid(node, low, high) {
  if (!node) return true
  if (node.val <= low || node.val >= high) return false
  return isValid(node.left, low, node.val) && isValid(node.right, node.val, high)
}
// isValid(root, -Infinity, Infinity)
```

Equal values fail because the rule is strict. The range check is O(n) time and O(h) stack space.

## Pruning with the BST rule

Many questions ask for a result over a range of values. The BST rule tells you when a whole subtree is useless:

```js
function rangeSum(root, low, high) {
  if (!root) return 0
  if (root.val < low) return rangeSum(root.right, low, high)   // left side is all smaller
  if (root.val > high) return rangeSum(root.left, low, high)   // right side is all bigger
  return root.val + rangeSum(root.left, low, high) + rangeSum(root.right, low, high)
}
```

A plain tree walk visits every node. Pruning visits only the nodes on the two boundary paths plus the nodes inside the range.

## Worked example: k-th smallest (k = 3)

Input: `[5, 3, 6, 2, 4, null, null, 1]`, so `k = 3`. The in-order sequence is 1, 2, 3, 4, 5, 6. Trace the stack:

| Step | Action | Stack after | Node popped | Count left |
|---|---|---|---|---|
| 1 | walk left from 5 | 5, 3, 2, 1 | | 3 |
| 2 | pop 1, no right child | 5, 3, 2 | 1 | 2 |
| 3 | pop 2, no right child | 5, 3 | 2 | 1 |
| 4 | pop 3, count reaches 0 | 5 | 3 | 0 |

The answer is 3. The walk pushed four nodes and popped three, so it touched only the left spine and the first k nodes.

## Complexity cheat sheet

| Operation | Balanced (h ≈ log n) | Degenerate (h = n) |
|---|---|---|
| search / insert / delete | O(log n) | O(n) |
| in-order traversal of all nodes | O(n) | O(n) |
| validate with bounds | O(n) | O(n) |
| k-th smallest | O(h + k) | O(n) |
| space for a recursive walk | O(h) stack | O(n) stack |

Building a balanced BST from a sorted array takes O(n): take the middle value as the root and recurse on each half.

## Common mistakes

- **Checking only parent and child.** A grandchild can break an ancestor's bound. Use the range check.
- **Using `<=` by accident.** The usual rule has unique values. Decide what duplicates mean and say it out loud.
- **Forgetting the empty tree.** `root` can be null. Return a new node for insert, `true` for validate, `0` for a sum.
- **Stack overflow on a chain.** A degenerate tree with 10^5 nodes makes recursion as deep as the tree. Mention an iterative walk.
- **Confusing the in-order successor.** The next larger value is the leftmost node of the right subtree, not the right child.
- **Assuming the tree is balanced.** Inserting sorted input makes a chain. Say that the operation cost is O(h), not O(log n), unless the tree is balanced.
- **Modifying the tree during a walk.** Collect what you need first, or make sure the walk state stays valid.

## How to spot it in an interview

- The input is a BST, or the question says "sorted", "ordered set" or "search in a tree".
- Words like "k-th smallest", "closest value", "between low and high" or "lowest common ancestor" in a tree with values.
- The naive answer visits every node, but the ordering lets you skip a side.
- You are asked to maintain sorted data under inserts and deletes: an ordered tree, not a sorted array.

## What to say while solving

1. "The BST rule says which side can hold the value, so one path is enough. Brute force would visit every node: O(n)."
2. "I'll walk down with a loop. Cost is O(h), which is O(log n) if the tree is balanced."
3. "For validation I pass bounds down, because a grandchild can break an ancestor's rule."
4. "An in-order walk gives sorted order, so I can stop after k nodes for the k-th smallest."
5. "Edge cases: an empty tree, a single node, a value that is missing, and a chain of 10^5 nodes that could overflow the recursion stack."
