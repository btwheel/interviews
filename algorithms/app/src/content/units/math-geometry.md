## The idea in one minute

Many interview problems are about numbers or about a grid, and they have a neat mathematical core. Some examples:

- "Largest tile that fits both sides" is a **greatest common divisor** (gcd) question.
- "How many primes below a million" is a **sieve** question, not a loop of trial divisions.
- "Rotate the picture" is a **matrix layer** question: each ring of cells moves as a unit.
- "Are these three points on one line" is a **slope** question, and the slope must be exact.

The brute force is usually a loop that checks every number or every pair. The math idea removes most of the work: a shortcut that does not need to test each candidate. Learn the four core tools below and recognise the pattern; the code is short once you see the idea.

> **Overflow and precision.** A product of two 10⁹ numbers is 10¹⁸, which is past JavaScript's exact range (2⁵³ is about 9 × 10¹⁵). Use BigInt, a string, or modular arithmetic when the answer can be that large. Say so out loud in the interview.

## How it works: Euclid's gcd

The gcd of two numbers does not change if you replace the larger one by its remainder after division by the smaller one:

```text
gcd(48, 18)
  = gcd(18, 48 mod 18) = gcd(18, 12)
  = gcd(12, 18 mod 12) = gcd(12, 6)
  = gcd(6, 12 mod 6)   = gcd(6, 0)
  = 6
```

When the second number is 0, the first is the gcd. Each step at least halves one of the numbers every two steps, so the cost is O(log min(a, b)). The same loop gives the gcd of negative numbers in Python if you take the absolute value at the end.

```js
const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b))
```

Uses: reduce a fraction (divide dx and dy by gcd), find the largest tile that divides a rectangle, find the period of a string (the gcd of two lengths).

## How it works: the sieve

To find all primes below n, start with every number marked as possibly prime. For each prime p in increasing order, mark p·p, p·p + p, p·p + 2p and so on as composite. Whatever is still unmarked is prime.

```text
n = 20. Start with 2..19 all unmarked.
p = 2 marks  4, 6, 8, 10, 12, 14, 16, 18
p = 3 marks  9, 12, 15, 18
p = 4 is already marked, skip it
p = 5 would start at 25, which is past n, so the loop stops

unmarked left: 2, 3, 5, 7, 11, 13, 17, 19  -> 8 primes
```

Why start at p·p? Every smaller multiple of p, such as 3·p, has a smaller prime factor, which already marked it. Why stop at sqrt(n)? A composite c has a prime factor at most sqrt(c), so the marking by primes up to sqrt(n) covers every composite below n.

```js
const composite = new Uint8Array(n)
for (let i = 2; i * i < n; i++)
  if (!composite[i]) for (let j = i * i; j < n; j += i) composite[j] = 1
```

The cost is the sum of n/p over primes p, which is O(n log log n). For n = 10⁶ that is well under a second in both languages.

## How it works: matrix layers and spirals

A square matrix is a set of nested rings. The outer ring has 4n - 4 cells; removing it gives a smaller matrix with the same centre. Rotation and spiral traversal both process one ring at a time.

```text
rotate, clockwise, one ring (top row becomes right column):

 1 2 3          7 4 1
 4 5 6   -->    8 5 2
 7 8 9          9 6 3

transpose (swap across the diagonal), then reverse each row:

 1 2 3   transpose  1 4 7   reverse rows  7 4 1
 4 5 6   -------->  2 5 8   ------------> 8 5 2
 7 8 9              3 6 9                 9 6 3
```

For the spiral, keep four edges (top, bottom, left, right), walk each edge, and move that edge inward. Check that the rectangle is still valid before the bottom and left walks, or you will repeat cells.

## Slopes and gcd normalisation

Two points define a line, and the direction from one point to another is `(dx, dy)`. Two directions point along the same line when they are multiples of each other. Dividing by the gcd gives one canonical direction:

```text
(2, 4)  gcd 2  -> (1, 2)
(-3, 6) gcd 3  -> (-1, 2) -> sign fixed -> (1, -2)
(4, -2) gcd 2  -> (2, -1)   dx is already positive, key (2, -1)
```

Sign rule used in the solution: make dx positive, or if dx is 0 make dy positive. Then the same line always gets the same key. Never use a float slope as a map key: 1/3 and 2/6 can round to different values.

## Modular arithmetic

When an answer is huge, problems often ask for it modulo a prime such as 10⁹ + 7. Addition and multiplication commute with the modulus, so you can keep every intermediate result below it:

```js
const MOD = 1_000_000_007n   // BigInt for exact products
const mul = (a, b) => (a * b) % MOD
```

In Python, `pow(base, exp, MOD)` does fast modular exponentiation in one call. In JavaScript the product of two values below 10⁹ can reach 10¹⁸, so use BigInt for the multiply.

## Worked example: Max Points on a Line

Points: `(1,1), (2,2), (3,3), (1,2)`. Anchor `(1,1)`:

```text
to (2,2): dx=1, dy=1, gcd 1 -> key (1,1)   count (1,1) = 1
to (3,3): dx=2, dy=2, gcd 2 -> key (1,1)   count (1,1) = 2
to (1,2): dx=0, dy=1, gcd 1 -> key (0,1)   count (0,1) = 1
most = 2, so this anchor gives 2 + 1 = 3 points on a line
```

Repeat with each anchor and keep the largest. The answer is 3: the three points on `y = x`.

## Complexity cheat sheet

| Tool | Time | Space |
|---|---|---|
| gcd (Euclid) | O(log min(a, b)) | O(1) |
| Sieve up to n | O(n log log n) | O(n) |
| Rotate n × n matrix in place | O(n²) | O(1) |
| Spiral of m × n matrix | O(m · n) | O(1) besides output |
| Multiply two digit strings | O(m · n) | O(m + n) |
| Max points on a line | O(n² · log C) | O(n) |

## Common mistakes

- **Overflow.** Multiplying two numbers near 10⁹ in JavaScript is exact only up to 2⁵³. Use BigInt, or reduce modulo first.
- **Float slopes.** Use the reduced integer pair. Floating point makes equal slopes compare unequal.
- **Sieve starting at 2 for every prime.** Start at p·p, or the work grows far beyond n log log n.
- **Zero in gcd.** gcd(0, x) is x, not an error. Check the zero case in Euclid's loop.
- **Spiral edge crossing.** After one row or column is used, the bottom or left walk must be skipped.
- **Overwriting during the zero pass.** Record first, write second.
- **Leading zeros in digit strings.** Strip them at the end, but keep a single "0" when the product is zero.

## How to spot it in an interview

- "Largest size that divides both", "repeat pattern", "fraction in simplest form": gcd.
- "How many primes", "is n prime", "all divisors up to n": a sieve or sqrt(n) checks.
- "Rotate", "spiral", "layer by layer", "in place": ring-by-ring with four edges.
- "Points on the same line" or "collinear": normalised slope keys.
- "Very large number as a string", "modulo 10⁹ + 7": digit arithmetic or modular arithmetic.

## What to say while solving

1. "The brute force checks every candidate, which is O(n²) or worse. A math property should remove most of that."
2. "The key fact is that gcd(a, b) = gcd(b, a mod b), which gives the answer in O(log n) steps."
3. "I will keep numbers exact: integers or strings, and BigInt if the product can pass 2⁵³."
4. "For the grid, I peel one ring at a time, so each cell is touched once and the extra space is O(1)."
5. "Edge cases: zero, one row or column, negative numbers, duplicate points, and the largest value."
