import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'recursion',
  title: 'Recursion',
  phase: 1,
  icon: 'loop',
  prereqs: ['complexity'],
  summary: 'Define a problem by a smaller copy of itself, stop at a base case, and trust the smaller call to return the right answer.',
  why: 'Trees, backtracking, divide and conquer, and dynamic programming are all written as recursion first. Sorting uses it in merge sort and quicksort, so learning to read a recursion tree here pays off in almost every later unit.',
  outcomes: [
    'Write a base case and a recursive case, and check that every input reaches the base case.',
    'Draw the call stack frame by frame and say how much memory the recursion uses.',
    'Count the cost of a recursion from its recursion tree: nodes times work per node.',
    'Add memoization to a recursion with overlapping subproblems and explain the change in cost.',
    'Recognise when a deep recursion needs a loop because of the stack limit.',
  ],
  signals: [
    '"The answer for n depends on the answer for n − 1 (or n / 2)": write the recursion directly.',
    '"Split in half", "merge the two halves": divide and conquer, depth log n.',
    '"Try every choice and undo it" or "generate all": recursion with backtracking.',
    'A recursion that calls itself twice on overlapping inputs: add a memo table.',
    'Input of size 10^5 walked one step at a time: use a loop, not a deep recursion.',
  ],
  terms: [
    { term: 'Base case', tr: 'Taban durumu', meaning: 'The smallest input that is answered directly, without another call. Without it the recursion never stops.' },
    { term: 'Recursive case', tr: 'Özyinelemeli durum', meaning: 'The step that calls the function on a strictly smaller input and combines the answer.' },
    { term: 'Call stack', tr: 'Çağrı yığını', meaning: 'The stack of frames for calls that have not returned yet. Each frame holds one call\'s parameters and locals.' },
    { term: 'Frame', tr: 'Çerçeve', meaning: 'The memory for one function call: its arguments, local variables and where to resume when it returns.' },
    { term: 'Recursion tree', tr: 'Özyineleme ağacı', meaning: 'A drawing of which calls make which other calls. Its node count gives the cost.' },
    { term: 'Leap of faith', tr: 'İnanç sıçraması', meaning: 'Assume the recursive call already returns the right answer for the smaller input, and write only the step that combines it.' },
    { term: 'Memoization', tr: 'Ezberleme (memoization)', meaning: 'Saving each result in a table the first time it is computed, and returning the saved value on later calls.' },
    { term: 'Tail call', tr: 'Kuyruk çağrısı', meaning: 'A call that is the last thing a function does. Some languages reuse its frame, but Python and most JavaScript engines do not rely on it.' },
    { term: 'Stack overflow', tr: 'Yığın taşması', meaning: 'The error raised when the call stack is full, usually from a recursion with no base case or one that is too deep.' },
  ],
  template: {
    title: 'Base case, then the smaller call',
    js: String.raw`function solve(n) {
  if (n === 0) return baseValue       // base case: answer directly
  const smaller = solve(n - 1)        // leap of faith: trust the smaller call
  return combine(smaller, n)          // the one step for this level
}

// Memoized: check the table before computing
const memo = new Map()
function solveMemo(n) {
  if (n === 0) return baseValue
  if (!memo.has(n)) memo.set(n, combine(solveMemo(n - 1), n))
  return memo.get(n)
}`,
    py: String.raw`def solve(n):
    if n == 0:                    # base case: answer directly
        return base_value
    smaller = solve(n - 1)        # leap of faith: trust the smaller call
    return combine(smaller, n)    # the one step for this level

# Memoized: check the table before computing
memo = {}
def solve_memo(n):
    if n == 0:
        return base_value
    if n not in memo:
        memo[n] = combine(solve_memo(n - 1), n)
    return memo[n]`,
  },
  complexity: [
    { op: 'Linear recursion, one call on n − 1', time: 'O(n)', space: 'O(n) stack' },
    { op: 'Naive Fibonacci, two calls on n − 1 and n − 2', time: 'O(φⁿ) ≈ O(1.6ⁿ)', space: 'O(n) stack' },
    { op: 'Fast power, one call on n / 2', time: 'O(log n)', space: 'O(log n) stack' },
    { op: 'Merge sort, two calls on n / 2', time: 'O(n log n)', space: 'O(n) total' },
    { op: 'Memoized recursion with n distinct inputs', time: 'O(n)', space: 'O(n) table + stack' },
    { op: 'Tower of Hanoi with n disks', time: 'O(2ⁿ)', space: 'O(n) stack' },
  ],
  resources: [
    { kind: 'docs', title: 'Recursion (glossary)', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Recursion', source: 'MDN', why: 'A short definition with the base case and the recursive case named clearly.', minutes: 5 },
    { kind: 'docs', title: 'sys.setrecursionlimit', url: 'https://docs.python.org/3/library/sys.html#sys.setrecursionlimit', source: 'Python docs', why: 'How Python limits recursion depth and what happens when a call goes past it.', minutes: 5 },
    { kind: 'docs', title: 'functools.lru_cache', url: 'https://docs.python.org/3/library/functools.html#functools.lru_cache', source: 'Python docs', why: 'The standard memoization decorator. Use it in Python answers once you can write the memo by hand.', minutes: 8 },
    { kind: 'article', title: 'Recursion cheatsheet for coding interviews', url: 'https://www.techinterviewhandbook.org/algorithms/recursion/', source: 'Tech Interview Handbook', why: 'The usual recursion patterns and the mistakes interviewers look for.', minutes: 10 },
    { kind: 'interactive', title: 'Algorithm visualisations', url: 'https://visualgo.net/en', source: 'VisuAlgo', why: 'Animated algorithms from this app, several of which are written as recursion.', minutes: 15 },
    { kind: 'course', title: 'NeetCode roadmap', url: 'https://neetcode.io/roadmap', source: 'NeetCode', why: 'Problems grouped by pattern. The recursion-heavy ones (trees, backtracking, DP) follow this unit.', minutes: 10 },
  ],
  problems: [
    {
      id: 'fibonacci-number',
      title: 'Fibonacci Number',
      difficulty: 'easy',
      pattern: 'Memoized recursion',
      source: { site: 'LeetCode', slug: 'fibonacci-number' },
      statement: 'The Fibonacci numbers are defined by `F(0) = 0`, `F(1) = 1`, and `F(n) = F(n - 1) + F(n - 2)` for `n > 1`. Given `n`, return `F(n)`.\n\n**Example:** `n = 5` returns `5`, because the sequence is 0, 1, 1, 2, 3, 5.\n\n**Constraints:** `0 <= n <= 30`',
      fn: 'fib',
      params: [{ name: 'n', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [0], expected: 0, note: 'first base case' },
        { args: [1], expected: 1, note: 'second base case' },
        { args: [2], expected: 1 },
        { args: [5], expected: 5 },
        { args: [10], expected: 55 },
        { args: [30], expected: 832040, note: 'the largest input' },
      ],
      hints: [
        'Write the two base cases first: F(0) and F(1). Then write the one line that adds the two smaller calls.',
        'The naive version calls F(n-2) twice inside F(n-1). Store each result in a Map and return the stored value when the same n comes up again.',
      ],
      solution: {
        js: String.raw`function fib(n) {
  const memo = new Map()
  const go = (k) => {
    if (k < 2) return k
    if (!memo.has(k)) memo.set(k, go(k - 1) + go(k - 2))
    return memo.get(k)
  }
  return go(n)
}`,
        py: String.raw`def fib(n):
    memo = {}
    def go(k):
        if k < 2:
            return k
        if k not in memo:
            memo[k] = go(k - 1) + go(k - 2)
        return memo[k]
    return go(n)`,
      },
      explanation: 'The recursion is the definition, so write it first. Without memo its tree has about 1.6ⁿ nodes, because F(n-2) is recomputed inside F(n-1). With a memo each value from 0 to n is computed once: O(n) time and O(n) for the table plus the stack. A loop that keeps the last two values gives O(1) space and is the answer to mention next.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'powx-n',
      title: 'Pow(x, n)',
      difficulty: 'medium',
      pattern: 'Divide and conquer power',
      source: { site: 'LeetCode', slug: 'powx-n' },
      lists: ['blind75', 'neetcode150'],
      statement: 'Implement `pow(x, n)`, which computes `x` raised to the power `n`. The exponent `n` can be negative.\n\n**Example:** `x = 2.0, n = 10` returns `1024.0`. `x = 2.0, n = -2` returns `0.25`.\n\n**Constraints:** `-100.0 < x < 100.0`, `-2^31 <= n <= 2^31 - 1`. Answers within 10^-5 are accepted.',
      fn: 'myPow',
      params: [{ name: 'x', type: 'number' }, { name: 'n', type: 'number' }],
      returns: 'number',
      compare: 'float',
      tests: [
        { args: [2.0, 10], expected: 1024 },
        { args: [2.1, 3], expected: 9.261, note: 'a decimal base' },
        { args: [2.0, -2], expected: 0.25, note: 'negative exponent' },
        { args: [2.0, 0], expected: 1, note: 'anything to the power 0' },
        { args: [1.0, 2147483647], expected: 1, note: 'huge exponent, which needs only about 31 halvings' },
        { args: [-2.0, 3], expected: -8, note: 'negative base, odd exponent' },
      ],
      hints: [
        'The direct loop multiplies x by itself n times: O(n). Can you use x^n = (x^(n/2))² instead?',
        'Compute half = myPow(x, floor(n / 2)) once, then square it. If n is odd, multiply one more x. For a negative n, return 1 divided by the power of -n.',
      ],
      solution: {
        js: String.raw`function myPow(x, n) {
  const half = (b, e) => {
    if (e === 0) return 1
    const h = half(b, Math.floor(e / 2))
    return e % 2 === 0 ? h * h : h * h * b
  }
  return n >= 0 ? half(x, n) : 1 / half(x, -n)
}`,
        py: String.raw`def myPow(x, n):
    def half(b, e):
        if e == 0:
            return 1
        h = half(b, e // 2)
        return h * h if e % 2 == 0 else h * h * b
    return half(x, n) if n >= 0 else 1 / half(x, -n)`,
      },
      explanation: 'Halving the exponent cuts the number of multiplications from n to about log₂ n. The call computes the half-power once and squares it, so each level does a constant amount of work. With n up to 2³¹ the recursion is only about 31 levels deep, so the stack is not a problem here. The time is O(log n) and the stack space is O(log n). The loop version uses O(1) space by reading the bits of n from the low end.',
      complexity: { time: 'O(log n)', space: 'O(log n)' },
    },
    {
      id: 'reverse-string',
      title: 'Reverse String',
      difficulty: 'easy',
      pattern: 'Swap ends, recurse inward',
      source: { site: 'LeetCode', slug: 'reverse-string' },
      lists: ['neetcode150'],
      statement: 'Write a function that reverses an array of characters `s` in place. The function returns nothing, and it must use O(1) extra memory.\n\n**Example:** `s = ["h","e","l","l","o"]` becomes `["o","l","l","e","h"]`.\n\n**Constraints:** `0 <= s.length <= 1000`. (The public version allows 10^5; see the explanation.)',
      fn: 'reverseString',
      params: [{ name: 's', type: 'string[]' }],
      returns: 'string[]',
      inPlace: 0,
      tests: [
        { args: [['h', 'e', 'l', 'l', 'o']], expected: ['o', 'l', 'l', 'e', 'h'] },
        { args: [['H', 'a', 'n', 'n', 'a', 'h']], expected: ['h', 'a', 'n', 'n', 'a', 'H'], note: 'even length' },
        { args: [['a']], expected: ['a'], note: 'single character' },
        { args: [['a', 'b']], expected: ['b', 'a'] },
        { args: [[]], expected: [], note: 'empty array: the base case' },
        { args: [['a', 'b', 'c']], expected: ['c', 'b', 'a'], note: 'odd length, the middle stays' },
      ],
      hints: [
        'Swap the first and last characters, then do the same for the inside of the array.',
        'The base case is when the left index meets or passes the right index. Pass both indexes into the recursive helper.',
      ],
      solution: {
        js: String.raw`function reverseString(s) {
  const swap = (l, r) => {
    if (l >= r) return
    const t = s[l]
    s[l] = s[r]
    s[r] = t
    swap(l + 1, r - 1)
  }
  swap(0, s.length - 1)
}`,
        py: String.raw`def reverseString(s):
    def swap(l, r):
        if l >= r:
            return
        s[l], s[r] = s[r], s[l]
        swap(l + 1, r - 1)
    swap(0, len(s) - 1)`,
      },
      explanation: 'Each call swaps one pair of ends and recurses on the inside. The base case l >= r covers both the empty array and the middle of an odd-length array. The recursion depth is about n / 2 and the extra memory is the stack, O(n). The public version allows 10^5 characters, and Python would crash at about 1000 levels, so for that size use a while loop with two pointers. JavaScript would survive about ten thousand levels, which is still too few. The loop uses O(1) extra space.',
      complexity: { time: 'O(n)', space: 'O(n) stack' },
    },
    {
      id: 'pascals-triangle-ii',
      title: "Pascal's Triangle II",
      difficulty: 'easy',
      pattern: 'Build from the row above',
      source: { site: 'LeetCode', slug: 'pascals-triangle-ii' },
      statement: 'Given a row index `rowIndex`, return that row of Pascal\'s triangle. Rows and entries are numbered from 0. In each row, every value after the first is the sum of the two values above it.\n\n**Example:** `rowIndex = 3` returns `[1,3,3,1]`.\n\n**Constraints:** `0 <= rowIndex <= 33`',
      fn: 'getRow',
      params: [{ name: 'rowIndex', type: 'number' }],
      returns: 'number[]',
      tests: [
        { args: [0], expected: [1], note: 'the first row' },
        { args: [1], expected: [1, 1] },
        { args: [3], expected: [1, 3, 3, 1] },
        { args: [4], expected: [1, 4, 6, 4, 1] },
        { args: [5], expected: [1, 5, 10, 10, 5, 1] },
        { args: [6], expected: [1, 6, 15, 20, 15, 6, 1] },
      ],
      hints: [
        'Row 0 is [1]. Row r is row r − 1 with 1 added at each end and neighbours summed in the middle.',
        'Call the function for row r − 1, then build row r from its result. The base case is row 0.',
      ],
      solution: {
        js: String.raw`function getRow(rowIndex) {
  if (rowIndex === 0) return [1]
  const prev = getRow(rowIndex - 1)
  const row = [1]
  for (let i = 1; i < prev.length; i++) row.push(prev[i - 1] + prev[i])
  row.push(1)
  return row
}`,
        py: String.raw`def getRow(rowIndex):
    if rowIndex == 0:
        return [1]
    prev = getRow(rowIndex - 1)
    row = [1]
    for i in range(1, len(prev)):
        row.append(prev[i - 1] + prev[i])
    row.append(1)
    return row`,
      },
      explanation: 'The leap of faith here is that getRow(r − 1) returns the previous row. The current step builds row r from it with one pass. Building r rows costs about r²/2 additions, so the time is O(r²) and the stack depth is r. The output has r + 1 values, so the space is O(r). A closed form gives each entry in O(1) from the one before it, so the whole row is O(r) time, but the recursion is the clearest route to the answer.',
      complexity: { time: 'O(r²)', space: 'O(r)' },
    },
    {
      id: 'k-th-symbol-in-grammar',
      title: 'K-th Symbol in Grammar',
      difficulty: 'medium',
      pattern: 'Parent position lookup',
      source: { site: 'LeetCode', slug: 'k-th-symbol-in-grammar' },
      statement: 'Row 1 is `"0"`. Each next row is made by replacing every `0` with `"01"` and every `1` with `"10"`. Given row `n` and position `k` (both counted from 1), return the symbol at that position: `0` or `1`.\n\n**Example:** `n = 4, k = 6` returns `0`. Row 4 is `01101001`, and its 6th symbol is `0`.\n\n**Constraints:** `1 <= n <= 30`, `1 <= k <= 2^(n-1)`',
      fn: 'kthGrammar',
      params: [{ name: 'n', type: 'number' }, { name: 'k', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [1, 1], expected: 0, note: 'the first row' },
        { args: [2, 2], expected: 1 },
        { args: [3, 4], expected: 0 },
        { args: [4, 6], expected: 0 },
        { args: [4, 8], expected: 1 },
        { args: [5, 9], expected: 1, note: 'the second half of the row' },
        { args: [5, 16], expected: 0 },
      ],
      hints: [
        'Position k in row n comes from position ceil(k / 2) in row n − 1. Which of its two children is k?',
        'The first child of a parent keeps the parent symbol. The second child flips it. So odd k copies the parent, and even k is the flip of the parent.',
      ],
      solution: {
        js: String.raw`function kthGrammar(n, k) {
  if (n === 1) return 0
  const parent = kthGrammar(n - 1, Math.ceil(k / 2))
  return k % 2 === 1 ? parent : 1 - parent
}`,
        py: String.raw`def kthGrammar(n, k):
    if n == 1:
        return 0
    parent = kthGrammar(n - 1, (k + 1) // 2)
    return parent if k % 2 == 1 else 1 - parent`,
      },
      explanation: 'You never need the whole row. Each symbol is a child of one symbol in the row above, at position ceil(k / 2), and whether it is the first or second child decides whether it equals the parent. The recursion goes up one row per call, so it makes n − 1 calls: O(n) time and O(n) stack. Building the rows instead would need 2ⁿ symbols, which is why the parent trick matters.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'tower-of-hanoi',
      title: 'Tower of Hanoi',
      difficulty: 'medium',
      pattern: 'Move the top, then the bottom',
      source: { site: 'Classic' },
      statement: 'Three pegs are numbered 1, 2 and 3. Start with `n` disks on peg 1, the largest at the bottom. Move all disks to peg 3, moving one disk at a time, and never putting a larger disk on a smaller one. Return the list of moves in order, each as `[from, to]`.\n\n**Example:** `n = 2` returns `[[1,2],[1,3],[2,3]]`.\n\n**Constraints:** `0 <= n <= 10`',
      fn: 'hanoi',
      params: [{ name: 'n', type: 'number' }],
      returns: 'number[][]',
      tests: [
        { args: [0], expected: [], note: 'no disks, no moves' },
        { args: [1], expected: [[1, 3]] },
        { args: [2], expected: [[1, 2], [1, 3], [2, 3]] },
        { args: [3], expected: [[1, 3], [1, 2], [3, 2], [1, 3], [2, 1], [2, 3], [1, 3]] },
        { args: [4], expected: [[1, 2], [1, 3], [2, 3], [1, 2], [3, 1], [3, 2], [1, 2], [1, 3], [2, 3], [2, 1], [3, 1], [2, 3], [1, 2], [1, 3], [2, 3]], note: '15 moves' },
      ],
      hints: [
        'To move n disks from A to C via B: move n − 1 disks from A to B, move the bottom disk from A to C, then move the n − 1 disks from B to C.',
        'The bottom disk is the only one that moves on its own. Write the helper as move(k, from, to, via) and record a move at the base of the step.',
      ],
      solution: {
        js: String.raw`function hanoi(n) {
  const moves = []
  const move = (k, from, to, via) => {
    if (k === 0) return
    move(k - 1, from, via, to)
    moves.push([from, to])
    move(k - 1, via, to, from)
  }
  move(n, 1, 3, 2)
  return moves
}`,
        py: String.raw`def hanoi(n):
    moves = []
    def move(k, src, dst, via):
        if k == 0:
            return
        move(k - 1, src, via, dst)
        moves.append([src, dst])
        move(k - 1, via, dst, src)
    move(n, 1, 3, 2)
    return moves`,
      },
      explanation: 'The recursion writes the three steps directly: move the top n − 1 disks out of the way, move the bottom disk, move the n − 1 disks back on top. Each disk moves exactly once in each direction of the recursion, so the number of moves is 2ⁿ − 1 and that is also the minimum. The output itself is that big, so the time is O(2ⁿ). The stack is n frames deep, O(n).',
      complexity: { time: 'O(2ⁿ)', space: 'O(n)' },
    },
    {
      id: 'recursive-digit-sum',
      title: 'Recursive Digit Sum',
      difficulty: 'medium',
      pattern: 'Digit sum, then repeat',
      source: { site: 'HackerRank', slug: 'recursive-digit-sum' },
      statement: 'The super digit of a number is found by adding its digits, then adding the digits of the result, and so on, until one digit is left. Given a string `n` and a number `k`, build the number made by writing `n` a total of `k` times, and return its super digit.\n\n**Example:** `n = "148"`, `k = 3` returns `3`. The digits of 148 add to 13, and 13 × 3 = 39, whose super digit is 3.\n\n**Constraints:** `1 <= n` has up to 10^5 digits, `1 <= k <= 10^5`.',
      fn: 'superDigit',
      params: [{ name: 'n', type: 'string' }, { name: 'k', type: 'number' }],
      returns: 'number',
      tests: [
        { args: ['148', 3], expected: 3 },
        { args: ['9875', 4], expected: 8 },
        { args: ['123', 3], expected: 9 },
        { args: ['8', 3], expected: 6, note: 'one digit repeated' },
        { args: ['1', 1], expected: 1, note: 'one digit, nothing to add' },
        { args: ['99999', 2], expected: 9, note: 'digit sum 45 times 2 is 90' },
      ],
      hints: [
        'Repeating n k times gives a digit sum of k times the digit sum of n. You never need to build the long string.',
        'Write a recursive helper that adds the digits of a number and calls itself until the result has one digit.',
      ],
      solution: {
        js: String.raw`function superDigit(n, k) {
  const digitSum = (x) => String(x).split('').reduce((total, d) => total + Number(d), 0)
  const reduce = (x) => (x < 10 ? x : reduce(digitSum(x)))
  return reduce(digitSum(n) * k)
}`,
        py: String.raw`def superDigit(n, k):
    def digit_sum(x):
        return sum(int(d) for d in str(x))
    def reduce(x):
        return x if x < 10 else reduce(digit_sum(x))
    return reduce(digit_sum(n) * k)`,
      },
      explanation: 'Repeating a string k times multiplies its digit sum by k, so the answer depends only on the digit sum of n. The recursion reduces the total until it is one digit, which takes only a few levels because each round shrinks the number by a lot. Summing the digits of n costs O(L) for L digits, and the rest is O(log) work, so the time is O(L) and the space is O(log) stack. Building the k-fold string would need O(L · k) characters, which is why the shortcut matters.',
      complexity: { time: 'O(L)', space: 'O(log n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Climbing Stairs', slug: 'climbing-stairs', difficulty: 'easy' },
    { site: 'LeetCode', title: "Pascal's Triangle", slug: 'pascals-triangle', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Power of Two', slug: 'power-of-two', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Sum of Left Leaves', slug: 'sum-of-left-leaves', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Reverse Linked List', slug: 'reverse-linked-list', difficulty: 'easy', lists: ['blind75'] },
    { site: 'LeetCode', title: 'Merge Two Sorted Lists', slug: 'merge-two-sorted-lists', difficulty: 'easy', lists: ['blind75'] },
    { site: 'LeetCode', title: 'Count Good Nodes in Binary Tree', slug: 'count-good-nodes-in-binary-tree', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Count and Say', slug: 'count-and-say', difficulty: 'medium' },
    { site: 'LeetCode', title: 'Generate Parentheses', slug: 'generate-parentheses', difficulty: 'medium', lists: ['blind75', 'neetcode150'] },
    { site: 'LeetCode', title: 'Subsets', slug: 'subsets', difficulty: 'medium', lists: ['blind75', 'neetcode150'] },
  ],
  quiz: [
    { q: 'What happens in a recursive function that has no base case?', options: ['It returns 0', 'It calls itself until the call stack overflows', 'It becomes a loop automatically', 'The compiler adds a base case'], answer: 1, explain: 'Without a base case every call makes another call. The stack fills up and the program fails with a stack overflow error.' },
    { q: 'Naive Fibonacci makes two calls, for n − 1 and n − 2. Why is it exponential?', options: ['Each call is slow', 'The same smaller values are recomputed many times in the tree', 'Fibonacci numbers are very large', 'Recursion always doubles the work'], answer: 1, explain: 'The tree repeats subproblems: F(n-2) is computed inside F(n-1) and again on its own, and the repeats multiply.' },
    { q: 'What does the leap of faith mean when you write a recursion?', options: ['Ignore the base case', 'Assume the call on the smaller input returns the right answer and write only the step that combines it', 'Always use a loop', 'Skip the return value'], answer: 1, explain: 'You trust the smaller call and write one level. The full chain is correct because every level is correct.' },
    { q: 'Memoizing naive Fibonacci with n distinct inputs gives which time complexity?', options: ['O(2ⁿ)', 'O(n log n)', 'O(n)', 'O(1)'], answer: 2, explain: 'Each value from 0 to n is computed once, and each later need is a table lookup, so the time is O(n).' },
    { q: 'Why does a recursion over 10⁵ items often need a loop instead?', options: ['Loops are always faster', 'Each level adds a frame to the call stack, and the stack limit is far below 10⁵ in Python', 'Recursion cannot return a value', 'Arrays cannot be passed to functions'], answer: 1, explain: 'Python stops at about 1000 frames by default. Even a higher limit only moves the crash; a loop uses constant stack.' },
    { q: 'How many moves does Tower of Hanoi need for n disks?', options: ['n', 'n²', '2ⁿ − 1', 'n!'], answer: 2, explain: 'Moving n disks needs twice the moves for n − 1 disks plus one, which gives 2ⁿ − 1.' },
  ],
}
