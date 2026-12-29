import type { Unit } from '../../types'

export const unit: Unit = {
  id: 'complexity',
  title: 'Big-O and complexity',
  phase: 1,
  icon: 'clock',
  prereqs: [],
  summary: 'Count how the work grows with the input size n, drop constants and lower terms, and compare the result with the constraint.',
  why: 'Every later unit compares solutions by Big-O. The constraint in a problem (n up to 10^5) tells you which complexity is acceptable, so this is the first tool you need. Recursion, sorting and hashing all reuse the same counting method.',
  outcomes: [
    'Count the loop iterations of a function and write its time and space as Big-O.',
    'Drop constants and lower-order terms, and explain why the class is what remains.',
    'Read a problem constraint and name the complexity it allows (n ≤ 10^5 means O(n log n) or better).',
    'Explain amortized cost for array push and the extra memory used by a recursive call stack.',
  ],
  signals: [
    '"Each item once" or "scan the array": one loop, O(n).',
    '"Every pair" or "for each item, check every other": nested loops, O(n²).',
    '"Sorted" or "keep halving the range": a logarithm, O(log n).',
    'A constraint of n ≤ 10^5: the answer must be O(n log n) or better, so O(n²) will time out.',
    'A constraint of n ≤ 20: an exponential search over subsets may be fine.',
  ],
  terms: [
    { term: 'Big-O', tr: 'Big-O', meaning: 'An upper bound on how the work grows as the input grows. Constants and lower-order terms are dropped.' },
    { term: 'Input size (n)', tr: 'Girdi boyutu', meaning: 'The number that describes how big the input is: array length, number of digits or number of nodes.' },
    { term: 'Constant time, O(1)', tr: 'Sabit zaman', meaning: 'The work does not depend on n. Reading arr[i] is O(1) because one index calculation is enough.' },
    { term: 'Logarithm', tr: 'Logaritma', meaning: 'How many times you must halve a number to reach 1. log₂ 1024 is 10, so halving gives log n steps.' },
    { term: 'Amortized cost', tr: 'Amortize maliyet', meaning: 'The average cost per operation over a long sequence, even when a few single operations are expensive.' },
    { term: 'Auxiliary space', tr: 'Yardımcı bellek', meaning: 'Memory an algorithm allocates beyond its input. The input itself is not counted.' },
    { term: 'Call stack', tr: 'Çağrı yığını', meaning: 'The list of function calls still running. Each recursive call adds a frame, and the frames use memory.' },
    { term: 'Worst case', tr: 'En kötü durum', meaning: 'The most expensive input for an algorithm. Unless stated otherwise, Big-O means the worst case.' },
    { term: 'Asymptotic', tr: 'Asimptotik', meaning: 'Describes behaviour as n grows very large. Small inputs can behave differently and are not the point.' },
  ],
  template: {
    title: 'Count the loops before you write the code',
    js: String.raw`// O(n): one pass, constant work per item
for (let i = 0; i < n; i++) {
  // constant work
}

// O(n²): the inner loop runs n times for each outer step
for (let i = 0; i < n; i++) {
  for (let j = i + 1; j < n; j++) {
    // constant work
  }
}

// O(log n): the range is halved on each step
let lo = 0
let hi = n - 1
while (lo <= hi) {
  const mid = (lo + hi) >> 1
  // compare arr[mid] and move lo or hi
}`,
    py: String.raw`# O(n): one pass, constant work per item
for i in range(n):
    pass  # constant work

# O(n²): the inner loop runs n times for each outer step
for i in range(n):
    for j in range(i + 1, n):
        pass  # constant work

# O(log n): the range is halved on each step
lo, hi = 0, n - 1
while lo <= hi:
    mid = (lo + hi) // 2
    # compare arr[mid] and move lo or hi`,
  },
  complexity: [
    { op: 'One loop over n items', time: 'O(n)', space: 'O(1)' },
    { op: 'Two nested loops over n items', time: 'O(n²)', space: 'O(1)' },
    { op: 'Halve the range on each step', time: 'O(log n)', space: 'O(1)' },
    { op: 'Sort n items with merge sort', time: 'O(n log n)', space: 'O(n)' },
    { op: 'Recursion n calls deep, one call per level', time: 'O(n)', space: 'O(n) stack' },
    { op: 'Try every ordering of n items', time: 'O(n!)', space: 'O(n)' },
  ],
  resources: [
    { kind: 'article', title: 'Big-O Cheat Sheet', url: 'https://www.bigocheatsheet.com/', source: 'Big-O Cheat Sheet', why: 'Charts of the common costs for data structures and sorting. Use it to check your own table.', minutes: 10 },
    { kind: 'article', title: 'CP-Algorithms', url: 'https://cp-algorithms.com/', source: 'CP-Algorithms', why: 'Articles with proofs and code for the algorithms in later units. Use it when you want the reasoning behind a bound.', minutes: 12 },
    { kind: 'course', title: 'Introduction to Algorithms (6.006)', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/', source: 'MIT OpenCourseWare', why: 'The first lecture defines asymptotic notation carefully. Watch it once the table above feels familiar.', minutes: 90 },
    { kind: 'docs', title: 'Time complexity of Python operations', url: 'https://wiki.python.org/moin/TimeComplexity', source: 'Python wiki', why: 'Costs of list, dict and set operations in CPython, so you can check the cost of a line you write.', minutes: 8 },
    { kind: 'docs', title: 'Array.prototype.push', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/push', source: 'MDN', why: 'What push does and what it returns. Useful when you explain why appending to an array is cheap.', minutes: 5 },
    { kind: 'interactive', title: 'Algorithm visualisations', url: 'https://visualgo.net/en', source: 'VisuAlgo', why: 'Animated algorithms from this app. Watch how the number of steps changes as the input grows.', minutes: 15 },
  ],
  problems: [
    {
      id: 'fizz-buzz',
      title: 'Fizz Buzz',
      difficulty: 'easy',
      pattern: 'Loop and modulo',
      source: { site: 'LeetCode', slug: 'fizz-buzz' },
      statement: 'Given an integer `n`, return a list of strings for the numbers 1 to n. For a multiple of both 3 and 5, use `"FizzBuzz"`. For a multiple of 3 only, use `"Fizz"`. For a multiple of 5 only, use `"Buzz"`. Otherwise use the number itself as a string.\n\n**Example:** `n = 5` returns `["1","2","Fizz","4","Buzz"]`.\n\n**Constraints:** `1 <= n <= 10^4`',
      fn: 'fizzBuzz',
      params: [{ name: 'n', type: 'number' }],
      returns: 'string[]',
      tests: [
        { args: [1], expected: ['1'], note: 'smallest input' },
        { args: [3], expected: ['1', '2', 'Fizz'] },
        { args: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
        { args: [15], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'], note: 'first multiple of both' },
        { args: [30], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz', '16', '17', 'Fizz', '19', 'Buzz', 'Fizz', '22', '23', 'Fizz', 'Buzz', '26', 'Fizz', '28', '29', 'FizzBuzz'] },
      ],
      hints: [
        'Check the multiple of both 3 and 5 first. If you check 3 first, 15 will print only "Fizz".',
        'Divisible by 15 means i % 15 === 0. Then i % 3, then i % 5, then the number.',
      ],
      solution: {
        js: String.raw`function fizzBuzz(n) {
  const out = []
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) out.push('FizzBuzz')
    else if (i % 3 === 0) out.push('Fizz')
    else if (i % 5 === 0) out.push('Buzz')
    else out.push(String(i))
  }
  return out
}`,
        py: String.raw`def fizzBuzz(n):
    out = []
    for i in range(1, n + 1):
        if i % 15 == 0:
            out.append("FizzBuzz")
        elif i % 3 == 0:
            out.append("Fizz")
        elif i % 5 == 0:
            out.append("Buzz")
        else:
            out.append(str(i))
    return out`,
      },
      explanation: 'One loop from 1 to n, with a constant number of checks per number. The output itself has n strings, so the work is linear in n. The order of the checks matters: 15 must be tested before 3 and 5, or it would print only one word. Nothing here depends on n except the loop, which is why the answer is O(n) time and O(n) space for the output.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
    {
      id: 'missing-number',
      title: 'Missing Number',
      difficulty: 'easy',
      pattern: 'Gauss sum',
      source: { site: 'LeetCode', slug: 'missing-number' },
      lists: ['blind75', 'neetcode150'],
      statement: 'You are given an array `nums` of `n` distinct numbers taken from the range `0` to `n`. Exactly one number in that range is missing. Return it.\n\n**Example:** `nums = [3,0,1]` returns `2`.\n\n**Constraints:** `1 <= n <= 10^4`',
      fn: 'missingNumber',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[0]], expected: 1, note: 'the missing number is n' },
        { args: [[1]], expected: 0, note: 'missing number is 0' },
        { args: [[3, 0, 1]], expected: 2 },
        { args: [[0, 1]], expected: 2 },
        { args: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], expected: 8 },
        { args: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]], expected: 11, note: 'the gap is in the middle' },
      ],
      hints: [
        'If nothing were missing, the numbers 0 to n would add up to n(n+1)/2. What is the difference between that sum and the real sum?',
        'You do not need a Set. Compute the expected total with a formula, subtract each value once, and what is left is the missing number.',
      ],
      solution: {
        js: String.raw`function missingNumber(nums) {
  const n = nums.length
  let missing = (n * (n + 1)) / 2
  for (const x of nums) missing -= x
  return missing
}`,
        py: String.raw`def missingNumber(nums):
    n = len(nums)
    missing = n * (n + 1) // 2
    for x in nums:
        missing -= x
    return missing`,
      },
      explanation: 'Gauss showed that 0 + 1 + ... + n equals n(n+1)/2, so the full sum is known without looking at the array. Subtracting each value leaves exactly the missing one. The loop makes one pass, and the formula costs a constant amount of work, so the total is O(n) time with O(1) extra space. A sort-then-scan solution would be O(n log n), and a Set would be O(n) time but O(n) space.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'richest-customer-wealth',
      title: 'Richest Customer Wealth',
      difficulty: 'easy',
      pattern: 'Row sums, running max',
      source: { site: 'LeetCode', slug: 'richest-customer-wealth' },
      statement: 'You are given `accounts`, a grid where `accounts[i][j]` is the money customer `i` has in bank `j`. A customer\'s wealth is the sum of the money in all of their banks. Return the largest wealth of any customer.\n\n**Example:** `accounts = [[1,2,3],[3,2,1]]` returns `6`.\n\n**Constraints:** `1 <= m, n <= 50`, values are between 0 and 100.',
      fn: 'maximumWealth',
      params: [{ name: 'accounts', type: 'number[][]' }],
      returns: 'number',
      tests: [
        { args: [[[1, 2, 3], [3, 2, 1]]], expected: 6 },
        { args: [[[1, 5], [7, 3], [3, 5]]], expected: 10, note: 'the middle customer wins' },
        { args: [[[2, 8, 7], [7, 1, 3], [1, 9, 5]]], expected: 17 },
        { args: [[[0]]], expected: 0, note: 'one customer, one bank' },
        { args: [[[0, 0], [0, 0]]], expected: 0, note: 'everyone has nothing' },
        { args: [[[1, 2, 3, 4], [10, 0, 0, 0], [5, 5, 5, 5], [2, 2, 2, 9], [0, 0, 0, 0]]], expected: 20, note: 'the sums are 10, 10, 20, 15, 0' },
      ],
      hints: [
        'A customer is one row. Their wealth is the sum of that row.',
        'Keep one variable for the best total so far. Compute each row sum, then update the best.',
      ],
      solution: {
        js: String.raw`function maximumWealth(accounts) {
  let best = 0
  for (const row of accounts) {
    let total = 0
    for (const x of row) total += x
    best = Math.max(best, total)
  }
  return best
}`,
        py: String.raw`def maximumWealth(accounts):
    best = 0
    for row in accounts:
        best = max(best, sum(row))
    return best`,
      },
      explanation: 'Each cell is read exactly once, so the work is the number of cells, m times n. Summing a row and comparing with the best so far is constant work per row. Starting the best at 0 is safe because wealth is never negative here. The complexity is O(m·n) time, which is the size of the input, and O(1) extra space.',
      complexity: { time: 'O(m·n)', space: 'O(1)' },
    },
    {
      id: 'number-of-steps-to-reduce-a-number-to-zero',
      title: 'Number of Steps to Reduce a Number to Zero',
      difficulty: 'easy',
      pattern: 'Halving with a loop',
      source: { site: 'LeetCode', slug: 'number-of-steps-to-reduce-a-number-to-zero' },
      statement: 'Given a non-negative integer `num`, repeat until it becomes zero: if it is even, divide it by 2; if it is odd, subtract 1. Return how many steps this takes.\n\n**Example:** `num = 14` returns `6`. The steps are 14, 7, 6, 3, 2, 1, 0.\n\n**Constraints:** `0 <= num <= 10^6`',
      fn: 'numberOfSteps',
      params: [{ name: 'num', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [0], expected: 0, note: 'already zero' },
        { args: [1], expected: 1 },
        { args: [2], expected: 2 },
        { args: [8], expected: 4, note: 'powers of two only halve' },
        { args: [14], expected: 6 },
        { args: [123], expected: 12, note: 'many odd steps' },
        { args: [1000000], expected: 26, note: 'the largest input' },
      ],
      hints: [
        'Simulate it. Each step is either a halving or a subtraction. How many of each happen?',
        'Halving is the big step. An odd number becomes even after one subtraction, so each bit of num causes about one extra step.',
      ],
      solution: {
        js: String.raw`function numberOfSteps(num) {
  let steps = 0
  while (num > 0) {
    num = num % 2 === 0 ? num / 2 : num - 1
    steps++
  }
  return steps
}`,
        py: String.raw`def numberOfSteps(num):
    steps = 0
    while num > 0:
        num = num // 2 if num % 2 == 0 else num - 1
        steps += 1
    return steps`,
      },
      explanation: 'The simulation is the cleanest answer. Every halving at least halves the number, and an odd number turns even after one subtraction, so the number shrinks by about half every two steps. That gives O(log n) steps for a number n. A shortcut: the answer is (number of bits minus 1) plus (number of 1 bits). You can mention it after the loop works, as an optional check.',
      complexity: { time: 'O(log n)', space: 'O(1)' },
    },
    {
      id: 'find-numbers-with-even-number-of-digits',
      title: 'Find Numbers with Even Number of Digits',
      difficulty: 'easy',
      pattern: 'Digit count',
      source: { site: 'LeetCode', slug: 'find-numbers-with-even-number-of-digits' },
      statement: 'Given an array `nums` of integers, return how many of them have an even number of digits. For example, 12 has two digits, and 345 has three.\n\n**Example:** `nums = [12,345,2,6,7896]` returns `2`.\n\n**Constraints:** `1 <= nums.length <= 500`, `1 <= nums[i] <= 10^5`',
      fn: 'findNumbers',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[12, 345, 2, 6, 7896]], expected: 2 },
        { args: [[555, 901, 482, 1771]], expected: 1 },
        { args: [[7]], expected: 0, note: 'one digit is odd' },
        { args: [[10, 100, 1000, 10000]], expected: 2, note: 'two and four digits count' },
        { args: [[0]], expected: 0, note: 'zero has one digit' },
        { args: [[99, 1000, 123456, 1, 22]], expected: 4 },
      ],
      hints: [
        'Turn the number into text and read its length. Is the length even?',
        'Digit count is a fixed small number here (at most 6 digits), so each check is constant work.',
      ],
      solution: {
        js: String.raw`function findNumbers(nums) {
  let count = 0
  for (const x of nums) {
    if (String(x).length % 2 === 0) count++
  }
  return count
}`,
        py: String.raw`def findNumbers(nums):
    return sum(1 for x in nums if len(str(x)) % 2 == 0)`,
      },
      explanation: 'Each number needs one length check, and the length of a number has at most 6 digits here, so each check is constant time. The total is O(n) time and O(1) extra space. A purist count would use log10, since a number with d digits is at least 10^(d-1), but for these bounds converting to text is clear and fast enough.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'third-maximum-number',
      title: 'Third Maximum Number',
      difficulty: 'easy',
      pattern: 'One pass, three slots',
      source: { site: 'LeetCode', slug: 'third-maximum-number' },
      statement: 'Given an integer array `nums`, return the third distinct maximum number. If there are fewer than three distinct values, return the largest value instead.\n\n**Example:** `nums = [3,2,1]` returns `1`. `nums = [1,2]` returns `2`.\n\n**Constraints:** `1 <= nums.length <= 10^4`, values fit in a 32-bit signed integer.',
      fn: 'thirdMax',
      params: [{ name: 'nums', type: 'number[]' }],
      returns: 'number',
      tests: [
        { args: [[3, 2, 1]], expected: 1 },
        { args: [[1, 2]], expected: 2, note: 'only two distinct values' },
        { args: [[2, 2, 3, 1]], expected: 1, note: 'duplicates do not count twice' },
        { args: [[1, 1, 2]], expected: 2, note: 'two distinct values with a duplicate' },
        { args: [[5, 5, 5]], expected: 5, note: 'all values equal' },
        { args: [[-1, -2, -3]], expected: -3, note: 'negative values' },
        { args: [[1, 2, -1, 4, 3, 4, 3, 0]], expected: 2, note: 'distinct values sorted: 4, 3, 2, 1, 0, -1' },
      ],
      hints: [
        'Sorting the numbers works in O(n log n). Can you find the top three in one pass instead?',
        'Keep three variables: first, second and third. Skip any value that equals one you already hold, so duplicates do not take a slot.',
      ],
      solution: {
        js: String.raw`function thirdMax(nums) {
  let first = -Infinity
  let second = -Infinity
  let third = -Infinity
  for (const x of nums) {
    if (x === first || x === second || x === third) continue
    if (x > first) {
      third = second
      second = first
      first = x
    } else if (x > second) {
      third = second
      second = x
    } else if (x > third) {
      third = x
    }
  }
  return third === -Infinity ? first : third
}`,
        py: String.raw`def thirdMax(nums):
    first = second = third = float("-inf")
    for x in nums:
        if x in (first, second, third):
            continue
        if x > first:
            first, second, third = x, first, second
        elif x > second:
            second, third = x, second
        elif x > third:
            third = x
    return first if third == float("-inf") else third`,
      },
      explanation: 'One pass with three slots keeps the top three distinct values. Each number is compared with at most three values and then discarded or inserted, so the work per number is constant. The total is O(n) time and O(1) space, where a sort would be O(n log n). The sentinel -Infinity marks an empty slot; if the third slot is still empty, there were fewer than three distinct values and the answer is the largest.',
      complexity: { time: 'O(n)', space: 'O(1)' },
    },
    {
      id: 'count-pairs',
      title: 'Count Pairs with a Given Sum',
      difficulty: 'easy',
      pattern: 'Count map',
      source: { site: 'Classic' },
      statement: 'Given an array `nums` and a number `k`, count the pairs of positions `i < j` where `nums[i] + nums[j] === k`. The same value may appear in two different positions, and each pair is counted once.\n\n**Example:** `nums = [1,2,3,4,5], k = 5` returns `2`, for the pairs (1,4) and (2,3).\n\nThe brute force checks every pair in O(n²). Aim for one pass.',
      fn: 'countPairs',
      params: [{ name: 'nums', type: 'number[]' }, { name: 'k', type: 'number' }],
      returns: 'number',
      tests: [
        { args: [[1, 2, 3, 4, 5], 5], expected: 2 },
        { args: [[1, 1, 1, 1], 2], expected: 6, note: 'every pair of four equal values' },
        { args: [[], 5], expected: 0, note: 'empty array' },
        { args: [[5], 10], expected: 0, note: 'one item cannot pair with itself' },
        { args: [[-1, 1, 0, 2, -2], 0], expected: 2, note: 'negatives' },
        { args: [[2, 2, 4, 4, 6, 6], 8], expected: 5, note: 'two 2s times two 6s, plus the two 4s' },
        { args: [[1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 11], expected: 5 },
      ],
      hints: [
        'Two nested loops over i < j give the brute force. What value does nums[j] need from the earlier items?',
        'For each item, the partner it needs is k - x. Count how many earlier items have that value, then record x.',
      ],
      solution: {
        js: String.raw`function countPairs(nums, k) {
  const seen = new Map()
  let pairs = 0
  for (const x of nums) {
    pairs += seen.get(k - x) ?? 0
    seen.set(x, (seen.get(x) ?? 0) + 1)
  }
  return pairs
}`,
        py: String.raw`def countPairs(nums, k):
    seen = defaultdict(int)
    pairs = 0
    for x in nums:
        pairs += seen[k - x]
        seen[x] += 1
    return pairs`,
      },
      explanation: 'The brute force has two nested loops, about n²/2 pair checks, so O(n²). The improved version walks the array once. For each value it asks how many earlier values complete the sum, then records the value. Each pair is counted when its later element is reached, so every pair is counted exactly once. The count map takes O(n) space and each lookup is O(1) on average. You will study that map in the Hash maps unit.',
      complexity: { time: 'O(n)', space: 'O(n)' },
    },
  ],
  practice: [
    { site: 'LeetCode', title: 'Running Sum of 1d Array', slug: 'running-sum-of-1d-array', difficulty: 'easy' },
    { site: 'LeetCode', title: 'How Many Numbers Are Smaller Than the Current Number', slug: 'how-many-numbers-are-smaller-than-the-current-number', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Palindrome Number', slug: 'palindrome-number', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Check if Array Is Sorted and Rotated', slug: 'check-if-array-is-sorted-and-rotated', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Kids With the Greatest Number of Candies', slug: 'kids-with-the-greatest-number-of-candies', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Max Consecutive Ones', slug: 'max-consecutive-ones', difficulty: 'easy' },
    { site: 'LeetCode', title: 'Sqrt(x)', slug: 'sqrtx', difficulty: 'easy' },
    { site: 'HackerRank', title: 'Simple Array Sum', slug: 'simple-array-sum', difficulty: 'easy', lists: ['hackerrank-kit'] },
    { site: 'HackerRank', title: 'A Very Big Sum', slug: 'a-very-big-sum', difficulty: 'easy' },
    { site: 'CSES', title: 'Weird Algorithm', slug: '1068', difficulty: 'easy' },
    { site: 'CSES', title: 'Missing Number', slug: '1083', difficulty: 'easy' },
  ],
  quiz: [
    { q: 'One loop over n items is followed by a second loop over n items. What is the time?', options: ['O(n²)', 'O(n)', 'O(n log n)', 'O(1)'], answer: 1, explain: 'Sequential loops add: n + n = 2n. Constants are dropped, which leaves O(n).' },
    { q: 'An O(n) loop doubles its work when the input doubles. What does an O(n²) loop do?', options: ['It doubles too', 'It grows about 4 times', 'It stays the same', 'It grows by 2 + n'], answer: 1, explain: 'Nested loops multiply. Doubling n gives about 2 × 2 = 4 times the steps.' },
    { q: 'Why is binary search O(log n)?', options: ['It reads each item once', 'It halves the remaining range on each step, so about log₂ n steps reach one item', 'It sorts the array first', 'It uses a hash map'], answer: 1, explain: 'Each comparison removes half of what is left, so the number of steps is the number of halvings, which is log n.' },
    { q: 'A recursive function goes n calls deep and uses one small variable per call. What is its space complexity?', options: ['O(1), the variables are small', 'O(n), each call adds a frame to the call stack', 'O(log n) always', 'Recursion uses no memory'], answer: 1, explain: 'Each call that has not returned keeps its frame. n calls deep means n frames at once, so O(n) stack space.' },
    { q: 'The constraint says n ≤ 10⁵. Which complexity is too slow?', options: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], answer: 2, explain: 'n² is 10¹⁰ steps, far too many for one second. O(n log n) and O(n) are about 10⁶ to 10⁷ steps.' },
    { q: 'Array push is O(1) amortized. What does "amortized" mean here?', options: ['Every push is O(1)', 'Averaged over many pushes each costs O(1), even though an occasional push copies the whole array', 'Push is always O(n)', 'Push costs log n'], answer: 1, explain: 'When the array is full it grows and copies once in a while. Spread over many pushes, the average cost per push is constant.' },
  ],
}
