import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'bit-manipulation',
  title: 'Bit manipulation',
  phase: 6,
  icon: 'bits',
  prereqs: ['complexity'],
  summary: 'Work on the binary digits of a number directly, with AND, OR, XOR and shifts, to cancel pairs, test flags and count bits in O(1) extra space.',
  why: 'Bit tricks turn some O(n) space answers into O(1) and make counting or flag questions one line. They also explain how sets of up to about 20 items are stored in dynamic programming, which the advanced DP unit uses.',
  outcomes: [
    'Read an integer as bits and predict the result of AND, OR, XOR, NOT and the shifts on a small example.',
    'Use x & (x - 1) to clear the lowest set bit and x & -x to isolate it, and say when each is useful.',
    'Explain why XOR cancels a number that appears twice, and extend the idea to numbers that appear three times.',
    'Write the same bit logic in JavaScript (32-bit signed) and Python (unbounded), and mask or convert where the two disagree.',
  ],
  signals: [
    '"Every element appears twice except one": XOR of everything.',
    '"Count the 1 bits" or "is it a power of two": x & (x - 1).',
    '"Operations without + or -": a loop of XOR for the sum and AND shifted left for the carry.',
    '"Set, clear or test a flag" or "subsets of a small set": a bitmask.',
    '"Reverse or flip the bits of a 32-bit number": shift one bit at a time and mind the sign.',
  ],
  terms: [
    { term: 'Bit', tr: 'Bit', meaning: 'A binary digit, 0 or 1. Bit 0 is the rightmost, worth 1; bit i is worth 2ⁱ.' },
    { term: 'Two\'s complement', tr: 'İki tümleyen', meaning: 'The way computers store negative integers. -x is the bitwise NOT of x plus 1, so the leading bit is the sign.' },
    { term: 'XOR', tr: 'Özel VEYA (XOR)', meaning: 'Exclusive or: 1 when the two bits differ. x XOR x is 0 and x XOR 0 is x, so pairs cancel.' },
    { term: 'Bit shift', tr: 'Bit kaydırma', meaning: 'Move every bit left (x << k, times 2ᵏ) or right (x >> k, divide by 2ᵏ and round down).' },
    { term: 'Mask', tr: 'Maske', meaning: 'A number used with AND to keep or clear chosen bits. 1 << i is a mask with only bit i set.' },
    { term: 'Lowest set bit', tr: 'En düşük set bit', meaning: 'The rightmost 1 bit of a number. x & -x isolates it, and x & (x - 1) removes it.' },
    { term: 'Popcount', tr: 'Popcount (1 bit sayısı)', meaning: 'The number of 1 bits in a number, also called the Hamming weight.' },
    { term: 'Sign bit', tr: 'İşaret biti', meaning: 'The highest bit of a 32-bit integer. It is 1 for negative numbers in two\'s complement.' },
  ],
  template: {
    title: 'Bit tricks',
    js: String.raw`n &= n - 1          // clear the lowest set bit
const low = n & -n     // isolate the lowest set bit
n ^= 1 << i           // toggle bit i
const on = (n >> i) & 1 // read bit i
const unsigned = n >>> 0 // view a 32-bit result as unsigned

// Pair cancellation: XOR everything
let x = 0
for (const v of nums) x ^= v`,
    py: String.raw`n &= n - 1           # clear the lowest set bit
low = n & -n           # isolate the lowest set bit
n ^= 1 << i            # toggle bit i
on = (n >> i) & 1      # read bit i
unsigned = n & 0xFFFFFFFF  # view a 32-bit result as unsigned

# Pair cancellation: XOR everything
x = 0
for v in nums:
    x ^= v`,
  },
  complexity: [
    { op: 'AND, OR, XOR, NOT, one bit operation', time: 'O(1)', space: 'O(1)' },
    { op: 'Shift by k bits', time: 'O(1)', space: 'O(1)' },
    { op: 'Count 1 bits by clearing the lowest bit', time: 'O(number of 1 bits)', space: 'O(1)' },
    { op: 'XOR every element of an array', time: 'O(n)', space: 'O(1)' },
    { op: 'Reverse a 32-bit number bit by bit', time: 'O(32)', space: 'O(1)' },
    { op: 'Count bits for every value 0..n (DP on the top bit)', time: 'O(n)', space: 'O(n)' },
  ],
  resources: [
    { kind: 'docs', title: 'Bitwise operators', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Bitwise_XOR', source: 'MDN', why: 'Exactly how JavaScript converts operands to 32-bit integers, and why >>> gives an unsigned result.', minutes: 8 },
    { kind: 'docs', title: 'Bitwise operations on integer types', url: 'https://docs.python.org/3/library/stdtypes.html#bitwise-operations-on-integer-types', source: 'Python docs', why: 'Python ints have no fixed width, so masking with 0xFFFFFFFF is how you match a 32-bit answer.', minutes: 8 },
    { kind: 'article', title: 'Bitwise algorithms', url: 'https://www.geeksforgeeks.org/bitwise-algorithms/', source: 'GeeksforGeeks', why: 'Short articles on the common tricks (clearing bits, counting set bits, XOR tricks), with worked examples.', minutes: 15 },
    { kind: 'interactive', title: 'VisuAlgo', url: 'https://visualgo.net/en', source: 'VisuAlgo', why: 'Visual lessons on binary representation and recursion; a good way to check your bit traces.', minutes: 10 },
    { kind: 'article', title: 'Problem roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'The bit manipulation section groups the easy problems so you can practise each trick in turn.', minutes: 5 },
  ],
  problems: [
    {
      id: 'single-number',
      title: 'Single Number',
      difficulty: 'easy',
      pattern: 'XOR cancels pairs',
      source: { site: 'LeetCode', slug: 'single-number' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given a non-empty array of integers `nums`, every element appears twice except for one. Find that single one.\n\nYou must use linear time and constant extra space.\n\n**Example:** `nums = [4,1,2,1,2]` returns `4`.\n\n**Constraints:** `1 <= nums.length <= 3 * 10⁴`, and each value fits in a 32-bit signed integer.',
      fn: 'singleNumber',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[2, 2, 1]], expected: 1, note: 'example' },
        { args: [[4, 1, 2, 1, 2]], expected: 4, note: 'example' },
        { args: [[1]], expected: 1, note: 'single item' },
        { args: [[-1, -1, 7]], expected: 7, note: 'negatives cancel too' },
        { args: [[0, 5, 0]], expected: 5, note: 'zero is a value like any other' },
        { args: [[-3, 8, 8, -3, 1000000, 1000000, 42]], expected: 42, note: 'several pairs and a large value' },
      ],
      hints: [
        'Two equal numbers XOR to zero, and zero XOR x is x. What does XOR of the whole array give you?',
        'XOR is order-free, so you can XOR every element in a single pass without storing anything.',
      ],
      solution: {
        js: String.raw`function singleNumber(nums) {
  let result = 0
  for (const x of nums) result ^= x
  return result
}`,
        py: String.raw`def singleNumber(nums):
    result = 0
    for x in nums:
        result ^= x
    return result`,
      },
      explanation: 'XOR has three useful laws: x XOR x = 0, x XOR 0 = x, and the order does not matter. So every number that appears twice cancels out, and only the single one remains. A hash set would also work in O(n) time but needs O(n) space; the problem asks for constant space. Negative numbers XOR the same way in both languages, because their bits are identical in two\'s complement.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'number-of-1-bits',
      title: 'Number of 1 Bits',
      difficulty: 'easy',
      pattern: 'Clear the lowest set bit',
      source: { site: 'LeetCode', slug: 'number-of-1-bits' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given a non-negative integer `n`, return the number of `1` bits in its binary form (also called the Hamming weight).\n\n**Example:** `n = 11` (binary `1011`) returns `3`.\n\n**Constraints:** `0 <= n <= 2³¹ - 1`.',
      fn: 'hammingWeight',
      params: [{ name: 'n', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [11], expected: 3, note: 'example: 1011' },
        { args: [128], expected: 1, note: 'a single bit' },
        { args: [0], expected: 0, note: 'no bits set' },
        { args: [255], expected: 8 },
        { args: [2147483645], expected: 30, note: 'all bits set except the lowest two bits of the 31 bit range' },
        { args: [1023], expected: 10 },
      ],
      hints: [
        'Testing each of the 32 bits with n & 1 and then shifting works, but there is a faster way.',
        'n & (n - 1) removes the lowest 1 bit of n. How many times can you do that before n is 0?',
      ],
      solution: {
        js: String.raw`function hammingWeight(n) {
  let count = 0
  while (n !== 0) {
    n &= n - 1
    count++
  }
  return count
}`,
        py: String.raw`def hammingWeight(n):
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count`,
      },
      explanation: 'Subtracting 1 flips the lowest 1 bit to 0 and the zeros below it to 1, so n AND (n - 1) clears exactly that bit. The loop runs once per 1 bit, not once per bit position. This is Brian Kernighan\'s method. The inputs here are non-negative, so JavaScript and Python behave the same; for a negative 32-bit input in JavaScript you would first apply >>> 0.',
      complexity: { time: 'O(number of 1 bits)', space: 'O(1)' },
    },
    {
      id: 'counting-bits',
      title: 'Counting Bits',
      difficulty: 'easy',
      pattern: 'DP on the top bit',
      source: { site: 'LeetCode', slug: 'counting-bits' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given an integer `n`, return an array `ans` of length `n + 1` where `ans[i]` is the number of 1 bits in the binary form of `i`, for every `i` from 0 to `n`.\n\n**Example:** `n = 5` returns `[0,1,1,2,1,2]`.\n\n**Constraints:** `0 <= n <= 10⁵`.',
      fn: 'countBits',
      params: [{ name: 'n', type: 'number' }],
      returns: 'number[]',
      tests: [
        { args: [5], expected: [0, 1, 1, 2, 1, 2], note: 'example' },
        { args: [2], expected: [0, 1, 1] },
        { args: [0], expected: [0], note: 'only zero' },
        { args: [1], expected: [0, 1] },
        { args: [8], expected: [0, 1, 1, 2, 1, 2, 2, 3, 1], note: 'the next power of two' },
        { args: [15], expected: [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4] },
      ],
      hints: [
        'Running popcount on every number costs about log n each. Can you reuse an earlier answer?',
        'Dropping the lowest bit of i gives i >> 1. That number has already been counted, so add back the lowest bit of i.',
      ],
      solution: {
        js: String.raw`function countBits(n) {
  const ans = new Array(n + 1).fill(0)
  for (let i = 1; i <= n; i++) ans[i] = ans[i >> 1] + (i & 1)
  return ans
}`,
        py: String.raw`def countBits(n):
    ans = [0] * (n + 1)
    for i in range(1, n + 1):
        ans[i] = ans[i >> 1] + (i & 1)
    return ans`,
      },
      explanation: 'i >> 1 is i with its lowest bit removed, and that number is smaller, so its count is already in the array. Then i has one more 1 bit exactly when its lowest bit is 1. Each value costs O(1), so the whole array takes O(n). The same idea gives an answer for every number in one pass.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'power-of-two',
      title: 'Power of Two',
      difficulty: 'easy',
      pattern: 'Single bit test',
      source: { site: 'LeetCode', slug: 'power-of-two' },
      statement: 'Given an integer `n`, return `true` if it is a power of two, meaning some integer `x` with `n = 2ˣ`. Return `false` otherwise.\n\n**Example:** `n = 16` returns `true`; `n = 3` returns `false`.\n\n**Constraints:** `-2³¹ <= n <= 2³¹ - 1`.',
      fn: 'isPowerOfTwo',
      params: [{ name: 'n', type: 'number' }],
      returns: 'boolean',
      tests: [
        { args: [1], expected: true, note: '2⁰' },
        { args: [16], expected: true, note: 'example' },
        { args: [3], expected: false },
        { args: [0], expected: false, note: 'zero is not a power of two' },
        { args: [-16], expected: false, note: 'negative numbers are never powers of two' },
        { args: [1073741824], expected: true, note: '2³⁰, the largest power of two that fits in 31 bits' },
        { args: [2147483647], expected: false, note: 'all bits set' },
      ],
      hints: [
        'A power of two has exactly one bit set. So clearing its lowest set bit leaves zero.',
        'Check n > 0 first, because negative numbers can also pass the bit test in JavaScript.',
      ],
      solution: {
        js: String.raw`function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0
}`,
        py: String.raw`def isPowerOfTwo(n):
    return n > 0 and (n & (n - 1)) == 0`,
      },
      explanation: 'A power of two is a single 1 followed by zeros, so n - 1 is all ones below that bit, and the AND is zero. The n > 0 test guards zero (0 - 1 = -1 AND 0 is 0, which would wrongly pass) and negative numbers. Without the guard the bit test alone is not enough.',
      complexity: { time: 'O(1)', space: 'O(1)' },
    },
    {
      id: 'reverse-bits',
      title: 'Reverse Bits',
      difficulty: 'easy',
      pattern: 'Shift one bit at a time',
      source: { site: 'LeetCode', slug: 'reverse-bits' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given a 32-bit unsigned integer `n`, reverse the order of its 32 bits and return the result as an unsigned integer. Bit 0 becomes bit 31, bit 1 becomes bit 30, and so on.\n\n**Example:** `n = 43261596` (binary `00000010100101000001111010011100`) returns `964176192` (binary `00111001011110000010100101000000`).\n\n**Constraints:** `0 <= n <= 2³¹ - 1`, so the input is a non-negative number in both languages.',
      fn: 'reverseBits',
      params: [{ name: 'n', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [43261596], expected: 964176192, note: 'example' },
        { args: [0], expected: 0 },
        { args: [1], expected: 2147483648, note: 'bit 0 goes to bit 31, so the result is negative as a signed int' },
        { args: [3], expected: 3221225472, note: 'bits 0 and 1 go to bits 31 and 30' },
        { args: [4], expected: 536870912, note: 'bit 2 goes to bit 29' },
        { args: [2147483647], expected: 4294967294, note: 'thirty-one ones become bits 1 to 31' },
      ],
      hints: [
        'Build the result from the input one bit at a time: take the lowest bit of n, shift it into the result, and shift n right.',
        'Do this 32 times. The result can reach 2³² - 1, which is outside the signed 32-bit range, so convert at the end.',
      ],
      solution: {
        js: String.raw`function reverseBits(n) {
  let result = 0
  for (let i = 0; i < 32; i++) {
    result = (result << 1) | (n & 1)
    n >>>= 1
  }
  return result >>> 0
}`,
        py: String.raw`def reverseBits(n):
    result = 0
    for _ in range(32):
        result = (result << 1) | (n & 1)
        n >>= 1
    return result`,
      },
      explanation: 'Each loop takes the lowest bit of n and appends it to the bottom of the result, then the result is shifted up to make room. After 32 rounds the first bit has travelled to the top. JavaScript stores the result as a signed 32-bit value, so the top bit can make it negative; the final >>> 0 shows the unsigned value. Python ints have no sign issue here, so the same loop returns the unsigned number directly.',
      complexity: { time: 'O(32)', space: 'O(1)' },
    },
    {
      id: 'missing-number-xor',
      title: 'Missing Number from a Range',
      difficulty: 'easy',
      pattern: 'XOR with the full range',
      source: { site: 'Classic' },
      statement: 'You are given an array `nums` of distinct integers. The numbers should be every integer from `start` up to `start + n`, where `n` is the length of `nums`. Exactly one of them is missing. Return the missing number.\n\nThis is a variant of LeetCode 268 (Missing Number). The numbers here start at `start` instead of 0, so the array is not always 0 to n.\n\n**Example:** `nums = [3,4,6,7]`, `start = 3` returns `5`.\n\n**Constraints:** `1 <= nums.length <= 10⁴`, values fit in a 32-bit signed integer.',
      fn: 'missingNumber',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'start', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[3, 4, 6, 7], 3], expected: 5, note: 'example: the range is 3 to 7' },
        { args: [[1, 2, 3], 1], expected: 4, note: 'the missing value is at the end' },
        { args: [[10], 10], expected: 11, note: 'one item, range 10 to 11' },
        { args: [[11], 10], expected: 10, note: 'one item, the missing one is the first' },
        { args: [[-3, -2, 0], -3], expected: -1, note: 'negative range' },
        { args: [[5, 7, 6, 9, 8, 11, 10], 5], expected: 12, note: 'the range 5 to 12 without 12' },
        { args: [[0, 1, 2, 4, 5, 6], 0], expected: 3 },
      ],
      hints: [
        'Pairs of equal numbers cancel with XOR. If you XOR every number in the array with every number of the full range, only the missing one is left.',
        'The full range is start through start + n, which is n + 1 numbers. Walk it with a loop and XOR each value in.',
      ],
      solution: {
        js: String.raw`function missingNumber(nums, start) {
  let x = 0
  for (const v of nums) x ^= v
  for (let v = start; v <= start + nums.length; v++) x ^= v
  return x
}`,
        py: String.raw`def missingNumber(nums, start):
    x = 0
    for v in nums:
        x ^= v
    for v in range(start, start + len(nums) + 1):
        x ^= v
    return x`,
      },
      explanation: 'Each value that is present shows up twice in the combined XOR: once in the array and once in the range. Those pairs cancel, and the missing value shows up only once in the range, so it is the only one left. Sorting or summing the numbers also works (sum the range and subtract the sum of nums), but summing can overflow in other languages; XOR never grows. The order of the array does not matter, unlike the index-based trick for LeetCode 268.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'single-number-ii',
      title: 'Single Number II',
      difficulty: 'medium',
      pattern: 'Bit counting modulo 3',
      source: { site: 'LeetCode', slug: 'single-number-ii' },
      lists: [],
      statement: 'Given an integer array `nums`, every element appears three times except one, which appears exactly once. Return that single element.\n\nYou must use linear time and constant extra space.\n\n**Example:** `nums = [2,2,3,2]` returns `3`.\n\n**Constraints:** `1 <= nums.length <= 3 * 10⁴`, and values fit in a 32-bit signed integer.',
      fn: 'singleNumber',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[2, 2, 3, 2]], expected: 3, note: 'example' },
        { args: [[0, 1, 0, 1, 0, 1, 99]], expected: 99, note: 'example' },
        { args: [[7]], expected: 7, note: 'single item' },
        { args: [[-2, -2, -2, 5]], expected: 5, note: 'negative values triple' },
        { args: [[-4, -4, -4, -9, -9, -9, 1]], expected: 1, note: 'two negative triples' },
        { args: [[2147483640, 2147483640, 2147483640, -7]], expected: -7, note: 'large values near the 32-bit limit' },
      ],
      hints: [
        'Count, for each bit position, how many numbers have that bit set. For the answer, that count is 1 mod 3 for every bit set in the single number.',
        'Track two masks: ones holds bits seen once (mod 3), twos holds bits seen twice. Update both with XOR and AND-NOT, and mind their order.',
      ],
      solution: {
        js: String.raw`function singleNumber(nums) {
  let ones = 0
  let twos = 0
  for (const x of nums) {
    ones = (ones ^ x) & ~twos
    twos = (twos ^ x) & ~ones
  }
  return ones
}`,
        py: String.raw`def singleNumber(nums):
    ones = 0
    twos = 0
    for x in nums:
        ones = (ones ^ x) & ~twos
        twos = (twos ^ x) & ~ones
    return ones`,
      },
      explanation: 'For each bit, the state is "seen 0, 1 or 2 times, mod 3", which needs two bits, ones and twos. A bit that is seen three times is cleared from both masks. The update order matters: ones is updated before twos uses it. Negative inputs are fine in both languages because the operations keep the sign bits consistent, so the result matches the 32-bit answer. A simpler method is to count each bit over 32 positions and reduce mod 3, which is also O(n) time with O(1) space.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'sum-of-two-integers',
      title: 'Sum of Two Integers',
      difficulty: 'medium',
      pattern: 'Addition with XOR and carry',
      source: { site: 'LeetCode', slug: 'sum-of-two-integers' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Given two integers `a` and `b`, return their sum. You may not use the `+` or `-` operators.\n\nIn JavaScript, results follow 32-bit signed arithmetic, so an overflow wraps around. Python gives the same answer when the result fits in 32 bits.\n\n**Example:** `a = 1, b = 2` returns `3`.\n\n**Constraints:** `-1000 <= a, b <= 1000` in the original problem. The tests here also include a wrap-around case.',
      fn: 'getSum',
      params: [{ name: 'a', type: 'number' }, { name: 'b', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [1, 2], expected: 3, note: 'example' },
        { args: [2, 3], expected: 5 },
        { args: [-2, 3], expected: 1, note: 'negative operand' },
        { args: [-1, -1], expected: -2, note: 'two negatives' },
        { args: [1000, -1000], expected: 0 },
        { args: [123456, 654321], expected: 777777 },
        { args: [2147483647, 1], expected: -2147483648, note: 'wraps around like a 32-bit int in both languages' },
      ],
      hints: [
        'Adding two bits without carry is XOR. The carry is AND, moved one place to the left.',
        'Repeat: sum = a XOR b, carry = (a AND b) << 1, then a = sum, b = carry, until the carry is 0.',
      ],
      solution: {
        js: String.raw`function getSum(a, b) {
  while (b !== 0) {
    const carry = (a & b) << 1
    a = a ^ b
    b = carry
  }
  return a
}`,
        py: String.raw`def getSum(a, b):
    mask = 0xFFFFFFFF
    a &= mask
    b &= mask
    while b:
        a, b = (a ^ b) & mask, ((a & b) << 1) & mask
    return a if a <= 0x7FFFFFFF else ~(a ^ mask)`,
      },
      explanation: 'XOR adds bits and ignores carries, and AND finds the places where a carry is made. Shifting the carry left and repeating moves it up one position per round, so after at most 32 rounds it is gone. Python needs more code because its ints never overflow: it masks to 32 bits, runs the same loop, and converts the top bit back into a negative number. The JavaScript version needs none of that, because its << and ^ already work on 32-bit values.',
      complexity: { time: 'O(1), at most 32 rounds', space: 'O(1)' },
    },
    {
      id: 'reverse-integer',
      title: 'Reverse Integer',
      difficulty: 'medium',
      pattern: 'Digits with a 32-bit overflow check',
      source: { site: 'LeetCode', slug: 'reverse-integer' },
      statement: 'Given a signed 32-bit integer `x`, reverse its decimal digits and keep the sign. If the reversed value is outside the signed 32-bit range (from -2³¹ to 2³¹ - 1), return 0.\n\nThis is the LeetCode version. The overflow check is the part that matches the bit-level limits of this unit.\n\n**Example:** `x = 123` returns `321`; `x = -123` returns `-321`; `x = 120` returns `21`.\n\n**Constraints:** `-2³¹ <= x <= 2³¹ - 1`.',
      fn: 'reverse',
      params: [{ name: 'x', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [123], expected: 321, note: 'example' },
        { args: [-123], expected: -321, note: 'the sign stays' },
        { args: [120], expected: 21, note: 'the trailing zero disappears' },
        { args: [0], expected: 0 },
        { args: [1534236469], expected: 0, note: 'the reverse is 9646324351, which overflows' },
        { args: [-2147483648], expected: 0, note: 'the reverse is outside the range' },
      ],
      hints: [
        'Peel off the last digit with % 10 and build the answer with * 10 plus the digit.',
        'Check the range before you return. In JavaScript, numbers are exact up to 2⁵³, so the check is safe; in Python, check the same bounds.',
      ],
      solution: {
        js: String.raw`function reverse(x) {
  const sign = x < 0 ? -1 : 1
  let n = Math.abs(x)
  let out = 0
  while (n > 0) {
    out = out * 10 + (n % 10)
    n = Math.floor(n / 10)
  }
  out *= sign
  return out > 2147483647 || out < -2147483648 ? 0 : out
}`,
        py: String.raw`def reverse(x):
    sign = -1 if x < 0 else 1
    out = sign * int(str(abs(x))[::-1])
    return out if -2147483648 <= out <= 2147483647 else 0`,
      },
      explanation: 'Work on the absolute value and put the sign back at the end, which avoids the % quirks of negative numbers. The reversed number can be as large as about 10¹⁰, which does not fit in 32 bits, so the bounds are checked after reversing rather than during. JavaScript numbers stay exact at this size; Python uses unbounded integers, so it needs the explicit check to match. Note that 2³¹ is not allowed as a reversed result, so the test for -2147483648 must return 0.',
      complexity: { time: 'O(number of digits)', space: 'O(1)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Hamming Distance', slug: 'hamming-distance', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Power of Four', slug: 'power-of-four', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Number Complement', slug: 'number-complement', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Find the Difference', slug: 'find-the-difference', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Single Number III', slug: 'single-number-iii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Bitwise AND of Numbers Range', slug: 'bitwise-and-of-numbers-range', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Total Hamming Distance', slug: 'total-hamming-distance', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Maximum XOR of Two Numbers in an Array', slug: 'maximum-xor-of-two-numbers-in-an-array', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Divide Two Integers', slug: 'divide-two-integers', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Gray Code', slug: 'gray-code', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Maximum Product of Word Lengths', slug: 'maximum-product-of-word-lengths', difficulty: 'medium' },
    { site: 'LeetCode', title: 'XOR Queries of a Subarray', slug: 'xor-queries-of-a-subarray', difficulty: 'medium' },
  ],
  quiz: [
    { q: 'What is 6 XOR 6 XOR 9?', options: ['0', '6', '9', '21'], answer: 2, explain: 'Equal pairs cancel: 6 XOR 6 is 0, and 0 XOR 9 is 9.' },
    { q: 'What does n & (n - 1) do?', options: ['Doubles n', 'Clears the lowest set bit of n', 'Counts the bits of n', 'Flips all bits'], answer: 1, explain: 'Subtracting 1 turns the lowest 1 bit into 0 and sets the bits below it. The AND then clears just that bit.' },
    { q: 'Why does the reverse-bits solution end with >>> 0 in JavaScript?', options: ['To round the number', 'To turn the signed 32-bit result into an unsigned number', 'To remove leading zeros', 'Because >>> is faster'], answer: 1, explain: 'JavaScript bit operators return signed 32-bit values. A result with bit 31 set looks negative until >>> 0 reads it as unsigned.' },
    { q: 'In Sum of Two Integers, what does (a AND b) << 1 represent?', options: ['The XOR of a and b', 'The carries from adding a and b, moved to the next position', 'The average of a and b', 'The bits both numbers lack'], answer: 1, explain: 'Where both bits are 1, a carry is produced, and it belongs one position higher.' },
    { q: 'Why is an index-based XOR not enough for the missing number in an unsorted array?', options: ['XOR is not associative', 'Without sorting, you cannot pair each value with the right index, so you XOR the values and the range directly', 'The array is too long', 'XOR returns a boolean'], answer: 1, explain: 'The missing-number-xor solution XORs the array values with the full range of values, which needs no order.' },
    { q: 'In Python, why must Sum of Two Integers mask with 0xFFFFFFFF?', options: ['Python is slow', 'Python ints do not wrap, so the loop would never see the carry drop out of 32 bits', 'It makes the answer odd', 'Python has no XOR'], answer: 1, explain: 'In JavaScript the 32-bit wrap happens automatically. Python needs an explicit mask to imitate it.' },
  ],
}
