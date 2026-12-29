> [!SUMMARY] In 60 seconds
>
> - Solve every problem in the same order: clarify, examples, brute force, optimise, code, test, complexity.
> - Ask two or three questions about duplicates, ties, order and size before you write code.
> - Most medium rounds use ten patterns. Learn the trigger words, not only the code.
> - Write a binary min-heap and a numeric sort comparator from memory.
> - Avoid the JavaScript traps: default sort on numbers, changing input and zero counts in a window.

## Overview

A coding round checks if you can turn a vague problem into a correct, tested function. You have about 25 to 35 minutes. You talk while you work. Data platform loops use the same format as other software loops. The problems use data, though. Examples are trades in a time window, events with duplicates, users in two streams, and a stream of prices. In a stream of prices, you often calculate a rolling statistic, which is a value based on the latest items only. The algorithms are medium level. The hard part is different. You must think about order, duplicates, late data and memory. Speed is only part of it.

This lesson gives you four things. You get a fixed way to solve a problem out loud. You get ten patterns that cover most rounds. You get TypeScript details that cost points. You get tips for the live SQL round, which often comes next. Interview processes differ between companies. So treat the format below as general industry practice.

By the end you can:
- Solve a medium problem out loud in a fixed order: clarify, examples, brute force, optimise, code, test, complexity
- Recognise which of the ten patterns a new problem uses
- Write a binary heap and a correct sort comparator in TypeScript without looking anything up
- Avoid the JavaScript traps that give wrong answers on large or negative inputs
- Run a live SQL round without freezing

## Engineering context

Data platform code has many small, exact problems. A risk job finds the top ten accounts by exposure in each region. Exposure is the amount at risk. A deposit reconciliation matches two lists of events. The events can arrive out of order. A notification service blocks a duplicate push within a fifteen-minute window. Each one is a coding problem in disguise. A wrong answer costs money or a customer.

Interviewers use the coding round to check three things. First, do you clarify the input before you write code? Second, do you find a correct solution before a fast one? Third, does your code handle edge cases? An edge case is an unusual input. Examples are empty input, one element, duplicates, negative numbers, ties and very large counts. Real data creates these cases.

## Technical deep dive

### The working loop

Every problem uses the same seven steps. Say each step out loud. The interviewer scores your process as well as your answer.

| Step | What you say or do | Why it earns points |
|---|---|---|
| Clarify | Restate the problem. Ask about input size, duplicates, empty input, negative values, ties and output order | Finds the case that breaks the simple first attempt |
| Examples | Write two or three small inputs and their outputs. Include one edge case | Gives you a way to check answers before any code |
| Brute force | Describe the obvious solution and its complexity (how the cost grows with input size) | Shows you can always produce something correct |
| Optimise | Name the slow part (the bottleneck) and the data structure that fixes it | The core of the round |
| Code | Write the function with clear names. Avoid clever tricks | Readable code gets points |
| Test | Trace the code by hand on one example. Then trace it on the edge case | Finds off-by-one errors (an index that is one too high or low) before the interviewer does |
| Complexity | State the time and space cost. Say what costs the most | Expected in every round |

The order matters. Coding before you clarify is the most common reason to solve the wrong problem. Stopping after brute force is the second most common reason to fail. Aim to start coding by minute ten.

> [!ANALOGY] Think of it like
>
> The working loop works like a kitchen order ticket. The cook reads the order, checks the allergies, plans the steps, and only then turns on the stove. The analogy breaks here. A cook can taste the dish, but a coding round has no tasting. So the hand trace is your only check.

> [!WARNING] Watch out
>
> Coding before you clarify is the most common reason to solve the wrong problem. Ask two questions first. Write the answers down.

Write examples and a brute-force note before any code:

```text
input [3, 1, 3]   -> 3       duplicate present
input []          -> null    empty input
input [5]         -> 5       single element
brute force: compare every pair, O(n^2) time, O(1) space
```

> [!KEY] Key idea
>
> Clarify first. Then write examples and a brute force. Then optimise. Each step earns points.


### Clarifying questions that matter in data problems

- Is the input sorted? Do all timestamps use one time zone? Can events arrive late or arrive twice?
- Can values be negative or zero? Can a key be missing? A key is the value you use to look up an item.
- What should happen on a tie, when two values are equal? Is the output order fixed?
- How big is the input: thousands, millions, or more than memory? That choice decides between a hash map and a streaming approach. A hash map is a fast lookup table. A streaming approach reads the data one piece at a time.
- Do I return a value, change the input, or send results as I go?

Ask two or three of these, not ten. Write the answers in a comment at the top of the function.

Your answers become the types. A type says what kind of data goes in and out. Here the timestamps are epoch milliseconds, which count from 1970. The output lists the users in first-seen order:

```typescript
type TradeEvent = { userId: string; tsMs: number };

declare function usersWithTwoTradesWithinMinute(events: TradeEvent[]): string[];
```

> [!KEY] Key idea
>
> Your answers become the parameter and return types.


### The ten patterns

Most medium rounds use one of these patterns. Learn the trigger words for each one, not only the code.

| # | Pattern | Trigger words in a problem | Typical cost |
|---|---|---|---|
| 1 | Hash map counting and lookup | "count", "group by", "first occurrence", "exists", "pair that sums" | O(n) time, O(n) space |
| 2 | Two pointers | sorted array, "pair", "closest", "remove in place" | O(n) time, O(1) space |
| 3 | Sliding window | "longest or shortest subarray with condition", "last N events", "at most K distinct" | O(n) time |
| 4 | Sorting and intervals | "overlap", "merge", "schedule", "meeting rooms", "coverage" | O(n log n) |
| 5 | Prefix sums | "sum of range", "count subarrays with sum", "range queries repeated" | O(n) build, O(1) query |
| 6 | Heap and top-K | "top K", "k largest", "median stream", "earliest deadline" | O(n log k) |
| 7 | Stack and monotonic stack | "nearest greater", "matching brackets", "next larger value", "undo" | O(n) |
| 8 | Binary search | sorted data, "first index where", "minimum feasible value" | O(log n) per query |
| 9 | BFS, DFS and topological sort | graph, "dependencies", "shortest hops", "order of tasks", "cycle" | O(V + E) |
| 10 | Stream simulation and LRU | "last N items", "cache with eviction", "rate limit", "events in order" | O(1) per event with map plus list |

Patterns 1, 3 and 6 cover most data-flavoured problems. Patterns 9 and 10 cover most of the rest. Dynamic programming and segment trees are outside the plan (see the skip list below).

> [!INTERVIEW] In the interview
>
> The problem text rarely names the pattern. A strong answer says the trigger words out loud, such as "top K" or "last N events". Then it names the pattern and states its cost. Naming the pattern before you code shows you have a plan.

Pattern 1 in code. This uses a hash set, a collection that checks "exists" fast, in one pass:

```typescript
function firstDuplicate(values: number[]): number | null {
  const seen = new Set<number>();
  for (const v of values) {
    if (seen.has(v)) return v;
    seen.add(v);
  }
  return null;
}
```

> [!KEY] Key idea
>
> Most medium problems use one of ten patterns. Learn each pattern's trigger words first.

### Pattern notes with a data framing

**Hash maps.** Replace a nested loop with a map from key to the value you need. A nested loop is a loop inside another loop, which is slow. "Users who placed two trades in one minute" is a map from user to the last timestamp seen.

**Two pointers.** On a sorted array of timestamps, use one pointer at each end. This finds a pair with a target sum in one pass. A pointer is an index that marks a position. Keep the invariant (the rule that always stays true) in a comment.

**Sliding window.** A window is a range of items in a row. Keep a window that meets the condition. Move the right edge forward each step. Move the left edge forward only while the condition fails. Track counts in a `Map`. Delete keys that drop to zero, or the size check gives a wrong answer.

> [!WARNING] Watch out
>
> A key that stays in the map with count 0 makes `map.size` wrong. Then the window does not shrink to the right size. Delete the key when its count reaches zero.

```mermaid
flowchart TD
  R["Extend right edge"] --> Q{"Condition still holds?"}
  Q -->|"No"| L["Shrink left edge"]
  L --> Q
  Q -->|"Yes"| B["Record window size"]
```

*Shrink only while the condition fails. Then record the window.*

**Intervals.** An interval is a start and an end, such as `[1,3]`. Sort by start. Then merge while the next start is at or before the current end. For touching intervals, decide if `[1,3]` and `[3,5]` merge. Ask the interviewer.

**Prefix sums.** A prefix sum is a running total. `prefix[i]` holds the sum of the first i values. A range sum is `prefix[r+1] - prefix[l]`. For "count subarrays with sum k", store prefix values in a map as you go. A subarray is a part of an array in a row.

**Heap and top-K.** A heap is a tree-shaped structure that returns its smallest (or largest) item fast. To keep the K largest values, use a min-heap of size K. Push each value. Pop when the size goes above K. The root (the top item) is the smallest of the K survivors. This is O(n log K) time and uses O(K) memory. That matters when the input is a stream.

```mermaid
flowchart TD
  N["Next symbol total"] --> P["Push into min-heap"]
  P --> Q{"Size above K?"}
  Q -->|"Yes"| X["Pop the smallest"]
  Q -->|"No"| K["Keep it"]
```

*The heap keeps only the K largest totals seen so far.*

> [!ANALOGY] Think of it like
>
> A top-K heap works like a leaderboard that shows only K names. A new score comes in, and the lowest name drops off. The analogy breaks here. A leaderboard is sorted for display. The heap only makes sure its root is the smallest survivor.

**Monotonic stack.** A stack is a last-in, first-out list. A monotonic stack keeps its values in one order only, here decreasing. To find the next greater element, keep indices with decreasing values. Pop while the new value is larger. The answer for each popped index is the current index.

**Binary search.** Search on the answer, not only on the array. Binary search checks the middle, then halves the range. "Smallest speed that finishes in time" is a binary search over speeds. Each check asks: is this speed feasible, meaning does it work?

**Graphs.** A graph is nodes joined by edges. Use BFS (breadth-first search, which visits nodes level by level) for the shortest path in hops and for level-order work. Use Kahn's algorithm (in-degree counting) for topological order and cycle detection. Topological order is an order where each task comes after its dependencies. The in-degree is the number of arrows pointing into a node. A cycle exists if fewer than N nodes come out.

```mermaid
flowchart LR
  I["Count in-degree of each node"] --> Z["Queue nodes with zero in-degree"]
  Z --> P["Pop a node and emit it"]
  P --> D["Lower in-degree of its neighbours"]
  D --> Z
```

*Nodes that never reach zero in-degree sit on a cycle.*

**Stream simulation and LRU.** LRU means least recently used. An LRU cache keeps the items used most recently and drops the oldest. It can be a `Map` plus a doubly linked list, which is a chain where each item knows its neighbours. In JavaScript it can be a `Map` alone. A `Map` keeps insertion order. So delete and re-insert a key on each access. Evict the first key with `map.keys().next().value`.

> [!ANALOGY] Think of it like
>
> An LRU cache works like the recently used tabs list in a browser. Using a tab moves it to the front. The tab at the back closes when space runs out. The analogy breaks here. A browser shows the tab list to the user. A cache only needs the order inside the code.

Here is the sliding window in code. It finds the longest window with at most K distinct values. Keys that drop to zero are deleted:

```typescript
function longestAtMostKDistinct(values: number[], k: number): number {
  const counts = new Map<number, number>();
  let left = 0;
  let best = 0;
  for (let right = 0; right < values.length; right++) {
    counts.set(values[right], (counts.get(values[right]) ?? 0) + 1);
    while (counts.size > k) {
      const out = values[left++];
      const remaining = counts.get(out)! - 1;
      if (remaining === 0) counts.delete(out);
      else counts.set(out, remaining);
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```

> [!KEY] Key idea
>
> Each pattern has a trigger, a data structure and a cost. Name all three when you pick one.

## Architecture

The interview loop is a flow with a loop back. Most failures come from skipping a step.

```mermaid
flowchart LR
  A[Clarify] --> B[Examples]
  B --> C[Brute force]
  C --> D[Optimise]
  D --> E[Code]
  E --> F[Test by hand]
  F -->|bug found| E
  F --> G[Complexity]
```

- Clarify and Examples cost about five minutes. They are not wasted time.
- Brute force is a safety net. Say its cost, then say why it is too slow for the stated size.
- Optimise is where a pattern from the table comes in. Name the pattern out loud.
- Test by hand means following the variable values through one example. Do it on paper or in comments.
- Going back from Test to Code is normal. Interviewers expect at least one fix.

### Live SQL round

A live SQL round usually runs in a shared editor. It uses a small PostgreSQL schema. A schema is the table layout of a database. The sample table often holds orders, trades or deposits. The same seven steps apply, plus SQL checks.

- Ask which dialect (the SQL version) and which schema. Ask if `NULL` values exist in the columns you will filter or join on. `NULL` means a missing value.
- Write the output columns in words before the query. For example: "one row per user, latest trade only".
- Pick the window or group first. A window function works on a set of rows. `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY ts DESC)` with a filter on `= 1` gives the latest row per user.
- For ties, choose between `ROW_NUMBER`, which gives one row per key, and `RANK` or `DENSE_RANK`, which keep ties. Say which one the question asks for.
- Filters on window results need a subquery or CTE. A subquery is a query inside a query. A CTE is a named subquery. A `WHERE` clause runs before the window function is computed.
- `COUNT(*)` counts rows. `COUNT(column)` skips `NULL`. Say which one you mean.
- Do not use `DISTINCT` to repair a wrong join. Interviewers see it as a sign of a bug. Fix the join key instead.
- Say how you would check the result. For example, compare the row count before and after the join. Or check that a `GROUP BY` adds up to the total.
- If the query is slow on a large table, mention an index on the partition and order columns. An index is a lookup structure that speeds up searches. Offer to run `EXPLAIN ANALYZE` on the real data. It shows how the database runs the query. Do not claim numbers you have not measured.

## Code walkthrough

The first example is a binary min-heap written from scratch. A binary min-heap is a tree where the smallest value is always at the top. Many TypeScript candidates do not know a heap, so write this one from memory. The second example uses it for top-K symbols over a stream of trades. A symbol is a short code for a traded asset.

```ts
export class MinHeap<T> {
  private readonly data: T[] = []

  constructor(private readonly cmp: (a: T, b: T) => number) {}

  get size(): number {
    return this.data.length
  }

  peek(): T | undefined {
    return this.data[0]
  }

  push(value: T): void {
    const a = this.data
    a.push(value)
    let i = a.length - 1
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (this.cmp(a[i], a[parent]) >= 0) break
      ;[a[i], a[parent]] = [a[parent], a[i]]
      i = parent
    }
  }

  pop(): T | undefined {
    const a = this.data
    if (a.length === 0) return undefined
    const top = a[0]
    const last = a.pop() as T
    if (a.length > 0) {
      a[0] = last
      let i = 0
      for (;;) {
        const left = 2 * i + 1
        const right = left + 1
        let smallest = i
        if (left < a.length && this.cmp(a[left], a[smallest]) < 0) smallest = left
        if (right < a.length && this.cmp(a[right], a[smallest]) < 0) smallest = right
        if (smallest === i) break
        ;[a[i], a[smallest]] = [a[smallest], a[i]]
        i = smallest
      }
    }
    return top
  }
}
```

Key lines:
- `(i - 1) >> 1` is the parent index. A bit shift moves bits and works here because the indices are small. For clarity in an interview, `Math.floor((i - 1) / 2)` is equally correct.
- `push` sifts up. It swaps with the parent while the new value is smaller. Sifting moves a value up or down to its right place.
- `pop` moves the last element to the root and sifts it down. At each step it picks the smaller child.
- The comparator decides min or max. A comparator is a function that compares two values. `(a, b) => a.qty - b.qty` gives a min-heap on quantity.
- `a.pop() as T` is safe. The branch runs only when the array is not empty.

```ts
export type Trade = { userId: string; symbol: string; qty: number; ts: number }
export type SymbolTotal = { symbol: string; qty: number }

export function topKSymbols(trades: Trade[], k: number): SymbolTotal[] {
  if (k <= 0) return []
  const totals = new Map<string, number>()
  for (const t of trades) {
    totals.set(t.symbol, (totals.get(t.symbol) ?? 0) + t.qty)
  }
  const heap = new MinHeap<SymbolTotal>((a, b) => a.qty - b.qty)
  for (const [symbol, qty] of totals) {
    heap.push({ symbol, qty })
    if (heap.size > k) heap.pop()
  }
  const out: SymbolTotal[] = []
  while (heap.size > 0) out.push(heap.pop() as SymbolTotal)
  return out.reverse()
}
```

Key lines:
- The `Map` adds up the totals in one pass: O(n) time and O(distinct symbols) memory.
- The heap never holds more than K + 1 items. So the cost is O(D log K) for D symbols.
- Popping gives values from smallest to largest. Reversing gives the final list from largest to smallest by quantity.
- The check `k <= 0` handles an odd input. The interviewer will ask about it.

A third example shows the sort comparator and interval merging. Both often lose points.

```ts
export function mergeIntervals(spans: Array<[number, number]>): Array<[number, number]> {
  const sorted = [...spans].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const merged: Array<[number, number]> = []
  for (const [start, end] of sorted) {
    const last = merged[merged.length - 1]
    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end)
    } else {
      merged.push([start, end])
    }
  }
  return merged
}
```

Key lines:
- `[...spans]` makes a copy before sorting. `sort` changes the original array. An interviewer may call the function twice.
- The comparator returns a number. `a[0] - b[0]` is fine for safe integers. A comparator that returns a boolean breaks the sort.
- `|| a[1] - b[1]` breaks ties by end time. So the output is always the same.
- `start <= last[1]` treats touching intervals as overlapping. Say which rule you chose.

## Practical implementation

Build the heap and top-K code above in a TypeScript file. Then prove it works on the edge cases.

1. Create a file `topk.ts`. Paste the `MinHeap` class and `topKSymbols`.
2. Write `const trades` with at least six trades. Use four symbols. Two of the trades must tie on quantity.
3. Call `topKSymbols(trades, 2)`. Check the output by hand. Write the expected value in a comment first.
4. Call it with `k = 0`. Then call it with `k` larger than the number of symbols. Then call it with an empty array. Each call must return without throwing an error.
5. Sort `[10, 9, 100]` with the default `.sort()`. Then sort it with `(a, b) => a - b`. Note the difference in your file.
6. Open the in-app [challenges](#/challenges) page. Solve one heap or top-K problem in the browser. Use the same seven steps. Say each step in a comment.

Expected result: the top-K function returns the right symbols in descending order for every case. The sort demo shows the lexicographic trap (sorting as text, in word order).

Evidence to keep: the `topk.ts` file with the expected values in comments. Also keep the output of each run, pasted under it.

## Common mistakes

- **Skipping clarification.** Writing code before you ask about duplicates or ties. Ask two questions first. Write them down.
- **Default `.sort()` on numbers.** It compares values as text, so `[10, 9, 100]` becomes `[10, 100, 9]`. Always pass a numeric comparator.
- **Changing the input with `sort`.** It changes the caller's array. Copy first with `[...arr]`, unless the problem allows changes to the input.
- **Using `Math.floor` for negative division.** `Math.floor(-7 / 2)` is -4. `Math.trunc(-7 / 2)` is -3. Pick the one the problem means, and say so.
- **Recursive DFS on a long chain.** A depth-first search (DFS) that calls itself for each node can fail on a long chain. A chain of 100,000 nodes overflows the call stack in V8, the JavaScript engine. Use an explicit stack, and say why.
- **Forgetting to delete zero counts in a sliding window.** The map keeps a key with count 0, so `map.size` is wrong. Delete the key when its count reaches zero.

## What you can skip

- **Segment trees and advanced dynamic programming.** They appear in competitive programming. They are rare in data platform rounds, and they take many hours to learn. Use the ten patterns instead.
- **Advanced graph algorithms (Dijkstra with decrease-key, max flow).** Know BFS and topological sort. They cover the realistic dependency and pipeline questions.
- **Language trivia about V8 internals.** Know that the call-stack limit exists and how to avoid it. Do not study engine internals.
- **Problem memorisation.** Ten patterns with their triggers beat two hundred solved problems. You cannot recognise those problems on a new prompt.

## References

- [MDN: Array.prototype.sort](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/sort)
- [MDN: Map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map)
- [MDN: BigInt](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt)
- [TypeScript documentation](https://www.typescriptlang.org/docs/)
- [Node.js documentation](https://nodejs.org/docs/latest/api/)
- [PostgreSQL documentation: Window functions](https://www.postgresql.org/docs/current/tutorial-window.html)
