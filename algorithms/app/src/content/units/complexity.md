## The idea in one minute

Big-O is a way to say how much work an algorithm does as its input gets bigger. You do not time the code on your laptop. You count the steps in terms of **n**, the size of the input, and keep only the part that grows fastest.

Why bother? A solution that is fine for 100 items can freeze the program at 10 million. Interviewers give you the size of the input in the problem constraints, and that size tells you which Big-O is acceptable. The whole skill is: count the work, drop the noise, compare with the constraint.

## How to count the work

Count the loop iterations and the basic operations inside them. A basic operation is a comparison, an assignment, an arithmetic step or an array index. Each one costs about the same, so we count them as one unit.

```js
function sumAll(nums) {
  let total = 0           // 1 step
  for (const x of nums) { // runs n times
    total += x            // 1 step per iteration
  }
  return total            // 1 step
}
// about n + 3 steps, so O(n)
```

The loop runs n times and does a constant amount of work each time. The fixed steps before and after the loop do not depend on n, so they disappear in the final answer.

## Dropping constants and lower terms

Big-O keeps only the shape of the growth. Two rules do most of the work:

1. **Drop constant factors.** 3n, n / 2 and 100n are all O(n). A faster machine changes the constant, not the shape.
2. **Drop lower-order terms.** n² + 50n + 1000 is O(n²). For large n the n² part dominates everything else.

```text
work = 3n² + 10n + 7

n = 10      300 + 100 + 7   = 407       the n² term is most of it
n = 1000    3,000,000 + ... ~ 3,010,007  the n² term is almost all of it
Big-O:      O(n²)
```

> **Note.** For small inputs a constant can matter a lot. An O(n) algorithm with a huge constant can lose to an O(n²) one on n = 5. Big-O answers "what happens as n grows", which is what interviews ask.

## The common classes

These are the classes you will meet in this app, from fastest to slowest.

| Class | Name | Example |
|---|---|---|
| O(1) | constant | read `arr[i]`, push onto a stack |
| O(log n) | logarithmic | binary search |
| O(n) | linear | one loop over the array |
| O(n log n) | linearithmic | good sorting (merge sort) |
| O(n²) | quadratic | two nested loops over the array |
| O(2ⁿ) | exponential | try every subset |
| O(n!) | factorial | try every ordering |

Growth for a few sizes shows why the names matter:

```text
n            10         1,000            1,000,000
log n        3          10               20
n            10         1,000            1,000,000
n log n      ~30        ~10,000          ~20,000,000
n²           100        1,000,000        1,000,000,000,000
2ⁿ           1,024      (has ~300 digits)   (never finishes)
n!           3,628,800  (has 2,568 digits)  (never finishes)
```

A rough rule for interviews: a modern machine runs somewhere around 10⁸ to 10⁹ simple steps per second. So an O(n²) loop is fine for n up to about 10⁴, and an O(n log n) or O(n) solution is needed for n around 10⁵ to 10⁶.

## Why log n shows up: halving

A logarithm counts how many times you can halve a number until you reach 1. For 1024 you can halve 10 times, so log₂ 1024 = 10.

```text
range size:  1024  512  256  128  64  32  16  8  4  2  1
steps:          0    1    2    3   4   5   6  7  8  9  10
```

Binary search throws away half of the remaining range on every step. That is why searching a sorted array of a million items takes about 20 steps. You will meet this properly in the Binary search unit. Log n appears wherever the input is cut in half again and again.

## Adding and multiplying loops

Work that runs one after another **adds**. Work nested inside other work **multiplies**.

```js
// Sequential: n + n steps, so O(n)
for (const x of nums) console.log(x)
for (const x of nums) console.log(x * 2)

// Nested: n * n steps, so O(n²)
for (let i = 0; i < n; i++) {
  for (let j = 0; j < n; j++) {
    total += nums[i] * nums[j]
  }
}

// Nested but the inner loop shrinks: n + (n-1) + ... + 1 = n(n+1)/2, still O(n²)
for (let i = 0; i < n; i++) {
  for (let j = i + 1; j < n; j++) {
    pairs++
  }
}
```

Watch out for the third case. The inner loop is shorter, but the total is still about n²/2, and dropping the 1/2 gives O(n²). Shrinking the inner loop is not enough to change the class.

## Space complexity and the call stack

Space complexity counts the extra memory an algorithm needs, not counting the input. A variable is O(1). An array of n new values is O(n).

Recursion uses space in a hidden way. Each call waits for the next one, so the computer keeps a **frame** for each call that is still running. That stack of frames is memory.

```text
countDown(3)        frame: n=3
  countDown(2)      frame: n=2
    countDown(1)    frame: n=1
      countDown(0)  frame: n=0   <- deepest point, 4 frames at once
```

A recursion n calls deep uses O(n) stack space, even if it creates no arrays. Languages have a limit on this stack. Python's default limit is 1000 frames, and a JavaScript engine stops at roughly ten thousand, so a recursion of depth 10⁵ crashes with "stack overflow".

## Amortized cost: dynamic arrays

Arrays in JavaScript and Python grow on their own. A `push` is usually just writing into a free slot, but when the array is full the runtime allocates a bigger block and copies everything over. That copy costs O(n) once in a while.

```text
capacity 4:  [a b c d]        push e -> full, copy 4 items, new capacity 8
             [a b c d e _ _ _]
             push f, g, h are plain writes (no copy)
```

If the capacity doubles each time, the copies are rare enough that the cost per push, averaged over many pushes, is constant. This is **amortized O(1)**. The expensive push is paid for by the cheap ones before it. Say "amortized O(1)" when you talk about array append, and keep the word "amortized" in the sentence.

## Best, average and worst case

The same algorithm can be fast on some inputs and slow on others. Name the case you are describing:

- **Best case**: the easiest input. Linear search finds the item at index 0 in O(1).
- **Average case**: a typical input, often with random data.
- **Worst case**: the hardest input. Linear search misses, so it reads all n items: O(n).

In interviews, Big-O without a qualifier usually means the worst case. Say so when the average is much better, as in hash map lookups.

## Worked example: counting the pairs

Take `[a, b, c, d]`, four items. Count every pair `i < j` with a nested loop and see how the count grows.

| i | j values | pairs counted |
|---|---|---|
| 0 | 1, 2, 3 | 3 |
| 1 | 2, 3 | 2 |
| 2 | 3 | 1 |
| 3 | none | 0 |

Total: 3 + 2 + 1 + 0 = 6 pairs. For n items the total is n(n-1)/2, which is about n²/2. Dropping the constant 1/2 gives O(n²).

Now double the input to 8 items. The pairs go from 6 to 28, about 4 times more. Doubling n made the work about 4 times bigger, which is the signature of a quadratic loop.

## Complexity cheat sheet

| Pattern | Time | Space |
|---|---|---|
| One loop over n items | O(n) | O(1) |
| Two nested loops over n items | O(n²) | O(1) |
| Halve the range each step | O(log n) | O(1) |
| Sort n items (merge sort) | O(n log n) | O(n) |
| Recursion n levels deep, one call each | O(n) | O(n) stack |
| Try every subset of n items | O(2ⁿ) | O(n) |

## Common mistakes

- **Keeping constants.** Writing O(2n) or O(n/2) in an answer. Write O(n).
- **Forgetting the hidden loop.** `arr.includes(x)` or `arr.indexOf(x)` inside a loop is a second loop: the whole thing is O(n²).
- **Ignoring the stack.** A recursive solution with depth n uses O(n) space even with no arrays.
- **Calling a shrinking loop O(n).** The inner loop of pair counting still gives O(n²).
- **Believing a fast machine fixes it.** A 2× faster computer does not turn O(n²) into O(n) for n = 10⁶.
- **Mixing up n and the value.** `for (let i = 1; i <= num; i++)` is O(num), and num can be much larger than the array length.

## How to spot it in an interview

- The constraint tells you the target. n ≤ 20: exponential may be fine. n ≤ 10³: O(n²) fine. n ≤ 10⁵: aim for O(n log n) or better. n ≤ 10⁹: you probably need O(log n) or O(1) math.
- Words such as "every pair", "every subarray" or "every permutation" hint at nested loops, and therefore at O(n²) or worse.
- Words such as "sorted", "halve", "search in a range" hint at O(log n).
- If the answer must be O(n) but the brute force is O(n²), look for a single pass that remembers what it saw. That is the hashing unit.

## What to say while solving

1. "Let me name n. The input has n items."
2. "The brute force checks every pair with two loops: O(n²) time, O(1) space."
3. "Can I remember what I have seen, so one pass is enough? A map makes each lookup O(1) on average, so the total is O(n) time and O(n) space."
4. "The constraint is n up to 10⁵, so O(n²) would be about 10¹⁰ steps, too slow. O(n) fits."
5. "Edge cases: empty input, one item, duplicates, negative values. The answer is O(n) time and O(n) extra space."
