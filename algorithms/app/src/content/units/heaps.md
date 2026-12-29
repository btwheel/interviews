## The idea in one minute

Many questions repeat one step: "take the most urgent item, then put a new item in." If you keep the items in a sorted array, each insert costs O(n). If you re-sort before every pick, it costs O(n log n) each time. The brute force is to scan for the minimum or maximum on every step.

A **heap** is a tree shape with one rule: the root is always the extreme value. A **min-heap** keeps the smallest value on top; a **max-heap** keeps the largest. Pushing or popping costs O(log n), and reading the top costs O(1). That is the whole trade: you give up sorted order for everything except the top, and you get cheap updates.

You will hear the same idea called a **priority queue**. A heap is how most languages build one.

## How a heap is stored

A heap is a **complete binary tree**: every level is full except possibly the last, which fills from the left. Because it has no gaps, the whole tree fits in a plain array, level by level:

```text
min-heap as a tree:             the same heap as an array:

          1                     index: 0  1  2  3  4  5  6
        /   \                   value: 1  3  2  7  4  5  9
       3     2
      / \   / \
     7   4 5   9

parent of i      = (i - 1) // 2
left child of i  = 2i + 1
right child of i = 2i + 2
```

Check the rule with the parent-child pairs: 1 <= 3, 1 <= 2, 3 <= 7, 3 <= 4, 2 <= 5, 2 <= 9. The top is the minimum because every parent is at most its children.

## Push: sift up

Add the new value at the end of the array, then move it up while it is smaller than its parent. This is **sift up**.

```text
push 0 into [1, 3, 2, 7, 4, 5, 9]:

  1. append:   [1, 3, 2, 7, 4, 5, 9, 0]   0 sits at index 7, parent index 3 (value 7)
  2. 0 < 7:    swap                       [1, 3, 2, 0, 4, 5, 9, 7]  now index 3, parent index 1 (value 3)
  3. 0 < 3:    swap                       [1, 0, 2, 3, 4, 5, 9, 7]  now index 1, parent index 0 (value 1)
  4. 0 < 1:    swap                       [0, 1, 2, 3, 4, 5, 9, 7]  now index 0, no parent
```

At most one swap per level, and the tree has about log n levels, so push is O(log n).

## Pop: sift down

The top is removed. Move the last array item to the root, then move it down, swapping with its smaller child while it is bigger than that child. This is **sift down**.

```text
pop from [0, 1, 2, 3, 4, 5, 9, 7]:

  1. remove top 0, move last (7) to root:   [7, 1, 2, 3, 4, 5, 9]
  2. children of 7 are 1 and 2; smaller is 1: swap   [1, 7, 2, 3, 4, 5, 9]
  3. children of 7 (index 1) are 3 and 4; smaller is 3: swap   [1, 3, 2, 7, 4, 5, 9]
  4. index 3 has no children: done
```

A heap with n items has about log n levels, so pop is O(log n).

## Heapify: build from an array in O(n)

To turn an unordered array into a heap, sift down every non-leaf node, starting from the last one and moving back to the root. Most nodes are near the bottom and move only a level or two, so the total work is O(n), not O(n log n). Pushing one value at a time is O(n log n); heapify is better when you have the whole array up front.

## Min-heap, max-heap, and the JavaScript and Python tools

| Need | JavaScript (the runner's `Heap`) | Python (`heapq`, already imported) |
|---|---|---|
| min-heap | `new Heap((a, b) => a - b)` | `heappush`, `heappop`, `heapify` on a list |
| max-heap | `new Heap((a, b) => b - a)` | push `-x`, negate again when you read |
| top | `heap.peek()` | `heap[0]` |
| size | `heap.size` (a getter, not a method) | `len(heap)` |
| empty | `heap.isEmpty()` | `not heap` |
| pair or tuple | compare by a field: `(a, b) => a[0] - b[0]` | tuples compare field by field |

`Heap` takes a comparison function. Make `compare(a, b)` negative when `a` should sit above `b`. Python tuples work well: `(priority, tie_breaker, item)` keeps the heap from comparing items that cannot be compared.

## Pattern 1: top k with a heap of size k

To keep the k largest values of a long stream, use a **min-heap of size k**, not a max-heap of everything. Its top is the smallest of the k largest, which is the k-th largest overall. Each new value either is smaller than the top (ignore it) or bigger (replace the top).

```js
function kthLargest(nums, k) {
  const heap = new Heap((a, b) => a - b)   // min-heap
  for (const x of nums) {
    heap.push(x)
    if (heap.size > k) heap.pop()          // drop the smallest
  }
  return heap.peek()
}
```

For "k closest" you flip the idea: keep a **max-heap** of size k by distance, so the farthest of the current k is on top and gets dropped.

## Pattern 2: merge sorted sources

When several sorted lists are merged, the next value is the smallest of their current heads. Put one head per list into a heap. Each pop gives the next output, and you push the next node from the same list. The heap never holds more than k items.

## Pattern 3: two heaps around the middle

The median sits between the smaller half and the bigger half. Keep the smaller half in a **max-heap** (its top is the largest small value) and the bigger half in a **min-heap** (its top is the smallest big value). Keep the sizes equal, or let the max-heap hold one more. Then:

```text
values so far: 2, 5, 9, 1, 7

small (max-heap): [5, 2, 1]   top 5     big (min-heap): [7, 9]   top 7
odd count: median = top of the bigger-size heap = 5
```

When the counts are even the median is the average of both tops.

## Worked example: Task Scheduler with a max-heap

Input: `tasks = ["A","A","A","B","B","B"]`, cooldown `n = 2`. Each round has 3 slots (n + 1). Counts are A:3, B:3.

| Round | Heap before (counts) | Tasks run (pop order) | Counts pushed back | Slots used | Time added |
|---|---|---|---|---|---|
| 1 | 3, 3 | A, B | 2, 2 | 2 (heap empty before 3rd) | 3 (heap not empty) |
| 2 | 2, 2 | A, B | 1, 1 | 2 | 3 |
| 3 | 1, 1 | A, B | none | 2 | 2 (heap empty after) |

Total: 3 + 3 + 2 = 8. The schedule is A B idle A B idle A B. The heaviest task (A and B tie) sets the number of rounds, and idle slots are used only when no other task is ready.

## Complexity cheat sheet

| Operation | Time | Space |
|---|---|---|
| push / pop | O(log n) | O(1) extra |
| peek | O(1) | O(1) |
| heapify n items | O(n) | O(1) |
| top k of n with a size-k heap | O(n log k) | O(k) |
| merge k sorted lists (N nodes) | O(N log k) | O(k) |
| running median, one add | O(log n) | O(n) |
| heap sort | O(n log n) | O(1) |

## Common mistakes

- **Reading the wrong end.** A min-heap top is the smallest. For "k largest" you keep a min-heap of size k.
- **Forgetting the JavaScript size getter.** `heap.size` has no parentheses in the runner. `heap.size()` throws.
- **Comparing items that cannot be compared.** In Python, two `ListNode` objects cannot be ordered. Add an index or counter to the tuple.
- **Letting the heap grow.** A top-k heap must drop items once it has k + 1. Otherwise memory is O(n) and the answer is the wrong end.
- **Negating twice.** When you store `-x` in Python, negate when you pop and again when you read.
- **Breaking the median invariant.** Move items between heaps after each add, and check both sizes, or the top will not be the middle.
- **Assuming a heap is sorted.** Only the top is guaranteed. Pulling the second value needs a second pop.

## How to spot it in an interview

- "Top k", "k-th largest", "k closest" or "k most frequent" in a large input or a stream.
- "Repeatedly take the largest or smallest" or "the most urgent item next".
- Several sorted sources merged into one.
- A median or a middle value that changes as values arrive.
- A greedy choice that must be redone after each step, such as the heaviest task or the cheapest next edge.

## What to say while solving

1. "A full sort is O(n log n). If I only need the top k, a heap of size k is O(n log k)."
2. "I'll use a min-heap of size k so its top is the k-th largest, and drop the smallest each time it overflows."
3. "Python has only min-heaps, so for a max-heap I'll negate the values."
4. "Each push and pop is O(log n). The whole pass is O(n log k) time and O(k) space."
5. "Edge cases: k equal to n, duplicates, an empty input, and negative values."
