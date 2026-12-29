## The idea in one minute

A recursive function solves a problem by calling itself on a smaller problem, then using that answer to build its own. The brute force for many problems is a loop that does the same thing again and again. Recursion gives the same work a shape: the problem for size n is defined in terms of the problem for size n − 1 (or n / 2, or a smaller part of the input).

Two parts make every correct recursion:

1. **Base case**: the smallest input you can answer directly, with no further calls. It stops the recursion.
2. **Recursive case**: a call on a strictly smaller input, plus the work that combines its answer with yours.

If the base case is missing, or the input does not get smaller, the function calls itself forever until the program runs out of stack. That is the most common bug in recursive code.

## How a call runs: the call stack

Each function call gets a **frame**: a small block of memory with its parameters and local variables. Frames stack up. The newest call sits on top, and it must finish before the one below it can continue.

```text
countDown(3)  is called, prints 3, then calls countDown(2)

step 1:  [ countDown(n=3) ]
step 2:  [ countDown(n=3) ] [ countDown(n=2) ]
step 3:  [ countDown(n=3) ] [ countDown(n=2) ] [ countDown(n=1) ]
step 4:  [ countDown(n=3) ] [ countDown(n=2) ] [ countDown(n=1) ] [ countDown(n=0) ]  <- base case, returns
step 5:  frames pop one by one as each returns
```

The stack is the hidden state of recursion. When the base case returns, each frame resumes exactly where it stopped and continues its own work. Drawing the frames is the fastest way to trace a recursion by hand.

## Trust the recursion: the leap of faith

When you write a recursive function, do not trace every call in your head. Assume the function already works for the smaller input, and write only the step that combines its answer. This is the **leap of faith**.

```js
// Assume reverseList works for the rest of the list. Then:
function reverseList(head) {
  if (head === null || head.next === null) return head  // base case
  const newHead = reverseList(head.next)                 // trust: the rest is reversed
  head.next.next = head                                  // attach the current node at the end
  head.next = null
  return newHead
}
```

You do not need to picture the whole chain. You need the base case to be right, and the step to be correct for one level, given that the smaller input is handled.

## The recursion tree

When a call makes more than one recursive call, the calls form a **tree**. Each node is one call. The cost of the whole recursion is the number of nodes times the work per node.

Naive Fibonacci is the standard example: `fib(n) = fib(n-1) + fib(n-2)`.

```text
fib(4)
├── fib(3)
│   ├── fib(2)
│   │   ├── fib(1)  -> 1
│   │   └── fib(0)  -> 0
│   └── fib(1)      -> 1
└── fib(2)
    ├── fib(1)      -> 1
    └── fib(0)      -> 0

9 calls for n = 4. The same fib(2) is computed twice, and fib(1) three times.
```

The number of calls roughly multiplies by 1.6 for each extra n, so the naive version is O(2ⁿ)-ish (about φⁿ, with φ ≈ 1.618). The work repeats: fib(2) appears twice, fib(1) three times. The fix is memoization, shown below.

## Variants and sub-patterns

### Linear recursion: one call per level

Reverse a string or sum a list: each call handles one element and recurses on the rest. The depth is n and the work per level is constant, so the cost is O(n) time and O(n) stack.

```js
function sumList(nums, i = 0) {
  if (i === nums.length) return 0
  return nums[i] + sumList(nums, i + 1)
}
```

### Divide and conquer: halve the input

Halving the input gives a depth of about log n. Fast power `x^n` uses `x^(n/2)` once and squares it, so it needs log n levels instead of n.

```js
function power(x, n) {
  if (n === 0) return 1
  const half = power(x, Math.floor(n / 2))
  return n % 2 === 0 ? half * half : half * half * x
}
```

### Choice recursion: try and undo

Some problems make a choice, recurse on the rest, and come back. Tower of Hanoi moves the top n − 1 disks out of the way, moves the bottom disk, then moves the n − 1 disks back on top. The recursion writes the moves in order.

```text
hanoi(2, from 1 to 3, via 2)
  hanoi(1, 1 -> 2)     move disk 1: [1, 2]
  move disk 2:         [1, 3]
  hanoi(1, 2 -> 3)     move disk 1: [2, 3]
```

## Memoization: store what you already computed

Memoization keeps a table of results for inputs you have already solved. Before computing, check the table. The first time a value is needed it is computed and saved, and every later request is a lookup.

```js
function fib(n) {
  const memo = new Map()
  const go = (k) => {
    if (k < 2) return k
    if (!memo.has(k)) memo.set(k, go(k - 1) + go(k - 2))
    return memo.get(k)
  }
  return go(n)
}
```

Now each value from 0 to n is computed once. The recursion tree has only n + 1 distinct nodes, so the time is O(n) and the space is O(n) for the table plus the stack. Dynamic programming (a later unit) does the same thing without recursion, filling the table from the bottom.

## Recursion versus iteration

Any recursion can be written as a loop with an explicit stack, and any loop can be written as recursion. Prefer the form that matches the problem:

- A tree or a divide-and-conquer split reads naturally as recursion.
- A simple loop over an array is shorter as a loop.
- Recursion has a per-call cost and a stack limit. A loop uses constant stack.

```text
recursion:  sumList(nums, i)  -> n frames on the stack
loop:       for (...) total += ...  -> 1 frame, O(1) stack
```

## Tail calls and stack limits

A **tail call** is a call that is the last thing a function does, with no work left after it returns. A language with tail call optimisation can reuse the frame. JavaScript engines do not reliably optimise tail calls, and Python never does. Treat every deep recursion as using stack space.

The limit is real. Python's default recursion limit is 1000, so `sumList` on 5000 items raises a `RecursionError`. A JavaScript engine stops at roughly ten thousand frames with a "Maximum call stack size exceeded" error. When the input can be large (constraints around 10^5), write a loop or use an explicit stack.

```py
import sys
sys.getrecursionlimit()   # 1000 by default
```

Raising the limit does not make the problem smaller. It only moves the crash.

## Complexity: count the nodes

The cost of a recursion is the number of calls times the work per call. Draw the tree and count.

| Recursion shape | Calls | Time | Space (stack) |
|---|---|---|---|
| One call on n − 1 (linear) | n | O(n) | O(n) |
| Two calls on n − 1 (naive Fibonacci) | about φⁿ | O(φⁿ) | O(n) |
| One call on n / 2 (fast power) | log n | O(log n) | O(log n) |
| Two calls on n / 2 (merge sort) | 2n − 1 nodes | O(n log n) | O(log n) |
| Memoized Fibonacci | n + 1 distinct | O(n) | O(n) |
| Hanoi with n disks | 2ⁿ − 1 moves | O(2ⁿ) | O(n) |

Hanoi is O(2ⁿ) because the answer itself has 2ⁿ − 1 moves, and you cannot print fewer than that.

## Worked example: fib(5) with memo

Fill the table for `fib(5)`. The calls start at the top (`go(5)` calls `go(4)` first), but the table fills from the bottom, one value at a time.

| step | computes | lookups that hit the memo | memo after |
|---|---|---|---|
| 1 | go(2) = go(1) + go(0) = 1 + 0 | none | {2: 1} |
| 2 | go(3) = go(2) + go(1) = 1 + 1 | go(2) | {2: 1, 3: 2} |
| 3 | go(4) = go(3) + go(2) = 2 + 1 | go(3), go(2) | {2: 1, 3: 2, 4: 3} |
| 4 | go(5) = go(4) + go(3) = 3 + 2 | go(4), go(3) | {2: 1, 3: 2, 4: 3, 5: 5} |

Naive fib(5) makes 15 calls. With the memo, each value from 2 to 5 is computed once and every later need is a lookup: 9 calls in total. In general a memoized call tree for n has 2n − 1 calls. At n = 30 the naive version makes about 2.7 million calls and the memo version makes 59.

## Common mistakes

- **Missing base case.** The recursion never stops and the stack overflows. Check that every path reaches a base case.
- **Base case in the wrong place.** Testing `n === 0` after the recursive call has already started means the call on n − 1 can go negative and recurse forever.
- **Forgetting to return.** `fib(n) { fib(n - 1) + fib(n - 2) }` returns `undefined`. Return the combined value.
- **Shared state across calls.** A global counter or array changes in every frame. Pass the state in, or reset it after the call.
- **Python mutable default.** `def f(n, memo={})` keeps one dict for every call. Use `memo=None` and create the dict inside.
- **Recomputing without a memo.** Two calls of size n − 1 and n − 2 cost exponential time. Add memo or switch to a loop.
- **Deep recursion on big input.** A list of 10⁵ items with a recursive walk crashes in Python. Use a loop.

## How to spot it in an interview

- "Each step reduces the problem to a smaller one of the same kind" is a recursion. Trees, linked lists and "the rest of the list" are natural.
- Divide-and-conquer words ("split in half", "merge", "combine the two halves") point at recursion with log n depth.
- "Generate all", "every arrangement", "try every choice" point at recursion that tries choices and undoes them, which is backtracking.
- Overlapping subproblems (the same smaller call appears twice in the tree) suggest memoization, then dynamic programming.
- If the input may be large, mention the stack depth before you write the code.

## What to say while solving

1. "I'll define the function by what it returns for a smaller input. The base case is the smallest input I can answer directly."
2. "Assume the recursive call works for n − 1. The current step only combines that answer with the current item."
3. "Naive recursion makes two calls per level, so about 2ⁿ calls. The same subproblem repeats, so I'll memoize it, giving O(n) time and O(n) space."
4. "The stack depth is n, so for large input I'd switch to a loop, since Python stops around depth 1000."
5. "Edge cases: n = 0, n = 1, negative input if allowed, and the largest input for the stack limit."
