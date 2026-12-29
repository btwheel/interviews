## The idea in one minute

A **binary tree** is a set of nodes where each node has a value and at most two children, `left` and `right`. There is one **root** at the top, and every other node has exactly one parent. Nodes with no children are **leaves**.

Most tree questions have the same shape. A tree is a root plus two smaller trees, its left and right **subtrees**. So you can answer a question for the whole tree by answering it for each child and combining the two answers at the root. This is the recursive pattern, and it is the reason trees are the natural place to practise recursion.

You will write one of two traversals. **Depth-first** (DFS) goes down one branch before the next, which suits "combine the children" questions. **Breadth-first** (BFS) finishes one level before the next, which suits "group by level" questions.

## How a tree is stored and tested

In memory each node is an object with three fields: `val`, `left` and `right`. Tests and the editor use a shorter form: the **level-order array**. Read the tree row by row, from left to right, writing `null` for a missing child. Trailing `null`s are dropped.

```text
            3
          /   \
         9    20
             /   \
            15    7

level order array:  [3, 9, 20, null, null, 15, 7]

index:   0  1   2   3     4     5   6
value:   3  9  20  null  null  15  7

children of index i are at 2i+1 (left) and 2i+2 (right)
```

Note `[1,null,2]`: a root with no left child and a right child. The `null` is a real position; it is not skipped. That is why the array tells you the shape.

## Pattern 1: return a value up

The simplest pattern. The function returns a number or a boolean for each subtree, and the parent combines the answers.

```text
maxDepth(node):
  if node is null: return 0                  base case
  return 1 + max(maxDepth(left), maxDepth(right))

            3       maxDepth(3) = 1 + max(maxDepth(9), maxDepth(20))
          /   \                 = 1 + max(1, 2) = 3
         9    20    maxDepth(20) = 1 + max(maxDepth(15), maxDepth(7)) = 2
             /   \
            15    7
```

Always ask two questions: what is the answer for an empty tree (the base case), and what does the current node add to the children's answers?

## Pattern 2: pass state down

Sometimes the parent must tell the child something, such as the sum so far or the range of allowed values. The function gets an extra argument:

```js
function hasPathSum(node, remaining) {
  if (!node) return false
  remaining -= node.val
  if (!node.left && !node.right) return remaining === 0
  return hasPathSum(node.left, remaining) || hasPathSum(node.right, remaining)
}
```

## Pattern 3: the answer is not what you return

The diameter and the max path sum are the classic trap. The function returns one thing to its parent, but the answer may be a path that bends at a node in the middle of the tree. The fix is to keep two values:

- the **return value**: the best one-sided path that can still continue upwards,
- an **outer variable**: the best path that may use both children at this node.

```text
at node 1 with children 2 and 3, the best bent path is 2-1-3:
  returns  1 + max(gain of 2, gain of 3)   (continues to the parent)
  records  best = max(best, gain of 2 + 1 + gain of 3)   (stops here)
```

## Pattern 4: level order (BFS)

A queue visits nodes in level order. The cleanest version processes one whole level per loop:

```text
tree:  1 -> (2, 3),   2 -> (4, null),   3 -> (null, 5)

level = [1]          out [[1]]
level = [2, 3]       out [[1], [2, 3]]
level = [4, 5]       out [[1], [2, 3], [4, 5]]
level = []           stop
```

The right side view is the same loop, keeping only the last value of each level.

## Pattern 5: rebuild from two traversals

Preorder (`root, left, right`) starts every subtree with its root. Inorder (`left, root, right`) puts all the left values before the root. Given both, the root is the next preorder value, and its position in inorder splits the tree.

```text
preorder = [3, 9, 20, 15, 7]     inorder = [9, 3, 15, 20, 7]

root = 3 (first of preorder). In inorder, 3 is at index 1.
  left subtree  = inorder[0..0] = [9]
  right subtree = inorder[2..4] = [15, 20, 7]
recurse on each part, consuming preorder left to right.
```

## Worked example: lowest common ancestor of 5 and 1

Tree `[3,5,1,6,2,0,8,null,null,7,4]`. Search both children of each node. A node returns itself when it is `p` or `q`, and a node that gets a hit from both sides is the answer.

| Node | left result | right result | returns |
|---|---|---|---|
| 6 | null | null | null |
| 7 | null | null | null |
| 4 | null | null | null |
| 2 (children 7, 4) | null | null | null |
| 5 (is p) | null | null (not searched below if p is found first) | 5 |
| 0 | null | null | null |
| 8 | null | null | null |
| 1 (is q) | null | null | 1 |
| 3 | 5 | 1 | 3, both sides found something |

The answer is 3. Notice that node 5 returns itself without looking at its subtree: once it is `p`, it is the answer for its own branch, even if `q` sat below it.

## Complexity cheat sheet

| Operation | Time | Space |
|---|---|---|
| Visit every node (DFS or BFS) | O(n) | O(h) for DFS, O(w) for BFS |
| Depth, height, sameness, invert | O(n) | O(h) call stack |
| Level order | O(n) | O(w), the widest level |
| Rebuild from preorder and inorder with a map | O(n) | O(n) |

`h` is the height: about log n for a balanced tree, but n for a tree that is a single chain. `w` is the widest level, up to about n/2 for a complete tree.

## Common mistakes

- **Missing the base case.** `root.left` on a `null` throws. Check `if (!root)` first.
- **Returning the wrong value.** The root's answer and the global best are often different. Diameter and max path sum need both.
- **Using both children in the returned path.** A path that goes to the parent can use only one child. The second child belongs to the recorded answer only.
- **Including negative gains.** In max path sum, a negative child should be ignored: clamp it with `max(gain, 0)`.
- **Losing a subtree during a swap.** In invert, save `left` before writing `root.left`.
- **Confusing depth and height.** Depth counts from the root down. Height counts from a node down to its deepest leaf. Read the question for nodes or edges.
- **Building the tree in the wrong order.** In rebuild, the left subtree must consume its preorder values before the right one.
- **Testing against `undefined`.** A missing child is `null` in the tests. Use `!node`, which covers both.

## How to spot it in an interview

- The input is a tree, or a root with `left` and `right` fields. Look for "node", "root", "leaf", "subtree".
- A question about a whole tree that could be answered for each child: recursion.
- The words *level, row, layer, zigzag, right side, widest* point to BFS.
- The words *longest path, diameter, maximum path sum, best path* point to returning height and recording a best value.
- "Lowest common ancestor" means search both sides and look for the node where the two results meet.

## What to say while solving

1. "A tree is a root and two smaller trees, so I'll solve it recursively: answer for the children, then combine."
2. "The base case is an empty tree, which returns 0 or true depending on the question."
3. "This is O(n) time, because each node is visited once. The extra space is the recursion stack, O(h)."
4. "If the answer can bend at any node, I'll keep the best value in a variable outside the recursion."
5. Edge cases to name: empty tree, single node, a chain that is all left or all right, negative values, and duplicate values if the question does not promise they are unique.
