## The idea in one minute

A computer stores every integer as a row of binary digits (bits). Each bit is worth a power of two. The number 13 is `1101`: bits 0, 2 and 3 are set, and 8 + 4 + 1 = 13.

Bit manipulation means working on those digits directly with a few fast operators. Many interview questions ask for a set, a count or a pairing, and the usual answer uses a hash set or an array of O(n) extra space. A bit trick often does the same job in O(1) space, and the code is short. The price is that you must reason carefully about what the bits do.

> **Two languages, two integer types.** JavaScript bit operators convert numbers to 32-bit signed integers. Python integers have no fixed width. Most answers match in both languages, but a result that does not fit in 32 bits, or a negative input, can differ. Check this for every problem.

## How it works: the operators

Here are the operators on single bits. Read each column as a truth table.

```text
a  b | a&b  a|b  a^b
0  0 |  0    0    0
0  1 |  0    1    1
1  0 |  0    1    1
1  1 |  1    1    0

NOT flips every bit:      ~5 = -6      (5 = 0101, ~5 = ...11111010)
left shift  x << k:       multiply by 2ᵏ  (5 << 1 = 10 = 1010)
right shift x >> k:       divide by 2ᵏ, round down  (5 >> 1 = 2 = 10)
unsigned right shift:     x >>> k  treats x as 32 bits with no sign  (-1 >>> 0 = 4294967295)
```

Two laws do most of the work:

```text
x ^ x = 0       pairs cancel
x ^ 0 = x       zero is the identity
```

Plus the order does not matter: `a ^ b ^ a = b`.

## Two's complement: why -x is NOT then +1

Computers store a negative number as the bitwise NOT of its size, plus 1. In 8 bits:

```text
  5 =  0000 0101
 -5 =  1111 1011   (NOT of 5 is 1111 1010, plus 1)
```

The leading bit is the **sign bit**. Adding a number and its negative gives 0 with the carry dropped. This is why `x & -x` works: `-x` flips all the bits above the lowest 1 bit, so the AND keeps only that bit.

```text
x     = 0110 1000   (104)
-x    = 1001 1000
x & -x = 0000 1000   (8, the lowest set bit of 104)
```

## Trick 1: clear the lowest set bit

`n & (n - 1)` removes the lowest 1 bit. Subtracting 1 flips the lowest 1 to 0 and turns the zeros below it into 1s. The AND then keeps everything except that bit.

```text
n      = 1 0 1 1 0 0 0   (88)
n - 1  = 1 0 1 0 1 1 1   (87)
n & (n-1) = 1 0 1 0 0 0 0   (80)  the lowest 1 is gone
```

Repeat until n is 0 to count the 1 bits. Each loop removes one bit, so the work is the number of 1 bits, not the number of positions.

## Trick 2: XOR cancels pairs

Because `x ^ x = 0`, XOR-ing every element leaves only the element that does not repeat:

```text
nums = [4, 1, 2, 1, 2]
4 ^ 1 ^ 2 ^ 1 ^ 2
= 4 ^ (1 ^ 1) ^ (2 ^ 2)
= 4 ^ 0 ^ 0 = 4
```

Single Number III (in the practice list) extends this to two singles by splitting the numbers with the lowest set bit of the total XOR.

## Trick 3: bitmasks as small sets

A bitmask holds a set of up to about 30 items in one integer. Bit i is 1 when item i is in the set:

```text
items {0, 2, 3} -> mask 1101 = 13
test item i:    (mask >> i) & 1
add item i:     mask | (1 << i)
remove item i:  mask & ~(1 << i)
toggle item i:  mask ^ (1 << i)
all items of n: (1 << n) - 1
```

The advanced DP unit uses this to enumerate subsets: there are 2ⁿ masks, one for each subset.

## Worked example: Sum of Two Integers, 2 + 3

Addition is XOR for the digits plus AND-shifted for the carries. Repeat until the carry is 0.

```text
a = 2 (0010), b = 3 (0011)

round  a         b          a ^ b (digit sum)   (a & b) << 1 (carry)
1      0010      0011       0001                0100
2      0001      0100       0101                0000   carry is 0, stop

answer a = 0101 = 5
```

Each round moves the carries one position up. With 32-bit values there are at most 32 rounds, so the loop is O(1).

## JavaScript and Python differences

| Situation | JavaScript | Python |
|---|---|---|
| Range of `&`, `|`, `^`, `<<` | 32-bit signed, wraps | unbounded, never wraps |
| Negative numbers | sign bit is bit 31 | infinite two's complement, sign extends |
| Unsigned view of a 32-bit result | `x >>> 0` | `x & 0xFFFFFFFF` |
| Shift by 32 or more | wraps the shift count mod 32 | works, makes a bigger number |

Rule for the interview: if the answer must fit in 32 bits, either keep the values in range, or mask in Python and convert back to signed. The problems in this unit mark the cases where the two languages could disagree.

## Complexity cheat sheet

| Operation | Time | Space |
|---|---|---|
| One AND, OR, XOR, NOT, shift | O(1) | O(1) |
| Count 1 bits by clearing the lowest bit | O(number of 1 bits) | O(1) |
| XOR all of an array | O(n) | O(1) |
| Reverse 32 bits one by one | O(32) | O(1) |
| Count bits for every value 0..n | O(n) | O(n) |

## Common mistakes

- **Using `>>` on a value that might be negative in JavaScript** when `>>>` was meant. `-8 >> 1` is -4, but `-8 >>> 1` is a huge positive number.
- **Forgetting the sign in `n & (n - 1)`.** For a power-of-two test, zero and negative numbers need a separate check.
- **Operator precedence.** In JavaScript and Python `a & b == c` does not mean `(a & b) == c`. Use parentheses around every bit operation.
- **Expecting a Python answer to wrap.** `2**31 - 1 + 1` is 2³¹ in Python, not an overflow.
- **Shifting by the bit width.** `1 << 32` is 1 in JavaScript (the shift count wraps), not 2³².
- **Reusing a mask across languages.** A 32-bit mask in Python must be masked again after each step if you want the JavaScript result.

## How to spot it in an interview

- "Every element appears twice except one" or "three times": XOR, or the ones/twos counter.
- "Count set bits", "is it a power of two", "how many bits differ": the clear-lowest-bit loop or XOR then popcount.
- "Add without +", or "compute without the operator": the carry loop.
- "Subsets of a small set" with n up to about 20: a bitmask over the items.
- "Reverse or swap bits of a fixed-width number": shift one bit at a time.

## What to say while solving

1. "I will work on the binary form of the numbers, which gives O(1) extra space."
2. "XOR cancels equal pairs, so I will XOR all values to get the unpaired one."
3. "Clearing the lowest set bit with n & (n - 1) lets me count bits in the number of set bits."
4. "The result must fit in 32 bits, so I will check the sign and mask in Python."
5. "This is O(n) time and O(1) space. The brute force would use a hash set and O(n) space."
6. "Edge cases: zero, negative numbers, values near the 32-bit limit, and single-element arrays."
