import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'math-geometry',
  title: 'Math and geometry',
  phase: 6,
  icon: 'calc',
  prereqs: ['arrays-strings'],
  summary: 'Use gcd, primes, base conversion and matrix layers to turn number and grid questions into short, exact loops.',
  why: 'Interviews often ask for a number or a grid answer with no library to help. Euclid\'s gcd, the sieve and matrix layers come back in later string, range and geometry problems, and the overflow habits here matter in every language.',
  outcomes: [
    'Compute gcd with Euclid\'s algorithm and use it to normalise a fraction, a slope or a string period.',
    'Count primes below n with a sieve, and explain why it is faster than trial division for many values.',
    'Rotate or spiral a matrix layer by layer, and update it in place with a clear order of writes.',
    'Avoid overflow and rounding bugs: keep exact integers, use BigInt or string arithmetic when the result is large.',
  ],
  signals: [
    '"Greatest common divisor" or "largest piece that divides both": Euclid\'s algorithm.',
    '"How many primes below n" or "is every number in a range prime": a sieve.',
    '"Rotate or spiral the grid": peel the outer layer, then go inward.',
    '"Points on one line" or "same slope": normalise the difference with the gcd.',
    '"Multiply or add very large numbers as strings": digit arithmetic from the right.',
  ],
  terms: [
    { term: 'GCD', tr: 'En büyük ortak bölen (EBOB)', meaning: 'The largest integer that divides both numbers. gcd(12, 18) is 6.' },
    { term: 'Euclid\'s algorithm', tr: 'Öklid algoritması', meaning: 'gcd(a, b) = gcd(b, a mod b), repeated until b is 0. Each step shrinks the numbers quickly.' },
    { term: 'Prime', tr: 'Asal sayı', meaning: 'An integer above 1 with no divisors other than 1 and itself.' },
    { term: 'Sieve of Eratosthenes', tr: 'Eratosthenes eleği', meaning: 'Mark multiples of each prime as composite. Unmarked numbers left over are prime.' },
    { term: 'Modular arithmetic', tr: 'Modüler aritmetik', meaning: 'Arithmetic that wraps around at a modulus m. Results are kept in 0 to m-1, often with m = 10⁹ + 7.' },
    { term: 'Slope', tr: 'Eğim', meaning: 'The change in y divided by the change in x between two points. Store it as a reduced pair (dy/g, dx/g) to avoid floating point.' },
    { term: 'Layer', tr: 'Katman', meaning: 'A ring of cells on the outside of a matrix. Rotating and spiral traversal both work one layer at a time.' },
    { term: 'In-place', tr: 'Yerinde', meaning: 'Changing the input without a second full copy of it. The extra space stays O(1) or small.' },
  ],
  template: {
    title: 'gcd, sieve and matrix layers',
    js: String.raw`const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b))

// Sieve: primes below n
const composite = new Uint8Array(n)
for (let i = 2; i * i < n; i++)
  if (!composite[i]) for (let j = i * i; j < n; j += i) composite[j] = 1

// Matrix: walk the rectangle by its four edges
let top = 0, bottom = m - 1, left = 0, right = n - 1
while (top <= bottom && left <= right) {
  // top row, right column, bottom row, left column, then shrink
}`,
    py: String.raw`def gcd(a, b):
    while b:
        a, b = b, a % b
    return abs(a)

# Sieve: primes below n
composite = bytearray(n)
for i in range(2, int(n ** 0.5) + 1):
    if not composite[i]:
        for j in range(i * i, n, i):
            composite[j] = 1

# Matrix: walk the rectangle by its four edges
top, bottom, left, right = 0, m - 1, 0, n - 1
while top <= bottom and left <= right:
    pass  # top row, right column, bottom row, left column, then shrink`,
  },
  complexity: [
    { op: 'gcd(a, b) with Euclid', time: 'O(log min(a, b))', space: 'O(1)' },
    { op: 'Sieve of Eratosthenes up to n', time: 'O(n log log n)', space: 'O(n)' },
    { op: 'Excel column title to number (length k)', time: 'O(k)', space: 'O(1)' },
    { op: 'Rotate an n by n matrix in place', time: 'O(n²)', space: 'O(1)' },
    { op: 'Spiral traversal of m by n', time: 'O(m · n)', space: 'O(1) extra besides the output' },
    { op: 'Max points on a line (n points, pairwise slopes)', time: 'O(n²·log C)', space: 'O(n)' },
  ],
  resources: [
    { kind: 'article', title: 'Euclid\'s algorithm', url: 'https://cp-algorithms.com/algebra/euclid-algorithm.html', source: 'CP-Algorithms', why: 'The gcd proof and the reason the number of steps is logarithmic.', minutes: 12 },
    { kind: 'article', title: 'Sieve of Eratosthenes', url: 'https://cp-algorithms.com/algebra/sieve-of-eratosthenes.html', source: 'CP-Algorithms', why: 'The sieve, its linear variant and why starting at i squared is safe.', minutes: 12 },
    { kind: 'article', title: 'Binary exponentiation', url: 'https://cp-algorithms.com/algebra/binary-exp.html', source: 'CP-Algorithms', why: 'Fast power and modular exponentiation, used when a number is too big to compute directly.', minutes: 10 },
    { kind: 'docs', title: 'Arbitrary precision with BigInt', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/BigInt', source: 'MDN', why: 'How JavaScript keeps exact integers past 2⁵³, and why BigInt cannot mix with Number.', minutes: 8 },
    { kind: 'article', title: 'Math problems for coding interviews', url: 'https://www.techinterviewhandbook.org/algorithms/math/', source: 'Tech Interview Handbook', why: 'Short list of number-theory and geometry patterns with the usual edge cases.', minutes: 10 },
  ],
  problems: [
    {
      id: 'excel-sheet-column-number',
      title: 'Excel Sheet Column Number',
      difficulty: 'easy',
      pattern: 'Base-26 conversion',
      source: { site: 'LeetCode', slug: 'excel-sheet-column-number' },
      statement: 'Given a string `s` that is an Excel column title, return the matching column number. `A` is 1, `B` is 2, through `Z` is 26, `AA` is 27, and so on. The title is read like a number written in base 26, but with letters 1 to 26 rather than 0 to 25.\n\n**Example:** `s = "AB"` returns `28`.\n\n**Constraints:** `1 <= s.length <= 7`, and `s` contains uppercase English letters only.',
      fn: 'titleToNumber',
      params: [{ name: 's', type: 'string' }],
      returns: 'number',
      tests: [
        { args: ['A'], expected: 1 },
        { args: ['AB'], expected: 28, note: 'example' },
        { args: ['BA'], expected: 53, note: 'the first letter has the bigger weight' },
        { args: ['ZY'], expected: 701 },
        { args: ['ZZ'], expected: 702, note: 'the last two-letter title' },
        { args: ['AAA'], expected: 703, note: 'the first three-letter title' },
      ],
      hints: [
        'Work like base 10 but with 26. Start at 0, and for each letter, multiply the result by 26 and add the letter\'s value.',
        'The value of a letter is its character code minus the code of A, plus 1. Subtract 64 from the code of an uppercase letter.',
      ],
      solution: {
        js: String.raw`function titleToNumber(s) {
  let result = 0
  for (const c of s) result = result * 26 + (c.charCodeAt(0) - 64)
  return result
}`,
        py: String.raw`def titleToNumber(s):
    result = 0
    for c in s:
        result = result * 26 + ord(c) - 64
    return result`,
      },
      explanation: 'The letters are digits in base 26, except that A is 1, not 0. Because there is no zero digit, the usual base conversion needs the digit values shifted by one, which is the job of the "+ 1" implicit in subtracting 64 from the code of A. The answer for 7 letters is at most about 8 billion, which is past 32 bits; JavaScript numbers are exact there, and Python ints are unbounded. The problem asks only for the column number, so no overflow check is needed for its constraints.',
      complexity: { time: 'O(k)', space: 'O(1)' },
    },
    {
      id: 'greatest-common-divisor-of-strings',
      title: 'Greatest Common Divisor of Strings',
      difficulty: 'easy',
      pattern: 'String period from gcd of lengths',
      source: { site: 'LeetCode', slug: 'greatest-common-divisor-of-strings' },
      statement: 'For two strings `str1` and `str2`, a string `x` is a divisor of both if each of them can be written as `x` repeated one or more times. Return the largest such `x`. If there is none, return an empty string.\n\n**Example:** `str1 = "ABCABC", str2 = "ABC"` returns `"ABC"`.\n\n**Constraints:** `1 <= str1.length, str2.length <= 1000`, and the letters are uppercase English letters.',
      fn: 'gcdOfStrings',
      params: [{ name: 'str1', type: 'string' }, { name: 'str2', type: 'string' }],
      returns: 'string',
      tests: [
        { args: ['ABCABC', 'ABC'], expected: 'ABC', note: 'example' },
        { args: ['ABABAB', 'ABAB'], expected: 'AB' },
        { args: ['LEET', 'CODE'], expected: '', note: 'no common divisor' },
        { args: ['AAAAAA', 'AAA'], expected: 'AAA' },
        { args: ['ABCDEF', 'ABC'], expected: '', note: 'not made of repeats of one string' },
        { args: ['A', 'A'], expected: 'A', note: 'equal single letters' },
        { args: ['ABAB', 'ABABABAB'], expected: 'ABAB', note: 'the longer string is a repeat of the shorter one twice' },
      ],
      hints: [
        'If x divides both strings, then str1 + str2 and str2 + str1 are equal. If they differ, there is no answer.',
        'Otherwise the answer has length gcd(len1, len2). Take that many characters from the front of str1.',
      ],
      solution: {
        js: String.raw`function gcdOfStrings(str1, str2) {
  if (str1 + str2 !== str2 + str1) return ''
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b))
  return str1.slice(0, gcd(str1.length, str2.length))
}`,
        py: String.raw`def gcdOfStrings(str1, str2):
    if str1 + str2 != str2 + str1:
        return ""

    def gcd(a, b):
        return a if b == 0 else gcd(b, a % b)

    return str1[:gcd(len(str1), len(str2))]`,
      },
      explanation: 'The concatenation test is the proof of the matching condition: str1 + str2 = str2 + str1 is exactly when both strings are powers of one common root. Once the strings share a root, the root length must divide both lengths, and the largest root is the one whose length is their gcd. This is an application of the gcd, not a string search, which is why it sits in the math unit.',
      complexity: { time: 'O(m + n)', space: 'O(m + n)' },
    },
    {
      id: 'count-primes',
      title: 'Count Primes',
      difficulty: 'medium',
      pattern: 'Sieve of Eratosthenes',
      source: { site: 'LeetCode', slug: 'count-primes' },
      lists: ['neetcode150'],
      statement: 'Given an integer `n`, return the number of prime numbers that are strictly less than `n`.\n\n**Example:** `n = 10` returns `4`, because the primes below 10 are 2, 3, 5 and 7.\n\n**Constraints:** `0 <= n <= 5 * 10⁶`.',
      fn: 'countPrimes',
      params: [{ name: 'n', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [10], expected: 4, note: 'example' },
        { args: [0], expected: 0 },
        { args: [1], expected: 0, note: 'no primes below 1' },
        { args: [2], expected: 0, note: '2 is not below 2' },
        { args: [3], expected: 1, note: 'only 2' },
        { args: [20], expected: 8 },
        { args: [100], expected: 25 },
        { args: [1000], expected: 168, note: 'a bigger range where the sieve pays off' },
      ],
      hints: [
        'Checking each number by trial division costs about sqrt(n) per number, which is too slow for 5 million.',
        'Start with every number marked prime. For each prime p, mark p*p, p*p+p, ... as not prime. Count what is left.',
      ],
      solution: {
        js: String.raw`function countPrimes(n) {
  if (n < 3) return 0
  const composite = new Uint8Array(n)
  let count = 0
  for (let i = 2; i < n; i++) {
    if (composite[i]) continue
    count++
    for (let j = i * i; j < n; j += i) composite[j] = 1
  }
  return count
}`,
        py: String.raw`def countPrimes(n):
    if n < 3:
        return 0
    composite = bytearray(n)
    count = 0
    for i in range(2, n):
        if composite[i]:
            continue
        count += 1
        for j in range(i * i, n, i):
            composite[j] = 1
    return count`,
      },
      explanation: 'When a number i is still unmarked, it is prime, and its multiples below i*i must already be marked by smaller primes. So marking can start at i*i, which is why the inner loop is so short for large i. The total work is the sum of n/p over primes p, which is O(n log log n). The n < 3 guard covers the empty and one-number cases, which would otherwise be counted by mistake. Using a byte array (Uint8Array or bytearray) keeps memory at one byte per number.',
      complexity: { time: 'O(n log log n)', space: 'O(n)' },
    },
    {
      id: 'rotate-image',
      title: 'Rotate Image',
      difficulty: 'medium',
      pattern: 'In-place matrix rotation',
      source: { site: 'LeetCode', slug: 'rotate-image' },
      lists: ['blind75', 'neetcode150', 'top150'],
      statement: 'You are given an `n × n` two-dimensional matrix. Rotate the image by 90 degrees clockwise. Do it **in place**: change `matrix` itself and return nothing.\n\n**Example:** `[[1,2,3],[4,5,6],[7,8,9]]` becomes `[[7,4,1],[8,5,2],[9,6,3]]`.\n\n**Constraints:** `1 <= n <= 20`, and values are between -1000 and 1000.',
      fn: 'rotateImage',
      params: [{ name: 'matrix', type: 'number[][]' }],
      returns: 'number[][]',
      inPlace: 0,
      tests: [
        { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [[7, 4, 1], [8, 5, 2], [9, 6, 3]], note: 'example' },
        { args: [[[5, 1, 9, 11], [2, 4, 8, 10], [13, 3, 6, 7], [15, 14, 12, 16]]], expected: [[15, 13, 2, 5], [14, 3, 4, 1], [12, 6, 8, 9], [16, 7, 10, 11]] },
        { args: [[[1]]], expected: [[1]], note: 'one cell' },
        { args: [[[1, 2], [3, 4]]], expected: [[3, 1], [4, 2]], note: 'two by two' },
        { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16]]], expected: [[13, 9, 5, 1], [14, 10, 6, 2], [15, 11, 7, 3], [16, 12, 8, 4]], note: 'four by four' },
        { args: [[[-1, 0], [2, -3]]], expected: [[2, -1], [-3, 0]], note: 'negative values' },
      ],
      hints: [
        'A clockwise rotation is the same as a transpose (rows become columns) followed by reversing each row.',
        'Transpose by swapping matrix[i][j] with matrix[j][i] for j greater than i. Only do the upper triangle, or each pair swaps twice.',
      ],
      solution: {
        js: String.raw`function rotateImage(matrix) {
  const n = matrix.length
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      [matrix[i][j], matrix[j][i]] = [matrix[j][i], matrix[i][j]]
    }
  }
  for (const row of matrix) row.reverse()
}`,
        py: String.raw`def rotateImage(matrix):
    n = len(matrix)
    for i in range(n):
        for j in range(i + 1, n):
            matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
    for row in matrix:
        row.reverse()`,
      },
      explanation: 'Clockwise rotation maps cell (i, j) to (j, n-1-i). Transposing gives (j, i), and reversing each row turns the column index into n-1-i, which is the same mapping. Both steps swap pairs inside the matrix, so no second matrix is needed. Swapping only the upper triangle keeps each pair swapped exactly once. The other common method rotates four cells at a time around each layer; it is also O(n²) and in place.',
      complexity: { time: 'O(n²)', space: 'O(1)' },
    },
    {
      id: 'spiral-matrix',
      title: 'Spiral Matrix',
      difficulty: 'medium',
      pattern: 'Shrinking boundaries',
      source: { site: 'LeetCode', slug: 'spiral-matrix' },
      lists: ['top150'],
      statement: 'Given an `m × n` matrix, return all of its elements in spiral order: left to right along the top row, then down the right column, then right to left along the bottom row, then up the left column, and then spiral inward.\n\n**Example:** `[[1,2,3],[4,5,6],[7,8,9]]` returns `[1,2,3,6,9,8,7,4,5]`.\n\n**Constraints:** `1 <= m, n <= 10`, and values are between -100 and 100.',
      fn: 'spiralOrder',
      params: [{ name: 'matrix', type: 'number[][]' }],
      returns: 'number[]',
      tests: [
        { args: [[[1, 2, 3], [4, 5, 6], [7, 8, 9]]], expected: [1, 2, 3, 6, 9, 8, 7, 4, 5], note: 'example' },
        { args: [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]]], expected: [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7] },
        { args: [[[1]]], expected: [1], note: 'one cell' },
        { args: [[[1, 2, 3, 4]]], expected: [1, 2, 3, 4], note: 'one row' },
        { args: [[[1], [2], [3]]], expected: [1, 2, 3], note: 'one column' },
        { args: [[[1, 2], [3, 4]]], expected: [1, 2, 4, 3] },
        { args: [[[7, 8], [9, 10], [11, 12], [13, 14]]], expected: [7, 8, 10, 12, 14, 13, 11, 9], note: 'more rows than columns' },
      ],
      hints: [
        'Keep four numbers: top, bottom, left and right. They mark the edges of the part you have not visited yet.',
        'Walk one edge, then move that edge inward by one. Check that the rectangle is still not empty before walking the next edge.',
      ],
      solution: {
        js: String.raw`function spiralOrder(matrix) {
  const out = []
  let top = 0
  let bottom = matrix.length - 1
  let left = 0
  let right = matrix[0].length - 1
  while (top <= bottom && left <= right) {
    for (let j = left; j <= right; j++) out.push(matrix[top][j])
    top++
    for (let i = top; i <= bottom; i++) out.push(matrix[i][right])
    right--
    if (top <= bottom) {
      for (let j = right; j >= left; j--) out.push(matrix[bottom][j])
      bottom--
    }
    if (left <= right) {
      for (let i = bottom; i >= top; i--) out.push(matrix[i][left])
      left++
    }
  }
  return out
}`,
        py: String.raw`def spiralOrder(matrix):
    out = []
    top, bottom = 0, len(matrix) - 1
    left, right = 0, len(matrix[0]) - 1
    while top <= bottom and left <= right:
        for j in range(left, right + 1):
            out.append(matrix[top][j])
        top += 1
        for i in range(top, bottom + 1):
            out.append(matrix[i][right])
        right -= 1
        if top <= bottom:
            for j in range(right, left - 1, -1):
                out.append(matrix[bottom][j])
            bottom -= 1
        if left <= right:
            for i in range(bottom, top - 1, -1):
                out.append(matrix[i][left])
            left += 1
    return out`,
      },
      explanation: 'Each pass of the loop walks four edges of the remaining rectangle and then shrinks it by one on each side. The checks before the bottom and left walks matter: after one row or one column is used up, the edges cross, and walking them again would repeat values. Each cell is visited once, so the time is O(m·n). The four boundaries are the only state needed.',
      complexity: { time: 'O(m · n)', space: 'O(1) extra besides the output' },
    },
    {
      id: 'set-matrix-zeroes',
      title: 'Set Matrix Zeroes',
      difficulty: 'medium',
      pattern: 'Mark rows and columns first',
      source: { site: 'LeetCode', slug: 'set-matrix-zeroes' },
      lists: ['top150'],
      statement: 'Given an `m × n` integer matrix, if an element is `0`, set its whole row and whole column to `0`. Do it **in place** on `matrix` and return nothing.\n\n**Example:** `[[1,1,1],[1,0,1],[1,1,1]]` becomes `[[1,0,1],[0,0,0],[1,0,1]]`.\n\n**Constraints:** `1 <= m, n <= 200`, and values fit in a 32-bit signed integer.',
      fn: 'setZeroes',
      params: [{ name: 'matrix', type: 'number[][]' }],
      returns: 'number[][]',
      inPlace: 0,
      tests: [
        { args: [[[1, 1, 1], [1, 0, 1], [1, 1, 1]]], expected: [[1, 0, 1], [0, 0, 0], [1, 0, 1]], note: 'example' },
        { args: [[[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]]], expected: [[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]], note: 'two zeros in the top row' },
        { args: [[[1]]], expected: [[1]], note: 'one non-zero cell' },
        { args: [[[0]]], expected: [[0]], note: 'one zero cell' },
        { args: [[[1, 2], [3, 4]]], expected: [[1, 2], [3, 4]], note: 'no zeros: nothing changes' },
        { args: [[[1, 0], [2, 3]]], expected: [[0, 0], [2, 0]], note: 'the zero clears row 0 and column 1 only' },
        { args: [[[-1, 0, 3]]], expected: [[0, 0, 0]], note: 'one row, negatives' },
      ],
      hints: [
        'If you zero a row while you scan, you will later see zeros that were not there at the start. Record the zero positions first.',
        'Keep one boolean array for rows and one for columns. Scan once to fill them, then scan again to write zeros.',
      ],
      solution: {
        js: String.raw`function setZeroes(matrix) {
  const m = matrix.length
  const n = matrix[0].length
  const rows = new Array(m).fill(false)
  const cols = new Array(n).fill(false)
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (matrix[i][j] === 0) {
        rows[i] = true
        cols[j] = true
      }
    }
  }
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      if (rows[i] || cols[j]) matrix[i][j] = 0
    }
  }
}`,
        py: String.raw`def setZeroes(matrix):
    m, n = len(matrix), len(matrix[0])
    rows = [False] * m
    cols = [False] * n
    for i in range(m):
        for j in range(n):
            if matrix[i][j] == 0:
                rows[i] = True
                cols[j] = True
    for i in range(m):
        for j in range(n):
            if rows[i] or cols[j]:
                matrix[i][j] = 0`,
      },
      explanation: 'The trap is writing zeros during the first scan: a zero written into a row makes that row look like it had a zero from the start, and the whole matrix fills with zeros. Two passes avoid that. The first pass records which rows and columns need zeros, the second writes them. This uses O(m + n) extra space. The follow-up asks for O(1) space, which is done by reusing the first row and column as the marks, but the two-array version is the one to write first.',
      complexity: { time: 'O(m · n)', space: 'O(m + n)' },
    },
    {
      id: 'multiply-strings',
      title: 'Multiply Strings',
      difficulty: 'medium',
      pattern: 'Digit-by-digit multiplication',
      source: { site: 'LeetCode', slug: 'multiply-strings' },
      lists: ['top150'],
      statement: 'Given two non-negative integers `num1` and `num2` as strings, return their product as a string. Do not convert the inputs to integers, and do not use a built-in big-number type.\n\n**Example:** `num1 = "123", num2 = "456"` returns `"56088"`.\n\n**Constraints:** the strings have 1 to 200 digits, contain only digits, and have no leading zeros except the number 0 itself.',
      fn: 'multiply',
      params: [{ name: 'num1', type: 'string' }, { name: 'num2', type: 'string' }],
      returns: 'string',
      tests: [
        { args: ['2', '3'], expected: '6' },
        { args: ['123', '456'], expected: '56088', note: 'example' },
        { args: ['0', '12345'], expected: '0', note: 'zero gives a single 0, not 00000' },
        { args: ['9133', '0'], expected: '0', note: 'zero on the right' },
        { args: ['999', '999'], expected: '998001', note: 'carries across all positions' },
        { args: ['1', '1'], expected: '1' },
        { args: ['1000', '1000'], expected: '1000000', note: 'many trailing zeros' },
      ],
      hints: [
        'Multiplying digit i of one number by digit j of the other lands in position i + j of the answer, counting from the right.',
        'Store the partial products in an array of length m + n, then carry from the right. The leading zero of the array is removed at the end.',
      ],
      solution: {
        js: String.raw`function multiply(num1, num2) {
  if (num1 === '0' || num2 === '0') return '0'
  const res = new Array(num1.length + num2.length).fill(0)
  for (let i = num1.length - 1; i >= 0; i--) {
    for (let j = num2.length - 1; j >= 0; j--) {
      const sum = res[i + j + 1] + Number(num1[i]) * Number(num2[j])
      res[i + j + 1] = sum % 10
      res[i + j] += Math.floor(sum / 10)
    }
  }
  let start = 0
  while (res[start] === 0) start++
  return res.slice(start).join('')
}`,
        py: String.raw`def multiply(num1, num2):
    if num1 == "0" or num2 == "0":
        return "0"
    res = [0] * (len(num1) + len(num2))
    for i in range(len(num1) - 1, -1, -1):
        for j in range(len(num2) - 1, -1, -1):
            total = res[i + j + 1] + int(num1[i]) * int(num2[j])
            res[i + j + 1] = total % 10
            res[i + j] += total // 10
    return "".join(map(str, res)).lstrip("0")`,
      },
      explanation: 'This is the schoolbook method done in a list. Position i + j + 1 receives the product of two digits, and the carry goes to position i + j, which is processed next. Because the product is never zero at this point, the first non-zero digit exists, so the strip loop stops. The inputs are short here, so O(m·n) is fine; an interview answer that converts to a big integer would be rejected.',
      complexity: { time: 'O(m · n)', space: 'O(m + n)' },
    },
    {
      id: 'detect-squares',
      title: 'Detect Squares',
      difficulty: 'medium',
      pattern: 'Count by diagonal corner',
      source: { site: 'LeetCode', slug: 'detect-squares' },
      statement: 'Design a class that stores points on a plane and counts axis-aligned squares that can be formed with a query point as one corner.\n\n- `add(point)` stores `point = [x, y]`. A point can be added more than once, and each copy counts separately.\n- `count(point)` returns the number of axis-aligned squares with positive area that have `point` as one corner and whose other three corners are already stored.\n\nThe class has no constructor arguments.\n\n**Example:** after adding `[3,10]`, `[11,2]` and `[3,2]`, `count([11,10])` returns `1`.\n\n**Constraints:** coordinates are between 0 and 1000, and there are at most 3000 calls in total.',
      kind: 'class',
      fn: 'DetectSquares',
      params: [],
      methods: [
        { name: 'add', params: [{ name: 'point', type: 'number[]' }], returns: 'void' },
        { name: 'count', params: [{ name: 'point', type: 'number[]' }], returns: 'number' },
      ],
      returns: 'any',
      tests: [
        { args: [['DetectSquares', 'add', 'add', 'add', 'count', 'count', 'add', 'count'], [[], [[3, 10]], [[11, 2]], [[3, 2]], [[11, 10]], [[14, 8]], [[11, 2]], [[11, 10]]]], expected: [null, null, null, null, 1, 0, null, 2], note: 'example, then a duplicate point counts twice' },
        { args: [['DetectSquares', 'count'], [[], [[0, 0]]]], expected: [null, 0], note: 'empty structure' },
        { args: [['DetectSquares', 'add', 'add', 'add', 'add', 'count', 'count', 'count'], [[], [[0, 0]], [[2, 2]], [[0, 2]], [[2, 0]], [[0, 0]], [[1, 1]], [[2, 2]]]], expected: [null, null, null, null, null, 1, 0, 1], note: 'the same square is counted from any corner' },
        { args: [['DetectSquares', 'add', 'add', 'add', 'count', 'count'], [[], [[1, 1]], [[1, 3]], [[3, 1]], [[3, 3]], [[1, 1]]]], expected: [null, null, null, null, 1, 0], note: 'the query point itself is not stored' },
        { args: [['DetectSquares', 'add', 'add', 'count'], [[], [[5, 5]], [[5, 5]], [[5, 5]]]], expected: [null, null, null, 0], note: 'a point with the same coordinates has no area' },
      ],
      hints: [
        'An axis-aligned square with corner q has a diagonal corner p where p differs from q in both x and y, by the same distance.',
        'For each stored point on that diagonal, the other two corners are (px, qy) and (qx, py). Multiply the three counts together.',
      ],
      solution: {
        js: String.raw`class DetectSquares {
  constructor() {
    this.freq = new Map()
  }
  add(point) {
    const key = point.join(',')
    this.freq.set(key, (this.freq.get(key) ?? 0) + 1)
  }
  count(point) {
    const [qx, qy] = point
    let total = 0
    for (const [key, c] of this.freq) {
      const [px, py] = key.split(',').map(Number)
      if (px === qx || py === qy || Math.abs(px - qx) !== Math.abs(py - qy)) continue
      total += c * (this.freq.get(px + ',' + qy) ?? 0) * (this.freq.get(qx + ',' + py) ?? 0)
    }
    return total
  }
}`,
        py: String.raw`class DetectSquares:
    def __init__(self):
        self.freq = {}

    def add(self, point):
        key = (point[0], point[1])
        self.freq[key] = self.freq.get(key, 0) + 1

    def count(self, point):
        qx, qy = point
        total = 0
        for (px, py), c in self.freq.items():
            if px == qx or py == qy or abs(px - qx) != abs(py - qy):
                continue
            total += c * self.freq.get((px, qy), 0) * self.freq.get((qx, py), 0)
        return total`,
      },
      explanation: 'A square is fixed by two opposite corners. So for a query q, every stored point p that is diagonal to q (equal distance in x and y, both different) fixes the square, and the other two corners are the other two points of that square. Their counts multiply, which is why duplicate points count separately. This scans all distinct stored points per query, which is fine at 3000 calls; a faster version groups stored points by row and column, but it is more code for the same answer.',
      complexity: { time: 'O(d) per count, d distinct points; O(1) per add', space: 'O(d)' },
    },
    {
      id: 'max-points-on-a-line',
      title: 'Max Points on a Line',
      difficulty: 'hard',
      pattern: 'Normalised slope counts',
      source: { site: 'LeetCode', slug: 'max-points-on-a-line' },
      lists: ['neetcode150'],
      statement: 'Given an array `points` where `points[i] = [x, y]` are distinct points on a plane, return the largest number of points that lie on one straight line.\n\n**Example:** `points = [[1,1],[3,2],[5,3],[4,1],[2,3],[1,4]]` returns `4`: the points `[4,1]`, `[3,2]`, `[2,3]` and `[1,4]` all lie on `y = 5 - x`.\n\n**Constraints:** `1 <= points.length <= 300`, and coordinates are between -10⁴ and 10⁴.',
      fn: 'maxPoints',
      params: [{ name: 'points', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[1, 1], [2, 2], [3, 3]]], expected: 3, note: 'three points on y = x' },
        { args: [[[1, 1], [3, 2], [5, 3], [4, 1], [2, 3], [1, 4]]], expected: 4, note: 'example' },
        { args: [[[1, 1]]], expected: 1, note: 'one point' },
        { args: [[[0, 0], [1, 1], [0, 1]]], expected: 2, note: 'three points that are not on one line' },
        { args: [[[1, 0], [2, 0], [3, 0], [4, 1]]], expected: 3, note: 'horizontal line' },
        { args: [[[0, 1], [0, 2], [0, 3], [0, 4], [1, 1]]], expected: 4, note: 'vertical line' },
        { args: [[[-1, -1], [0, 0], [1, 1], [2, 3], [-2, -3]]], expected: 3, note: 'negative coordinates, slope 3/2' },
      ],
      hints: [
        'Fix one point as the anchor. Every other point defines a line through the anchor, and the line is identified by its slope.',
        'Store the slope as a reduced pair (dy / g, dx / g) with the sign normalised, so that equal slopes give equal keys without floating point.',
      ],
      solution: {
        js: String.raw`function maxPoints(points) {
  const gcd = (a, b) => (b === 0 ? Math.abs(a) : gcd(b, a % b))
  let best = 1
  for (let i = 0; i < points.length; i++) {
    const counts = new Map()
    let most = 0
    for (let j = i + 1; j < points.length; j++) {
      let dx = points[j][0] - points[i][0]
      let dy = points[j][1] - points[i][1]
      const g = gcd(dx, dy)
      dx /= g
      dy /= g
      if (dx < 0 || (dx === 0 && dy < 0)) {
        dx = -dx
        dy = -dy
      }
      const key = dx + ',' + dy
      const c = (counts.get(key) ?? 0) + 1
      counts.set(key, c)
      if (c > most) most = c
    }
    best = Math.max(best, most + 1)
  }
  return best
}`,
        py: String.raw`def maxPoints(points):
    def gcd(a, b):
        while b:
            a, b = b, a % b
        return abs(a)

    best = 1
    for i, (x1, y1) in enumerate(points):
        counts = {}
        most = 0
        for x2, y2 in points[i + 1:]:
            dx, dy = x2 - x1, y2 - y1
            g = gcd(dx, dy)
            dx, dy = dx // g, dy // g
            if dx < 0 or (dx == 0 and dy < 0):
                dx, dy = -dx, -dy
            counts[(dx, dy)] = counts.get((dx, dy), 0) + 1
            most = max(most, counts[(dx, dy)])
        best = max(best, most + 1)
    return best`,
      },
      explanation: 'Each pair of points defines one line, so for every anchor point we count how many other points share each direction from it. Two points with the same reduced direction are on the same line through the anchor. The gcd removes the scale, so (2, 4) and (1, 2) map to the same key, and the sign rule makes (-1, -2) and (1, 2) the same. The answer for an anchor is its most common direction plus one for the anchor itself. Floating point slopes are avoided on purpose: 1/3 and 2/6 can differ in the last digit.',
      complexity: { time: 'O(n² · log C)', space: 'O(n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Factorial Trailing Zeroes', slug: 'factorial-trailing-zeroes', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Rectangle Overlap', slug: 'rectangle-overlap', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Valid Square', slug: 'valid-square', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Robot Return to Origin', slug: 'robot-return-to-origin', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Spiral Matrix II', slug: 'spiral-matrix-ii', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Transpose Matrix', slug: 'transpose-matrix', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Sqrt(x)', slug: 'sqrtx', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Perfect Squares', slug: 'perfect-squares', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Ugly Number', slug: 'ugly-number', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Add Strings', slug: 'add-strings', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Count Square Submatrices with All Ones', slug: 'count-square-submatrices-with-all-ones', difficulty: 'medium' },
  ],
  quiz: [
    { q: 'Why does Euclid\'s algorithm take so few steps for gcd(1000000, 1)?', options: ['It does not; it takes a million steps', 'The remainder shrinks fast enough that the number of steps is logarithmic in the smaller input', 'It stops at the first remainder', 'Because 1 divides everything'], answer: 1, explain: 'gcd(a, b) = gcd(b, a mod b) shrinks the pair at least by half every two steps, so the cost is O(log min(a, b)). With b = 1 the first step already finishes.' },
    { q: 'In the sieve of Eratosthenes, why can the inner loop start at i * i?', options: ['Because i is always prime', 'Because every smaller multiple of i has a smaller prime factor, and that prime already marked it', 'Because the array starts at i', 'To save memory'], answer: 1, explain: 'A composite c less than i * i has a prime factor below i, so the earlier prime marked it already.' },
    { q: 'Why do Max Points on a Line keys use a reduced slope pair (dy/g, dx/g) instead of dy/dx as a float?', options: ['Floats are slower', 'Two equal slopes can give different floats because of rounding, while the reduced pair is exact', 'Floats cannot be negative', 'The problem forbids division'], answer: 1, explain: 'Exact integer pairs make equal slopes compare equal. For example 1/3 and 2/6 can round differently as floats.' },
    { q: 'In Set Matrix Zeroes, why must the zero positions be recorded before any zero is written?', options: ['Writing is slow', 'A zero written during the scan would make its row or column look like it had a zero from the start, and the whole grid would fill with zeros', 'The matrix is read-only during the scan', 'Arrays cannot be changed in a loop'], answer: 1, explain: 'Writes made during the scan spread zeros to cells that should have stayed non-zero.' },
    { q: 'In Multiply Strings, why is the string result built from an array of length m + n?', options: ['Because the product of an m-digit and an n-digit number has at most m + n digits', 'Because JavaScript arrays need a fixed size', 'Because the strings are padded', 'Because that is the number of pairs'], answer: 0, explain: 'The product of an m-digit and an n-digit number has at most m + n digits, so the array never needs more room.' },
    { q: 'For Excel column titles, why is the base-26 conversion not a plain base-26 number?', options: ['Letters are not digits', 'There is no zero digit: A is 1 through Z is 26, so each letter value is its position in the alphabet', 'The result is always negative', 'Excel uses base 25'], answer: 1, explain: 'Because A is 1 and Z is 26, a title like AA is 27, not 0. Plain base 26 would count A as 0.' },
  ],
}
