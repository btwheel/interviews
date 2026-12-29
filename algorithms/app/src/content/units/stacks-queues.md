## The idea in one minute

Many problems ask you to remember things in a particular order. A bracket checker must know which bracket opened most recently. A queue of tasks must serve the oldest one first. A "next warmer day" question must keep the days still waiting for an answer.

You could keep everything in a plain array and search it each time. That costs O(n) per question, so the whole solution is O(n²). A **stack** or a **queue** keeps the right item at a known end, so each step is O(1) and the whole pass is O(n).

- **Stack**: last in, first out (LIFO). You only touch the top.
- **Queue**: first in, first out (FIFO). You add at the back and remove at the front.
- **Monotonic stack**: a stack kept in sorted order, used for "next greater" questions.

## How it works

A stack is a list with one open end. Push adds to the top, pop removes from the top.

```text
push 3     push 7     push 2     pop -> 2     pop -> 7
                                 
  top -> [ 2 ]       [ 2 ]                 [ ]
         [ 7 ]       [ 7 ]      [ 7 ]      [ 7 ]  
         [ 3 ]       [ 3 ]      [ 3 ]      [ 3 ]
```

Read it bottom to top: 3 went in first and stays deepest, 2 went in last and leaves first.

A queue adds at one end and removes at the other:

```text
enqueue A   enqueue B   enqueue C   dequeue -> A   dequeue -> B

front                      back
 [A]                        [A B C]    ->   [B C]     ->   [C]
```

**Arrays as stacks.** In JavaScript and Python a plain array already works as a stack: `push` and `pop` (or `append` and `pop`) act on the end of the array, both O(1) on average.

**Arrays as queues: the trap.** `queue.shift()` in JavaScript removes the first item and moves every other item one slot left, so it is O(n). For a real queue use an index that moves forward (`head++`), or in Python `collections.deque`, whose `popleft` is O(1).

```js
const q = []
let head = 0
q.push('a'); q.push('b')
const first = q[head++]   // O(1), no shifting
```

## Stacks for matching and nesting

Brackets, tags and "undo" history are nested. The newest open item must close first, which is exactly LIFO. A counter is not enough: it knows how many brackets are open, but not which type is on top, so `([)]` would pass.

```text
s = "{[()]}"

char  action            stack (top at right)
{     push              {
[     push              { [
(     push              { [ (
)     top is ( -> pop   { [
]     top is [ -> pop   {
}     top is { -> pop   (empty)  -> valid
```

## Two stacks make a queue

Push new items on an **input** stack. When a dequeue or peek needs the front, and the **output** stack is empty, pour everything from input into output. Pouring reverses the order, so the oldest item is now on top of output.

```text
push 1, push 2, push 3        input  = [1, 2, 3]   output = []
pop()  -> output empty, pour  input  = []          output = [3, 2, 1]   -> return 1
push 4                        input  = [4]         output = [3, 2]
pop()  -> return 2            input  = [4]         output = [3]
```

Each item moves from input to output at most once, so the total pouring work across n operations is O(n). That makes each operation O(1) **amortized**: a single pop can be O(n) when it pours, but no item is poured twice.

## Monotonic stack: next greater element

A **monotonic stack** keeps its values in order, for example increasing from bottom to top. When a new value breaks the order, the values it beats are popped, and each popped value has just found its answer.

Problem: for each day, how many days until a warmer day? Store **indices** on the stack. Their temperatures are the ones still waiting.

```text
temps = [73, 74, 75, 71, 69, 72, 76, 73]   (index in brackets)

i=0  73  push 0                 stack: [0]
i=1  74  74 > 73: pop 0         answer[0] = 1      stack: [1]
i=2  75  75 > 74: pop 1         answer[1] = 1      stack: [2]
i=3  71  push 3                 stack: [2, 3]
i=4  69  push 4                 stack: [2, 3, 4]
i=5  72  72 > 69: pop 4         answer[4] = 1
         72 > 71: pop 3         answer[3] = 2      stack: [2, 5]
i=6  76  76 > 72: pop 5         answer[5] = 1
         76 > 75: pop 2         answer[2] = 4      stack: [6]
i=7  73  push 7                 stack: [6, 7]
end      days left on the stack have no warmer day: answer 0
```

The stack's temperatures decrease from bottom to top, which is what makes the pops safe.

## Largest rectangle: the same idea in two directions

For each bar, the largest rectangle that uses that bar as its shortest side stretches left and right until it meets a shorter bar. A stack of increasing heights finds both limits at once. When a bar is popped, the bar that caused the pop is its right limit, and the bar underneath it on the stack is its left limit.

## Worked example: Valid Parentheses on `([)]`

| Step | Char | Action | Stack (top at right) | Result |
|---|---|---|---|---|
| 1 | `(` | push | `(` | |
| 2 | `[` | push | `( [` | |
| 3 | `)` | top is `[`, but `)` needs `(`: mismatch | `( [` | return `false` |

The last row is the check that matters: the top is `[`, but `)` needs `(`. The brackets are closed in the wrong order, so the answer is `false`, even though both counts would balance.

## Complexity cheat sheet

| Operation | Stack (array) | Queue (deque or head index) | Queue (array shift) |
|---|---|---|---|
| push or enqueue | O(1) | O(1) | O(1) |
| pop or dequeue | O(1) | O(1) | O(n) |
| peek | O(1) | O(1) | O(1) |
| search | O(n) | O(n) | O(n) |
| monotonic stack over n items | O(n) total | | |

## Common mistakes

- **Popping an empty stack.** `pop()` on an empty array returns `undefined` in JS and raises in Python. Check the stack is not empty before reading the top, or push a sentinel.
- **Wrong comparison direction.** "Next greater" pops while the top is *smaller* than the current value. Flipping the sign gives "next smaller" answers.
- **Storing values instead of indices.** You cannot compute the distance between days from temperatures alone.
- **Using `shift()` as a queue.** It works on small inputs but is O(n) per call. Use `deque` or a head index.
- **Forgetting the leftovers.** Items still on the stack at the end are real answers (no greater value, unmatched bracket). Read them after the loop.
- **Equal values.** For a strictly greater search, use `<`, not `<=`. Equal days are not warmer.

## How to spot it in an interview

- "Matching", "valid", "nested", "undo", "most recent open" point at a stack.
- "Next greater", "next smaller", "days until", "span", "visible from the right" point at a monotonic stack.
- "First come, first served", "level by level", "process in order of arrival" point at a queue.
- "Min or max of the stack in O(1)" points at a second stack that stores running extremes.
- Reverse Polish notation or an expression calculator with operators: a stack of operands.

## What to say while solving

1. "A scan for each item is O(n²). A stack lets me keep the pending items so each one is handled once."
2. "The stack holds the open brackets, newest on top, so the top is always the one that must close next."
3. "Every element is pushed and popped at most once, so the total work is O(n) even with a loop inside a loop."
4. "Edge cases: empty input, a pop on an empty stack, items left over at the end, and equal values."
